import { Blob } from "../assets/Blob";
import type { CSSProperties } from "react";
import type { PetBehaviorState, PetCharacter, PetSkin } from "../types/pet";

interface PetRendererProps {
  character: PetCharacter;
  skin: PetSkin;
  state: PetBehaviorState;
  size?: number;
  facingLeft?: boolean;
  customImage?: string;
}

export function PetRenderer({
  character,
  skin,
  state,
  size,
  facingLeft = false,
  customImage,
}: PetRendererProps) {
  const petSize = size ?? character.baseSize;

  if (customImage) {
    return (
      <img
        className="custom-renderer-image"
        src={customImage}
        alt={character.displayName}
        style={{ width: petSize, height: petSize }}
      />
    );
  }

  if (character.id === "blob") {
    return (
      <Blob
        state={state}
        size={petSize}
        facingLeft={facingLeft}
        color={skin.themeColor}
        accentColor={skin.accentColor}
      />
    );
  }

  return (
    <div
      className={[
        "mascot",
        `mascot-${character.id}`,
        `mascot-${state}`,
        facingLeft ? "mascot-left" : "mascot-right",
        `skin-${skin.pattern}`,
      ].join(" ")}
      style={{
        "--pet-size": `${petSize}px`,
        "--pet-color": skin.themeColor,
        "--pet-accent": skin.accentColor,
      } as CSSProperties}
      aria-label={character.displayName}
    >
      <div className="mascot-tail" />
      <div className="mascot-ear mascot-ear-left" />
      <div className="mascot-ear mascot-ear-right" />
      <div className="mascot-body">
        <div className="mascot-face">
          <div className="mascot-eye mascot-eye-left" />
          <div className="mascot-eye mascot-eye-right" />
          <div className="mascot-nose" />
          <div className="mascot-mouth" />
          <div className="mascot-belly" />
        </div>
      </div>
      <div className="mascot-foot mascot-foot-left" />
      <div className="mascot-foot mascot-foot-right" />
      {character.id === "dragon" && <div className="mascot-wing" />}
    </div>
  );
}
