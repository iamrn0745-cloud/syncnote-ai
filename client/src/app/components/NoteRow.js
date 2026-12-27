export default function NoteRow({
  note,
  index,
  activeNoteId,
  isSidebarCollapsed,
  isDeleting,
  setActiveNote,
  handleDeleteNote,
}) {
  return (
    <li className="group relative flex items-center" style={{ animationDelay: `${index * 30}ms` }}>
      <button
        type="button"
        onClick={() => setActiveNote(note)}
        className={`
                      w-full flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer
                      text-left transition-all duration-150 ease-out
                      focus-ring
                      ${
                        activeNoteId === note._id
                          ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300'
                          : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                      }
                      ${isSidebarCollapsed ? 'justify-center px-2' : 'pr-[52px]'}
                    `}
        aria-current={activeNoteId === note._id ? 'true' : 'false'}
        aria-label={note.title || 'Untitled Note'}
        title={isSidebarCollapsed ? note.title || 'Untitled Note' : ''}
      >
        <svg
          className="w-5 h-5 flex-shrink-0 text-neutral-400 dark:text-neutral-500"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
          />
        </svg>
        {!isSidebarCollapsed && (
          <span className="flex-1 min-w-0">
            <span className="block font-medium truncate text-sm">
              {note.title || 'Untitled Note'}
            </span>
            <span className="block text-xs truncate text-neutral-500 dark:text-neutral-400 mt-0.5">
              {note.content
                ? note.content.slice(0, 60) +
                  (note.content.length > 60 ? '…' : '')
                : 'Empty note'}
            </span>
          </span>
        )}
      </button>
      <div className="absolute right-3 flex items-center">
        {!isSidebarCollapsed && !isDeleting && (
          <button
            type="button"
            onClick={() => handleDeleteNote(note._id)}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100 focus-ring flex-shrink-0"
            aria-label={'Delete "' + (note.title || 'Untitled Note') + '"'}
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}
        {isDeleting === note._id && (
          <div className="w-5 h-5 flex items-center justify-center flex-shrink-0">
            <svg
              className="w-4 h-4 text-neutral-400 animate-spin"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
          </div>
        )}
      </div>
    </li>
  );
}
