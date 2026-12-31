import { Switch } from './SettingControls';

export default function NotificationSettings() {
  return (
    <>
      <p>Choose which updates appear in SyncNote. Save errors always stay visible in the editor.</p>
      <Switch field="saveFailures" label="Save failures" />
      <Switch field="network" label="Connection changes" />
      <Switch field="deletions" label="Note deleted" />
      <Switch field="exports" label="Note exports" />
      <Switch field="saves" label="Successful saves" />
      <p>Save confirmations appear at most once every 30 seconds.</p>
    </>
  );
}
