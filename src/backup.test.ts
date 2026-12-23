import { test } from 'node:test'
import assert from 'node:assert/strict'
import { newEntries, parseBackup, toJson } from './backup.ts'

const row = {
  company: 'Acme',
  title: 'Dev',
  jobTypes: ['Remote'],
  locations: [],
  status: 'Applied' as const,
  dateApplied: '2026-12-01',
  url: 'https://example.com',
  notes: 'Recruiter: Sam\nFollow up Friday',
}

test('parseBackup keeps the fields and drops the old id', () => {
  assert.deepEqual(parseBackup(JSON.stringify([{ id: 7, ...row }])), [row])
  assert.deepEqual(JSON.parse(toJson([{ id: 7, ...row } as typeof row])), [row])
})

test('parseBackup rejects bad files', () => {
  for (const bad of ['nope', '{}', '[null]', JSON.stringify([row, { ...row, status: 'Hired' }]), JSON.stringify([{ ...row, jobTypes: 'Remote' }])])
    assert.throws(() => parseBackup(bad))
})

test('newEntries skips saved applications even if their status changed', () => {
  const other = { ...row, title: 'Lead' }
  assert.deepEqual(newEntries([row, other], [{ ...row, status: 'Interview' }]), [other])
})
