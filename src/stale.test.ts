import { test } from 'node:test'
import assert from 'node:assert/strict'
import { isStale } from './stale.ts'

const now = Date.parse('2026-12-21')

test('isStale', () => {
  assert.equal(isStale({ status: 'Applied', dateApplied: '2026-11-22' }, now), true) // 29 days
  assert.equal(isStale({ status: 'Applied', dateApplied: '2026-11-23' }, now), false) // exactly 28
  assert.equal(isStale({ status: 'Interview', dateApplied: '2026-01-01' }, now), false)
})
