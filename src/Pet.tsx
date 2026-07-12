import { useCallback, useEffect, useRef, useState } from "react";
import {
  isPermissionGranted,
  requestPermission,
  sendNotification,
} from "@tauri-apps/plugin-notification";
import { CompanionPet } from "./components/CompanionPet";
import { PetDashboard } from "./components/PetDashboard";
import "./Pet.css";
import { usePetBehavior } from "./hooks/usePetBehavior";
import { usePetState } from "./hooks/usePetState";
import { useTauriWindowMode } from "./hooks/useTauriWindowMode";
import type { PetAction, PetMood } from "./types/pet";

type DashboardSection = "characters";

const NOTIFICATION_THRESHOLDS = {
  hunger: 22,
  happiness: 22,
  energy: 22,
};

function getMoodFromStats(hunger: number, happiness: number, energy: number): PetMood {
  if (hunger < 30) return "hungry";
  if (energy < 30) return "sleepy";
  if (happiness < 42) return "bored";
  if (happiness > 78) return "happy";
  return "neutral";
}

export function Pet() {
  const {
    state,
    isReady,
    character,
    skin,
    patchState,
    setStats,
    setCompanionPosition,
    selectCharacter,
    selectSkin,
    addCustomPet,
    setChatHistory,
    applyCareAction,
    resetPet,
    resetAll,
  } = usePetState();
  const [dashboardSection, setDashboardSection] = useState<DashboardSection | undefined>();
  const notificationStateRef = useRef({ hunger: false, happiness: false, energy: false });

  const { screenSize, moveWindow, getWindowPosition } = useTauriWindowMode(
    state.appMode,
    state.companionPosition,
    state.settings.alwaysOnTop,
  );

  const behavior = usePetBehavior({
    appMode: state.appMode,
    character,
    stats: state.stats,
    movementMode: state.settings.movementMode,
    screenSize,
    companionPosition: state.companionPosition,
    setCompanionPosition,
    moveWindow,
    getWindowPosition,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setStats((stats) => ({
        hunger: stats.hunger - character.baseStats.hungerDecay,
        happiness: stats.happiness - character.baseStats.happinessDecay,
        energy: stats.energy - character.baseStats.energyDecay,
      }));
    }, 20000);
    return () => clearInterval(timer);
  }, [character.baseStats, setStats]);

  useEffect(() => {
    if (!state.settings.notifications) return;

    const notify = async () => {
      try {
        let allowed = await isPermissionGranted();
        if (!allowed) allowed = (await requestPermission()) === "granted";
        if (!allowed) return;

        const current = notificationStateRef.current;
        const petName = state.petName || character.displayName;

        if (state.stats.hunger < NOTIFICATION_THRESHOLDS.hunger && !current.hunger) {
          current.hunger = true;
          sendNotification({ title: `${petName} is hungry`, body: "A quick snack would help." });
        } else if (state.stats.hunger >= 42) {
          current.hunger = false;
        }

        if (state.stats.happiness < NOTIFICATION_THRESHOLDS.happiness && !current.happiness) {
          current.happiness = true;
          sendNotification({ title: `${petName} is bored`, body: "A little play time would help." });
        } else if (state.stats.happiness >= 42) {
          current.happiness = false;
        }

        if (state.stats.energy < NOTIFICATION_THRESHOLDS.energy && !current.energy) {
          current.energy = true;
          sendNotification({ title: `${petName} is sleepy`, body: "Let them rest for a bit." });
        } else if (state.stats.energy >= 42) {
          current.energy = false;
        }
      } catch {
        // Browser dev mode and denied permissions should not affect the app.
      }
    };

    notify();
  }, [character.displayName, state.petName, state.settings.notifications, state.stats]);

  const openDashboard = useCallback((section?: DashboardSection) => {
    setDashboardSection(section);
    patchState({ appMode: "dashboard" });
  }, [patchState]);

  const closeDashboard = useCallback(() => {
    setDashboardSection(undefined);
    patchState({ appMode: "companion" });
  }, [patchState]);

  const runCareAction = useCallback((action: PetAction) => {
    applyCareAction(action);
    behavior.triggerActionState(action);
  }, [applyCareAction, behavior]);

  const mood = getMoodFromStats(state.stats.hunger, state.stats.happiness, state.stats.energy);

  if (!isReady) {
    return <main className="pet-app companion-mode" />;
  }

  return (
    <main className={`pet-app ${state.appMode === "dashboard" ? "dashboard-mode" : "companion-mode"}`}>
      {state.appMode === "dashboard" ? (
        <PetDashboard
          key={dashboardSection ?? "care"}
          state={state}
          character={character}
          skin={skin}
          mood={mood}
          stats={state.stats}
          progress={state.progress}
          onClose={closeDashboard}
          onCare={runCareAction}
          onSelectCharacter={selectCharacter}
          onSelectSkin={selectSkin}
          onPatchState={patchState}
          onAddCustomPet={addCustomPet}
          onSetChatHistory={setChatHistory}
          onResetPet={resetPet}
          onResetAll={resetAll}
          initialTab={dashboardSection ?? "care"}
        />
      ) : (
        <CompanionPet
          character={character}
          skin={skin}
          behaviorState={behavior.behaviorState}
          mood={mood}
          facingLeft={behavior.facingLeft}
          isDragging={behavior.isDragging}
          showMood={behavior.showMood}
          onCare={runCareAction}
          onOpenDashboard={openDashboard}
          onStartDrag={behavior.startDrag}
          onDragTo={behavior.dragTo}
          onEndDrag={behavior.endDrag}
        />
      )}
    </main>
  );
}

export default Pet;
