import test from 'node:test';
import assert from 'node:assert/strict';
import { setImmediate } from 'node:timers/promises';
import { createSaveQueue } from '../src/app/hooks/saveQueue.mjs';
import { saveNote } from '../src/app/notesApi.mjs';

function setup(t, respond = () => {}) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const writes = [];
  const views = {};
  function queue(_id) {
    return createSaveQueue({ _id, title: 'Start', content: '' }, (id, draft) => {
      writes.push({ id, ...draft });
      return respond(writes.length);
    }, (id, draft, status) => {
      views[id] = { ...draft, status };
    });
  }
  async function tick(ms = 0) {
    t.mock.timers.tick(ms);
    await setImmediate();
  }
  return { a: queue('a'), b: queue('b'), views, writes, tick };
}

test('coalesces typing across both fields for 600 ms after the last edit', async (t) => {
  const { a, writes, tick, views } = setup(t);
  a.edit({ content: 'h' });
  await tick(400);
  a.edit({ title: 'Title' });
  a.edit({ content: 'hello' });
  await tick(599);
  assert.equal(writes.length, 0);
  assert.equal(views.a.status, 'unsaved');
  await tick(1);
  assert.deepEqual(writes, [{ id: 'a', title: 'Title', content: 'hello' }]);
  assert.equal(views.a.status, 'saved');
});

test('skips unchanged drafts, undo before debounce and repeated flushes', async (t) => {
  const { a, writes, tick } = setup(t);
  a.edit({ title: 'Start' });
  a.edit({ content: 'temporary' });
  a.edit({ content: '' });
  a.flush();
  await tick(600);
  assert.equal(writes.length, 0);
  a.edit({ title: 'Final' });
  a.flush();
  a.flush();
  await tick();
  a.edit({ title: 'Final' });
  await tick(600);
  assert.equal(writes.length, 1);
});

test('switching flushes by ID and a slow response cannot acknowledge newer edits', async (t) => {
  const slow = Promise.withResolvers();
  const { a, b, writes, views, tick } = setup(t, (n) => n === 1 ? slow.promise : undefined);
  a.edit({ content: 'first' });
  a.flush();
  await tick();
  assert.equal(views.a.status, 'saving');
  b.edit({ title: 'other' });
  b.flush();
  a.edit({ title: 'latest' });
  a.edit({ content: 'second' });
  await tick(700);
  assert.equal(writes.length, 2);
  assert.equal(views.b.status, 'saved');
  assert.equal(views.a.status, 'unsaved');
  slow.resolve();
  await tick();
  assert.deepEqual(writes[2], { id: 'a', title: 'latest', content: 'second' });
  assert.equal(views.a.status, 'saved');
  assert.equal(views.b.title, 'other');
});

test('reverting while a request is in flight still restores the original on the server', async (t) => {
  const slow = Promise.withResolvers();
  const { a, writes, tick } = setup(t, () => slow.promise);
  a.edit({ title: 'temporary' });
  await tick(600);
  a.edit({ title: 'Start' });
  slow.resolve();
  await tick();
  assert.equal(a.isDirty(), true);
  await tick(600);
  assert.equal(writes[1].title, 'Start');
});

test('delete cancels debounce, waits for a pending write and prevents queued writes', async (t) => {
  const slow = Promise.withResolvers();
  const { a, b, writes, tick } = setup(t, () => slow.promise);
  b.edit({ title: 'cancel' });
  b.pause();
  a.edit({ content: 'sent' });
  await tick(600);
  a.edit({ content: 'queued' });
  const pending = a.pause();
  assert.ok(pending);
  slow.resolve();
  await pending;
  await tick(5000);
  assert.equal(writes.length, 1);
});

test('a failed deletion resumes the pending draft', async (t) => {
  const { a, writes, tick } = setup(t);
  a.edit({ content: 'keep' });
  a.pause();
  a.resume();
  await tick();
  assert.equal(writes[0].content, 'keep');
});

test('a temporary network failure recovers, newer edits replace the scheduled retry', async (t) => {
  const { a, writes, tick } = setup(t, (n) => {
    if (n === 1) throw new TypeError('offline');
  });
  a.edit({ title: 'first' });
  await tick(600);
  a.edit({ title: 'new' });
  await tick(500);
  assert.equal(writes.length, 1);
  await tick(100);
  assert.equal(writes[1].title, 'new');
  assert.equal(a.isDirty(), false);
});

test('503 retries are bounded and manual retry keeps the draft', async (t) => {
  const { a, writes, tick, views } = setup(t, (n) => {
    if (n <= 4) throw Object.assign(new Error(), { status: 503 });
  });
  a.edit({ content: 'keep me' });
  for (const delay of [600, 500, 1000, 2000]) {
    const count = writes.length;
    await tick(delay - 1);
    assert.equal(writes.length, count);
    await tick(1);
    assert.equal(writes.length, count + 1);
  }
  a.flush();
  await tick(60000);
  assert.equal(writes.length, 4);
  assert.equal(views.a.status, 'failed');
  a.retry();
  await tick();
  assert.equal(writes[4].content, 'keep me');
  assert.equal(views.a.status, 'saved');
});

test('404 failures stop immediately', async (t) => {
  const { a, writes, views, tick } = setup(t, () => {
    throw Object.assign(new Error(), { status: 404 });
  });
  a.edit({ title: 'draft' });
  await tick(600);
  await tick(30000);
  assert.equal(writes.length, 1);
  assert.equal(views.a.status, 'failed');
});

test('the API must acknowledge the correct ID and exact snapshot', async (t) => {
  const draft = { title: 'Test', content: 'body' };
  let reply = { _id: 'b', ...draft };
  t.mock.method(globalThis, 'fetch', async () => Response.json(reply));
  await assert.rejects(saveNote('a', draft), /acknowledgement/);
  reply = { _id: 'a', ...draft, content: 'stale' };
  await assert.rejects(saveNote('a', draft), /acknowledgement/);
  reply = { _id: 'a', ...draft };
  await saveNote('a', draft);
});
