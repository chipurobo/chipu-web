/**
 * What a learner's account remembers: the Accessibility settings and how far
 * they are in each lesson. It is kept on their own sign-in, so it follows them
 * to any computer, with a copy on this device for when the connection is down.
 */
import { useCallback, useSyncExternalStore } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/auth';

export interface LearnerSettings { captions: boolean; sounds: boolean; still: boolean }
/** Screen numbers: where they are now, and the furthest they have been. */
export interface LessonPlace { at: number; far: number }
interface Memory { settings: LearnerSettings; places: Record<string, LessonPlace> }

const fallback: LearnerSettings = { captions: true, sounds: true, still: false };
const key = (userId: string) => `chipurobo:learner:${userId}`;
const memories = new Map<string, Memory>();
const listeners = new Set<() => void>();
let saving: ReturnType<typeof setTimeout> | undefined;

function load(userId: string, account: Record<string, unknown> | undefined): Memory {
  const known = memories.get(userId);
  if (known) return known;
  let local: Partial<Memory> = {};
  try { local = JSON.parse(localStorage.getItem(key(userId)) ?? '{}'); } catch { /* private window */ }
  const saved = (account?.learner ?? {}) as Partial<Memory>;
  const places = { ...saved.places };
  // The further of the two wins, so work done without a connection is not lost.
  for (const [id, place] of Object.entries(local.places ?? {})) if (!places[id] || place.far > places[id].far) places[id] = place;
  const memory = { settings: { ...fallback, ...local.settings, ...saved.settings }, places };
  memories.set(userId, memory);
  return memory;
}

function keep(userId: string, memory: Memory) {
  memories.set(userId, memory);
  try { localStorage.setItem(key(userId), JSON.stringify(memory)); } catch { /* private window */ }
  listeners.forEach((tell) => tell());
  clearTimeout(saving);
  saving = setTimeout(() => { void supabase.auth.updateUser({ data: { learner: memory } }).catch(() => { /* the copy on this device stays */ }); }, 800);
}

const listen = (tell: () => void) => { listeners.add(tell); return () => { listeners.delete(tell); }; };

export function useLearnerMemory() {
  const { user } = useAuth();
  const userId = user?.id ?? 'nobody';
  const memory = useSyncExternalStore(listen, () => load(userId, user?.user_metadata));
  const setSettings = useCallback((settings: LearnerSettings) => keep(userId, { ...memories.get(userId)!, settings }), [userId]);
  const setPlace = useCallback((lessonId: string, at: number) => {
    const now = memories.get(userId)!;
    const before = now.places[lessonId];
    if (before?.at === at) return;
    keep(userId, { ...now, places: { ...now.places, [lessonId]: { at, far: Math.max(at, before?.far ?? 0) } } });
  }, [userId]);
  return { settings: memory.settings, places: memory.places, setSettings, setPlace };
}
