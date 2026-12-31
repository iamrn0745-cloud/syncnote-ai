import { useEffect, useState } from 'react';
import { Layers, PanelLeftClose, Plus, LoaderCircle, Settings, X } from 'lucide-react';
import NoteRow from './NoteRow';

export default function Sidebar({
  notes, activeNoteId, open, mobile, closeRef, toggleSidebar,
  isCreating, isDeleting, isLoading, loadFailed, retryLoad,
  setActiveNote, handleCreateNote, handleDeleteNote, onSettings,
}) {
  const [now, setNow] = useState(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const initial = setTimeout(tick, 0);
    const timer = setInterval(tick, 30000);
    return () => {
      clearTimeout(initial);
      clearInterval(timer);
    };
  }, []);

  function keepFocus(event) {
    if (!mobile || event.key !== 'Tab') return;
    const buttons = event.currentTarget.querySelectorAll('button:enabled');
    const first = buttons[0];
    const last = buttons[buttons.length - 1];
    if (event.shiftKey && event.target === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && event.target === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <aside id="notes-panel" className="sidebar" inert={!open}
      aria-label="Notes sidebar" aria-modal={mobile && open || undefined}
      role={mobile ? 'dialog' : undefined} onKeyDown={keepFocus}>
      <div className="sidebar-glass">
        <div className="brand">
          <Layers size={25} className="brand-mark" />
          SyncNote <span className="ai-badge">AI</span>
          <button className="icon-button ml-auto" ref={closeRef} onClick={toggleSidebar}
            aria-label="Collapse sidebar" title="Collapse sidebar (Ctrl+B)">
            {mobile ? <X /> : <PanelLeftClose />}
          </button>
        </div>
        <button className="new-note" onClick={handleCreateNote} disabled={isCreating}>
          {isCreating ? <LoaderCircle className="spin" /> : <Plus />} New Note
        </button>
        <div className="list-heading">
          Notes {!isLoading && !loadFailed && <span>{notes.length}</span>}
        </div>
        <div className="notes-scroll" aria-busy={isLoading}>
          {isLoading ? (
            <div aria-label="Loading notes" role="status">
              {[1, 2, 3, 4].map((id) => <div key={id} className="skeleton" />)}
            </div>
          ) : loadFailed ? (
            <p className="sidebar-message">Unable to load notes. <button onClick={retryLoad}>Retry</button></p>
          ) : notes.length === 0 ? (
            <p className="sidebar-message">No notes yet</p>
          ) : (
            <ul>
              {notes.map((note) => (
                <NoteRow key={note._id} note={note} now={now}
                  selected={note._id === activeNoteId} isDeleting={isDeleting}
                  setActiveNote={setActiveNote} handleDeleteNote={handleDeleteNote} />
              ))}
            </ul>
          )}
        </div>
        <div className="sidebar-footer">
          <button className="settings-trigger" aria-label="Settings" aria-haspopup="dialog" onClick={onSettings}>
            <Settings size={17} /> Settings <kbd aria-hidden="true">Ctrl ,</kbd>
          </button>
        </div>
      </div>
    </aside>
  );
}
