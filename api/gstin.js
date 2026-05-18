// GST Return Status — Vercel Serverless Proxy
// Place this file at: api/gstin.js in your Vercel project
// This runs on the SERVER, so no CORS errors and your API key stays hidden.

const cache = new Map(); // in-memory cache (persists within the same serverless instance)
const CACHE_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours cache

export default async function handler(req, res) {
  // ── CORS headers — allow any origin (your dashboard can call this from anywhere)
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-api-key');

  if (req.method === 'OPTIONS') return res.status(200).end();

  // ── Optional: protect your backend with a custom secret key
  // Set DASHBOARD_SECRET in Vercel env vars, and send it as x-api-key header from your dashboard
  const secret = process.env.DASHBOARD_SECRET;
  if (secret && req.headers['x-api-key'] !== secret) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  const { gstin } = req.query;

  if (!gstin || gstin.length !== 15) {
    return res.status(400).json({ success: false, message: 'Invalid GSTIN — must be 15 characters' });
  }

  const gstinUpper = gstin.toUpperCase();

  // ── Check cache
  const cached = cache.get(gstinUpper);
  if (cached && (Date.now() - cached.time) < CACHE_TTL_MS) {
    console.log(`[CACHE HIT] ${gstinUpper}`);
    return res.status(200).json({ ...cached.data, cached: true });
  }

  // ── Fetch from RapidAPI (server-to-server — no CORS issue)
  const RAPID_KEY = process.env.RAPIDAPI_KEY;
  if (!RAPID_KEY) {
    return res.status(500).json({ success: false, message: 'RAPIDAPI_KEY environment variable not set in Vercel' });
  }

  try {
    console.log(`[FETCH] ${gstinUpper}`);
    const apiRes = await fetch(`https://gst-return-status.p.rapidapi.com/free/gstin/${gstinUpper}`, {
      method: 'GET',
      headers: {
        'x-rapidapi-key': RAPID_KEY,
        'x-rapidapi-host': 'gst-return-status.p.rapidapi.com',
        'content-type': 'application/json',
      },
    });

    if (!apiRes.ok) {
      const errText = await apiRes.text();
      console.error(`[API ERROR] ${apiRes.status} — ${errText.slice(0, 200)}`);
      return res.status(apiRes.status).json({
        success: false,
        message: `GST API error: HTTP ${apiRes.status}`,
        detail: errText.slice(0, 200),
      });
    }

    const data = await apiRes.json();

    if (!data.success) {
      return res.status(400).json({ success: false, message: data.message || 'API returned failure' });
    }

    // ── Store in cache
    cache.set(gstinUpper, { data, time: Date.now() });

    return res.status(200).json({ ...data, cached: false });

  } catch (err) {
    console.error(`[EXCEPTION] ${err.message}`);
    return res.status(500).json({ success: false, message: err.message });
  }
}
