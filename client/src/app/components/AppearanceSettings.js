import { Check, Moon, Sun, Monitor } from 'lucide-react';
import usePreferences from '../hooks/usePreferences';
import { choices, accents } from '../preferences.mjs';
import { Options, Slider, Switch } from './SettingControls';

const icons = { Dark: Moon, Light: Sun, System: Monitor };

export default function AppearanceSettings() {
  const { prefs, change } = usePreferences();
  return (
    <>
      <fieldset>
        <legend>Theme</legend>
        <div className="theme-options">
          {choices.theme.map((name) => {
            const Icon = icons[name];
            return (
              <label key={name}>
                <input className="sr-only" type="radio" name="theme" value={name}
                  checked={prefs.theme === name} onChange={() => change('theme', name)} />
                <span className="theme-sample" data-sample={name}><i /><i /><i /></span>
                <span><Icon size={15} /> {name}</span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <div className="setting">
        Accent color
        <div className="swatches" role="group" aria-label="Accent color">
          {Object.entries(accents).map(([name, [tint]]) => (
            <button key={name} aria-label={name} title={name} style={{ '--swatch': tint }}
              aria-pressed={prefs.accent === name} onClick={() => change('accent', name)}>
              {prefs.accent === name && <Check size={15} />}
            </button>
          ))}
        </div>
      </div>
      <Slider field="glass" label="Glass intensity" min={0} max={100} unit="%" />
      <Options field="density" label="Sidebar density" />
      <Switch field="covers" label="Document covers" />
      <Switch field="animations" label="Background animations" />
      <Switch field="reducedMotion" label="Reduce motion" />
    </>
  );
}
