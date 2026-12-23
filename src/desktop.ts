/** What electron/preload.ts gives the page. Missing in a plain browser. */
export interface UpdateStatus {
  state: 'idle' | 'checking' | 'latest' | 'available' | 'downloading' | 'ready' | 'error'
  version?: string
  notes?: string
  percent?: number
  message?: string
}

export interface AppInfo {
  version: string
  electron: string
  chrome: string
  dataFile: string
}

declare global {
  interface Window {
    desktop?: {
      info(): Promise<AppInfo>
      showDataFile(): Promise<void>
      updates: {
        status(): Promise<UpdateStatus>
        check(download: boolean): Promise<void>
        download(): Promise<void>
        install(): Promise<void>
        onStatus(cb: (s: UpdateStatus) => void): () => void
      }
    }
  }
}

export const AUTO_UPDATE = 'auto-update'
export const autoUpdateOn = () => localStorage.getItem(AUTO_UPDATE) !== 'off'

/** Turns release-note HTML into plain text with bullets; React then shows it as text, never as HTML. */
export function notesText(html: string) {
  const entities: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: ' ' }
  return html
    .replace(/>\s+</g, '><') // whitespace between tags is formatting, not text
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<br\s*\/?>|<\/(p|li|h\d|ul|ol|div)>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, e: string) => entities[e])
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}
