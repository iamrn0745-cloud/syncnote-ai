'use client';

import { useState, useEffect, useRef } from 'react';

const API_BASE = 'http://localhost:5000/api/notes';

const wrapSelection = (el, before, after) => {
  const val = el.value;
  const start = el.selectionStart || 0;
  const end = el.selectionEnd || 0;
  el.value = val.slice(0, start) + before + val.slice(start, end) + after + val.slice(end);
  el.setSelectionRange(start + before.length, end + before.length);
};

export default function Workspace() {
  const [notes, setNotes] = useState([]);
  const [activeNoteId, setActiveNoteId] = useState(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const titleRef = useRef(null);
  const contentRef = useRef(null);

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      const res = await fetch(API_BASE);
      if (!res.ok) throw new Error('Failed to fetch notes');
      const data = await res.json();
      setNotes(data);
      if (data.length > 0 && !activeNoteId) {
        setActiveNote(data[0]);
      }
    } catch (err) {
      console.error('Fetch notes error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const setActiveNote = (note) => {
    setActiveNoteId(note._id);
    setTitle(note.title || 'Untitled Note');
    setContent(note.content || '');
    setHasUnsavedChanges(false);
  };

  const handleCreateNote = async () => {
    setIsCreating(true);
    try {
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'Untitled Note', content: '' }),
      });
      if (!res.ok) throw new Error('Failed to create note');
      const newNote = await res.json();
      setNotes((prev) => [newNote, ...prev]);
      setActiveNote(newNote);
      setIsSidebarCollapsed(false);
      setTimeout(() => titleRef.current?.focus(), 50);
    } catch (err) {
      console.error('Create note error:', err);
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteNote = async (id, e) => {
    e.stopPropagation();
    setIsDeleting(id);
    try {
      const res = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete note');
      setNotes((prev) => prev.filter((n) => n._id !== id));
      if (activeNoteId === id) {
        const remaining = notes.filter((n) => n._id !== id);
        if (remaining.length > 0) {
          setActiveNote(remaining[0]);
        } else {
          setActiveNoteId(null);
          setTitle('');
          setContent('');
        }
      }
    } catch (err) {
      console.error('Delete note error:', err);
    } finally {
      setIsDeleting(null);
    }
  };

  const handleTitleChange = (e) => {
    const newTitle = e.target.value || 'Untitled Note';
    setTitle(newTitle);
    setHasUnsavedChanges(true);
    clearTimeout(titleRef.current?.dataset.saveTimer);
    titleRef.current.dataset.saveTimer = setTimeout(() => saveActiveNote(newTitle, content), 800);
  };

  const handleContentChange = (e) => {
    const newContent = e.target.value;
    setContent(newContent);
    setHasUnsavedChanges(true);
    clearTimeout(contentRef.current?.dataset.saveTimer);
    contentRef.current.dataset.saveTimer = setTimeout(() => saveActiveNote(title, newContent), 800);
  };

  const saveActiveNote = async (newTitle, newContent) => {
    if (!activeNoteId) return;
    try {
      const res = await fetch(`${API_BASE}/${activeNoteId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTitle, content: newContent }),
      });
      if (!res.ok) throw new Error('Failed to save note');
      const updated = await res.json();
      setNotes((prev) => prev.map((n) => (n._id === activeNoteId ? updated : n)));
      setHasUnsavedChanges(false);
    } catch (err) {
      console.error('Save note error:', err);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'n') {
        e.preventDefault();
        handleCreateNote();
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'b') {
        e.preventDefault();
        setIsSidebarCollapsed((prev) => !prev);
      }
      if (e.key === 'Escape' && !isSidebarCollapsed) {
        setIsSidebarCollapsed(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSidebarCollapsed]);

  const activeNote = notes.find((n) => n._id === activeNoteId);

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 transition-colors duration-200">
      <style jsx global>{`
        * { scrollbar-width: thin; scrollbar-color: theme('colors.neutral.300') transparent; }
        *::-webkit-scrollbar { width: 6px; height: 6px; }
        *::-webkit-scrollbar-track { background: transparent; }
        *::-webkit-scrollbar-thumb { background: theme('colors.neutral.300'); border-radius: 3px; border: 2px solid transparent; background-clip: content-box; }
        *::-webkit-scrollbar-thumb:hover { background: theme('colors.neutral.400'); }
        .dark *::-webkit-scrollbar-thumb { background: theme('colors.neutral.600'); }
        .dark *::-webkit-scrollbar-thumb:hover { background: theme('colors.neutral.500'); }
        @keyframes slideIn { from { opacity: 0; transform: translateX(-8px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes pulseSoft { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
        .animate-slide-in { animation: slideIn 0.25s ease-out forwards; }
        .animate-fade-in { animation: fadeIn 0.2s ease-out forwards; }
        .animate-pulse-soft { animation: pulseSoft 1.5s ease-in-out infinite; }
        .focus-ring:focus-visible { outline: none; box-shadow: 0 0 0 2px theme('colors.blue.500'), 0 0 0 4px theme('colors.white'); }
        .dark .focus-ring:focus-visible { box-shadow: 0 0 0 2px theme('colors.blue.500'), 0 0 0 4px theme('colors.neutral.900'); }
        .text-balance { text-wrap: balance; }
      `}</style>

      <aside
        className={`
          fixed inset-y-0 left-0 z-40 w-72 bg-white dark:bg-neutral-900 border-r border-neutral-200 dark:border-neutral-800
          flex flex-col transition-all duration-300 ease-out
          ${isSidebarCollapsed ? 'w-16 -translate-x-full lg:w-16 lg:translate-x-0' : 'translate-x-0'}
        `}
        aria-label="Notes sidebar"
      >
        <div className="flex items-center justify-between h-16 px-4 border-b border-neutral-200 dark:border-neutral-800 shrink-0">
          {!isSidebarCollapsed && (
            <h1 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100 tracking-tight animate-slide-in">
              SyncNote
            </h1>
          )}
          <button
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="p-2 rounded-lg text-neutral-500 hover:text-neutral-700 dark:text-neutral-400 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors focus-ring"
            aria-label={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!isSidebarCollapsed}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={isSidebarCollapsed ? 'M9 5l7 7-7 7' : 'M15 19l-7-7 7-7'} />
            </svg>
          </button>
        </div>

        <div className={`px-3 py-3 ${isSidebarCollapsed ? 'px-2' : ''} animate-fade-in`}>
          <button
            onClick={handleCreateNote}
            disabled={isCreating}
            className={`
              w-full flex items-center gap-3 px-3 py-2.5 rounded-xl
              bg-blue-600 text-white font-medium text-sm
              hover:bg-blue-500 active:bg-blue-700
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-all duration-150 ease-out
              focus-ring
              ${isSidebarCollapsed ? 'justify-center px-2' : ''}
            `}
            aria-label="Create new note"
          >
            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            {!isSidebarCollapsed && <span className="text-balance">New Note</span>}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-2 py-2">
          {isLoading ? (
            <div className="space-y-2" aria-busy="true">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-14 animate-pulse-soft rounded-xl bg-neutral-200 dark:bg-neutral-800" />
              ))}
            </div>
          ) : notes.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-neutral-400 dark:text-neutral-600 px-4">
              <svg className="w-12 h-12 mb-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              {!isSidebarCollapsed && (
                <p className="text-sm text-center text-balance">
                  No notes yet. Click <kbd className="px-1.5 py-0.5 bg-neutral-100 dark:bg-neutral-800 rounded text-xs font-mono">New Note</kbd> or press <kbd className="px-1.5 py-0.5 bg-neutral-100 dark:bg-neutral-800 rounded text-xs font-mono">Cmd+N</kbd> to start.
                </p>
              )}
            </div>
          ) : (
            <ul className="space-y-1" role="list" aria-label="Notes">
              {notes.map((note, index) => (
                <li key={note._id} className="group" style={{ animationDelay: `${index * 30}ms` }}>
                  {/* Row is a div with role=button: inner delete is a real <button>, invalid inside <button> */}
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setActiveNote(note)}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActiveNote(note); } }}
                    className={`
                      w-full flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer
                      text-left transition-all duration-150 ease-out
                      focus-ring
                      ${activeNoteId === note._id
                        ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300'
                        : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                      }
                      ${isSidebarCollapsed ? 'justify-center px-2' : ''}
                    `}
                    aria-current={activeNoteId === note._id ? 'true' : 'false'}
                    aria-label={note.title || 'Untitled Note'}
                    title={isSidebarCollapsed ? (note.title || 'Untitled Note') : ''}
                  >
                    <svg className="w-5 h-5 flex-shrink-0 text-neutral-400 dark:text-neutral-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    {!isSidebarCollapsed && (
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate text-sm">{note.title || 'Untitled Note'}</p>
                        <p className="text-xs truncate text-neutral-500 dark:text-neutral-400 mt-0.5">
                          {note.content ? note.content.slice(0, 60) + (note.content.length > 60 ? '…' : '') : 'Empty note'}
                        </p>
                      </div>
                    )}
                    {!isSidebarCollapsed && !isDeleting && (
                      <button
                        onClick={(e) => handleDeleteNote(note._id, e)}
                        className="p-1.5 rounded-lg text-neutral-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100 focus-ring flex-shrink-0"
                        aria-label={'Delete "' + (note.title || 'Untitled Note') + '"'}
                        disabled={isDeleting === note._id}
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    )}
                    {isDeleting === note._id && (
                      <div className="w-5 h-5 flex items-center justify-center flex-shrink-0">
                        <svg className="w-4 h-4 text-neutral-400 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {!isSidebarCollapsed && (
          <div className="p-3 border-t border-neutral-200 dark:border-neutral-800 animate-fade-in">
            <p className="text-xs text-neutral-500 dark:text-neutral-400 text-center">
              <kbd className="px-1.5 py-0.5 bg-neutral-100 dark:bg-neutral-800 rounded font-mono">Cmd+B</kbd> toggle sidebar &bull; <kbd className="px-1.5 py-0.5 bg-neutral-100 dark:bg-neutral-800 rounded font-mono">Esc</kbd> collapse
            </p>
          </div>
        )}
      </aside>

      {!isSidebarCollapsed && (
        <div
          className="fixed inset-0 z-30 bg-black/30 lg:hidden animate-fade-in"
          onClick={() => setIsSidebarCollapsed(true)}
          aria-hidden="true"
        />
      )}

      <main className={`
        flex-1 lg:ml-72 min-h-screen
        flex flex-col transition-all duration-300 ease-out
        ${isSidebarCollapsed ? 'lg:ml-16' : ''}
      `}>
        <header className="h-16 px-6 border-b border-neutral-200 dark:border-neutral-800 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-sm sticky top-0 z-10 shrink-0">
          <div className="h-full flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setIsSidebarCollapsed(false)}
                className="lg:hidden p-2 rounded-lg text-neutral-500 hover:text-neutral-700 dark:text-neutral-400 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors focus-ring"
                aria-label="Open sidebar"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              {!activeNoteId && (
                <span className="text-sm font-medium text-neutral-500 dark:text-neutral-400">No note selected</span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {hasUnsavedChanges && (
                <span className="text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1 animate-pulse-soft">
                  <span className="w-1.5 h-1.5 rounded-full bg-current" />
                  Saving...
                </span>
              )}
              {!hasUnsavedChanges && activeNoteId && (
                <span className="text-xs text-green-600 dark:text-green-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-current" />
                  Saved
                </span>
              )}
            </div>
          </div>
        </header>

        <div className="flex-1 flex flex-col overflow-hidden">
          {activeNoteId ? (
            <>
              <div className="px-6 py-4 border-b border-neutral-200 dark:border-neutral-800 bg-white/50 dark:bg-neutral-900/50 shrink-0">
                <input
                  ref={titleRef}
                  type="text"
                  value={title}
                  onChange={handleTitleChange}
                  placeholder="Untitled Note"
                  className="w-full bg-transparent border-none outline-none text-3xl font-semibold text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:ring-0 transition-colors duration-150"
                  aria-label="Note title"
                  autoComplete="off"
                  spellCheck="false"
                />
              </div>

              <div className="flex-1 overflow-y-auto p-6 lg:p-10">
                <textarea
                  ref={contentRef}
                  value={content}
                  onChange={handleContentChange}
                  placeholder="Start writing..."
                  className="w-full max-w-3xl mx-auto h-full min-h-[400px] bg-transparent border-none outline-none resize-none text-base leading-relaxed text-neutral-800 dark:text-neutral-200 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 font-sans focus:ring-0 selection:bg-blue-500/20"
                  aria-label="Note content"
                  spellCheck="true"
                  style={{ fontSize: '1rem', lineHeight: '1.75' }}
                />
              </div>

              {/* Formatting toolbar */}
              <div className="px-6 lg:px-10 py-3 border-t border-neutral-200 dark:border-neutral-800 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-sm shrink-0">
                <div className="flex items-center gap-1 max-w-3xl mx-auto">
                  <button
                    type="button"
                    onClick={() => {
                      const raw = contentRef.current.value;
                      const s = contentRef.current.selectionStart;
                      const e = contentRef.current.selectionEnd;
                      const selected = raw.slice(s, e);
                      setContent(raw.slice(0, s) + '**' + selected + '**' + raw.slice(e));
                      contentRef.current.value = raw.slice(0, s) + '**' + selected + '**' + raw.slice(e);
                      contentRef.current.setSelectionRange(s + 2, e + 2);
                    }}
                    className="px-3 py-1.5 rounded-lg text-sm font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors focus-ring"
                  >
                    Bold
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const raw = contentRef.current.value;
                      const s = contentRef.current.selectionStart;
                      const newRaw = raw.slice(0, s) + '# ' + raw.slice(s);
                      setContent(newRaw);
                      contentRef.current.value = newRaw;
                      contentRef.current.setSelectionRange(s + 2, s + 2);
                    }}
                    className="px-3 py-1.5 rounded-lg text-sm font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors focus-ring"
                  >
                    H1
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const raw = contentRef.current.value;
                      const s = contentRef.current.selectionStart;
                      const newRaw = raw.slice(0, s) + '## ' + raw.slice(s);
                      setContent(newRaw);
                      contentRef.current.value = newRaw;
                      contentRef.current.setSelectionRange(s + 3, s + 3);
                    }}
                    className="px-3 py-1.5 rounded-lg text-sm font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors focus-ring"
                  >
                    H2
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
              <svg className="w-24 h-24 text-neutral-200 dark:text-neutral-800 mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              <h2 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100 mb-2">No note selected</h2>
              <p className="text-neutral-500 dark:text-neutral-400 mb-6 max-w-sm">
                Select a note from the sidebar or create a new one to start writing.
              </p>
              <button
                onClick={handleCreateNote}
                disabled={isCreating}
                className="px-6 py-3 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-500 active:bg-blue-700 disabled:opacity-50 transition-colors focus-ring"
              >
                {isCreating ? 'Creating...' : 'Create Your First Note'}
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}