import { liveQuery } from 'dexie'
import { newEntries, parseBackup, toJson, type NewApplication } from './backup.ts'
import { db } from './db.ts'

declare global {
  interface Window {
    /** Set by electron/preload.ts; missing in a plain browser, where IndexedDB is the only copy. */
    dataFile?: {
      load(): Promise<{ path: string; json: string | null }>
      save(json: string): Promise<void>
    }
  }
}

// 'dirty' = IndexedDB has changes the file doesn't; 'clean' = they match; null = never synced.
const STATE = 'file-sync'

/** Decides what the app starts with, given the file's entries (null if there is no file) and IndexedDB's. */
export function startingEntries(state: string | null, inFile: NewApplication[] | null, inDb: NewApplication[]) {
  if (!inFile || state === 'dirty') return inDb // no file yet, or the last save failed
  if (state === 'clean') return inFile
  return [...inFile, ...newEntries(inDb, inFile)]
}

/** Loads the data file into IndexedDB. Throws, changing nothing, if the file can't be read. */
export async function loadDataFile() {
  if (!window.dataFile) return
  const { path, json } = await window.dataFile.load()
  let inFile: NewApplication[] | null
  try {
    inFile = json === null ? null : parseBackup(json)
  } catch (e) {
    throw new Error(`${path} is damaged (${(e as Error).message}). Fix it or replace it with the .bak copy next to it, then reopen the app.`, { cause: e })
  }
  await db.transaction('rw', db.apps, async () => {
    const inDb = await db.apps.toArray()
    const start = startingEntries(localStorage.getItem(STATE), inFile, inDb)
    if (start === inDb) return
    await db.apps.clear()
    await db.apps.bulkAdd(parseBackup(toJson(start))) // drops old ids, which could collide
  })
}

/** Writes the file after every change, until the returned function is called. */
export function autosave(onError: (e: Error) => void) {
  const { dataFile } = window
  if (!dataFile) return
  let latest = 0
  const sub = liveQuery(() => db.apps.toArray()).subscribe({
    next: async (apps) => {
      const n = ++latest
      localStorage.setItem(STATE, 'dirty')
      try {
        await dataFile.save(toJson(apps))
        if (n === latest) localStorage.setItem(STATE, 'clean')
      } catch (e) {
        onError(e as Error)
      }
    },
    error: onError,
  })
  return () => sub.unsubscribe()
}
