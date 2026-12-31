import { useState } from 'react';
import { Search } from 'lucide-react';

const shortcuts = [
  ['New note', 'Ctrl/Cmd N'],
  ['Toggle sidebar', 'Ctrl/Cmd B'],
  ['Open settings', 'Ctrl/Cmd ,'],
  ['Toggle focus mode', 'Ctrl/Cmd Shift F'],
  ['Close overlay, exit focus or collapse sidebar', 'Escape'],
  ['Navigate cover picker', 'Arrow keys'],
  ['First or last cover option', 'Home / End'],
];

export default function ShortcutSettings() {
  const [search, setSearch] = useState('');
  const matches = shortcuts.filter((item) => item.join(' ').toLowerCase().includes(search.trim().toLowerCase()));
  return (
    <>
      <label className="shortcut-search">
        <Search size={16} />
        <input type="search" aria-label="Search shortcuts" placeholder="Search shortcuts"
          value={search} onChange={(event) => setSearch(event.target.value)} />
      </label>
      {matches.map(([label, keys]) => (
        <div key={label} className="setting"><span>{label}</span><kbd>{keys}</kbd></div>
      ))}
      {!matches.length && <p role="status">No matching shortcuts.</p>}
      <p>Use Ctrl on Windows or Cmd on Mac. Some browsers reserve shortcuts such as Ctrl+N.</p>
    </>
  );
}
