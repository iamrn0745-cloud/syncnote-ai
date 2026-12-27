export default function FormattingToolbar({ contentRef, setContent }) {
  return (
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
            contentRef.current.value =
              raw.slice(0, s) + '**' + selected + '**' + raw.slice(e);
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
  );
}
