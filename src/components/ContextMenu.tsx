import { useEffect } from "react";

interface ContextMenuProps {
  x: number;
  y: number;
  onClose: () => void;
  onFeed: () => void;
  onPlay: () => void;
  onSleep: () => void;
  onDashboard: () => void;
  onCharacters: () => void;
}

export function ContextMenu({
  x,
  y,
  onClose,
  onFeed,
  onPlay,
  onSleep,
  onDashboard,
  onCharacters,
}: ContextMenuProps) {
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const menu = document.querySelector(".context-menu");
      if (menu && !menu.contains(event.target as Node)) onClose();
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  const run = (action: () => void) => {
    action();
    onClose();
  };

  return (
    <div
      className="context-menu"
      style={{ left: x, top: y }}
      role="menu"
      onClick={(event) => event.stopPropagation()}
    >
      <button type="button" className="context-menu-item" onClick={() => run(onFeed)}>Feed</button>
      <button type="button" className="context-menu-item" onClick={() => run(onPlay)}>Play</button>
      <button type="button" className="context-menu-item" onClick={() => run(onSleep)}>Sleep</button>
      <div className="context-menu-divider" />
      <button type="button" className="context-menu-item" onClick={() => run(onDashboard)}>Open Dashboard</button>
      <button type="button" className="context-menu-item" onClick={() => run(onCharacters)}>Change Pet</button>
    </div>
  );
}
