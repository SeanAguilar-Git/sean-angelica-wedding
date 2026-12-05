// Tiny Upstash/Vercel Redis client over REST (no npm packages needed).
const U = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const T = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
async function cmd(...a) {
  if (!U || !T) throw new Error('Database not configured');
  const r = await fetch(U, { method: 'POST', headers: { Authorization: 'Bearer ' + T }, body: JSON.stringify(a) });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}
const hash = K => ({
  get: async f => { const v = await cmd('HGET', K, f); return v ? JSON.parse(v) : null; },
  set: (f, o) => cmd('HSET', K, f, JSON.stringify(o)),
  del: f => cmd('HDEL', K, f),
  all: async () => {
    const r = (await cmd('HGETALL', K)) || [];
    if (!Array.isArray(r)) return Object.values(r).map(v => JSON.parse(v));
    const o = []; for (let i = 1; i < r.length; i += 2) o.push(JSON.parse(r[i])); return o;
  }
});
const G = hash('wedding:guests');            // invited guests + their in-person RSVP (unchanged)
exports.get = G.get; exports.set = G.set; exports.del = G.del; exports.all = G.all;
exports.virtual = hash('wedding:virtual');   // virtual (livestream) RSVPs, keyed by email hash
exports.isAdmin = req => {
  const p = process.env.ADMIN_PASSWORD || '';
  const h = (req.headers.authorization || '').replace(/^Bearer /, '');
  const a = Buffer.from(h), b = Buffer.from(p);
  return p.length > 0 && a.length === b.length && require('crypto').timingSafeEqual(a, b);
};
exports.json = (res, s, o) => { res.setHeader('Cache-Control', 'no-store'); res.status(s).json(o); };
exports.code = c => String(c || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12);
