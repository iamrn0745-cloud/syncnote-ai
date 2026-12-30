# Workspace autosave

The workspace keeps the latest drafts in the notes list. Each edited note
has its own queue in `useAutoSave`. Send partial edits through `edit(note,
patch)` and pass content as a string, including for toolbar actions. A future
editor can serialize its document to a string at this boundary.

Each queue waits 600 ms after the last edit and sends a complete title and
content snapshot. Switching notes or starting a new note flushes pending
edits without waiting for the network. A second write for the same ID waits
for the first request to settle. A successful PUT must return the expected
ID, title and content. While newer edits exist, the old response cannot
mark them saved.

Network errors, timeouts, HTTP 408, 429 and 5xx responses get up to three
retries after 500 ms, 1 s and 2 s. Each PUT has a 15 s timeout. A new edit
or manual retry starts a fresh budget. Reopen a failed note to retry it.
Deleting pauses its queue and waits for any pending request to settle.
If deletion fails, the queue resumes with the draft intact.

## Limits

- Drafts live in the current tab. The browser can warn before navigation
  but cannot guarantee a prompt or finish a request during shutdown.
  Closing, crashing or reloading before acknowledgement can lose edits.
- Serialization applies within one workspace. Other tabs and devices
  can still overwrite each other. A timed-out PUT might also finish on
  the server after a newer request. To detect stale writes, the backend
  would need to check a document revision atomically on update and reject
  conflicts. The client would then need to reconcile competing drafts.
  Simultaneous collaborative edits also need a merge strategy.

## Regression checks

From `client`, run `node --test tests/autosave.test.mjs` with Node 26.
Tests use a simulated clock and mocked writes without connecting to MongoDB.
