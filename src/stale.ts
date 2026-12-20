import type { Application } from './db.ts'

const FOUR_WEEKS = 28 * 24 * 60 * 60 * 1000

export function isStale(app: Pick<Application, 'status' | 'dateApplied'>, now = Date.now()) {
  return app.status === 'Applied' && now - Date.parse(app.dateApplied) > FOUR_WEEKS
}
