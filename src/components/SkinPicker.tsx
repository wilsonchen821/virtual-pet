import { SKIN_CATALOG } from "../data/skinCatalog";
import type { CSSProperties } from "react";
import type { PetCharacter } from "../types/pet";

interface SkinPickerProps {
  character: PetCharacter;
  selectedSkinId: string;
  onSelect: (skinId: string) => void;
}

export function SkinPicker({ character, selectedSkinId, onSelect }: SkinPickerProps) {
  const skins = SKIN_CATALOG.filter((skin) => skin.characterId === character.id);

  return (
    <section className="dashboard-panel picker-panel">
      <div className="panel-heading">
        <p className="eyebrow">Skins</p>
        <h2>{character.displayName} looks</h2>
        <p>Premium and achievement skins are modeled now and can be unlocked later.</p>
      </div>

      <div className="skin-grid">
        {skins.map((skin) => (
          <button
            type="button"
            key={skin.id}
            className={`skin-card ${selectedSkinId === skin.id ? "selected" : ""}`}
            disabled={!skin.isAvailable}
            onClick={() => onSelect(skin.id)}
          >
            <span
              className={`skin-swatch skin-${skin.pattern}`}
              style={{
                "--pet-color": skin.themeColor,
                "--pet-accent": skin.accentColor,
              } as CSSProperties}
            />
            <strong>{skin.displayName}</strong>
            <span>{skin.isAvailable ? "Available" : skin.unlockType === "premium" ? "Premium" : "Achievement"}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
