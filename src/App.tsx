import React, { useEffect, useState } from 'react'

type User = Record<string, any> | null

function generateRandom(len = 16) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~'
  const arr = new Uint8Array(len)
  crypto.getRandomValues(arr)
  return Array.from(arr).map((n) => chars[n % chars.length]).join('')
}

function parseJwt(token: string) {
  try {
    const parts = token.split('.')
    if (parts.length < 2) return null
    const payload = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const json = decodeURIComponent(
      atob(payload)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    )
    return JSON.parse(json)
  } catch (e) {
    return null
  }
}

export default function App() {
  const [user, setUser] = useState<User>(null)
  const [loading, setLoading] = useState(true)

  const clientId = String(import.meta.env.VITE_OAUTH_CLIENT_ID || '')
  const authority = String(import.meta.env.VITE_OAUTH_AUTHORITY || '')
  const redirectUri = String(import.meta.env.VITE_OAUTH_REDIRECT_URI || window.location.origin + '/callback')

  useEffect(() => {
    // restore user
    const stored = sessionStorage.getItem('oauth_user')
    if (stored) {
      try {
        setUser(JSON.parse(stored))
      } catch (e) {
        sessionStorage.removeItem('oauth_user')
      }
    }

    // handle implicit callback (tokens in fragment)
    const hash = window.location.hash
    if (hash) {
      const params = new URLSearchParams(hash.replace(/^#/, ''))
      const idToken = params.get('id_token')
      const accessToken = params.get('access_token')
      const state = params.get('state')
      const storedState = sessionStorage.getItem('oauth_state')
      if (storedState && state !== storedState) {
        console.error('State mismatch')
      } else if (idToken) {
        const decoded = parseJwt(idToken)
        if (decoded) {
          setUser(decoded)
          sessionStorage.setItem('oauth_user', JSON.stringify(decoded))
          if (accessToken) sessionStorage.setItem('access_token', accessToken)
          sessionStorage.setItem('id_token', idToken)
        }
      }
      // clean url
      window.history.replaceState({}, document.title, window.location.pathname)
    }

    setLoading(false)
  }, [])

  function login() {
    const state = generateRandom(16)
    const nonce = generateRandom(16)
    sessionStorage.setItem('oauth_state', state)
    sessionStorage.setItem('oauth_nonce', nonce)
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: 'id_token token',
      scope: 'openid profile email',
      state,
      nonce,
    })
    window.location.href = `${authority.replace(/\/$/, '')}/oauth2/v1/authorize?${params.toString()}`
  }

  function logout() {
    setUser(null)
    sessionStorage.removeItem('oauth_user')
    sessionStorage.removeItem('access_token')
    sessionStorage.removeItem('id_token')
    sessionStorage.removeItem('oauth_state')
    sessionStorage.removeItem('oauth_nonce')
    window.location.href = '/'
  }

  if (loading) return <div style={{ padding: 40 }}>Loading...</div>

  return (
    <div style={{ fontFamily: 'system-ui, Arial', maxWidth: 900, margin: '24px auto' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 12 }}>
        <div style={{ fontWeight: 700 }}>Minimal OAuth App</div>
        <div>
          {user ? (
            <button onClick={logout} style={{ padding: '8px 12px', borderRadius: 6, background: '#dc2626', color: '#fff', border: 'none' }}>
              Logout
            </button>
          ) : (
            <button onClick={login} style={{ padding: '8px 12px', borderRadius: 6, background: '#2563eb', color: '#fff', border: 'none' }}>
              Sign In
            </button>
          )}
        </div>
      </header>

      <main style={{ padding: 24 }}>
        {user ? (
          <div style={{ background: '#fff', padding: 20, borderRadius: 8, boxShadow: '0 6px 20px rgba(0,0,0,0.08)' }}>
            <h2 style={{ marginTop: 0 }}>User Profile</h2>
            <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
              {user.picture && <img src={String(user.picture)} alt="avatar" style={{ width: 96, height: 96, borderRadius: 12 }} />}
              <div>
                <div style={{ fontSize: 16, fontWeight: 600 }}>{user.name || '—'}</div>
                <div style={{ color: '#4b5563' }}>{user.email || '—'}</div>
                <div style={{ marginTop: 8, fontSize: 12, color: '#6b7280' }}>User ID: {user.sub}</div>
              </div>
            </div>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <h1>Welcome</h1>
            <p>Click Sign In to authenticate via OAuth</p>
          </div>
        )}
      </main>
    </div>
  )
}
