import { FileText, LoaderCircle, Trash2 } from 'lucide-react';
import { useState } from 'react';

function relativeTime(timestamp, now) {
  const minutes = Math.floor((now - timestamp) / 60000);
  if (minutes < 1) return 'now';
  if (minutes < 60) return minutes + 'm';
  if (minutes < 1440) return Math.floor(minutes / 60) + 'h';
  if (minutes < 10080) return Math.floor(minutes / 1440) + 'd';
  return new Date(timestamp).toLocaleDateString('en', { month: 'short', day: 'numeric' });
}

function Timestamp({ updatedAt, savedLocally, now }) {
  const [timestamp] = useState(() => savedLocally ? Date.now() : Date.parse(updatedAt));
  if (!Number.isFinite(timestamp)) return null;
  const date = new Date(timestamp);
  return <time dateTime={date.toISOString()} title={date.toLocaleString()}>{relativeTime(timestamp, now)}</time>;
}

export default function NoteRow({ note, now, selected, isDeleting, setActiveNote, handleDeleteNote }) {
  const title = note.title || 'Untitled Note';
  const deleting = isDeleting === note._id;
  return (
    <li className={selected ? 'note-row selected' : 'note-row'}>
      <button className="select-note" onClick={() => setActiveNote(note)}
        aria-label={title} aria-current={selected ? 'true' : undefined}>
        <FileText size={16} />
        <span className="truncate note-name">{title}</span>
        <span className="note-time">
          {note.saveStatus === 'failed' ? <span className="failed">Failed</span> :
            <Timestamp key={note.saveStatus} updatedAt={note.updatedAt || note.createdAt}
              savedLocally={!!note.saveStatus} now={now} />}
        </span>
        <span className="truncate preview">{note.content?.trim().slice(0, 100) || 'Empty note'}</span>
      </button>
      <button className="delete-note icon-button" onClick={() => handleDeleteNote(note._id)}
        disabled={!!isDeleting} aria-label={'Delete "' + title + '"'} title="Delete note">
        {deleting ? <LoaderCircle className="spin" /> : <Trash2 />}
      </button>
    </li>
  );
}
