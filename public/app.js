const app = document.getElementById('app');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

fetch('/api/me')
  .then((r) => { if (!r.ok) { location.href = '/'; throw new Error('not logged in'); } return r.json(); })
  .then((u) => {
    const since = new Date(u.created_at).toLocaleDateString(undefined, { dateStyle: 'long' });
    app.innerHTML = `
      <section class="welcome">
        <img class="avatar" src="${esc(u.profile_picture)}" alt="Profile picture of ${esc(u.full_name)}" referrerpolicy="no-referrer">
        <div>
          <h1>Welcome, ${esc(u.full_name)}</h1>
          <dl>
            <dt>Full name</dt><dd>${esc(u.full_name)}</dd>
            <dt>Email</dt><dd>${esc(u.email)}</dd>
            <dt>Member since</dt><dd>${esc(since)}</dd>
          </dl>
        </div>
      </section>
      <h2 class="section-title">Rooms available</h2>
      <p class="sub">A preview of what you can book at SuiteDreams.</p>
      <section class="rooms">
        <article class="room"><div class="room-img"></div><div class="room-body"><h3>Standard Room</h3><p>Queen bed, city view, up to 2 guests.</p><span class="price">PHP 2,500 / night</span></div></article>
        <article class="room"><div class="room-img"></div><div class="room-body"><h3>Deluxe Room</h3><p>King bed, balcony, up to 3 guests.</p><span class="price">PHP 3,800 / night</span></div></article>
        <article class="room"><div class="room-img"></div><div class="room-body"><h3>Family Suite</h3><p>Two bedrooms, living area, up to 5 guests.</p><span class="price">PHP 6,200 / night</span></div></article>
      </section>`;
  })
  .catch(() => {});
