import type { Application } from './db.ts'

export interface Filters {
  q: string
  statuses: string[]
  types: string[]
  locations: string[]
}

export const NO_FILTERS: Filters = { q: '', statuses: [], types: [], locations: [] }

// OR within a group, AND across groups; an empty group doesn't filter.
export function matches(a: Application, f: Filters) {
  const q = f.q.trim().toLowerCase()
  return (
    (!q || [a.company, a.title, a.notes ?? ''].some((s) => s.toLowerCase().includes(q))) &&
    (!f.statuses.length || f.statuses.includes(a.status)) &&
    (!f.types.length || a.jobTypes.some((t) => f.types.includes(t))) &&
    (!f.locations.length || a.locations.some((l) => f.locations.includes(l)))
  )
}
