import { useEffect, useRef } from 'react';
import { Ban, Check } from 'lucide-react';
import { covers } from '../covers';

export default function CoverPicker({ open, selected, onSelect, onDismiss, triggerRef }) {
  const panel = useRef(null);

  useEffect(() => {
    if (!open) return;
    const node = panel.current;
    const selectedButton = node.querySelector('[aria-pressed=true]');
    selectedButton?.focus({ preventScroll: true });
    selectedButton?.scrollIntoView({ block: 'nearest' });
    function outside(event) {
      if (!node.contains(event.target) && !triggerRef.current?.contains(event.target)) {
        onDismiss();
      }
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, [open, onDismiss, triggerRef]);

  function navigate(event) {
    if (event.key === 'Escape') {
      event.stopPropagation();
      onDismiss();
      triggerRef.current?.focus();
      return;
    }
    const buttons = Array.from(panel.current.querySelectorAll('button'));
    const index = buttons.indexOf(event.target);
    const columns = getComputedStyle(panel.current.querySelector('.cover-grid')).gridTemplateColumns.split(' ').length;
    const steps = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns };
    let next;
    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = buttons.length - 1;
    else if (event.key in steps) {
      next = Math.max(0, Math.min(buttons.length - 1, index + steps[event.key]));
    } else return;
    event.preventDefault();
    buttons[next].focus();
  }

  return (
    <div className="cover-picker" role="dialog" aria-label="Choose a cover"
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)
          && event.relatedTarget !== triggerRef.current) onDismiss();
      }}
      hidden={!open} inert={!open} ref={panel} onKeyDown={navigate}>
      <div className="picker-heading">Choose a cover</div>
      <div className="cover-grid">
        {covers.map((item) => (
          <button key={item.id} aria-pressed={item === selected} onClick={() => onSelect(item)}>
            <span className="thumbnail" style={{ backgroundImage: 'url(' + item.src + ')' }}>
              {item === selected && <Check size={17} />}
            </span>
            {item.name}
          </button>
        ))}
      </div>
      <button className="no-cover" aria-pressed={!selected} onClick={() => onSelect(null)}>
        <Ban size={15} /> No cover {!selected && <Check size={16} />}
      </button>
    </div>
  );
}
