const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000'

export async function apiFetch(path, opts) {
  const url = `${API_BASE}${path}`
  const headers = (opts && opts.headers) ? { ...opts.headers } : {}
  const token = localStorage.getItem('token')
  if (token) headers['Authorization'] = `Bearer ${token}`
  const finalOpts = { ...(opts||{}), headers }
  const res = await fetch(url, finalOpts)
  if (!res.ok) {
    const txt = await res.text().catch(()=>null)
    const err = new Error(`API error ${res.status}: ${txt || res.statusText}`)
    err.status = res.status
    throw err
  }
  return res.json()
}

export default API_BASE
