import { useCallback, useEffect, useState } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import type { PetAction, PetBehaviorState, PetCharacter, PetMood, PetSkin } from "../types/pet";
import { ContextMenu } from "./ContextMenu";
import { PetRenderer } from "./PetRenderer";

interface CompanionPetProps {
  character: PetCharacter;
  skin: PetSkin;
  behaviorState: PetBehaviorState;
  mood: PetMood;
  facingLeft: boolean;
  isDragging: boolean;
  showMood: boolean;
  onCare: (action: PetAction) => void;
  onOpenDashboard: (section?: "characters") => void;
  onStartDrag: (position: { x: number; y: number }) => void;
  onDragTo: (position: { x: number; y: number }) => void;
  onEndDrag: () => void;
}

const MOOD_LABELS: Record<PetMood, string> = {
  happy: "Happy",
  hungry: "Hungry",
  sleepy: "Sleepy",
  excited: "Excited",
  neutral: "Okay",
  bored: "Bored",
};

export function CompanionPet({
  character,
  skin,
  behaviorState,
  mood,
  facingLeft,
  isDragging,
  showMood,
  onCare,
  onOpenDashboard,
  onStartDrag,
  onDragTo,
  onEndDrag,
}: CompanionPetProps) {
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);

  const handleMouseDown = useCallback((event: ReactMouseEvent) => {
    if (event.button !== 0) return;
    event.preventDefault();
    onStartDrag({ x: event.clientX, y: event.clientY });
  }, [onStartDrag]);

  useEffect(() => {
    if (!isDragging) return;
    const handleMove = (event: MouseEvent) => onDragTo({ x: event.clientX, y: event.clientY });
    window.addEventListener("mousemove", handleMove);
    window.addEventListener("mouseup", onEndDrag);
    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseup", onEndDrag);
    };
  }, [isDragging, onDragTo, onEndDrag]);

  const runCare = (action: PetAction) => onCare(action);

  return (
    <div className="companion-root">
      <button
        type="button"
        className={[
          "companion-pet",
          behaviorState,
          isDragging ? "dragging" : "",
          facingLeft ? "facing-left" : "facing-right",
        ].join(" ")}
        style={{ width: character.baseSize, height: character.baseSize }}
        onMouseDown={handleMouseDown}
        onContextMenu={(event) => {
          event.preventDefault();
          event.stopPropagation();
          setContextMenu({ x: event.clientX, y: event.clientY });
        }}
        onClick={(event) => {
          if (isDragging) return;
          event.stopPropagation();
          onOpenDashboard();
        }}
        aria-label="Open pet dashboard"
      >
        {(showMood || mood === "hungry" || mood === "sleepy" || mood === "bored") && (
          <span className={`mood-bubble mood-${mood}`}>{MOOD_LABELS[mood]}</span>
        )}
        {behaviorState === "sleeping" && <span className="sleep-bubble">Zzz</span>}
        <span className="companion-sprite">
          <PetRenderer character={character} skin={skin} state={behaviorState} facingLeft={facingLeft} />
        </span>
        <span className="pet-shadow" />
      </button>

      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          onClose={() => setContextMenu(null)}
          onFeed={() => runCare("feed")}
          onPlay={() => runCare("play")}
          onSleep={() => runCare("sleep")}
          onDashboard={() => onOpenDashboard()}
          onCharacters={() => onOpenDashboard("characters")}
        />
      )}
    </div>
  );
}
