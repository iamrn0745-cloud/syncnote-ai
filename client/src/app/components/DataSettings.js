import { useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { download, makeExport } from '../exports.mjs';
import usePreferences from '../hooks/usePreferences';
import { useToast } from './ToastProvider';

export default function DataSettings({ notes, active, unavailable }) {
  const [confirming, setConfirming] = useState(false);
  const { reset } = usePreferences();
  const notify = useToast();

  function exportNotes(format) {
    try {
      download(makeExport(format, notes, active));
      notify('exports', 'Export ready. Check your downloads.');
    } catch {
      notify('error', 'Could not start the download. Try again.');
    }
  }

  return (
    <>
      <p>Downloads include the latest drafts in this workspace. Keep exported files private.</p>
      {[
        ['json', 'All notes', 'JSON'], ['md', 'Current note', 'Markdown'], ['txt', 'Current note', 'Plain text'],
      ].map(([format, label, name]) => (
        <div className="setting" key={format}>
          {label}
          <button className="settings-button" disabled={format === 'json' ? unavailable || !notes.length : !active}
            onClick={() => exportNotes(format)}><Download size={15} /> {name}</button>
        </div>
      ))}
      <h3>Local preferences</h3>
      <p>Reset appearance and writing on this browser. Your notes, individual covers and notification settings stay unchanged.</p>
      {confirming ? (
        <div className="reset-confirm">
          <strong>Reset these preferences?</strong>
          <button className="settings-button" onClick={() => setConfirming(false)}>Cancel</button>
          <button className="settings-button confirm" onClick={() => {
            reset();
            setConfirming(false);
            notify('reset', 'Appearance and writing preferences reset');
          }}>Confirm reset</button>
        </div>
      ) : (
        <button className="settings-button" onClick={() => setConfirming(true)}>
          <RotateCcw size={15} /> Reset preferences
        </button>
      )}
    </>
  );
}
