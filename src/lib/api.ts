// Small JSON client for the PHP API. Admin writes send X-Lab-Admin, which admin.php requires.

export class ApiError extends Error {
  status: number
  fields?: Record<string, string>
  constructor(message: string, status: number, fields?: Record<string, string>) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response
  try {
    res = await fetch(url, { credentials: 'same-origin', ...init })
  } catch {
    throw new ApiError('Network error. Check your connection and try again.', 0)
  }
  let data: unknown = null
  try {
    data = await res.json()
  } catch {
    /* not JSON (e.g. PHP missing) */
  }
  if (!res.ok || data === null) {
    const d = (data ?? {}) as { error?: string; fields?: Record<string, string> }
    throw new ApiError(d.error ?? `Request failed (${res.status})`, res.status, d.fields)
  }
  return data as T
}

export const getJson = <T>(url: string) => request<T>(url)

export const postJson = <T>(url: string, body: unknown, admin = false) =>
  request<T>(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(admin ? { 'X-Lab-Admin': '1' } : {}) },
    body: JSON.stringify(body)
  })

export const uploadAdminFile = (file: File) => {
  const form = new FormData()
  form.append('file', file)
  return request<{ ok: boolean; url: string }>('/api/admin.php?action=upload', {
    method: 'POST',
    headers: { 'X-Lab-Admin': '1' },
    body: form
  })
}
