import type { PetSkin } from "../types/pet";

export const SKIN_CATALOG: PetSkin[] = [
  {
    id: "blob-sky",
    characterId: "blob",
    displayName: "Sky Jelly",
    unlockType: "free",
    themeColor: "#7cc7d9",
    accentColor: "#f7b7c9",
    pattern: "solid",
    isAvailable: true,
  },
  {
    id: "blob-moon",
    characterId: "blob",
    displayName: "Moon Drop",
    unlockType: "premium",
    themeColor: "#5661a6",
    accentColor: "#f7d36b",
    pattern: "spark",
    isAvailable: false,
  },
  {
    id: "cat-ginger",
    characterId: "cat",
    displayName: "Ginger",
    unlockType: "free",
    themeColor: "#d98b45",
    accentColor: "#fff1d8",
    pattern: "stripes",
    isAvailable: true,
  },
  {
    id: "cat-midnight",
    characterId: "cat",
    displayName: "Midnight",
    unlockType: "premium",
    themeColor: "#303747",
    accentColor: "#8ad7cf",
    pattern: "solid",
    isAvailable: false,
  },
  {
    id: "dog-cocoa",
    characterId: "dog",
    displayName: "Cocoa",
    unlockType: "free",
    themeColor: "#9a643b",
    accentColor: "#f0d1a8",
    pattern: "spots",
    isAvailable: true,
  },
  {
    id: "dog-scout",
    characterId: "dog",
    displayName: "Scout",
    unlockType: "achievement",
    themeColor: "#6e8f54",
    accentColor: "#f5d47d",
    pattern: "spots",
    isAvailable: false,
  },
  {
    id: "bunny-rose",
    characterId: "bunny",
    displayName: "Rose",
    unlockType: "free",
    themeColor: "#f2a3bd",
    accentColor: "#fff3f7",
    pattern: "solid",
    isAvailable: true,
  },
  {
    id: "panda-bamboo",
    characterId: "panda",
    displayName: "Bamboo",
    unlockType: "free",
    themeColor: "#2f3431",
    accentColor: "#dbe8c6",
    pattern: "spots",
    isAvailable: true,
  },
  {
    id: "penguin-frost",
    characterId: "penguin",
    displayName: "Frost",
    unlockType: "free",
    themeColor: "#263848",
    accentColor: "#cdebf1",
    pattern: "snow",
    isAvailable: true,
  },
  {
    id: "dragon-ember",
    characterId: "dragon",
    displayName: "Ember",
    unlockType: "premium",
    themeColor: "#c95f3b",
    accentColor: "#f9c75f",
    pattern: "spark",
    isAvailable: false,
  },
];

export function getSkin(id: string) {
  return SKIN_CATALOG.find((skin) => skin.id === id) ?? SKIN_CATALOG[0];
}

export function getDefaultSkinId(characterId: string) {
  return (
    SKIN_CATALOG.find((skin) => skin.characterId === characterId && skin.isAvailable)?.id ??
    SKIN_CATALOG.find((skin) => skin.characterId === characterId)?.id ??
    "blob-sky"
  );
}
