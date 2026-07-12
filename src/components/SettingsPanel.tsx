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
  const patchLlm = (patchSettings: Partial<PetSettings["llm"]>) => {
    patch({ llm: { ...settings.llm, ...patchSettings } });
  };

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

      <div className="setting-group llm-settings">
        <div>
          <span className="setting-label">Pet Chat LLM</span>
          <p>Saved locally on this device. Leave fields blank to use environment variables.</p>
        </div>

        <label className="settings-field">
          <span>API key</span>
          <input
            type="password"
            value={settings.llm.apiKey}
            placeholder="sk-..."
            autoComplete="off"
            onChange={(event) => patchLlm({ apiKey: event.target.value })}
          />
        </label>

        <label className="settings-field">
          <span>Model</span>
          <input
            value={settings.llm.model}
            placeholder="gpt-4o-mini"
            onChange={(event) => patchLlm({ model: event.target.value })}
          />
        </label>

        <label className="settings-field">
          <span>Base URL</span>
          <input
            value={settings.llm.baseUrl}
            placeholder="https://api.openai.com/v1"
            onChange={(event) => patchLlm({ baseUrl: event.target.value })}
          />
        </label>
      </div>

      <div className="danger-actions">
        <button type="button" className="secondary-action" onClick={onResetPet}>Reset care</button>
        <button type="button" className="danger-action" onClick={onResetAll}>Reset all</button>
      </div>
    </section>
  );
}
