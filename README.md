# SuiteDreams Hotel Reservation: Google Login (IT 109 Activity 5)

Express backend + plain HTML/CSS/JS frontend. Real Google OAuth 2.0, user data stored in PostgreSQL.

## 1. Google credentials
1. Go to https://console.cloud.google.com, create a project.
2. APIs & Services > OAuth consent screen: set up (External). Add your Gmail as a Test user.
3. Credentials > Create credentials > OAuth client ID > Web application.
4. Authorized redirect URI: `http://localhost:3000/auth/google/callback`
5. Copy the Client ID and Client Secret.

## 2. Database
```
psql -U postgres -c "CREATE DATABASE suitedreams;"
cp .env.example .env      # then fill in the values
npm install
npm run db:init           # creates the users table
```

## 3. Run
```
npm start
```
Open http://localhost:3000

## Table: users
| Field | Notes |
|---|---|
| id | SERIAL primary key |
| google_id | UNIQUE (no duplicates) |
| full_name, email, profile_picture | from Google |
| created_at | default NOW() |

Duplicate handling: `INSERT ... ON CONFLICT (google_id) DO UPDATE` in server.js.
The `session` table is created automatically by connect-pg-simple.

## Video checklist
1. Intro  2. Login page  3. Google sign-in  4. Redirect to /home
5. Name, email, picture shown  6. Query in psql/pgAdmin: `SELECT * FROM users;`  7. Click Logout
Tip: log in twice with the same account, then show that `SELECT COUNT(*) FROM users;` did not increase.
