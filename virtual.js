const $ = s => document.querySelector(s), f = $('#vf'), E = f.elements;
const ls = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
const MSG = {
  yes: 'Thank you! We’re excited to celebrate with you online. Livestream details will be sent closer to our wedding day.',
  no: 'Thank you for letting us know. We’ll miss having you with us, but we’re grateful for your love and support.'
};
const D = (window.WEDDING || {}).date;
if (D) $('#wd').textContent = new Date(D).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Manila' });

function show(yes) { f.hidden = true; $('#vok').hidden = false; $('#vmsg').textContent = yes ? MSG.yes : MSG.no; }
$('#vchg').onclick = () => { $('#vok').hidden = true; f.hidden = false; };
try {
  const s = JSON.parse(ls.get('sa_virtual') || 'null');
  if (s) { E.n.value = s.n; E.e.value = s.e; E.c.value = s.c; E.a.value = s.a ? 'yes' : 'no'; E.m.value = s.m || ''; show(s.a); }
} catch {}

f.addEventListener('submit', async e => {
  e.preventDefault();
  const b = f.querySelector('button[type=submit]'); b.disabled = true; $('#ver').textContent = '';
  const d = { name: E.n.value, email: E.e.value, country: E.c.value, attending: E.a.value === 'yes', message: E.m.value, website: E.website.value };
  try {
    const r = await fetch('/api/virtual', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error);
    ls.set('sa_virtual', JSON.stringify({ n: d.name, e: d.email, c: d.country, a: d.attending, m: d.message }));
    show(d.attending);
  } catch (x) { $('#ver').textContent = x.message || 'Something went wrong. Please try again.'; }
  b.disabled = false;
});
