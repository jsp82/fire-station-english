import { useLayoutEffect, useRef } from 'react';

const STATE_KEY = 'fireStationRouteV1';
type Entry<T> = { id: string; key: string; previousKey?: string; snapshot: T };

function readEntry<T>(state: unknown): Entry<T> | undefined {
  if (!state || typeof state !== 'object') return;
  const value = (state as Record<string, unknown>)[STATE_KEY] as Partial<Entry<T>> | undefined;
  return value && typeof value.id === 'string' && typeof value.key === 'string' && value.snapshot
    ? (value as Entry<T>) : undefined;
}

export function useStationHistory<T>(key: string, snapshot: T, restore: (snapshot: T) => void) {
  const current = useRef<Entry<T>>();
  const restoring = useRef(false);
  const latest = useRef(restore);
  latest.current = restore;
  // Remember gameplay updates in memory. Only screen changes make browser entries.
  const memory = useRef(new Map<string, T>());

  useLayoutEffect(() => {
    const navigate = (entry: Entry<T>) => {
      current.current = entry;
      restoring.current = true;
      latest.current(memory.current.get(entry.id) ?? entry.snapshot);
    };
    const onPop = (event: PopStateEvent) => {
      const entry = readEntry<T>(event.state);
      if (entry) navigate(entry);
    };
    if (!current.current) {
      const existing = readEntry<T>(window.history.state);
      if (existing) navigate(existing);
    }
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useLayoutEffect(() => {
    const previous = current.current;
    if (restoring.current) {
      if (previous?.key !== key) return;
      restoring.current = false;
    }
    if (!previous || previous.key !== key) {
      const entry: Entry<T> = { id: crypto.randomUUID(), previousKey: previous?.key, key, snapshot };
      if (previous) window.history.pushState({ [STATE_KEY]: entry }, '');
      else window.history.replaceState({ ...window.history.state, [STATE_KEY]: entry }, '');
      current.current = entry;
    }
    const id = current.current!.id;
    if (memory.current.size > 160 && !memory.current.has(id)) {
      const oldest = memory.current.keys().next().value;
      if (oldest) memory.current.delete(oldest);
    }
    memory.current.set(id, snapshot);
  }, [key, snapshot]);

  return (fromKey: string, previousIsAllowed: (previousKey: string) => boolean) => {
    const entry = readEntry<T>(window.history.state);
    if (!entry?.previousKey || entry.key !== fromKey || !previousIsAllowed(entry.previousKey)) return false;
    window.history.back();
    return true;
  };
}
