import test from 'node:test';
import assert from 'node:assert/strict';
import { parsePreferences, defaults, appearance, writing, preferenceStyles } from '../src/app/preferences.mjs';
import { makeExport } from '../src/app/exports.mjs';

test('missing, corrupted and invalid fields fall back to defaults', () => {
  for (const input of [null, 'invalid', 'null', '[]', '{"fontSize":23,"glass":105,"theme":"blue","saves":"yes"}']) {
    assert.deepEqual(parsePreferences(input), defaults);
  }
});

test('valid choices survive a round trip and arbitrary fields are discarded', () => {
  const custom = { ...defaults, glass: 0, theme: 'System', fontSize: 22, covers: false, saves: true };
  assert.deepEqual(parsePreferences(JSON.stringify({ ...custom, extra: 1 })), custom);
  assert.equal(parsePreferences('{"fontSize":13,"font":"Serif"}').font, 'Serif');
});

test('appearance and writing reset leaves alerts unchanged', () => {
  const saved = { ...defaults, saves: true, covers: false, font: 'Serif' };
  assert.deepEqual({ ...saved, ...appearance, ...writing }, { ...defaults, saves: true });
});

test('theme uses a contrasting accent and applies typography and glass values', () => {
  const custom = { ...defaults, accent: 'Amber', width: 'Wide', glass: 100, fontSize: 14 };
  const dark = preferenceStyles(custom, false);
  assert.notEqual(dark['--mint'], preferenceStyles(custom, true)['--mint']);
  assert.equal(dark['--measure'], '860px');
  assert.equal(dark['--glass-blur'], '40px');
  assert.equal(dark['--writing-size'], '14px');
});

const note = { _id: '1', title: 'My draft', content: '## Section\n**Fresh** edits', saveStatus: 'unsaved', config: 'excluded' };

test('JSON exports only note fields, including unsaved changes', () => {
  const result = JSON.parse(makeExport('json', [note, { ...note, _id: '2' }]).text);
  assert.equal(result.length, 2);
  assert.deepEqual(result[0], { _id: '1', title: note.title, content: note.content });
});

test('Markdown preserves formatting and plain text removes toolbar markup', () => {
  assert.equal(makeExport('md', [], note).text, '# My draft\n\n' + note.content);
  assert.equal(makeExport('txt', [], note).text, 'My draft\n\nSection\nFresh edits');
  assert.equal(makeExport('md', [], { ...note, title: '../draft' }).filename, 'draft.md');
});
