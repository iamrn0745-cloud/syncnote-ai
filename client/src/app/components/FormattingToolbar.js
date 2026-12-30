import { Bold, Heading1, Heading2 } from 'lucide-react';
import { flushSync } from 'react-dom';

const formats = [
  { label: 'Bold', icon: Bold, prefix: '**', suffix: '**' },
  { label: 'H1', icon: Heading1, prefix: '# ' },
  { label: 'H2', icon: Heading2, prefix: '## ' },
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
    <div className="formatting" role="group" aria-label="Text formatting">
      {formats.map((item) => (
        <button key={item.label} type="button" aria-label={item.label} disabled={disabled}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => format(item)}>
          <item.icon size={19} />
          <span className="tip" aria-hidden="true">{item.label}</span>
        </button>
      ))}
    </div>
  );
}
