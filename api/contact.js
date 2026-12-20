/**
 * Contact form endpoint (Vercel serverless function).
 *
 * The destination address lives only in an environment variable, so it never
 * ships to the browser. Mail is sent through Resend's REST API.
 *
 * Set these in Vercel → Project → Settings → Environment Variables:
 *   RESEND_API_KEY   your Resend API key
 *   CONTACT_TO       the inbox that should receive messages
 *   CONTACT_FROM     optional, a sender on a domain verified in Resend
 *                    (defaults to Resend's shared test sender)
 */
const clip = (v, n) => String(v ?? '').trim().slice(0, n);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  body = body || {};

  // Honeypot: pretend it worked so bots move on.
  if (clip(body.website, 200)) return res.status(200).json({ ok: true });

  const name = clip(body.name, 100);
  const email = clip(body.email, 200);
  const subject = clip(body.subject, 200) || `Hi from ${name}`;
  const message = clip(body.message, 5000);

  if (name.length < 2 || !EMAIL.test(email) || !message) {
    return res.status(400).json({ error: 'Missing name, email or message' });
  }

  const { RESEND_API_KEY, CONTACT_TO, CONTACT_FROM } = process.env;
  if (!RESEND_API_KEY || !CONTACT_TO) {
    return res.status(503).json({ error: 'Contact form is not configured' });
  }

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: CONTACT_FROM || 'Portfolio <onboarding@resend.dev>',
        to: [CONTACT_TO],
        reply_to: email,
        subject,
        text: message,
      }),
    });
    if (!r.ok) return res.status(502).json({ error: 'Could not send' });
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(502).json({ error: 'Could not send' });
  }
};
