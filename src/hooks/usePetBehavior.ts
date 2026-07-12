import { useCallback, useEffect, useRef, useState } from "react";
import type {
  AppMode,
  MovementMode,
  PetBehaviorState,
  PetCharacter,
  PetMood,
  PetStats,
  Position,
} from "../types/pet";
import { COMPANION_SIZE } from "./useTauriWindowMode";

interface UsePetBehaviorOptions {
  appMode: AppMode;
  character: PetCharacter;
  stats: PetStats;
  movementMode: MovementMode;
  screenSize: { width: number; height: number };
  companionPosition: Position;
  setCompanionPosition: (position: Position) => void;
  moveWindow: (position: Position) => void;
  getWindowPosition: () => Promise<Position | null>;
}

const MOOD_BY_STAT: Array<{ mood: PetMood; test: (stats: PetStats) => boolean }> = [
  { mood: "hungry", test: (stats) => stats.hunger < 30 },
  { mood: "sleepy", test: (stats) => stats.energy < 30 },
  { mood: "bored", test: (stats) => stats.happiness < 42 },
  { mood: "happy", test: (stats) => stats.happiness > 78 },
];

function getMood(stats: PetStats): PetMood {
  return MOOD_BY_STAT.find((entry) => entry.test(stats))?.mood ?? "neutral";
}

function modeMultiplier(mode: MovementMode) {
  if (mode === "calm") return 0.65;
  if (mode === "lively") return 1.25;
  return 1;
}

export function usePetBehavior({
  appMode,
  character,
  stats,
  movementMode,
  screenSize,
  companionPosition,
  setCompanionPosition,
  moveWindow,
  getWindowPosition,
}: UsePetBehaviorOptions) {
  const [behaviorState, setBehaviorState] = useState<PetBehaviorState>("idle");
  const [mood, setMood] = useState<PetMood>("happy");
  const [facingLeft, setFacingLeft] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [showMood, setShowMood] = useState(false);
  const [velocity, setVelocity] = useState({ x: 0, y: 0 });
  const behaviorTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const dragStartMouse = useRef({ x: 0, y: 0 });
  const dragStartWindow = useRef<Position>(companionPosition);

  useEffect(() => {
    setMood(getMood(stats));
  }, [stats]);

  const stopBehaviorTimer = useCallback(() => {
    if (behaviorTimerRef.current) clearTimeout(behaviorTimerRef.current);
  }, []);

  const chooseNextBehavior = useCallback(() => {
    if (appMode !== "companion" || isDragging) return;

    const movement = character.movementProfile;
    const activity = movement.activity * modeMultiplier(movementMode);
    const speed = movement.speed * modeMultiplier(movementMode);
    const weights = {
      lazy: { walk: 0.1, run: 0.02, sit: 0.35, lie: 0.28, sleep: 0.18, idle: 0.07, jump: 0 },
      active: { walk: 0.22, run: 0.16, sit: 0.09, lie: 0.04, sleep: 0.04, idle: 0.32, jump: 0.13 },
      playful: { walk: 0.12, run: 0.13, sit: 0.1, lie: 0.05, sleep: 0.05, idle: 0.42, jump: 0.13 },
      curious: { walk: 0.26, run: 0.1, sit: 0.15, lie: 0.05, sleep: 0.05, idle: 0.34, jump: 0.05 },
    }[character.personality];

    const roll = Math.random();
    let cursor = 0;

    if (roll < (cursor += weights.jump * activity)) {
      setBehaviorState("jumping");
      setFacingLeft(Math.random() > 0.5);
      setVelocity({ x: (Math.random() > 0.5 ? 2 : -2) * speed, y: -3.1 });
      setTimeout(() => {
        setBehaviorState("idle");
        setVelocity({ x: 0, y: 0 });
      }, 540);
    } else if (roll < (cursor += weights.walk * activity)) {
      const direction = Math.random() > 0.5 ? 1 : -1;
      setBehaviorState("walking");
      setFacingLeft(direction < 0);
      setVelocity({ x: direction * 1.45 * speed, y: 0 });
    } else if (roll < (cursor += weights.run * activity)) {
      const direction = Math.random() > 0.5 ? 1 : -1;
      setBehaviorState("running");
      setFacingLeft(direction < 0);
      setVelocity({ x: direction * 2.5 * speed, y: 0 });
    } else if (roll < (cursor += weights.sit)) {
      setBehaviorState("sitting");
      setVelocity({ x: 0, y: 0 });
    } else if (roll < (cursor += weights.lie)) {
      setBehaviorState("lying");
      setVelocity({ x: 0, y: 0 });
    } else if (roll < (cursor += weights.sleep)) {
      setBehaviorState("sleeping");
      setVelocity({ x: 0, y: 0 });
    } else {
      setBehaviorState("idle");
      setVelocity({ x: 0, y: 0 });
    }

    if (Math.random() < 0.22) {
      setShowMood(true);
      setTimeout(() => setShowMood(false), 1800);
    }

    const delay = 2200 + Math.random() * 4200;
    behaviorTimerRef.current = setTimeout(() => chooseNextBehavior(), delay);
  }, [appMode, character, isDragging, movementMode]);

  useEffect(() => {
    if (appMode !== "companion") {
      stopBehaviorTimer();
      setVelocity({ x: 0, y: 0 });
      setBehaviorState("idle");
      return;
    }
    const timer = setTimeout(() => chooseNextBehavior(), 900);
    return () => {
      clearTimeout(timer);
      stopBehaviorTimer();
    };
  }, [appMode, chooseNextBehavior, stopBehaviorTimer]);

  useEffect(() => {
    if (appMode !== "companion") return;
    const isMoving = behaviorState === "walking" || behaviorState === "running" || behaviorState === "jumping";
    if (!isMoving && velocity.x === 0 && velocity.y === 0) return;

    let lastTime = performance.now();
    const gravity = 0.15;
    const groundY = screenSize.height - COMPANION_SIZE.height - 20;
    const maxX = screenSize.width - COMPANION_SIZE.width;

    const animate = (time: number) => {
      const delta = (time - lastTime) / 16.67;
      lastTime = time;

      const previous = companionPosition;
      let nextX = previous.x + velocity.x * delta;
      let nextY = previous.y + velocity.y * delta;

      if (nextX <= 0) {
        nextX = 0;
        setVelocity((current) => ({ x: Math.abs(current.x), y: current.y }));
        setFacingLeft(false);
      } else if (nextX >= maxX) {
        nextX = maxX;
        setVelocity((current) => ({ x: -Math.abs(current.x), y: current.y }));
        setFacingLeft(true);
      }

      if (behaviorState === "jumping") {
        setVelocity((current) => ({ x: current.x, y: current.y + gravity * delta }));
        if (nextY >= groundY) {
          nextY = groundY;
          setVelocity({ x: 0, y: 0 });
          setBehaviorState("idle");
        }
      } else {
        nextY = groundY;
      }

      const nextPosition = { x: nextX, y: nextY };
      setCompanionPosition(nextPosition);
      moveWindow(nextPosition);
      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [
    appMode,
    behaviorState,
    companionPosition,
    moveWindow,
    screenSize.height,
    screenSize.width,
    setCompanionPosition,
    velocity.x,
    velocity.y,
  ]);

  const startDrag = useCallback(async (mousePosition: Position) => {
    stopBehaviorTimer();
    setIsDragging(true);
    setBehaviorState("scared");
    setVelocity({ x: 0, y: 0 });
    dragStartMouse.current = mousePosition;
    dragStartWindow.current = (await getWindowPosition()) ?? companionPosition;
  }, [companionPosition, getWindowPosition, stopBehaviorTimer]);

  const dragTo = useCallback((mousePosition: Position) => {
    if (!isDragging) return;
    const nextPosition = {
      x: dragStartWindow.current.x + (mousePosition.x - dragStartMouse.current.x),
      y: dragStartWindow.current.y + (mousePosition.y - dragStartMouse.current.y),
    };
    setCompanionPosition(nextPosition);
    moveWindow(nextPosition);
  }, [isDragging, moveWindow, setCompanionPosition]);

  const endDrag = useCallback(() => {
    if (!isDragging) return;
    setIsDragging(false);
    setBehaviorState("idle");
    setTimeout(() => chooseNextBehavior(), 300);
  }, [chooseNextBehavior, isDragging]);

  const triggerActionState = useCallback((action: "feed" | "play" | "sleep") => {
    stopBehaviorTimer();
    setVelocity({ x: 0, y: 0 });
    setBehaviorState(action === "feed" ? "eating" : action === "play" ? "playing" : "sleeping");
    setShowMood(true);
    setTimeout(() => setShowMood(false), 1800);
    setTimeout(() => chooseNextBehavior(), action === "sleep" ? 5200 : 2200);
  }, [chooseNextBehavior, stopBehaviorTimer]);

  return {
    behaviorState,
    mood,
    facingLeft,
    isDragging,
    showMood,
    startDrag,
    dragTo,
    endDrag,
    triggerActionState,
  };
}
