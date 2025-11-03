import React, { useState } from 'react'

export default function Verify({ phone: initialPhone = '', onVerified = () => {}, onBack = () => {} }) {
  const [phone, setPhone] = useState(initialPhone)
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(null)

  const API_URL = import.meta.env.VITE_API_URL || ''
  const KEY_HEADER = import.meta.env.VITE_OTP_KEY_HEADER || 'X-OTP-Key'
  const KEY = import.meta.env.VITE_OTP_KEY || ''

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage(null)
    if (!code.trim() || !/^\d{4,8}$/.test(code.trim())) {
      setMessage({ type: 'error', text: 'Enter the numeric code (4-8 digits).' })
      return
    }
    setLoading(true)
    try {
      const params = new URLSearchParams({ code: code.trim() })
      if (phone) params.set('phone', phone.trim())

      const url = `${API_URL}/verifications?${params.toString()}`
      const res = await fetch(url, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          [KEY_HEADER]: KEY
        }
      })
      const data = await res.json().catch(() => ({}))
      const items = data?.data || []
      if (res.ok && items.length > 0) {
        setMessage({ type: 'success', text: 'Verification successful.' })
        onVerified(items[0])
      } else {
        setMessage({ type: 'error', text: 'Invalid or expired code.' })
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Network error' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="verify">
      <h2>Verify code</h2>
      <form className="form" onSubmit={handleSubmit}>
        <label className="field">
          <span>Phone (with country code)</span>
          <input
            type="tel"
            inputMode="numeric"
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
            placeholder="e.g. 60123456789"
            required
          />
        </label>

        <label className="field">
          <span>Code</span>
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            placeholder="Enter the code you received"
            required
          />
        </label>

        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn" type="submit" disabled={loading}>
            {loading ? 'Verifying...' : 'Verify'}
          </button>
          <button type="button" className="btn" onClick={onBack} style={{ background: '#ccc', color: '#000' }}>
            Back
          </button>
        </div>

        {message && (
          <div className={`message ${message.type === 'error' ? 'err' : 'ok'}`}>{message.text}</div>
        )}
      </form>
    </div>
  )
}
