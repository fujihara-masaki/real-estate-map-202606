const BASE = '/api'

async function handle(res) {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.detail || `リクエストに失敗しました (${res.status})`)
  }
  if (res.status === 204) return null
  return res.json()
}

export const api = {
  getConfig: () => fetch(`${BASE}/config`).then(handle),
  listProperties: (params = {}) => {
    const qs = new URLSearchParams()
    Object.entries(params).forEach(([k, v]) => {
      if (v !== '' && v !== null && v !== undefined) qs.append(k, v)
    })
    return fetch(`${BASE}/properties?${qs.toString()}`).then(handle)
  },
  getProperty: (id) => fetch(`${BASE}/properties/${id}`).then(handle),
  createProperty: (data) =>
    fetch(`${BASE}/properties`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(handle),
  updateProperty: (id, data) =>
    fetch(`${BASE}/properties/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(handle),
  deleteProperty: (id) =>
    fetch(`${BASE}/properties/${id}`, { method: 'DELETE' }).then(handle),
  importCsv: (file) => {
    const fd = new FormData()
    fd.append('file', file)
    return fetch(`${BASE}/properties/import-csv`, { method: 'POST', body: fd }).then(handle)
  },
  parseText: (text) =>
    fetch(`${BASE}/parse-text`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    }).then(handle),
}
