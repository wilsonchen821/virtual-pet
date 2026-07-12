export type AppMode = "companion" | "dashboard";

export type PetAction = "feed" | "play" | "sleep";

export type PetBehaviorState =
  | "idle"
  | "walking"
  | "sleeping"
  | "playing"
  | "eating"
  | "scared"
  | "sitting"
  | "lying"
  | "running"
  | "jumping";

export type PetMood = "happy" | "hungry" | "sleepy" | "excited" | "neutral" | "bored";

export type PetPersonality = "lazy" | "active" | "playful" | "curious";

export type UnlockType = "free" | "premium" | "achievement" | "custom";

export type MovementMode = "calm" | "normal" | "lively";

export type ChatRole = "user" | "assistant";

export interface Position {
  x: number;
  y: number;
}

export interface PetCharacter {
  id: string;
  displayName: string;
  species: string;
  personality: PetPersonality;
  unlockType: UnlockType;
  baseSize: number;
  themeColor: string;
  accentColor: string;
  preview: string;
  description: string;
  movementProfile: {
    speed: number;
    activity: number;
  };
  baseStats: {
    hungerDecay: number;
    happinessDecay: number;
    energyDecay: number;
  };
  availableSkinIds: string[];
}

export interface PetSkin {
  id: string;
  characterId: string;
  displayName: string;
  unlockType: Exclude<UnlockType, "custom">;
  themeColor: string;
  accentColor: string;
  pattern: "solid" | "spots" | "stripes" | "snow" | "spark";
  isAvailable: boolean;
}

export interface CustomPet {
  id: string;
  displayName: string;
  image: string;
  createdAt: number;
}

export interface PetStats {
  hunger: number;
  happiness: number;
  energy: number;
}

export interface PetProgress {
  level: number;
  bond: number;
  streak: number;
  totalFeeds: number;
  totalPlays: number;
  totalSleeps: number;
  lastCareAt: number | null;
  milestones: string[];
}

export interface PetSettings {
  launchAtStartup: boolean;
  notifications: boolean;
  alwaysOnTop: boolean;
  movementMode: MovementMode;
  llm: {
    apiKey: string;
    model: string;
    baseUrl: string;
  };
}

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: number;
}

export interface PetSaveState {
  appMode: AppMode;
  selectedCharacterId: string;
  selectedSkinId: string;
  petName: string;
  stats: PetStats;
  progress: PetProgress;
  settings: PetSettings;
  companionPosition: Position;
  customPets: CustomPet[];
  chatHistory: ChatMessage[];
}
