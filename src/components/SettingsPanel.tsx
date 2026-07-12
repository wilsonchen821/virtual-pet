import type { MovementMode, PetSettings } from "../types/pet";

interface SettingsPanelProps {
  settings: PetSettings;
  onChange: (settings: PetSettings) => void;
  onResetPet: () => void;
  onResetAll: () => void;
}

const MOVEMENT_OPTIONS: MovementMode[] = ["calm", "normal", "lively"];

export function SettingsPanel({ settings, onChange, onResetPet, onResetAll }: SettingsPanelProps) {
  const patch = (patchSettings: Partial<PetSettings>) => onChange({ ...settings, ...patchSettings });

  return (
    <section className="dashboard-panel settings-panel">
      <div className="panel-heading">
        <p className="eyebrow">Settings</p>
        <h2>Desktop behavior</h2>
        <p>Core settings are saved locally. Startup wiring can be connected to the Tauri plugin next.</p>
      </div>

      <label className="toggle-row">
        <span>
          <strong>Notifications</strong>
          <small>Care reminders when stats are low</small>
        </span>
        <input
          type="checkbox"
          checked={settings.notifications}
          onChange={(event) => patch({ notifications: event.target.checked })}
        />
      </label>

      <label className="toggle-row">
        <span>
          <strong>Always on top</strong>
          <small>Keep the companion above other windows</small>
        </span>
        <input
          type="checkbox"
          checked={settings.alwaysOnTop}
          onChange={(event) => patch({ alwaysOnTop: event.target.checked })}
        />
      </label>

      <label className="toggle-row muted">
        <span>
          <strong>Launch at startup</strong>
          <small>Saved now, plugin wiring later</small>
        </span>
        <input
          type="checkbox"
          checked={settings.launchAtStartup}
          onChange={(event) => patch({ launchAtStartup: event.target.checked })}
        />
      </label>

      <div className="setting-group">
        <span className="setting-label">Movement</span>
        <div className="segmented-control">
          {MOVEMENT_OPTIONS.map((mode) => (
            <button
              type="button"
              key={mode}
              className={settings.movementMode === mode ? "active" : ""}
              onClick={() => patch({ movementMode: mode })}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      <div className="danger-actions">
        <button type="button" className="secondary-action" onClick={onResetPet}>Reset care</button>
        <button type="button" className="danger-action" onClick={onResetAll}>Reset all</button>
      </div>
    </section>
  );
}
