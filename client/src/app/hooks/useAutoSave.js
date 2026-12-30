import { useEffect, useState } from 'react';
import { saveNote } from '../notesApi.mjs';
import { createSaveQueue } from './saveQueue.mjs';

export default function useAutoSave(setNotes, activeId) {
  const [queues] = useState(() => new Map());

  function publish(id, draft, saveStatus) {
    setNotes((notes) => notes.map((note) =>
      note._id === id ? { ...note, ...draft, saveStatus } : note,
    ));
  }

  function edit(note, patch) {
    if (!queues.has(note._id)) {
      queues.set(note._id, createSaveQueue(note, saveNote, publish));
    }
    queues.get(note._id).edit(patch);
  }

  useEffect(() => {
    for (const queue of queues.values()) queue.resume();
    function warn(event) {
      if (![...queues.values()].some((queue) => queue.isDirty())) return;
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener('beforeunload', warn);
    return () => {
      window.removeEventListener('beforeunload', warn);
      for (const queue of queues.values()) {
        queue.flush();
        queue.pause();
      }
    };
  }, [queues]);

  useEffect(() => {
    return () => queues.get(activeId)?.flush();
  }, [activeId, queues]);

  async function remove(id, deleteNote) {
    const queue = queues.get(id);
    // Let a PUT finish before DELETE. Restore a pending draft if DELETE fails.
    await queue?.pause();
    try {
      await deleteNote(id);
      queues.delete(id);
    } catch (error) {
      queue?.resume();
      throw error;
    }
  }

  return {
    edit,
    flush: () => queues.get(activeId)?.flush(),
    retry: () => queues.get(activeId)?.retry(),
    remove,
  };
}
