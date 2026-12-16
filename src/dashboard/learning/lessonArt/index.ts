/**
 * The design's pictures for a screen-by-screen lesson: each screen's drawing,
 * how it changes when an answer is right or wrong, and where the design puts
 * each piece of the screen's text on its 960 x 540 stage. The words themselves
 * always come from the lesson. Built from the design files by
 * tests/tools/build_bean.py.
 */
import { useEffect, useState, type CSSProperties } from 'react';
import lessonOne from './lesson-1.json?url';

export interface ArtSlot {
  x: number; y: number; w: number; h: number; fs: number; lh: number; fw: number; color: string;
  centre?: boolean;
  /** How many words the design puts on each line. */ lines?: number[];
  /** Parts of the text in another colour: [words, colour]. */ tints?: [number, string][];
}
export interface ArtScreen { step: string; art: string; slots: Record<string, ArtSlot>; states?: Record<string, string> }
export interface LessonArt { chipIcon: string; cards: Record<string, { color: string; svg: string }>; posters: Record<string, string>; screens: ArtScreen[] }
export type Vars = CSSProperties & Record<`--${string}`, string | number>;

/** Fetched as a file with a hashed name, so it is cached and other pages stay small. */
const packs: Record<string, string> = { 'b10c1000-0000-4000-8000-000000000001': lessonOne };

/** undefined while it loads; null when the lesson has no pictures or they could not be fetched. */
export function useLessonArt(lessonId: string): LessonArt | null | undefined {
  const [art, setArt] = useState<LessonArt | null | undefined>(() => (packs[lessonId] ? undefined : null));
  useEffect(() => {
    const url = packs[lessonId];
    if (!url) return;
    let live = true;
    fetch(url).then((answer) => (answer.ok ? answer.json() : null)).catch(() => null)
      .then((data: LessonArt | null) => { if (live) setArt(data); });
    return () => { live = false; };
  }, [lessonId]);
  return art;
}

export const placeAt = (slot: { x: number; y: number; w: number; h: number }): Vars => ({ '--x': slot.x, '--y': slot.y, '--w': slot.w, '--h': slot.h });
export const lookOf = (slot: ArtSlot): Vars => ({ ...placeAt(slot), '--fs': slot.fs, '--lh': slot.lh, '--fw': slot.fw, '--slot-ink': slot.color, '--align': slot.centre ? 'center' : 'left' });

/** The text with the design's own line breaks, as pieces of one colour each. */
export function piecesOf(text: string, slot: ArtSlot): { text: string; color?: string }[] {
  const words = text.trim().split(/\s+/);
  const ends = new Set<number>();
  let at = 0;
  for (const count of slot.lines ?? []) { at += count; ends.add(at); }
  const tints = slot.tints ?? [[words.length, '']];
  const out: { text: string; color?: string }[] = [];
  let n = 0;
  for (const [count, color] of tints) {
    let piece = '';
    for (let i = 0; i < count && n < words.length; i += 1) { piece += words[n]; n += 1; if (n < words.length) piece += ends.has(n) ? '\n' : ' '; }
    out.push({ text: piece, color: color || undefined });
  }
  if (n < words.length) out.push({ text: words.slice(n).join(' ') });
  return out;
}
