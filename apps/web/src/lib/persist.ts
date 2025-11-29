const KEY = 'code_live_fs'

export function saveFS(files: Record<string, string>) {
  localStorage.setItem(KEY, JSON.stringify(files))
}

export function loadFS(): Record<string, string> | null {
  const raw = localStorage.getItem(KEY)
  return raw ? JSON.parse(raw) : null
}