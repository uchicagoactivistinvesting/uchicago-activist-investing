// Keeps the Supabase project behind member login awake. Free-plan projects are
// paused after about a week with no activity, which takes sign-in and sign-up
// down until someone resumes the project by hand in the Supabase dashboard.
// Vercel Cron calls this once a day (see "crons" in vercel.json); each call makes
// one Auth request and one database request. The key is the same publishable key
// the pages already ship in auth.js.
const BASE = 'https://ngkhztjoxznpfwtbgkvr.supabase.co';
const KEY = 'sb_publishable_3QWEnLM1mJmA6MfuUvHljA_0toxXzTW';

module.exports = async function (req, res) {
  const headers = { apikey: KEY, Authorization: 'Bearer ' + KEY };
  const out = {};
  try {
    const auth = await fetch(BASE + '/auth/v1/health', { headers });
    out.auth = auth.status;
    // Signed-out visitors may not read profiles, so the database answers 401.
    // That is still a query reaching Postgres, which is all this needs.
    const db = await fetch(BASE + '/rest/v1/profiles?select=id&limit=1', { headers });
    out.db = db.status;
    out.ok = auth.status === 200 && (db.status === 200 || db.status === 401);
  } catch (e) {
    out.ok = false;
    out.error = String(e && e.message || e);
  }
  res.setHeader('Cache-Control', 'no-store');
  res.status(out.ok ? 200 : 502).json(out);
};
