export const preferenceKey = 'syncnote:preferences:v1';

export const appearance = {
  theme: 'Dark', accent: 'Mint', glass: 50, covers: true,
  animations: true, reducedMotion: false, density: 'Comfortable',
};
export const writing = {
  font: 'Inter', fontSize: 16, spacing: 'Normal', width: 'Standard',
  wordCount: true, toolbar: true, spellcheck: true, readingTime: false,
};
export const alerts = {
  saveFailures: true, network: true, deletions: true, exports: true, saves: false,
};
export const defaults = { ...appearance, ...writing, ...alerts };

export const accents = {
  Mint: ['#a8f3e3', '#086656'], Amber: ['#ffcb77', '#8c5000'],
  'Ice Blue': ['#9cd9ff', '#085f94'], Copper: ['#eaa385', '#974626'],
  Lavender: ['#cbb4ff', '#6744aa'],
};
const choices = {
  theme: ['Dark', 'Light', 'System'], accent: Object.keys(accents),
  density: ['Comfortable', 'Compact'], font: ['Inter', 'Serif', 'Monospace'],
  spacing: ['Compact', 'Normal', 'Relaxed'], width: ['Narrow', 'Standard', 'Wide'],
};
export { choices };

export function parsePreferences(raw) {
  const result = { ...defaults };
  try {
    const values = JSON.parse(raw);
    for (const key of Object.keys(defaults)) {
      const value = values?.[key];
      if (choices[key]?.includes(value) ||
          (typeof defaults[key] === 'boolean' && typeof value === 'boolean') ||
          (Number.isInteger(value) && (
            (key === 'glass' && value >= 0 && value <= 100) ||
            (key === 'fontSize' && value >= 14 && value <= 22)
          ))) result[key] = value;
    }
  } catch {
    // Malformed data is ignored. Opening the app never overwrites storage.
  }
  return result;
}

export function preferenceStyles(p, light) {
  const [tint, ink] = accents[p.accent];
  return {
    '--mint': light ? ink : tint,
    '--accent-tint': tint,
    '--glass-blur': p.glass * 0.4 + 'px',
    '--surface-opacity': 1 - p.glass * 0.0024,
    '--writing-font': {
      Inter: 'var(--font-inter), sans-serif',
      Serif: 'Georgia, serif',
      Monospace: 'var(--font-geist-mono), monospace',
    }[p.font],
    '--writing-size': p.fontSize + 'px',
    '--leading': { Compact: 1.5, Normal: 1.8, Relaxed: 2.1 }[p.spacing],
    '--measure': { Narrow: '560px', Standard: '680px', Wide: '860px' }[p.width],
  };
}
