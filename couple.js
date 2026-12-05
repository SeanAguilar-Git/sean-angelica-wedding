const $ = s => document.querySelector(s);
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
let pw = sessionStorage.getItem('sa_admin') || '', guests = [], tab = 'all';
const st = g => !g.rsvp ? 'pending' : g.rsvp.attending ? 'yes' : 'no';
const link = g => location.origin + '/?g=' + g.code;

async function api(m, u, b) {
  const r = await fetch(u, { method: m, headers: { Authorization: 'Bearer ' + pw, 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.error || 'Error'), { status: r.status });
  return j;
}
async function load() {
  try { guests = (await api('GET', '/api/admin')).guests; $('#login').hidden = true; $('#dash').hidden = false; draw(); }
  catch (e) {
    if (e.status === 401) { sessionStorage.removeItem('sa_admin'); pw = ''; $('#login').hidden = false; $('#dash').hidden = true; $('#lerr').textContent = 'Wrong password.'; }
    else $('#lerr').textContent = e.message;
  }
}
function draw() {
  const phys = guests.filter(g => !g.online), onl = guests.filter(g => g.online);
  const n = (a, k) => a.filter(g => st(g) === k).length, heads = a => a.reduce((s, g) => s + (st(g) === 'yes' ? g.rsvp.count : 0), 0);
  $('#stats').replaceChildren(...[['Invited', guests.length], ['Not yet answered', n(guests, 'pending')], ['Attending', n(phys, 'yes')], ['Total Physical Attendees', heads(phys)], ['Declined', n(phys, 'no')],
    ['Total Virtual Attendees', heads(onl)], ['Total Virtual Declines', n(onl, 'no')]]
    .map(([l, v]) => { const d = el('div', 'stat'); d.append(el('b', '', v), el('small', '', l)); return d; }));
  $('#tabs').replaceChildren(...[['all', 'All', guests.length], ['pending', 'Not yet answered', n(guests, 'pending')], ['yes', 'Attending', n(phys, 'yes')], ['no', 'Declined', n(phys, 'no')],
    ['physical', 'Physical Guests', phys.length], ['virtual', 'Virtual Guests', onl.length], ['vdecl', 'Declined Virtual Invitations', n(onl, 'no')]]
    .map(([k, l, c]) => { const b = el('button', k === tab ? 'on' : '', `${l} (${c})`); b.type = 'button'; b.onclick = () => { tab = k; draw(); }; return b; }));
  const order = { pending: 0, yes: 1, no: 2 };
  const pick = { all: guests, pending: guests.filter(g => st(g) === 'pending'), yes: phys.filter(g => st(g) === 'yes'), no: phys.filter(g => st(g) === 'no'),
    physical: phys, virtual: onl, vdecl: onl.filter(g => st(g) === 'no') }[tab];
  const rows = pick.slice().sort((a, b) => order[st(a)] - order[st(b)] || a.name.localeCompare(b.name)).map(row);
  $('#list').replaceChildren(...(rows.length ? rows : [el('p', 'empty', 'No guests here yet.')]));
}
function row(g) {
  const s = st(g), d = el('div', 'gr'), left = el('div');
  left.append(el('b', '', g.name));
  if (g.online) left.append(el('small', '', g.timezone ? `Online · ${g.country} · ${g.timezone}` : `⚠ Online · time zone not found for “${g.country || 'no country'}”. Remove and add again with a city, e.g. Toronto, Canada.`));
  if (g.rsvp && g.rsvp.message) left.append(el('small', '', '“' + g.rsvp.message + '”'));
  const chip = el('span', 'chip ' + s, s === 'pending' ? 'Not yet answered'
    : g.online ? (s === 'yes' ? `Virtual · ${g.rsvp.count} of ${g.seats}` : 'Declined virtual invitation')
    : (s === 'yes' ? `Attending · ${g.rsvp.count} of ${g.seats}` : 'Declined'));
  const acts = el('div', 'acts'), cp = el('button', '', 'Copy link'), rm = el('button', '', 'Remove');
  cp.type = rm.type = 'button';
  cp.onclick = async () => { try { await navigator.clipboard.writeText(link(g)); cp.textContent = 'Copied!'; setTimeout(() => cp.textContent = 'Copy link', 1500); } catch { prompt('Copy this link', link(g)); } };
  rm.onclick = async () => { if (confirm('Remove ' + g.name + ' from the list?')) { await api('DELETE', '/api/admin?code=' + g.code); load(); } };
  acts.append(cp, rm); d.append(left, chip, acts); return d;
}
// "Name, seats, country, online"  ·  seats, country and online are optional; the country may itself contain a comma
function parse(line) {
  const p = line.split(',').map(s => s.trim()).filter(Boolean), name = p.shift() || '';
  const seats = p.length && /^\d+$/.test(p[0]) ? +p.shift() : 1;
  const online = p.length > 0 && /^(online( attendee)?|virtual|yes|y)$/i.test(p[p.length - 1]);
  if (online) p.pop();
  return { name, seats, country: p.join(', '), online };
}
$('#lf').onsubmit = e => { e.preventDefault(); pw = $('#pw').value; sessionStorage.setItem('sa_admin', pw); $('#lerr').textContent = ''; load(); };
$('#af').onsubmit = async e => {
  e.preventDefault(); $('#aerr').textContent = '';
  const list = $('#bulk').value.split('\n').map(l => l.trim()).filter(Boolean).map(parse);
  try {
    const r = await api('POST', '/api/admin', { guests: list }); $('#bulk').value = '';
    if (r.unresolved && r.unresolved.length) $('#aerr').textContent = 'Added. We could not find the time zone for: ' + r.unresolved.join(', ') + '. Remove them and add again with a city, e.g. Toronto, Canada.';
    load();
  } catch (x) { $('#aerr').textContent = x.message; }
};
$('#rf').onclick = load;
$('#lo').onclick = () => { sessionStorage.removeItem('sa_admin'); pw = ''; guests = []; $('#dash').hidden = true; $('#login').hidden = false; $('#pw').value = ''; };
if (pw) load();
setInterval(() => { if (pw && !document.hidden && !$('#dash').hidden) load(); }, 30000);
