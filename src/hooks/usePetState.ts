import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PET_CATALOG, getCharacter } from "../data/petCatalog";
import { getDefaultSkinId, getSkin } from "../data/skinCatalog";
import type {
  ChatMessage,
  CustomPet,
  PetAction,
  PetProgress,
  PetSaveState,
  PetSettings,
  PetStats,
  Position,
} from "../types/pet";
import { usePetStore } from "./usePetStore";

const DEFAULT_POSITION: Position = { x: 200, y: 200 };

const DEFAULT_STATS: PetStats = {
  hunger: 82,
  happiness: 88,
  energy: 92,
};

const DEFAULT_PROGRESS: PetProgress = {
  level: 1,
  bond: 0,
  streak: 0,
  totalFeeds: 0,
  totalPlays: 0,
  totalSleeps: 0,
  lastCareAt: null,
  milestones: [],
};

const DEFAULT_SETTINGS: PetSettings = {
  launchAtStartup: false,
  notifications: true,
  alwaysOnTop: true,
  movementMode: "normal",
  llm: {
    apiKey: "",
    model: "gpt-4o-mini",
    baseUrl: "https://api.openai.com/v1",
  },
};

const DEFAULT_STATE: PetSaveState = {
  appMode: "companion",
  selectedCharacterId: "blob",
  selectedSkinId: "blob-sky",
  petName: "Blob",
  stats: DEFAULT_STATS,
  progress: DEFAULT_PROGRESS,
  settings: DEFAULT_SETTINGS,
  companionPosition: DEFAULT_POSITION,
  customPets: [],
  chatHistory: [],
};

function clampStat(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function normalizeStats(stats?: Partial<PetStats>): PetStats {
  return {
    hunger: clampStat(stats?.hunger ?? DEFAULT_STATS.hunger),
    happiness: clampStat(stats?.happiness ?? DEFAULT_STATS.happiness),
    energy: clampStat(stats?.energy ?? DEFAULT_STATS.energy),
  };
}

function normalizePosition(position?: Partial<Position>): Position {
  return {
    x: Number.isFinite(position?.x) ? Number(position?.x) : DEFAULT_POSITION.x,
    y: Number.isFinite(position?.y) ? Number(position?.y) : DEFAULT_POSITION.y,
  };
}

function migrateSavedState(saved: Partial<PetSaveState> | null): PetSaveState {
  if (!saved) return DEFAULT_STATE;

  const legacy = saved as Partial<PetSaveState> & {
    petConfig?: { id?: string; name?: string; isCustom?: boolean; image?: string };
    hunger?: number;
    happiness?: number;
    energy?: number;
    position?: Position;
  };

  const legacyCharacterId = legacy.petConfig?.isCustom
    ? "custom"
    : legacy.petConfig?.id && PET_CATALOG.some((pet) => pet.id === legacy.petConfig?.id)
      ? legacy.petConfig.id
      : undefined;

  const selectedCharacterId =
    saved.selectedCharacterId && PET_CATALOG.some((pet) => pet.id === saved.selectedCharacterId)
      ? saved.selectedCharacterId
      : legacyCharacterId ?? DEFAULT_STATE.selectedCharacterId;

  const fallbackSkinId = getDefaultSkinId(selectedCharacterId);
  const selectedSkin = saved.selectedSkinId ? getSkin(saved.selectedSkinId) : null;
  const selectedSkinId =
    selectedSkin && selectedSkin.characterId === selectedCharacterId
      ? selectedSkin.id
      : fallbackSkinId;

  const customPets: CustomPet[] = Array.isArray(saved.customPets)
    ? saved.customPets
    : legacy.petConfig?.isCustom && legacy.petConfig.image
      ? [{
          id: "custom",
          displayName: legacy.petConfig.name ?? "Custom Pet",
          image: legacy.petConfig.image,
          createdAt: Date.now(),
        }]
      : [];

  return {
    appMode: "companion",
    selectedCharacterId,
    selectedSkinId,
    petName: saved.petName ?? legacy.petConfig?.name ?? getCharacter(selectedCharacterId).displayName,
    stats: normalizeStats(saved.stats ?? {
      hunger: legacy.hunger,
      happiness: legacy.happiness,
      energy: legacy.energy,
    }),
    progress: {
      ...DEFAULT_PROGRESS,
      ...saved.progress,
      milestones: saved.progress?.milestones ?? [],
    },
    settings: {
      ...DEFAULT_SETTINGS,
      ...saved.settings,
      llm: {
        ...DEFAULT_SETTINGS.llm,
        ...saved.settings?.llm,
      },
    },
    companionPosition: normalizePosition(saved.companionPosition ?? legacy.position),
    customPets,
    chatHistory: Array.isArray(saved.chatHistory) ? saved.chatHistory.slice(-40) : [],
  };
}

function nextProgress(progress: PetProgress, action: PetAction): PetProgress {
  const counts = {
    totalFeeds: progress.totalFeeds + (action === "feed" ? 1 : 0),
    totalPlays: progress.totalPlays + (action === "play" ? 1 : 0),
    totalSleeps: progress.totalSleeps + (action === "sleep" ? 1 : 0),
  };
  const bond = progress.bond + (action === "play" ? 10 : 7);
  const level = Math.max(progress.level, Math.floor(bond / 100) + 1);
  const milestones = new Set(progress.milestones);

  if (counts.totalFeeds >= 5) milestones.add("snack-regular");
  if (counts.totalPlays >= 5) milestones.add("play-pal");
  if (bond >= 100) milestones.add("first-bond");

  return {
    ...progress,
    ...counts,
    bond,
    level,
    streak: Math.max(1, progress.streak),
    lastCareAt: Date.now(),
    milestones: Array.from(milestones),
  };
}

export function usePetState() {
  const { loadState, saveAll } = usePetStore();
  const [state, setState] = useState<PetSaveState>(DEFAULT_STATE);
  const [isReady, setIsReady] = useState(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadState().then((saved) => {
      if (cancelled) return;
      setState(migrateSavedState(saved));
      setIsReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, [loadState]);

  useEffect(() => {
    if (!isReady) return;
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      saveAll(state);
    }, 350);
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [isReady, saveAll, state]);

  const character = useMemo(() => getCharacter(state.selectedCharacterId), [state.selectedCharacterId]);
  const skin = useMemo(() => getSkin(state.selectedSkinId), [state.selectedSkinId]);

  const patchState = useCallback((patch: Partial<PetSaveState>) => {
    setState((current) => ({ ...current, ...patch }));
  }, []);

  const setStats = useCallback((updater: (stats: PetStats) => PetStats) => {
    setState((current) => ({ ...current, stats: normalizeStats(updater(current.stats)) }));
  }, []);

  const setCompanionPosition = useCallback((position: Position) => {
    setState((current) => ({ ...current, companionPosition: position }));
  }, []);

  const selectCharacter = useCallback((characterId: string) => {
    const nextCharacter = getCharacter(characterId);
    if (nextCharacter.unlockType === "premium") return;
    setState((current) => ({
      ...current,
      selectedCharacterId: nextCharacter.id,
      selectedSkinId: getDefaultSkinId(nextCharacter.id),
      petName: current.petName || nextCharacter.displayName,
    }));
  }, []);

  const selectSkin = useCallback((skinId: string) => {
    const nextSkin = getSkin(skinId);
    if (!nextSkin.isAvailable) return;
    setState((current) => ({
      ...current,
      selectedSkinId: nextSkin.characterId === current.selectedCharacterId ? nextSkin.id : current.selectedSkinId,
    }));
  }, []);

  const addCustomPet = useCallback((customPet: CustomPet) => {
    setState((current) => ({
      ...current,
      customPets: [...current.customPets, customPet],
      petName: customPet.displayName,
    }));
  }, []);

  const setChatHistory = useCallback((updater: (history: ChatMessage[]) => ChatMessage[]) => {
    setState((current) => ({
      ...current,
      chatHistory: updater(current.chatHistory).slice(-40),
    }));
  }, []);

  const applyCareAction = useCallback((action: PetAction) => {
    setState((current) => {
      const stats = { ...current.stats };
      if (action === "feed") {
        stats.hunger = clampStat(stats.hunger + 30);
        stats.happiness = clampStat(stats.happiness + 6);
      }
      if (action === "play") {
        stats.happiness = clampStat(stats.happiness + 22);
        stats.energy = clampStat(stats.energy - 14);
      }
      if (action === "sleep") {
        stats.energy = clampStat(stats.energy + 45);
      }

      return {
        ...current,
        stats,
        progress: nextProgress(current.progress, action),
      };
    });
  }, []);

  const resetPet = useCallback(() => {
    setState((current) => ({
      ...current,
      stats: DEFAULT_STATS,
      progress: DEFAULT_PROGRESS,
    }));
  }, []);

  const resetAll = useCallback(() => {
    setState(DEFAULT_STATE);
  }, []);

  return {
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
  };
}
