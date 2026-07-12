import { useState } from "react";
import type {
  ChatMessage,
  CustomPet,
  PetAction,
  PetMood,
  PetProgress,
  PetSaveState,
  PetSettings,
  PetStats,
} from "../types/pet";
import type { PetCharacter, PetSkin } from "../types/pet";
import { CarePanel } from "./CarePanel";
import { CharacterPicker } from "./CharacterPicker";
import { ChatPanel } from "./ChatPanel";
import { PetRenderer } from "./PetRenderer";
import { ProgressPanel } from "./ProgressPanel";
import { SettingsPanel } from "./SettingsPanel";
import { SkinPicker } from "./SkinPicker";

type DashboardTab = "care" | "chat" | "characters" | "skins" | "progress" | "settings";

interface PetDashboardProps {
  state: PetSaveState;
  character: PetCharacter;
  skin: PetSkin;
  mood: PetMood;
  stats: PetStats;
  progress: PetProgress;
  onClose: () => void;
  onCare: (action: PetAction) => void;
  onSelectCharacter: (id: string) => void;
  onSelectSkin: (id: string) => void;
  onPatchState: (patch: Partial<PetSaveState>) => void;
  onAddCustomPet: (pet: CustomPet) => void;
  onSetChatHistory: (updater: (history: ChatMessage[]) => ChatMessage[]) => void;
  onResetPet: () => void;
  onResetAll: () => void;
  initialTab?: DashboardTab;
}

const TABS: Array<{ id: DashboardTab; label: string }> = [
  { id: "care", label: "Care" },
  { id: "chat", label: "Chat" },
  { id: "characters", label: "Characters" },
  { id: "skins", label: "Skins" },
  { id: "progress", label: "Progress" },
  { id: "settings", label: "Settings" },
];

export function PetDashboard({
  state,
  character,
  skin,
  mood,
  stats,
  progress,
  onClose,
  onCare,
  onSelectCharacter,
  onSelectSkin,
  onPatchState,
  onAddCustomPet,
  onSetChatHistory,
  onResetPet,
  onResetAll,
  initialTab = "care",
}: PetDashboardProps) {
  const [activeTab, setActiveTab] = useState<DashboardTab>(initialTab);

  return (
    <div className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <div className="brand-lockup">
          <span className="brand-mark">VP</span>
          <div>
            <strong>Virtual Pet</strong>
            <span>Desktop companion</span>
          </div>
        </div>

        <nav className="dashboard-tabs" aria-label="Dashboard sections">
          {TABS.map((tab) => (
            <button
              type="button"
              key={tab.id}
              className={activeTab === tab.id ? "active" : ""}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <button type="button" className="collapse-button" onClick={onClose}>
          Back to desktop
        </button>
      </aside>

      <main className="dashboard-main">
        <section className="hero-preview">
          <div>
            <p className="eyebrow">{character.species}</p>
            <h1>{state.petName || character.displayName}</h1>
            <p>{character.description}</p>
          </div>
          <div className="preview-stage">
            <PetRenderer character={character} skin={skin} state="idle" size={132} />
            <span className="preview-shadow" />
          </div>
        </section>

        {activeTab === "care" && (
          <CarePanel petName={state.petName || character.displayName} mood={mood} stats={stats} onCare={onCare} />
        )}

        {activeTab === "chat" && (
          <ChatPanel
            petName={state.petName || character.displayName}
            character={character}
            mood={mood}
            stats={stats}
            llmSettings={state.settings.llm}
            messages={state.chatHistory}
            onSetMessages={onSetChatHistory}
          />
        )}

        {activeTab === "characters" && (
          <CharacterPicker
            selectedCharacterId={state.selectedCharacterId}
            petName={state.petName}
            customPets={state.customPets}
            onSelect={onSelectCharacter}
            onNameChange={(petName) => onPatchState({ petName })}
            onAddCustomPet={onAddCustomPet}
          />
        )}

        {activeTab === "skins" && (
          <SkinPicker character={character} selectedSkinId={state.selectedSkinId} onSelect={onSelectSkin} />
        )}

        {activeTab === "progress" && <ProgressPanel progress={progress} />}

        {activeTab === "settings" && (
          <SettingsPanel
            settings={state.settings}
            onChange={(settings: PetSettings) => onPatchState({ settings })}
            onResetPet={onResetPet}
            onResetAll={onResetAll}
          />
        )}
      </main>
    </div>
  );
}
