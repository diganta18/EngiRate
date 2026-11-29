import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

function getCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))
  return match ? decodeURIComponent(match[1]) : null
}

// Automatically attach double-submit CSRF token to all state-changing /api requests
const nativeFetch = window.fetch.bind(window)
window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.pathname : input.url
  const method = (init?.method || (input instanceof Request ? input.method : 'GET')).toUpperCase()

  if (url.startsWith('/api') && !['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    let csrfToken = getCookie('csrf_token')
    if (!csrfToken) {
      await nativeFetch('/api/health', { credentials: 'include' })
      csrfToken = getCookie('csrf_token')
    }
    if (csrfToken) {
      const headers = new Headers(init?.headers || (input instanceof Request ? input.headers : undefined))
      if (!headers.has('X-CSRF-Token')) {
        headers.set('X-CSRF-Token', csrfToken)
      }
      init = { ...init, headers }
    }
  }

  return nativeFetch(input, init)
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
