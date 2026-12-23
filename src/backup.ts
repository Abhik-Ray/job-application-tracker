import { db, STATUSES, type Application, type Status } from './db.ts'

export type NewApplication = Omit<Application, 'id'>

const FIELDS = ['company', 'title', 'jobTypes', 'locations', 'status', 'dateApplied', 'url', 'notes']

/** Listing the fields leaves out the id, which only means something inside one database. */
export const toJson = (apps: NewApplication[]) => JSON.stringify(apps, FIELDS, 2)

const isStrings = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string')

/** Validates a backup file. Throws on any bad entry, so a broken file is never half imported. */
export function parseBackup(json: string): NewApplication[] {
  const rows: unknown = JSON.parse(json)
  if (!Array.isArray(rows)) throw new Error('not a list of applications')
  return rows.map((r, i) => {
    if (
      typeof r?.company !== 'string' ||
      typeof r.title !== 'string' ||
      !isStrings(r.jobTypes) ||
      !isStrings(r.locations) ||
      !STATUSES.includes(r.status as Status) ||
      !/^\d{4,6}-\d\d-\d\d$/.test(r.dateApplied) ||
      (r.url !== undefined && typeof r.url !== 'string') ||
      (r.notes !== undefined && typeof r.notes !== 'string')
    )
      throw new Error(`entry ${i + 1} is invalid`)
    const { company, title, jobTypes, locations, status, dateApplied, url, notes } = r as Application
    return { company, title, jobTypes, locations, status, dateApplied, url, notes }
  })
}

const key = (a: NewApplication) => JSON.stringify([a.company, a.title, a.dateApplied])

/** Entries not already saved, matched on company + title + date. */
export function newEntries(incoming: NewApplication[], existing: NewApplication[]) {
  const known = new Set(existing.map(key))
  return incoming.filter((a) => !known.has(key(a)))
}

export async function exportBackup() {
  const json = toJson(await db.apps.toArray())
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }))
  a.download = `job-applications-${new Date().toLocaleDateString('en-CA')}.json`
  a.click()
}

/** Adds the file's entries to the saved ones; never changes or deletes existing entries. */
export async function importBackup(file: File) {
  const incoming = parseBackup(await file.text())
  return db.transaction('rw', db.apps, async () => {
    const added = newEntries(incoming, await db.apps.toArray())
    await db.apps.bulkAdd(added)
    return { added: added.length, skipped: incoming.length - added.length }
  })
}
