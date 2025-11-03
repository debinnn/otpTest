import React, { useState } from 'react'
import Signup from './Signup'
import Verify from './Verify'

export default function App() {
  const [verification, setVerification] = useState(null)
  const [verifiedInfo, setVerifiedInfo] = useState(null)

  return (
    <div className="app">
      <h1>Signup</h1>
      {!verification && !verifiedInfo && (
        <Signup onCreated={({ messageId, phone }) => setVerification({ messageId, phone })} />
      )}

      {verification && !verifiedInfo && (
        <Verify
          phone={verification.phone}
          onBack={() => setVerification(null)}
          onVerified={(info) => setVerifiedInfo(info)}
        />
      )}

      {verifiedInfo && (
        <div>
          <h2>Verified ✅</h2>
          <pre style={{ whiteSpace: 'pre-wrap', background: '#f3f4f6', padding: 12 }}>{JSON.stringify(verifiedInfo, null, 2)}</pre>
          <button className="btn" onClick={() => { setVerification(null); setVerifiedInfo(null) }}>Start over</button>
        </div>
      )}
    </div>
  )
}
