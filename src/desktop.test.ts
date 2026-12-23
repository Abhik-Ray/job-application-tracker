import { test } from 'node:test'
import assert from 'node:assert/strict'
import { notesText } from './desktop.ts'

test('notesText', () => {
  assert.equal(
    notesText('<p><strong>New</strong> stuff &amp; more</p>\n<ul>\n<li>Notes</li>\n<li>Settings <code>&lt;tab&gt;</code></li>\n</ul><script>alert(1)</script>'),
    'New stuff & more\n• Notes\n• Settings <tab>\n\nalert(1)',
  )
  assert.equal(notesText(''), '')
})
