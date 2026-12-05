const $ = s => document.querySelector(s), Q = new URLSearchParams(location.search);
const ls = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
const code = (Q.get('g') || ls.get('sa_code') || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const card = $('#card');
const say = t => { const p = document.createElement('p'); p.textContent = t; card.replaceChildren(p); };
if (!code) say('Please open the RSVP from your personal invitation link.');
else fetch('/api/guest?code=' + code).then(r => r.ok ? r.json() : Promise.reject(r.status))
  .then(g => g.online ? form(g) : location.replace('rsvp.html?g=' + code))
  .catch(s => say(s === 404 ? "We couldn't find this invitation. Please check your link." : "We couldn't load your invitation. Please try again."));

function form(g) {
  ls.set('sa_code', code);
  card.innerHTML = `<form id="f"><fieldset><legend>Will you attend virtually?</legend>
<label class="opt"><input type="radio" name="a" value="yes" required><span>Yes, I’ll join online</span></label>
<label class="opt"><input type="radio" name="a" value="no"><span>No, I can’t make it</span></label></fieldset>
<label>Message for the Couple (optional)<textarea name="m" maxlength="300" rows="3"></textarea></label>
<button class="btn" type="submit">Send my RSVP</button><p class="err" id="er" role="alert"></p></form>`;
  const f = $('#f'), E = f.elements;
  if (g.rsvp) { E.a.value = g.rsvp.attending ? 'yes' : 'no'; E.m.value = g.rsvp.message || ''; }
  f.addEventListener('submit', async e => {
    e.preventDefault();
    const b = f.querySelector('button'); b.disabled = true; $('#er').textContent = '';
    try {
      const res = await fetch('/api/rsvp', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, attending: E.a.value === 'yes', message: E.m.value }) });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error);
      ls.set('sa_guest', JSON.stringify({ code, name: g.name, seats: g.seats, online: true, country: g.country, timezone: g.timezone, rsvp: j.rsvp }));
      location.href = './?g=' + code + '&r=1#invited';
    } catch (x) { $('#er').textContent = x.message || 'Something went wrong. Please try again.'; b.disabled = false; }
  });
}
