import Dexie, { type EntityTable } from 'dexie'
import { isStale } from './stale.ts'

export const STATUSES = ['Applied', 'Exam Given', 'Interview', 'Rejected', 'Ghosted'] as const
export const JOB_TYPES = ['Remote', 'Hybrid', 'On-Site'] as const

export type Status = (typeof STATUSES)[number]

export interface Application {
  id: number
  company: string
  title: string
  jobTypes: string[]
  locations: string[]
  status: Status
  dateApplied: string // yyyy-mm-dd, straight from <input type="date">
  url?: string
  notes?: string
}

export const db = new Dexie('job-tracker') as Dexie & { apps: EntityTable<Application, 'id'> }
db.version(1).stores({ apps: '++id, status, dateApplied, *jobTypes, *locations' })

/** Marks every Applied entry older than 4 weeks as Ghosted; returns how many changed. */
export function ghostStale() {
  return db.apps.where('status').equals('Applied').filter((a) => isStale(a)).modify({ status: 'Ghosted' })
}
