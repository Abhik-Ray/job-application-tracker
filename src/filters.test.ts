import { test } from 'node:test'
import assert from 'node:assert/strict'
import { matches, NO_FILTERS } from './filters.ts'
import type { Application } from './db.ts'

const app: Application = {
  id: 1,
  company: 'Acme',
  title: 'Frontend Dev',
  jobTypes: ['Remote', 'Hybrid'],
  locations: ['Berlin'],
  status: 'Interview',
  dateApplied: '2026-12-01',
  notes: 'Referred by Priya',
}

test('matches', () => {
  assert.equal(matches(app, NO_FILTERS), true)
  assert.equal(matches(app, { ...NO_FILTERS, q: 'front' }), true)
  assert.equal(matches(app, { ...NO_FILTERS, q: 'globex' }), false)
  assert.equal(matches(app, { ...NO_FILTERS, q: 'priya' }), true)
  assert.equal(matches(app, { ...NO_FILTERS, statuses: ['Applied', 'Interview'] }), true)
  assert.equal(matches(app, { ...NO_FILTERS, statuses: ['Rejected'] }), false)
  assert.equal(matches(app, { ...NO_FILTERS, types: ['Hybrid'] }), true)
  assert.equal(matches(app, { ...NO_FILTERS, types: ['Remote'], locations: ['London'] }), false)
})
