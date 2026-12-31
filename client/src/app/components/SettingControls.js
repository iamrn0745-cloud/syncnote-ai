import usePreferences from '../hooks/usePreferences';
import { choices } from '../preferences.mjs';

export function Switch({ field, label }) {
  const { prefs, change } = usePreferences();
  return (
    <label className="setting">
      {label}
      <input type="checkbox" role="switch" checked={prefs[field]}
        onChange={(event) => change(field, event.target.checked)} />
    </label>
  );
}

export function Slider({ field, label, min, max, unit }) {
  const { prefs, change } = usePreferences();
  const percent = 100 * (prefs[field] - min) / (max - min);
  return (
    <div className="setting">
      <label htmlFor={field}>{label}</label>
      <div className="range-control">
        <input id={field} type="range" style={{ '--percent': percent + '%' }} min={min} max={max}
          value={prefs[field]} aria-valuetext={prefs[field] + unit}
          onChange={(event) => change(field, event.target.valueAsNumber)} />
        <output htmlFor={field}>{prefs[field]}{unit}</output>
      </div>
    </div>
  );
}

export function Options({ field, label }) {
  const { prefs, change } = usePreferences();
  return (
    <label className="setting">{label}
      <select value={prefs[field]} onChange={(event) => change(field, event.target.value)}>
        {choices[field].map((option) => <option key={option}>{option}</option>)}
      </select>
    </label>
  );
}
