require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');
const pgSession = require('connect-pg-simple')(session);
const passport = require('passport');
const { Strategy: GoogleStrategy } = require('passport-google-oauth20');
const { Pool } = require('pg');

const {
  PORT = 3000, BASE_URL = 'http://localhost:3000',
  GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, SESSION_SECRET, DATABASE_URL,
} = process.env;

if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET || !SESSION_SECRET || !DATABASE_URL) {
  console.error('Missing values in .env. Copy .env.example to .env and fill it in.');
  process.exit(1);
}

const pool = new Pool({ connectionString: DATABASE_URL });
const app = express();

app.use(session({
  store: new pgSession({ pool, createTableIfMissing: true }),
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 24, httpOnly: true, sameSite: 'lax' },
}));
app.use(passport.initialize());
app.use(passport.session());

// Google OAuth 2.0: after Google verifies the user, save the profile to PostgreSQL.
passport.use(new GoogleStrategy(
  {
    clientID: GOOGLE_CLIENT_ID,
    clientSecret: GOOGLE_CLIENT_SECRET,
    callbackURL: `${BASE_URL}/auth/google/callback`,
  },
  async (_accessToken, _refreshToken, profile, done) => {
    try {
      const email = profile.emails && profile.emails[0] ? profile.emails[0].value : '';
      const picture = profile.photos && profile.photos[0] ? profile.photos[0].value : null;
      // Insert a new row, or update the existing one. Same Google account = one record only.
      const { rows } = await pool.query(
        `INSERT INTO users (google_id, full_name, email, profile_picture)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (google_id) DO UPDATE
           SET full_name = EXCLUDED.full_name,
               email = EXCLUDED.email,
               profile_picture = EXCLUDED.profile_picture
         RETURNING *`,
        [profile.id, profile.displayName, email, picture]
      );
      done(null, rows[0]);
    } catch (err) {
      done(err);
    }
  }
));

passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser(async (id, done) => {
  try {
    const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
    done(null, rows[0] || false);
  } catch (err) { done(err); }
});

const requireLogin = (req, res, next) =>
  req.isAuthenticated() ? next() : res.redirect('/');

// Auth routes
app.get('/auth/google', passport.authenticate('google', { scope: ['profile', 'email'], prompt: 'select_account' }));
app.get('/auth/google/callback',
  passport.authenticate('google', { failureRedirect: '/?error=login_failed' }),
  (_req, res) => res.redirect('/home')
);
app.post('/logout', (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    req.session.destroy(() => { res.clearCookie('connect.sid'); res.redirect('/'); });
  });
});

// Data for the frontend
app.get('/api/me', (req, res) => {
  if (!req.isAuthenticated()) return res.status(401).json({ error: 'Not logged in' });
  const { id, full_name, email, profile_picture, created_at } = req.user;
  res.json({ id, full_name, email, profile_picture, created_at });
});

// Pages
app.get('/', (req, res) =>
  req.isAuthenticated() ? res.redirect('/home') : res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.get('/home', requireLogin, (_req, res) => res.sendFile(path.join(__dirname, 'public', 'home.html')));
app.use(express.static(path.join(__dirname, 'public'), { index: false }));

app.listen(PORT, () => console.log(`SuiteDreams running at ${BASE_URL}`));
