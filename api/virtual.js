// POST /api/virtual  { name, email, country, attending, message }  (public, no invitation link needed)
// Saves attendanceType "Virtual" or "Declined Virtual Invitation". One record per email (re-submitting updates it).
const crypto = require('crypto'), db = require('../lib/db');
const line = (v, n) => String(v || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
module.exports = async (req, res) => {
  if (req.method !== 'POST') return db.json(res, 405, { error: 'Method not allowed' });
  try {
    const b = req.body || {};
    const attendanceType = b.attending === true ? 'Virtual' : 'Declined Virtual Invitation';
    if (b.website) return db.json(res, 200, { attendanceType }); // honeypot: bots fill this, silently ignore
    const name = line(b.name, 80), email = line(b.email, 120).toLowerCase(), country = line(b.country, 80);
    const message = String(b.message || '').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, '').trim().slice(0, 500);
    if (!name || !country || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || typeof b.attending !== 'boolean')
      return db.json(res, 400, { error: 'Please complete every required field with a valid email address.' });
    const id = crypto.createHash('sha256').update(email).digest('hex').slice(0, 16);
    await db.virtual.set(id, { id, name, email, country, attendanceType, message, at: new Date().toISOString() });
    db.json(res, 200, { attendanceType });
  } catch (e) { db.json(res, 500, { error: 'Something went wrong. Please try again.' }); }
};
