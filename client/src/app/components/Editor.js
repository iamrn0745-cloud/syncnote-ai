import FormattingToolbar from './FormattingToolbar';

export default function Editor({
  isSidebarCollapsed,
  setIsSidebarCollapsed,
  activeNoteId,
  saveStatus,
  onRetry,
  deleting,
  titleRef,
  contentRef,
  title,
  content,
  handleTitleChange,
  handleContentChange,
  handleCreateNote,
  isCreating,
}) {
  return (
    <main
      className={`
        flex-1 lg:ml-72 min-h-screen
        flex flex-col transition-all duration-300 ease-out
        ${isSidebarCollapsed ? 'lg:ml-16' : ''}
      `}
    >
      <style jsx global>{`
        .focus-ring:focus-visible {
          outline: none;
          box-shadow: 0 0 0 2px theme('colors.blue.500'), 0 0 0 4px theme('colors.white');
        }
        .dark .focus-ring:focus-visible {
          box-shadow: 0 0 0 2px theme('colors.blue.500'), 0 0 0 4px theme('colors.neutral.900');
        }
        @keyframes pulseSoft {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        .animate-pulse-soft {
          animation: pulseSoft 1.5s ease-in-out infinite;
        }
      `}</style>
      <header className="h-16 px-6 border-b border-neutral-200 dark:border-neutral-800 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-sm sticky top-0 z-10 shrink-0">
        <div className="h-full flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsSidebarCollapsed(false)}
              className="lg:hidden p-2 rounded-lg text-neutral-500 hover:text-neutral-700 dark:text-neutral-400 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors focus-ring"
              aria-label="Open sidebar"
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
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
            {!activeNoteId && (
              <span className="text-sm font-medium text-neutral-500 dark:text-neutral-400">
                No note selected
              </span>
            )}
          </div>
          <div role="status" className="flex items-center gap-2">
            {activeNoteId && saveStatus === 'failed' && (
              <span className="text-xs text-red-600 dark:text-red-400">
                Save failed ? <button type="button" disabled={deleting} className="underline focus-ring" onClick={onRetry}>Retry</button>
              </span>
            )}
            {activeNoteId && saveStatus !== 'failed' && (
              <span className={`text-xs flex items-center gap-1 ${saveStatus === 'saved'
                ? 'text-green-600 dark:text-green-400'
                : 'text-amber-600 dark:text-amber-400'} ${saveStatus === 'saving' ? 'animate-pulse-soft' : ''}`}>
                <span className="w-1.5 h-1.5 rounded-full bg-current" />
                {saveStatus === 'saved' ? 'Saved' : saveStatus === 'saving' ? 'Saving...' : 'Unsaved changes'}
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
                readOnly={deleting}
                onChange={(event) => handleTitleChange(event.target.value)}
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
                readOnly={deleting}
                onChange={(event) => handleContentChange(event.target.value)}
                placeholder="Start writing..."
                className="w-full max-w-3xl mx-auto h-full min-h-[400px] bg-transparent border-none outline-none resize-none text-base leading-relaxed text-neutral-800 dark:text-neutral-200 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 font-sans focus:ring-0 selection:bg-blue-500/20"
                aria-label="Note content"
                spellCheck="true"
                style={{ fontSize: '1rem', lineHeight: '1.75' }}
              />
            </div>

            <FormattingToolbar
              contentRef={contentRef}
              onChange={handleContentChange}
              disabled={deleting}
            />
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
            <svg
              className="w-24 h-24 text-neutral-200 dark:text-neutral-800 mb-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
              />
            </svg>
            <h2 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100 mb-2">
              No note selected
            </h2>
            <p className="text-neutral-500 dark:text-neutral-400 mb-6 max-w-sm">
              Select a note from the sidebar or create a new one to start
              writing.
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
  );
}
