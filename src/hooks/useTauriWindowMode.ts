import { useCallback, useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import type { AppMode, Position } from "../types/pet";

export const COMPANION_SIZE = { width: 160, height: 180 };
export const DASHBOARD_SIZE = { width: 920, height: 640 };

async function safeInvoke<T>(command: string, args?: Record<string, unknown>) {
  try {
    return await invoke<T>(command, args);
  } catch {
    return null;
  }
}

export function useTauriWindowMode(
  appMode: AppMode,
  companionPosition: Position,
  alwaysOnTop: boolean,
) {
  const [screenSize, setScreenSize] = useState({ width: 1440, height: 900 });

  useEffect(() => {
    safeInvoke<[number, number]>("get_screen_size").then((size) => {
      if (size) setScreenSize({ width: size[0], height: size[1] });
    });
  }, []);

  useEffect(() => {
    safeInvoke("set_always_on_top", { alwaysOnTop });
  }, [alwaysOnTop]);

  useEffect(() => {
    if (appMode === "dashboard") {
      const x = Math.round((screenSize.width - DASHBOARD_SIZE.width) / 2);
      const y = Math.round((screenSize.height - DASHBOARD_SIZE.height) / 2);
      safeInvoke("set_window_size", DASHBOARD_SIZE);
      safeInvoke("set_window_position", { x, y });
      safeInvoke("set_ignore_cursor_events", { ignore: false });
      safeInvoke("bring_to_front");
      return;
    }

    safeInvoke("set_window_size", COMPANION_SIZE);
    safeInvoke("set_ignore_cursor_events", { ignore: false });
  }, [appMode, screenSize.height, screenSize.width]);

  useEffect(() => {
    if (appMode !== "companion") return;
    safeInvoke("set_window_position", {
      x: Math.round(companionPosition.x),
      y: Math.round(companionPosition.y),
    });
  }, [appMode, companionPosition.x, companionPosition.y]);

  const moveWindow = useCallback((position: Position) => {
    safeInvoke("set_window_position", {
      x: Math.round(position.x),
      y: Math.round(position.y),
    });
  }, []);

  const getWindowPosition = useCallback(async () => {
    const position = await safeInvoke<[number, number]>("get_window_position");
    return position ? { x: position[0], y: position[1] } : null;
  }, []);

  return {
    screenSize,
    moveWindow,
    getWindowPosition,
  };
}
