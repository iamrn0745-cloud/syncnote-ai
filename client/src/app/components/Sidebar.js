import NoteRow from './NoteRow';

export default function Sidebar({
  notes,
  activeNoteId,
  isSidebarCollapsed,
  setIsSidebarCollapsed,
  isCreating,
  isDeleting,
  isLoading,
  setActiveNote,
  handleCreateNote,
  handleDeleteNote,
}) {
  return (
    <>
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
            aria-label={
              isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'
            }
            aria-expanded={!isSidebarCollapsed}
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d={isSidebarCollapsed ? 'M9 5l7 7-7 7' : 'M15 19l-7-7 7-7'}
              />
            </svg>
          </button>
        </div>

        <div
          className={`px-3 py-3 ${isSidebarCollapsed ? 'px-2' : ''} animate-fade-in`}
        >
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
            <svg
              className="w-5 h-5 flex-shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            {!isSidebarCollapsed && (
              <span className="text-balance">New Note</span>
            )}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-2 py-2">
          {isLoading ? (
            <div className="space-y-2" aria-busy="true">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className="h-14 animate-pulse-soft rounded-xl bg-neutral-200 dark:bg-neutral-800"
                />
              ))}
            </div>
          ) : notes.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-neutral-400 dark:text-neutral-600 px-4">
              <svg
                className="w-12 h-12 mb-3 opacity-50"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
              {!isSidebarCollapsed && (
                <p className="text-sm text-center text-balance">
                  No notes yet. Click{' '}
                  <kbd className="px-1.5 py-0.5 bg-neutral-100 dark:bg-neutral-800 rounded text-xs font-mono">
                    New Note
                  </kbd>{' '}
                  or press{' '}
                  <kbd className="px-1.5 py-0.5 bg-neutral-100 dark:bg-neutral-800 rounded text-xs font-mono">
                    Cmd+N
                  </kbd>{' '}
                  to start.
                </p>
              )}
            </div>
          ) : (
            <ul className="space-y-1" role="list" aria-label="Notes">
              {notes.map((note, index) => (
                <NoteRow
                  key={note._id}
                  note={note}
                  index={index}
                  activeNoteId={activeNoteId}
                  isSidebarCollapsed={isSidebarCollapsed}
                  isDeleting={isDeleting}
                  setActiveNote={setActiveNote}
                  handleDeleteNote={handleDeleteNote}
                />
              ))}
            </ul>
          )}
        </div>

        {!isSidebarCollapsed && (
          <div className="p-3 border-t border-neutral-200 dark:border-neutral-800 animate-fade-in">
            <p className="text-xs text-neutral-500 dark:text-neutral-400 text-center">
              <kbd className="px-1.5 py-0.5 bg-neutral-100 dark:bg-neutral-800 rounded font-mono">
                Cmd+B
              </kbd>{' '}
              toggle sidebar &bull;{' '}
              <kbd className="px-1.5 py-0.5 bg-neutral-100 dark:bg-neutral-800 rounded font-mono">
                Esc
              </kbd>{' '}
              collapse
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
    </>
  );
}
