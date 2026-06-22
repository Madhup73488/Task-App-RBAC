const ACTIVE_PROJECT_ID_KEY = 'activeProjectId'

export function getActiveProjectId(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem(ACTIVE_PROJECT_ID_KEY)
}

export function setActiveProjectId(id: string): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(ACTIVE_PROJECT_ID_KEY, id)
}

export function removeActiveProjectId(): void {
  if (typeof window === 'undefined') return
  localStorage.removeItem(ACTIVE_PROJECT_ID_KEY)
}
