/**
 * The design pack's pictures for a screen-by-screen lesson. Each screen has
 * the pack's own drawing with the words taken out, and where the pack puts
 * each piece of the screen's text, measured in its 960 x 540 stage. The words
 * themselves always come from the lesson. Built from the pack by
 * tests/tools/build_art.py.
 */
import { useEffect, useState, type CSSProperties } from 'react';
import lessonOne from './lesson-1.json?url';

export type ArtSlot = {
  x: number; y: number; w: number; h: number;
  fs: number; fw: string; color: string | null; align: 'left' | 'center';
  fill?: string | null; stroke?: string | null; sw?: number | null; rx?: number; pl?: number; pr?: number; pt?: number; lh?: number; /** One line of words in the pack: centred top to bottom. */ one?: boolean;
  /** Drawings that sit inside the box: an illustration, a bulb, a white backing. */
  icons?: string; tail?: string; loose?: boolean;
  disc?: { x: number; y: number; s: number; fill: string };
  mark?: { word: string; fill: string };
};
export type ArtRect = { x: number; y: number; w: number; h: number };
export type ArtScreen = { step: string; art: string; slots: Record<string, ArtSlot>; panel: ArtRect | null };
export type LessonArt = { chipIcon: string; icons: Record<string, { svg: string; color: string | null; w: number; h: number; pt: number }>; screens: ArtScreen[] };

/** Fetched as a file with a hashed name, so it is cached and never type-checked. */
const packs: Record<string, string> = {
  'b10c1000-0000-4000-8000-000000000001': lessonOne,
};

/** The pack for a lesson, loaded on its own so other pages stay small: undefined while it loads, null when there is none. */
export function useLessonArt(lessonId: string, screens: number): LessonArt | null | undefined {
  const [art, setArt] = useState<LessonArt | null | undefined>(() => (packs[lessonId] ? undefined : null));
  useEffect(() => {
    let live = true;
    const url = packs[lessonId];
    if (!url) { setArt(null); return; }
    fetch(url).then((response) => response.json() as Promise<LessonArt>).then((pack) => {
      // A pack drawn for a different version of the lesson is not used.
      if (live) setArt(pack.screens.length === screens ? pack : null);
    }).catch(() => { if (live) setArt(null); });
    return () => { live = false; };
  }, [lessonId, screens]);
  return art;
}

const words = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').replace(/\b(the|a|an)\b/g, ' ').replace(/\s+/g, ' ').trim();
/** The pack's drawing for a step card, found by its words ("Pour the chai into the cup" finds "Pour chai into the cup"). */
export function iconFor(art: LessonArt | null, label: string) {
  if (!art) return undefined;
  const want = words(label);
  return Object.entries(art.icons).find(([key]) => words(key) === want)?.[1];
}

export type Vars = CSSProperties & Record<`--${string}`, string | number>;

/** Where a box sits, in the pack's 960 x 540 stage, less an offset for boxes inside a group. */
export function placeAt(rect: ArtRect, offset?: ArtRect): Vars {
  return { '--x': rect.x - (offset?.x ?? 0), '--y': rect.y - (offset?.y ?? 0), '--w': rect.w, '--h': rect.h };
}

export function lookOf(slot: ArtSlot, offset?: ArtRect): Vars {
  return {
    ...placeAt(slot, offset), '--fs': slot.fs, '--pl': slot.pl ?? 8, '--pr': slot.pr ?? slot.pl ?? 8, '--pt': slot.pt ?? 0, '--lh': slot.lh ?? 1.3, '--rx': slot.rx ?? 0, '--sw': slot.sw ?? 0,
    '--fill': slot.fill ?? 'transparent', '--stroke': slot.stroke ?? 'transparent', '--ink': slot.color ?? '#1f2623',
    fontWeight: Math.min(800, Number(slot.fw) || 400), textAlign: slot.align,
  };
}

/** The box around a group of places, so a list keeps its list semantics. */
export function groupRect(slots: ArtSlot[]): ArtRect {
  const x = Math.min(...slots.map((slot) => slot.x)); const y = Math.min(...slots.map((slot) => slot.y));
  return { x, y, w: Math.max(...slots.map((slot) => slot.x + slot.w)) - x, h: Math.max(...slots.map((slot) => slot.y + slot.h)) - y };
}

/** Where the heading goes when the pack's screen has no banner: between the two chips. */
export const headingRow: ArtSlot = { x: 178, y: 12, w: 520, h: 38, fs: 18, fw: '700', color: '#1f2623', align: 'center', fill: '#ffffff', rx: 19, pl: 16, pt: 7 };

/** Settings from the Accessibility dialog, kept on this device. */
export type PlayerSettings = { captions: boolean; sounds: boolean; still: boolean };
const settingsKey = 'chipurobo:lesson-settings';
export function usePlayerSettings(): [PlayerSettings, (next: PlayerSettings) => void] {
  const [settings, setSettings] = useState<PlayerSettings>(() => {
    const fallback = { captions: true, sounds: true, still: false };
    try { return { ...fallback, ...JSON.parse(localStorage.getItem(settingsKey) ?? '{}') }; } catch { return fallback; }
  });
  return [settings, (next) => { setSettings(next); try { localStorage.setItem(settingsKey, JSON.stringify(next)); } catch { /* private window */ } }];
}
