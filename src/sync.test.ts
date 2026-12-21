import { test } from 'node:test'
import assert from 'node:assert/strict'
import { startingEntries } from './sync.ts'

const app = (company: string) => ({ company, title: 'Dev', jobTypes: ['Remote'], locations: [], status: 'Applied' as const, dateApplied: '2026-12-01' })
const [a, b] = [app('A'), app('B')]

test('startingEntries', () => {
  assert.deepEqual(startingEntries(null, null, [a]), [a]) // first run: keep what we have
  assert.deepEqual(startingEntries('clean', null, [a]), [a]) // file deleted: recreate it
  assert.deepEqual(startingEntries('clean', [b], [a]), [b]) // normal start: file wins
  assert.deepEqual(startingEntries('clean', [], [a]), []) // everything was deleted
  assert.deepEqual(startingEntries('dirty', [b], [a]), [a]) // last save failed: ours is newer
  assert.deepEqual(startingEntries(null, [b], [a, b]), [b, a]) // new install finds a file: keep both
})
