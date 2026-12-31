import { useEffect, useRef, useState } from 'react';
import { Palette, Type, Bell, Keyboard, Database, X } from 'lucide-react';
import usePreferences from '../hooks/usePreferences';
import AppearanceSettings from './AppearanceSettings';
import WritingSettings from './WritingSettings';
import NotificationSettings from './NotificationSettings';
import ShortcutSettings from './ShortcutSettings';
import DataSettings from './DataSettings';
import { ToastRegion } from './ToastProvider';

const sections = [
  ['Appearance', Palette, AppearanceSettings, 'Theme'],
  ['Writing', Type, WritingSettings, 'Writing'],
  ['Notifications', Bell, NotificationSettings, 'Alerts'],
  ['Keyboard shortcuts', Keyboard, ShortcutSettings, 'Keys'],
  ['Data and privacy', Database, DataSettings, 'Data'],
];

export default function SettingsModal({ onClose, ...data }) {
  const dialog = useRef(null);
  const [index, setIndex] = useState(0);
  const [name, , Section] = sections[index];
  const { temporary } = usePreferences();

  useEffect(() => {
    const node = dialog.current;
    const opener = document.activeElement;
    node.showModal();
    node.querySelector('[role=tab][aria-selected=true]').focus();
    return () => {
      node.close();
      opener?.focus({ preventScroll: true });
    };
  }, []);

  function trapTab(event) {
    if (event.key !== 'Tab') return;
    const controls = dialog.current.querySelectorAll(
      'button:enabled:not([tabindex="-1"]),input:enabled:not([type=radio]),input[type=radio]:checked,select:enabled',
    );
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && event.target === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && event.target === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function navigate(event) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step && !['Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? sections.length - 1 :
      (index + step + sections.length) % sections.length;
    setIndex(next);
    event.currentTarget.children[next].focus();
  }

  return (
    <dialog className="settings-modal" ref={dialog} aria-label="Settings" onKeyDown={trapTab}
      onCancel={onClose} onClick={(event) => { if (event.target === dialog.current) onClose(); }}>
      <div className="settings-shell">
        <div className="settings-rail">
          <h2>Settings</h2>
          <div className="settings-tabs" role="tablist" tabIndex={-1} aria-label="Settings sections" onKeyDown={navigate}>
            {sections.map(([label, Icon, , short], i) => (
              <button role="tab" id={'tab-' + i} key={label} aria-label={label} aria-selected={i === index}
                aria-controls="settings-panel" tabIndex={i === index ? 0 : -1}
                onClick={() => setIndex(i)}>
                <Icon size={17} /> <span className="hidden md:inline">{label}</span>
                <span className="md:hidden">{short}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="settings-content">
          <h2>{name}</h2>
          {temporary && <p role="status">Storage unavailable. Changes last until you reload.</p>}
          <div id="settings-panel" key={name} role="tabpanel" aria-labelledby={'tab-' + index}>
            <Section {...data} />
          </div>
        </div>
        <button className="settings-close icon-button" aria-label="Close settings" onClick={onClose}><X /></button>
      </div>
      <ToastRegion />
    </dialog>
  );
}
