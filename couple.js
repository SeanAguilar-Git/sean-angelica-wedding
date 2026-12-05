const $ = s => document.querySelector(s);
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
let pw = sessionStorage.getItem('sa_admin') || '', guests = [], virt = [], tab = 'all';
const st = g => !g.rsvp ? 'pending' : g.rsvp.attending ? 'yes' : 'no';
const isV = v => v.attendanceType === 'Virtual';
const link = g => location.origin + '/?g=' + g.code;

async function api(m, u, b) {
  const r = await fetch(u, { method: m, headers: { Authorization: 'Bearer ' + pw, 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.error || 'Error'), { status: r.status });
  return j;
}
async function load() {
  try { const d = await api('GET', '/api/admin'); guests = d.guests; virt = d.virtual || []; $('#login').hidden = true; $('#dash').hidden = false; draw(); }
  catch (e) {
    if (e.status === 401) { sessionStorage.removeItem('sa_admin'); pw = ''; $('#login').hidden = false; $('#dash').hidden = true; $('#lerr').textContent = 'Wrong password.'; }
    else $('#lerr').textContent = e.message;
  }
}
function draw() {
  const n = k => guests.filter(g => st(g) === k).length;
  const heads = guests.reduce((s, g) => s + (st(g) === 'yes' ? g.rsvp.count : 0), 0);
  const vy = virt.filter(isV).length, vn = virt.length - vy;
  $('#stats').replaceChildren(...[['Invited', guests.length], ['Not yet answered', n('pending')], ['Attending', n('yes')], ['Total Physical Attendees', heads], ['Declined', n('no')],
    ['Total Virtual Attendees', vy], ['Total Virtual Declines', vn]]
    .map(([l, v]) => { const d = el('div', 'stat'); d.append(el('b', '', v), el('small', '', l)); return d; }));
  $('#tabs').replaceChildren(...[['all', 'All', guests.length + virt.length], ['pending', 'Not yet answered', n('pending')], ['yes', 'Attending', n('yes')], ['no', 'Declined', n('no')],
    ['physical', 'Physical Guests', guests.length], ['virtual', 'Virtual Guests', vy], ['vdecl', 'Declined Virtual Invitations', vn]]
    .map(([k, l, c]) => { const b = el('button', k === tab ? 'on' : '', `${l} (${c})`); b.type = 'button'; b.onclick = () => { tab = k; draw(); }; return b; }));
  const order = { pending: 0, yes: 1, no: 2 };
  const pg = ['all', 'physical', 'pending', 'yes', 'no'].includes(tab)
    ? guests.filter(g => tab === 'all' || tab === 'physical' || st(g) === tab).sort((a, b) => order[st(a)] - order[st(b)] || a.name.localeCompare(b.name)) : [];
  const vg = (tab === 'all' ? virt : tab === 'virtual' ? virt.filter(isV) : tab === 'vdecl' ? virt.filter(v => !isV(v)) : [])
    .slice().sort((a, b) => (b.at || '').localeCompare(a.at || ''));
  const rows = [...pg.map(row), ...vg.map(vrow)];
  $('#list').replaceChildren(...(rows.length ? rows : [el('p', 'empty', 'No guests here yet.')]));
}
function row(g) {
  const s = st(g), d = el('div', 'gr'), left = el('div');
  left.append(el('b', '', g.name)); if (g.rsvp && g.rsvp.message) left.append(el('small', '', '“' + g.rsvp.message + '”'));
  const chip = el('span', 'chip ' + s, s === 'pending' ? 'Not yet answered' : s === 'yes' ? `Attending · ${g.rsvp.count} of ${g.seats}` : 'Declined');
  const acts = el('div', 'acts'), cp = el('button', '', 'Copy link'), rm = el('button', '', 'Remove');
  cp.type = rm.type = 'button';
  cp.onclick = async () => { try { await navigator.clipboard.writeText(link(g)); cp.textContent = 'Copied!'; setTimeout(() => cp.textContent = 'Copy link', 1500); } catch { prompt('Copy this link', link(g)); } };
  rm.onclick = async () => { if (confirm('Remove ' + g.name + ' from the list?')) { await api('DELETE', '/api/admin?code=' + g.code); load(); } };
  acts.append(cp, rm); d.append(left, chip, acts); return d;
}
function vrow(v) {
  const d = el('div', 'gr'), left = el('div'), acts = el('div', 'acts'), rm = el('button', '', 'Remove');
  left.append(el('b', '', v.name), el('small', '', v.email + ' · ' + v.country)); if (v.message) left.append(el('small', '', '“' + v.message + '”'));
  const chip = el('span', 'chip ' + (isV(v) ? 'yes' : 'no'), isV(v) ? 'Virtual' : 'Declined virtual invitation');
  rm.type = 'button';
  rm.onclick = async () => { if (confirm('Remove ' + v.name + '?')) { await api('DELETE', '/api/admin?virtual=' + v.id); load(); } };
  acts.append(rm); d.append(left, chip, acts); return d;
}
$('#lf').onsubmit = e => { e.preventDefault(); pw = $('#pw').value; sessionStorage.setItem('sa_admin', pw); $('#lerr').textContent = ''; load(); };
$('#af').onsubmit = async e => {
  e.preventDefault(); $('#aerr').textContent = '';
  const list = $('#bulk').value.split('\n').map(l => l.trim()).filter(Boolean).map(l => { const m = l.match(/^(.*?)(?:\s*,\s*(\d+))?$/); return { name: m[1], seats: +m[2] || 1 }; });
  try { await api('POST', '/api/admin', { guests: list }); $('#bulk').value = ''; load(); } catch (x) { $('#aerr').textContent = x.message; }
};
$('#ol').value = location.origin + '/?v=1';
$('#cl').onclick = async () => { try { await navigator.clipboard.writeText($('#ol').value); $('#cl').textContent = 'Copied!'; setTimeout(() => $('#cl').textContent = 'Copy link', 1500); } catch { $('#ol').select(); } };
$('#rf').onclick = load;
$('#lo').onclick = () => { sessionStorage.removeItem('sa_admin'); pw = ''; guests = []; virt = []; $('#dash').hidden = true; $('#login').hidden = false; $('#pw').value = ''; };
if (pw) load();
setInterval(() => { if (pw && !document.hidden && !$('#dash').hidden) load(); }, 30000);
