import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { CircleCheck, CircleAlert, CloudOff, Wifi, WifiOff, Download, Trash2, X } from 'lucide-react';
import usePreferences from '../hooks/usePreferences';

const icons = { saves: CircleCheck, saveFailures: CloudOff, exports: Download,
  deletions: Trash2, online: Wifi, offline: WifiOff, error: CircleAlert, reset: CircleCheck };
const ToastContext = createContext(null);
const ToastList = createContext([]);

function Toast({ item, dismiss }) {
  const [closing, setClosing] = useState(false);
  const Icon = icons[item.kind];
  useEffect(() => {
    const timer = setTimeout(() => {
      if (closing) dismiss(item.id);
      else setClosing(true);
    }, closing ? 180 : Math.max(0, item.expires - Date.now()));
    return () => clearTimeout(timer);
  }, [closing, dismiss, item.id, item.expires]);

  return (
    <div className="toast" data-closing={closing}>
      <Icon size={18} />
      <span>{item.message}</span>
      <button className="icon-button" aria-label="Dismiss notification" onClick={() => setClosing(true)}>
        <X size={15} />
      </button>
    </div>
  );
}

export function ToastRegion() {
  const { items, dismiss } = useContext(ToastList);
  return (
    <div className="toast-region" aria-live="polite" aria-relevant="additions">
      {items.map((item) => <Toast key={item.id} item={item} dismiss={dismiss} />)}
    </div>
  );
}

export function ToastProvider({ children }) {
  const { prefs } = usePreferences();
  const [items, setItems] = useState([]);
  const lastSave = useRef(0);
  const nextId = useRef(0);
  const dismiss = useCallback((id) => setItems((all) => all.filter((item) => item.id !== id)), []);

  const notify = useCallback((kind, message) => {
    const group = ['online', 'offline'].includes(kind) ? 'network' : kind;
    if (prefs[group] === false) return;
    if (kind === 'saves') {
      if (Date.now() - lastSave.current < 30000) return;
      lastSave.current = Date.now();
    }
    const next = { kind, message, group, id: ++nextId.current, expires: Date.now() + 4000 };
    setItems((current) => {
      if (current.some((item) => item.message === message)) return current;
      return [...current.filter((item) => item.group !== group), next].slice(-3);
    });
  }, [prefs]);

  useEffect(() => {
    const online = () => notify('online', 'Back online');
    const offline = () => notify('offline', 'Offline. Keep this tab open to preserve edits.');
    window.addEventListener('online', online);
    window.addEventListener('offline', offline);
    return () => {
      window.removeEventListener('online', online);
      window.removeEventListener('offline', offline);
    };
  }, [notify]);

  return (
    <ToastContext.Provider value={notify}>
      <ToastList.Provider value={{ items, dismiss }}>{children}</ToastList.Provider>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}

export function useSaveAlerts(notes) {
  const previous = useRef([]);
  const notify = useToast();
  useEffect(() => {
    const last = new Map(previous.current.map((note) => [note._id, note.saveStatus]));
    previous.current = notes;
    for (const note of notes) {
      const before = last.get(note._id);
      if (note.saveStatus === 'failed' && before !== 'failed') {
        notify('saveFailures', 'Could not save “' + (note.title || 'Untitled Note') + '”. Retry in the editor.');
      }
      if (note.saveStatus === 'saved' && before === 'saving') notify('saves', 'Changes saved');
    }
  }, [notes, notify]);
}
