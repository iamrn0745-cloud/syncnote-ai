import { Options, Slider, Switch } from './SettingControls';

export default function WritingSettings() {
  return (
    <>
      <div className="type-preview" aria-label="Typography preview">
        <strong>Field notes</strong>
        <p>The morning light slipped through the pines and settled on the lake.</p>
      </div>
      <Options field="font" label="Font family" />
      <Slider field="fontSize" label="Font size" min={14} max={22} unit="px" />
      <Options field="spacing" label="Line spacing" />
      <Options field="width" label="Editor width" />
      <Switch field="wordCount" label="Word count" />
      <Switch field="readingTime" label="Reading time" />
      <Switch field="toolbar" label="Formatting toolbar" />
      <Switch field="spellcheck" label="Spellcheck" />
    </>
  );
}
