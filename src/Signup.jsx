import React, { useState } from 'react'

export default function Signup({ onCreated = () => {} }) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(null)

  // Vite exposes env vars prefixed with VITE_ via import.meta.env
  const API_URL = import.meta.env.VITE_API_URL || ''
  // Optional API/OTP key (set VITE_OTP_KEY in .env). NOTE: client-side VITE_ vars are embedded in the bundle
  // and are NOT secret. If your OTP provider requires a secret key, prefer calling it from a server.
  const API_KEY = import.meta.env.VITE_OTP_KEY || ''
  // Optional: header name to send the API key under (default: X-OTP-Key)
  // The OTP provider you're using expects `X-OTP-Key` (case-sensitive header name).
  // Example to use Authorization header: set VITE_OTP_KEY_HEADER=Authorization
  const API_KEY_HEADER = import.meta.env.VITE_OTP_KEY_HEADER || 'X-OTP-Key'
  // Optional: prefix for the key value (e.g. Bearer). If set, header value will be "<prefix> <key>"
  const API_KEY_PREFIX = import.meta.env.VITE_OTP_KEY_PREFIX || ''

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage(null)

    if (!name.trim()) {
      setMessage({ type: 'error', text: 'Please enter your name.' })
      return
    }

    // Basic phone validation: digits, length 10-15
    if (!/^\d{10,15}$/.test(phone)) {
      setMessage({ type: 'error', text: 'Enter a valid phone number (10-15 digits).' })
      return
    }

    setLoading(true)
    try {
      const headers = { 'Content-Type': 'application/json' }
      // If an API key is provided, send it under the configured header name.
      if (API_KEY) {
        const value = API_KEY_PREFIX ? `${API_KEY_PREFIX} ${API_KEY}` : API_KEY
        headers[API_KEY_HEADER] = value
      }

      // Ensure we call the upstream path the OTP API expects. When VITE_API_URL is set to
      // "/api" (proxied by vite.config.js), this will request /api/verifications/GetOTP
      // which the dev proxy rewrites to https://api.otp.dev/v1/verifications/GetOTP.
      // Build the provider-specific body shape used in your successful curl:
      // {
      //   data: { channel: 'sms', sender: '<sender-id>', phone: '<phone>', template: '<template-id>', code_length: 4 }
      // }
      const SENDER = import.meta.env.VITE_OTP_SENDER || ''
      const TEMPLATE = import.meta.env.VITE_OTP_TEMPLATE || ''
      const CODE_LENGTH = parseInt(import.meta.env.VITE_OTP_CODE_LENGTH || '4', 10)

      const payload = {
        data: {
          channel: 'sms',
          sender: SENDER,
          phone,
          template: TEMPLATE,
          code_length: CODE_LENGTH
        }
      }

      const res = await fetch(`${API_URL}/verifications`, {
        method: 'POST',
        headers: { ...headers, accept: 'application/json' },
        body: JSON.stringify(payload)
      })

      const data = await res.json().catch(() => ({}))

      if (res.ok) {
        const resp = data?.data || data || {}
        const messageId = resp?.message_id || resp?.messageId || null
        const respPhone = resp?.phone || phone
        setMessage({ type: 'success', text: 'OTP requested — check your phone.' })
        // notify parent (App) so it can show verification UI
        onCreated({ messageId, phone: respPhone })
      } else {
        setMessage({ type: 'error', text: data?.error || data?.message || 'Failed to request OTP.' })
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Network error' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <label className="field">
        <span>Name</span>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your full name"
          required
        />
      </label>

      <label className="field">
        <span>Phone</span>
        <input
          type="tel"
          inputMode="numeric"
          value={phone}
          onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
          placeholder="Digits only, e.g. 919876543210"
          required
        />
      </label>

      <button className="btn" type="submit" disabled={loading}>
        {loading ? 'Sending...' : 'Get OTP'}
      </button>

      {message && (
        <div className={`message ${message.type === 'error' ? 'err' : 'ok'}`}>{message.text}</div>
      )}

      <div className="note">
        This will POST to <code>VITE_API_URL/GetOTP</code>. Set environment variable in a .env file.
      </div>
    </form>
  )
}
