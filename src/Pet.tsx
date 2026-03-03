import { useState, useEffect, useCallback, useRef } from "react";
import { invoke } from "@tauri-apps/api/core";
import "./Pet.css";

export type PetState = "idle" | "walking" | "sleeping" | "playing" | "eating" | "scared" | "sitting" | "lying" | "running";

export type PetMood = "happy" | "hungry" | "sleepy" | "excited" | "neutral" | "bored";

// Pet configuration interface
export interface PetConfig {
  id: string;
  name: string;
  image: string;
  size: number;
  speed: number;
  personality: "lazy" | "active" | "playful" | "curious";
  color: string;
}

// Default pets
export const DEFAULT_PETS: PetConfig[] = [
  { id: "cat", name: "Cat", image: "🐱", size: 100, speed: 1, personality: "curious", color: "#FFB366" },
  { id: "dog", name: "Dog", image: "🐕", size: 110, speed: 1.5, personality: "playful", color: "#8B4513" },
  { id: "bunny", name: "Bunny", image: "🐰", size: 80, speed: 2, personality: "active", color: "#FFB6C1" },
  { id: "fox", name: "Fox", image: "🦊", size: 95, speed: 1.3, personality: "curious", color: "#FF6347" },
  { id: "panda", name: "Panda", image: "🐼", size: 120, speed: 0.7, personality: "lazy", color: "#2C2C2C" },
  { id: "penguin", name: "Penguin", image: "🐧", size: 90, speed: 0.9, personality: "curious", color: "#1C1C1C" },
];

interface ContextMenuProps {
  x: number;
  y: number;
  onClose: () => void;
  onFeed: () => void;
  onPlay: () => void;
  onSleep: () => void;
  onCustomize: () => void;
}

function ContextMenu({ x, y, onClose, onFeed, onPlay, onSleep, onCustomize }: ContextMenuProps) {
  useEffect(() => {
    const handleClick = () => onClose();
    window.addEventListener("click", handleClick);
    return () => window.removeEventListener("click", handleClick);
  }, [onClose]);

  return (
    <div className="context-menu" style={{ position: "fixed", left: x, top: y, zIndex: 10000 }} onClick={(e) => e.stopPropagation()}>
      <div className="context-menu-item" onClick={onFeed}>🍖 Feed</div>
      <div className="context-menu-item" onClick={onPlay}>🎾 Play</div>
      <div className="context-menu-item" onClick={onSleep}>💤 Sleep</div>
      <div className="context-menu-divider" />
      <div className="context-menu-item" onClick={onCustomize}>🎨 Customize</div>
    </div>
  );
}

// Pet Customization Panel
interface CustomizationPanelProps {
  isOpen: boolean;
  onClose: () => void;
  currentPet: PetConfig;
  onPetChange: (pet: PetConfig) => void;
}

function CustomizationPanel({ isOpen, onClose, currentPet, onPetChange }: CustomizationPanelProps) {
  const [selectedPet, setSelectedPet] = useState<PetConfig>(currentPet);
  const [customName, setCustomName] = useState(currentPet.name);

  if (!isOpen) return null;

  const handleSave = () => {
    onPetChange({ ...selectedPet, name: customName });
    onClose();
  };

  return (
    <div className="customization-overlay" onClick={onClose}>
      <div className="customization-panel" onClick={(e) => e.stopPropagation()}>
        <div className="panel-header">
          <h2>🎨 Pet Customization</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="panel-content">
          <div className="section">
            <h3>Choose Your Pet</h3>
            <div className="pet-grid">
              {DEFAULT_PETS.map((pet) => (
                <div
                  key={pet.id}
                  className={`pet-option ${selectedPet.id === pet.id ? 'selected' : ''}`}
                  onClick={() => setSelectedPet(pet)}
                >
                  <div className="pet-preview">
                    <span style={{ fontSize: pet.size * 0.5 }}>{pet.image}</span>
                  </div>
                  <div className="pet-info">
                    <span className="pet-name">{pet.name}</span>
                    <span className="pet-traits">{pet.personality}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="section">
            <h3>Pet Name</h3>
            <input
              type="text"
              className="pet-name-input"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="Enter pet name..."
            />
          </div>

          <div className="section">
            <h3>Personality: {selectedPet.personality}</h3>
            <div className="personality-traits">
              <div className={`trait ${selectedPet.personality === 'lazy' ? 'active' : ''}`}>
                😴 Lazy - Sleeps more, moves slowly
              </div>
              <div className={`trait ${selectedPet.personality === 'active' ? 'active' : ''}`}>
                🏃 Active - Moves frequently
              </div>
              <div className={`trait ${selectedPet.personality === 'playful' ? 'active' : ''}`}>
                🎾 Playful - More play actions
              </div>
              <div className={`trait ${selectedPet.personality === 'curious' ? 'active' : ''}`}>
                🔍 Curious - Explores more
              </div>
            </div>
          </div>
        </div>

        <div className="panel-footer">
          <button className="cancel-btn" onClick={onClose}>Cancel</button>
          <button className="save-btn" onClick={handleSave}>Save Pet</button>
        </div>
      </div>
    </div>
  );
}

const MOOD_ICONS: Record<PetMood, string> = {
  happy: "😊", hungry: "🍽️", sleepy: "💤", excited: "🎉", neutral: "😐", bored: "😒",
};

export function Pet() {
  const [position, setPosition] = useState({ x: 200, y: 200 });
  const [state, setState] = useState<PetState>("idle");
  const [mood, setMood] = useState<PetMood>("happy");
  const [facingLeft, setFacingLeft] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [showMood, setShowMood] = useState(false);
  const [screenSize, setScreenSize] = useState({ width: 1920, height: 1080 });
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  const [velocity, setVelocity] = useState({ x: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const [showCustomization, setShowCustomization] = useState(false);
  const [petConfig, setPetConfig] = useState<PetConfig>(DEFAULT_PETS[0]);

  // Stats
  const [hunger, setHunger] = useState(80);
  const [happiness, setHappiness] = useState(90);
  const [energy, setEnergy] = useState(100);

  const dragStartPos = useRef({ x: 0, y: 0 });
  const windowStartPos = useRef({ x: 0, y: 0 });
  const animationFrameRef = useRef<number | null>(null);
  const behaviorTimerRef = useRef<NodeJS.Timeout | null>(null);
  const breathPhase = useRef(0);

  // Handle click-through based on hover
  useEffect(() => {
    invoke("set_ignore_cursor_events", { ignore: !isHovering && !isDragging }).catch(console.error);
  }, [isHovering, isDragging]);

  // Get screen size on mount
  useEffect(() => {
    invoke<[number, number]>("get_screen_size")
      .then((size) => {
        setScreenSize({ width: size[0], height: size[1] });
        setPosition({ x: size[0] / 2 - 50, y: size[1] / 2 - 50 });
      })
      .catch(console.error);
  }, []);

  // Breathing animation
  useEffect(() => {
    const animate = () => {
      if (state === "idle" || state === "sitting") {
        breathPhase.current += 0.02;
      } else if (state === "sleeping") {
        breathPhase.current += 0.01;
      } else if (state === "walking" || state === "running") {
        breathPhase.current += (state === "running" ? 0.15 : 0.08) * petConfig.speed;
      } else if (state === "playing") {
        breathPhase.current += 0.12;
      }
      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);
    return () => { if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current); };
  }, [state, petConfig.speed]);

  // Behavior selection based on personality
  const chooseNextBehavior = useCallback(() => {
    if (isDragging) return;

    const personalityWeights = {
      lazy: { walk: 0.1, run: 0.05, sit: 0.35, lie: 0.3, sleep: 0.15, idle: 0.05 },
      active: { walk: 0.3, run: 0.2, sit: 0.1, lie: 0.05, sleep: 0.05, idle: 0.3 },
      playful: { walk: 0.15, run: 0.15, sit: 0.1, lie: 0.05, sleep: 0.05, idle: 0.5 },
      curious: { walk: 0.35, run: 0.15, sit: 0.15, lie: 0.05, sleep: 0.05, idle: 0.25 },
    };

    const weights = personalityWeights[petConfig.personality];
    const random = Math.random();
    let cumulative = 0;

    if (random < (cumulative += weights.walk)) {
      setState("walking");
      setFacingLeft(Math.random() > 0.5);
      setVelocity({ x: (Math.random() > 0.5 ? 1.5 : -1.5) * petConfig.speed });
    } else if (random < (cumulative += weights.run)) {
      setState("running");
      setFacingLeft(Math.random() > 0.5);
      setVelocity({ x: (Math.random() > 0.5 ? 3 : -3) * petConfig.speed });
    } else if (random < (cumulative += weights.sit)) {
      setState("sitting");
      setVelocity({ x: 0 });
    } else if (random < (cumulative += weights.lie)) {
      setState("lying");
      setVelocity({ x: 0 });
    } else if (random < (cumulative += weights.sleep)) {
      setState("sleeping");
      setVelocity({ x: 0 });
    } else {
      setState("idle");
      setVelocity({ x: 0 });
    }

    if (Math.random() < 0.15) { setShowMood(true); setTimeout(() => setShowMood(false), 2000); }

    const duration = 2000 + Math.random() * 4000;
    behaviorTimerRef.current = setTimeout(() => { chooseNextBehavior(); }, duration);
  }, [isDragging, petConfig]);

  useEffect(() => {
    const timer = setTimeout(() => { chooseNextBehavior(); }, 1000);
    return () => {
      clearTimeout(timer);
      if (behaviorTimerRef.current) clearTimeout(behaviorTimerRef.current);
    };
  }, []);

  // Movement
  useEffect(() => {
    const isMoving = state === "walking" || state === "running";
    if (!isMoving) {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      return;
    }

    let lastTime = performance.now();
    const animate = (time: number) => {
      const delta = (time - lastTime) / 16.67;
      lastTime = time;

      setPosition(prev => {
        let newX = prev.x + velocity.x * delta;
        const margin = 20;
        if (newX <= margin) { newX = margin; setVelocity(v => ({ x: Math.abs(v.x) })); setFacingLeft(false); }
        else if (newX >= screenSize.width - petConfig.size - margin) {
          newX = screenSize.width - petConfig.size - margin;
          setVelocity(v => ({ x: -Math.abs(v.x) }));
          setFacingLeft(true);
        }
        return { ...prev, x: newX };
      });

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);
    return () => { if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current); };
  }, [state, velocity, screenSize, petConfig.size]);

  // Stats decay
  useEffect(() => {
    const statsInterval = setInterval(() => {
      setHunger((h) => Math.max(0, h - 0.3));
      setHappiness((h) => Math.max(0, h - 0.2));
      setEnergy((e) => Math.max(0, e - 0.15));
    }, 20000);
    return () => clearInterval(statsInterval);
  }, []);

  useEffect(() => {
    if (hunger < 30) setMood("hungry");
    else if (energy < 30) setMood("sleepy");
    else if (happiness > 80) setMood("happy");
    else if (happiness < 40) setMood("bored");
    else setMood("neutral");
  }, [hunger, happiness, energy]);

  const handleMouseDown = useCallback(async (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    e.preventDefault();
    setIsDragging(true);
    setState("scared");
    setVelocity({ x: 0 });

    if (behaviorTimerRef.current) clearTimeout(behaviorTimerRef.current);
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);

    dragStartPos.current = { x: e.clientX, y: e.clientY };
    try {
      const pos = await invoke<[number, number]>("get_window_position");
      windowStartPos.current = { x: pos[0], y: pos[1] };
    } catch {
      windowStartPos.current = position;
    }
  }, [position]);

  const handleMouseMove = useCallback(async (e: MouseEvent) => {
    if (!isDragging) return;
    const deltaX = e.clientX - dragStartPos.current.x;
    const deltaY = e.clientY - dragStartPos.current.y;
    const newX = windowStartPos.current.x + deltaX;
    const newY = windowStartPos.current.y + deltaY;
    setPosition({ x: newX, y: newY });
    try { await invoke("set_window_position", { x: Math.round(newX), y: Math.round(newY) }); } catch {}
  }, [isDragging]);

  const handleMouseUp = useCallback(() => {
    if (!isDragging) return;
    setIsDragging(false);
    setState("idle");
    setTimeout(() => chooseNextBehavior(), 300);
  }, [isDragging, chooseNextBehavior]);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
      return () => {
        window.removeEventListener("mousemove", handleMouseMove);
        window.removeEventListener("mouseup", handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenu({ x: e.clientX, y: e.clientY });
  }, []);

  const feed = useCallback(() => {
    setState("eating");
    setHunger((h) => Math.min(100, h + 30));
    setHappiness((h) => Math.min(100, h + 10));
    setContextMenu(null);
    setVelocity({ x: 0 });
    if (behaviorTimerRef.current) clearTimeout(behaviorTimerRef.current);
    setTimeout(() => chooseNextBehavior(), 2500);
  }, [chooseNextBehavior]);

  const play = useCallback(() => {
    setState("playing");
    setHappiness((h) => Math.min(100, h + 20));
    setEnergy((e) => Math.max(0, e - 15));
    setContextMenu(null);
    setVelocity({ x: 0 });
    if (behaviorTimerRef.current) clearTimeout(behaviorTimerRef.current);
    setTimeout(() => chooseNextBehavior(), 3000);
  }, [chooseNextBehavior]);

  const sleep = useCallback(() => {
    setState("sleeping");
    setEnergy((e) => Math.min(100, e + 50));
    setContextMenu(null);
    setVelocity({ x: 0 });
    if (behaviorTimerRef.current) clearTimeout(behaviorTimerRef.current);
    setTimeout(() => chooseNextBehavior(), 8000);
  }, [chooseNextBehavior]);

  const classNames = ["pet", state, isDragging ? "dragging" : "", facingLeft ? "facing-left" : "facing-right"].filter(Boolean).join(" ");

  return (
    <div className="pet-container">
      <div
        className={classNames}
        style={{ left: position.x, top: position.y, width: petConfig.size, height: petConfig.size }}
        onMouseDown={handleMouseDown}
        onContextMenu={handleContextMenu}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        onClick={(e) => { e.stopPropagation(); if (e.detail === 2) play(); }}
      >
        <div className="pet-status">
          <span className="status-item" title={`Hunger: ${Math.round(hunger)}%`}>🍖</span>
          <span className="status-item" title={`Happiness: ${Math.round(happiness)}%`}>💖</span>
          <span className="status-item" title={`Energy: ${Math.round(energy)}%`}>⚡</span>
        </div>

        {showMood && <div className="mood-indicator">{MOOD_ICONS[mood]}</div>}
        {state === "sleeping" && <div className="sleep-bubble">💤</div>}

        <div className="pet-sprite">
          <span style={{ fontSize: petConfig.size * 0.7 }}>{petConfig.image}</span>
        </div>

        <div className="pet-shadow" />
      </div>

      {contextMenu && (
        <ContextMenu
          x={contextMenu.x} y={contextMenu.y}
          onClose={() => setContextMenu(null)}
          onFeed={feed} onPlay={play} onSleep={sleep}
          onCustomize={() => { setContextMenu(null); setShowCustomization(true); }}
        />
      )}

      <CustomizationPanel
        isOpen={showCustomization}
        onClose={() => setShowCustomization(false)}
        currentPet={petConfig}
        onPetChange={setPetConfig}
      />
    </div>
  );
}

export default Pet;