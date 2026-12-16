/** The three learner settings, used on the settings page and in the lesson's Accessibility dialog. */
import { useLearnerMemory } from '../learnerSettings';
import { Icon, type IconName } from './Parts';

const rows: { id: 'captions' | 'sounds' | 'still'; icon: IconName; name: string; about: string }[] = [
  { id: 'captions', icon: 'page', name: 'Captions in videos', about: 'Show captions when a video starts. You can still turn them off in the player.' },
  { id: 'sounds', icon: 'sound', name: 'Sound effects', about: 'Short sounds for right and wrong answers. Every result is also shown as text.' },
  { id: 'still', icon: 'pulse', name: 'Reduce motion', about: 'Stop moving and fading effects.' },
];

export function SettingRows() {
  const { settings, setSettings } = useLearnerMemory();
  return <>{rows.map((row) => (
    <div key={row.id} className="cr-setting">
      <span className="cr-tile is-mint"><Icon name={row.icon} /></span>
      <div className="cr-setting-words">
        <p id={`set-${row.id}`} className="cr-setting-name">{row.name}</p>
        <p id={`set-${row.id}-about`} className="cr-setting-about">{row.about}</p>
      </div>
      <button type="button" role="switch" aria-checked={settings[row.id]} aria-labelledby={`set-${row.id}`} aria-describedby={`set-${row.id}-about`}
        className="cr-switch" onClick={() => setSettings({ ...settings, [row.id]: !settings[row.id] })}><span aria-hidden="true" /></button>
    </div>
  ))}</>;
}
