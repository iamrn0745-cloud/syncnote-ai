import { flushSync } from 'react-dom';

const formats = [
  { label: 'Bold', prefix: '**', suffix: '**' },
  { label: 'H1', prefix: '# ' },
  { label: 'H2', prefix: '## ' },
];

export default function FormattingToolbar({ contentRef, onChange, disabled }) {
  function format({ prefix, suffix = '' }) {
    const field = contentRef.current;
    const { value, selectionStart: start, selectionEnd: end, selectionDirection } = field;
    const next = value.slice(0, start) + prefix + value.slice(start, end) + suffix + value.slice(end);
    // Restore the selection after React commits the new controlled value.
    flushSync(() => onChange(next));
    field.focus();
    field.setSelectionRange(start + prefix.length, end + prefix.length, selectionDirection);
  }

  return (
    <div className="px-6 lg:px-10 py-3 border-t border-neutral-200 dark:border-neutral-800 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-sm shrink-0">
      <div className="flex items-center gap-1 max-w-3xl mx-auto">
        {formats.map((item) => (
          <button
            key={item.label}
            type="button"
            disabled={disabled}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => format(item)}
            className="px-3 py-1.5 rounded-lg text-sm font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors focus-ring"
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
