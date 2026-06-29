import { useEffect, useRef, useCallback } from "react";
import { LazyStore } from "@tauri-apps/plugin-store";
import type { PetConfig } from "../Pet";

interface PetState {
  petConfig: PetConfig;
  customPets: PetConfig[];
  position: { x: number; y: number };
  hunger: number;
  happiness: number;
  energy: number;
}

const STORE_PATH = "pet-state.json";

export function usePetStore() {
  const storeRef = useRef<LazyStore | null>(null);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const getStore = useCallback(async (): Promise<LazyStore> => {
    if (!storeRef.current) {
      storeRef.current = new LazyStore(STORE_PATH);
      await storeRef.current.init();
    }
    return storeRef.current;
  }, []);

  const debouncedSave = useCallback((key: string, value: unknown) => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(async () => {
      try {
        const store = await getStore();
        await store.set(key, value);
        await store.save();
      } catch (err) {
        // Store may not be available in dev without Tauri context
      }
    }, 300);
  }, [getStore]);

  const saveAll = useCallback(async (state: Partial<PetState>) => {
    try {
      const store = await getStore();
      const entries = Object.entries(state) as [string, unknown][];
      for (const [key, value] of entries) {
        await store.set(key, value);
      }
      await store.save();
    } catch {
      // Store unavailable
    }
  }, [getStore]);

  const loadState = useCallback(async (): Promise<Partial<PetState> | null> => {
    try {
      const store = await getStore();
      const keys = await store.keys();
      if (keys.length === 0) return null;

      const state: Partial<PetState> = {};
      for (const key of keys) {
        const value = await store.get<unknown>(key);
        if (value !== undefined) {
          (state as Record<string, unknown>)[key] = value;
        }
      }
      return state;
    } catch {
      return null;
    }
  }, [getStore]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      storeRef.current?.close().catch(() => {});
    };
  }, []);

  return { saveAll, loadState, debouncedSave };
}
