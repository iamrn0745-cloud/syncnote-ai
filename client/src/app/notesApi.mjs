export const API_BASE = `${(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(/\/+$/, '')}/api/notes`;

export async function saveNote(id, draft) {
  const response = await fetch(`${API_BASE}/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(draft),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) {
    const error = new Error('Note update failed');
    error.status = response.status;
    throw error;
  }
  const saved = await response.json();
  if (saved._id !== id || saved.title !== draft.title || saved.content !== draft.content) {
    throw new Error('Unexpected note acknowledgement');
  }
}
