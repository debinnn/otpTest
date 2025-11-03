// Serverless proxy for OTP provider - for Vercel or other serverless platforms.
// This keeps your OTP API key on the server (process.env.OTP_KEY) and forwards
// client requests to the upstream OTP API.

export default async function handler(req, res) {
  const OTP_API_BASE = process.env.OTP_API_BASE || 'https://api.otp.dev/v1'
  const OTP_KEY = process.env.OTP_KEY

  if (!OTP_KEY) {
    return res.status(500).json({ error: 'Server misconfiguration: OTP_KEY not set' })
  }

  try {
    // Build upstream URL for /verifications (preserve query string)
    const upstreamUrl = new URL(`${OTP_API_BASE}/verifications`)
    const qs = new URLSearchParams(req.query || {})
    upstreamUrl.search = qs.toString()

    const headers = {
      accept: 'application/json',
      'X-OTP-Key': OTP_KEY,
    }

    // Forward content-type for non-GET requests when present
    if (req.method !== 'GET') {
      headers['content-type'] = req.headers['content-type'] || 'application/json'
    }

    const fetchOpts = { method: req.method, headers }

    if (req.method !== 'GET') {
      // Vercel parses JSON body for us; ensure we forward JSON string
      fetchOpts.body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {})
    }

    const upstreamRes = await fetch(upstreamUrl.toString(), fetchOpts)
    const text = await upstreamRes.text()
    const status = upstreamRes.status
    const contentType = upstreamRes.headers.get('content-type') || ''

    if (contentType.includes('application/json')) {
      try {
        const json = JSON.parse(text)
        return res.status(status).json(json)
      } catch (e) {
        // fallthrough to send raw text
      }
    }

    res.status(status).send(text)
  } catch (err) {
    console.error('Proxy error:', err)
    res.status(502).json({ error: 'Bad gateway', details: err.message })
  }
}
