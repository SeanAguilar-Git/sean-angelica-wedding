// POST /api/rsvp  { code, attending, count, message }
// The answer type comes from the guest list (not from the browser): in-person guests are "Physical",
// online guests are "Virtual" or "Declined Virtual Invitation".
const db = require('../lib/db');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return db.json(res, 405, { error: 'Method not allowed' });
  try {
    const b = req.body || {}, c = db.code(b.code);
    const g = c.length >= 6 && (await db.get(c));
    if (!g) return db.json(res, 404, { error: 'We could not find your invitation.' });
    const attending = b.attending === true, online = g.online === true;
    g.rsvp = {
      attendanceType: online ? (attending ? 'Virtual' : 'Declined Virtual Invitation') : 'Physical',
      attending,
      count: !attending ? 0 : online ? g.seats : Math.min(g.seats, Math.max(1, parseInt(b.count) || 1)),
      message: String(b.message || '').trim().slice(0, 300),
      at: new Date().toISOString()
    };
    await db.set(c, g);
    db.json(res, 200, { name: g.name, rsvp: g.rsvp });
  } catch (e) { db.json(res, 500, { error: 'Something went wrong. Please try again.' }); }
};
