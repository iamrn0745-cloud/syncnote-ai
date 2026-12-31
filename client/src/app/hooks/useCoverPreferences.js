import { useState } from 'react';
import { covers } from '../covers';

const keyFor = (id) => 'syncnote:cover:v1:' + id;
const defaults = { id: covers[0].id, playing: false };
const fallback = new Map();

function read(id) {
  if (fallback.has(id)) return fallback.get(id);
  try {
    const value = JSON.parse(localStorage.getItem(keyFor(id)));
    if (value?.id === null) return { id: null, playing: false };
    if (covers.some((cover) => cover.id === value?.id)) {
      return { id: value.id, playing: value.playing === true };
    }
  } catch {
    // Storage can be blocked or contain invalid JSON.
  }
  return defaults;
}

export function clearCoverPreferences(id) {
  fallback.delete(id);
  try {
    localStorage.removeItem(keyFor(id));
  } catch {
    // The in-memory preference has already been removed.
  }
}

// The workspace mounts a fresh, keyed paper after fetching each note client-side.
export default function useCoverPreferences(noteId) {
  const [preferences, setPreferences] = useState(() => read(noteId));

  function update(cover, playing = preferences.playing) {
    const next = { id: cover?.id ?? null, playing: !!cover && playing };
    setPreferences(next);
    try {
      localStorage.setItem(keyFor(noteId), JSON.stringify(next));
      fallback.delete(noteId);
    } catch {
      fallback.set(noteId, next);
    }
  }

  return {
    cover: covers.find((item) => item.id === preferences.id),
    playing: preferences.playing,
    update,
  };
}
