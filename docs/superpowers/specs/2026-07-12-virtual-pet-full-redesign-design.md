# Virtual Pet Full Redesign Design

## Goal

Redesign the app into a polished desktop companion that stays tiny and unobtrusive during normal use, then opens into a larger dashboard for care, character selection, skins, settings, and progress.

The first implementation should improve the existing product quality and architecture without building payment processing. It should prepare the data model and UI for future paid skins, premium characters, and feature packs.

## Product Direction

The app has two primary modes:

- Companion mode: a small transparent always-on-top pet window that lives on the desktop.
- Dashboard mode: a larger centered app window opened from the pet for deeper care and customization.

Companion mode is the default experience. It should feel alive but lightweight: the pet idles, walks, reacts to care needs, can be dragged, and can show small contextual bubbles. The dashboard is used only when the user wants to manage the pet.

## Companion Mode

The tiny desktop companion should:

- Render only the pet, its shadow, and occasional small mood/status bubbles.
- Remove the current debug border and visible container background.
- Keep drag behavior.
- Keep right-click actions: Feed, Play, Sleep, Open Dashboard, Change Pet.
- Open the dashboard from click or double-click.
- Avoid large panels inside the tiny transparent window.
- Continue supporting click-through behavior when the user is not interacting with the pet.

Expected interaction behavior:

- Left-click or double-click opens the dashboard.
- Right-click opens a compact context menu near the pointer.
- Dragging moves the Tauri window.
- Care need bubbles appear only when meaningful, such as low hunger, low energy, or low happiness.

## Dashboard Mode

Dashboard mode should resize and center the Tauri window. Closing the dashboard returns the app to companion mode and restores the small transparent window.

The dashboard should use a compact app layout rather than a landing page. The character preview should be the visual anchor, with navigation for the management areas.

Dashboard sections:

- Care: current mood, hunger, happiness, energy, and quick actions.
- Characters: choose the active pet.
- Skins: choose cosmetic variants, including locked and premium-ready states.
- Progress: level, bond, streaks, milestones, and care history summary.
- Settings: launch at startup, notifications, always-on-top behavior, movement behavior, reset options.

## Characters

Move from mostly emoji pets to a proper character catalog. The first catalog should include:

- Blob: free starter pet, playful and approachable.
- Cat: free, curious, medium movement.
- Dog: free, playful and loyal, higher happiness response.
- Bunny: free, active and fast.
- Panda: free, lazy and calm, slower movement.
- Penguin: free, curious and calm.
- Fox or Dragon: premium-ready showcase character.
- Custom upload: advanced custom option that uses a user-provided image.

Each character should be represented by structured data:

```ts
type UnlockType = "free" | "premium" | "achievement" | "custom";

interface PetCharacter {
  id: string;
  displayName: string;
  species: string;
  personality: "lazy" | "active" | "playful" | "curious";
  unlockType: UnlockType;
  baseSize: number;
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
```

## Skins And Premium Readiness

Skins should be modeled separately from characters so future paid cosmetics can be added without changing the care system.

The first version should include the UI and state model for locked/premium skins, but it should not process payments. Locked items may be visible with labels such as "Premium" or "Coming soon."

Potential future paid features:

- Premium skins.
- Premium character packs.
- Seasonal accessories.
- Extra idle animations.
- Multiple pets at once.
- Cloud sync.
- Special toys and care items.
- Sound packs or mood themes.

Initial skin model:

```ts
interface PetSkin {
  id: string;
  characterId: string;
  displayName: string;
  unlockType: "free" | "premium" | "achievement";
  themeColor: string;
  isAvailable: boolean;
}
```

## Progress

Progress should make care feel rewarding without turning the first redesign into a large game system.

Initial progress fields:

- Level.
- Bond.
- Current care streak.
- Total feed, play, and sleep actions.
- Last care timestamp.
- Milestones unlocked.

Progress effects:

- Care actions increase bond.
- Bond increases level over time.
- Streaks encourage daily return.
- Milestones can later unlock skins or characters.

## Settings

Settings should include controls for:

- Launch on startup.
- Desktop notifications.
- Always on top.
- Movement behavior: calm, normal, lively.
- Reset pet state.
- Reset all local data.

Only settings supported by the current Tauri app need to be fully wired in the first implementation. Unsupported future settings can be present only if they are clearly disabled or deferred.

## Architecture

The current `Pet.tsx` is doing too much. Split the frontend into smaller units with clear boundaries.

Suggested structure:

```txt
src/
  data/
    petCatalog.ts
    skinCatalog.ts
  types/
    pet.ts
  components/
    CompanionPet.tsx
    PetRenderer.tsx
    PetDashboard.tsx
    ContextMenu.tsx
    CarePanel.tsx
    CharacterPicker.tsx
    SkinPicker.tsx
    ProgressPanel.tsx
    SettingsPanel.tsx
  hooks/
    usePetState.ts
    usePetBehavior.ts
    usePetPersistence.ts
    useTauriWindowMode.ts
```

Responsibilities:

- `CompanionPet`: tiny desktop pet surface and direct interactions.
- `PetDashboard`: larger management UI and tab layout.
- `PetRenderer`: renders character and skin visuals consistently in both modes.
- `petCatalog` and `skinCatalog`: structured character and skin definitions.
- `usePetState`: central pet stats, selected character, selected skin, settings, and progress.
- `usePetBehavior`: autonomous movement, mood, and behavior transitions.
- `usePetPersistence`: load/save local state through Tauri Store.
- `useTauriWindowMode`: resize, position, and configure the Tauri window for companion or dashboard mode.

## Data Flow

On startup:

1. Load persisted pet state.
2. Validate selected character and skin against the catalogs.
3. Initialize default state if persisted data is missing or invalid.
4. Enter companion mode.
5. Position the pet near the lower part of the screen.

During companion mode:

1. Behavior loop updates movement and mood.
2. Stat decay updates hunger, happiness, and energy.
3. Low stats can trigger bubbles and notifications.
4. User actions update stats and progress.
5. State changes are debounced and persisted.

When opening dashboard:

1. Switch app mode to dashboard.
2. Resize and center the Tauri window.
3. Disable click-through behavior.
4. Render dashboard sections using the same pet state.

When closing dashboard:

1. Persist any changes.
2. Switch back to companion mode.
3. Restore tiny transparent window size and last companion position.

## Error Handling

Persistence:

- If Tauri Store is unavailable in browser dev mode, the app should still run with in-memory state.
- Invalid saved character or skin IDs should fall back to the default Blob character and default skin.

Custom upload:

- Accept PNG, JPG, GIF, and WebP.
- Reject unsupported files with a visible error.
- Limit file size to 5 MB.
- If a custom pet image fails to load, fall back to Blob and preserve the rest of the user's state.

Tauri commands:

- Window movement and resizing failures should not crash the app.
- The UI should remain functional in browser dev mode even when Tauri commands fail.

Notifications:

- Request permission only when notifications are enabled.
- If permission is denied, continue without notifications.

## Visual Design

The dashboard should feel like a cozy, polished desktop utility:

- Compact navigation.
- Clear panels and status meters.
- Character preview as the main visual focus.
- Skin and character cards with consistent dimensions.
- Clean selected, locked, hover, and disabled states.
- Avoid a generic oversized marketing hero.
- Avoid a one-note purple gradient palette.

The companion should look like a pet, not a window. The visible chrome should be minimal: pet, shadow, tiny bubbles, and context menu only.

## Testing And Verification

Implementation should verify:

- `npm run build` passes.
- Tauri dev mode starts.
- Companion mode renders without debug UI.
- Dashboard opens and closes correctly.
- Character selection persists.
- Skin selection persists.
- Care actions update stats and progress.
- Browser dev mode does not crash when Tauri commands are unavailable.
- Custom upload validation works.
- Existing user state is migrated or safely defaulted when needed.

## Out Of Scope For First Implementation

- Real payment processing.
- User accounts.
- Cloud sync.
- Multiple simultaneous pets.
- App store packaging polish.
- A complete achievement economy.
- Remote skin downloads.

The first redesign should create the structure and product surface for these features without pretending they are already available.
