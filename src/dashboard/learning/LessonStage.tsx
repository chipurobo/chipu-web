/**
 * The lesson screen as the design pack draws it: the pack's own picture, with
 * the screen's words laid on top as real text, each where the pack puts it.
 * On a stage narrower than the pack (960 px), where its text would be smaller
 * than 16 px, the picture sits on top and the words follow it in one column.
 * The words come in reading order in the page, so Tab and screen readers
 * follow the screen from top to bottom.
 */
import { useRef, type ReactNode } from 'react';
import { lookOf, type ArtRect, type ArtSlot, type LessonArt, type PlayerSettings, type Vars } from './lessonArt';


/** A drawing that belongs inside a box (an illustration, a bulb, a bubble's tail), at the pack's size. */
function Inlay({ svg, className = '' }: { svg: string; className?: string }) {
  return <span aria-hidden="true" className={`lp-inlay ${className}`} dangerouslySetInnerHTML={{ __html: svg }} />;
}

/** One piece of the screen's text, in its place. */
export function At({ slot, offset, as: Tag = 'p', className = '', number, children, focus = true }: {
  slot: ArtSlot; offset?: ArtRect; as?: 'p' | 'li' | 'div' | 'h2' | 'h3'; className?: string; number?: number; children: ReactNode; focus?: boolean;
}) {
  return (
    <Tag tabIndex={focus ? 0 : undefined} className={`lp-at ${slot.loose ? 'is-loose' : 'is-box'}${slot.one && !slot.icons ? ' is-one' : ''} ${className}`} style={lookOf(slot, offset)}>
      {slot.icons && <Inlay svg={slot.icons} />}
      {slot.tail && <Inlay svg={slot.tail} className="is-tail" />}
      {slot.disc && number !== undefined && <span aria-hidden="true" className="lp-disc"
        style={{ '--x': slot.disc.x, '--y': slot.disc.y, '--s': slot.disc.s, background: slot.disc.fill } as Vars}>{number}</span>}
      <span className="lp-at-text">{children}</span>
    </Tag>
  );
}

/** A key idea with its main word marked, as the pack shows it. */
export function Marked({ text, mark }: { text: string; mark?: ArtSlot['mark'] }) {
  if (!mark) return <>{text}</>;
  const at = text.toLowerCase().indexOf(mark.word);
  if (at < 0) return <>{text}</>;
  return <>{text.slice(0, at)}<span className="lp-mark-word" style={{ background: mark.fill }}>{text.slice(at, at + mark.word.length)}</span>{text.slice(at + mark.word.length)}</>;
}

/** The ChipuRobo and activity chips at the top of every screen. They repeat what the heading says, so screen readers skip them. */
export function StageChips({ art, activity }: { art: LessonArt; activity: string }) {
  return <>
    <span aria-hidden="true" className="lp-chip-at is-left">
      <span className="lp-chip-icon" dangerouslySetInnerHTML={{ __html: art.chipIcon }} />ChipuRobo
    </span>
    <span aria-hidden="true" className="lp-chip-at is-right">{activity}</span>
  </>;
}

/** The lesson's top bar: its name, how far through the ten activities, and the Accessibility settings. */
export function LessonTopBar({ title, chipIcon, activities, current, settings, onSettings }: {
  title: string; chipIcon?: string; activities: { title: string }[]; current: number;
  settings: PlayerSettings; onSettings: (next: PlayerSettings) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  return (
    <div className="lp-topbar">
      <p className="lp-topbar-title">
        {chipIcon && <span aria-hidden="true" className="lp-chip-icon" dangerouslySetInnerHTML={{ __html: chipIcon }} />}
        {title}
      </p>
      <div className="lp-progress-bar">
        <p className="lp-progress-label">Activity {current + 1} of {activities.length} · {activities[current]?.title}</p>
        <ol aria-hidden="true" className="lp-segments">
          {activities.map((item, n) => <li key={item.title} data-state={n < current ? 'done' : n === current ? 'now' : undefined} />)}
        </ol>
      </div>
      <button ref={opener} type="button" className="lp-outline-btn" aria-haspopup="dialog" onClick={() => dialog.current?.showModal?.()}>
        <svg aria-hidden="true" viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M3 6h14M3 14h14" /><circle cx="8" cy="6" r="2" fill="#fff" /><circle cx="12" cy="14" r="2" fill="#fff" />
        </svg>
        Accessibility
      </button>
      <dialog ref={dialog} className="lp-dialog" aria-labelledby="lp-dialog-title" onClose={() => opener.current?.focus()}>
        <div className="lp-dialog-head">
          <h2 id="lp-dialog-title">Accessibility</h2>
          <button type="button" className="lp-close" aria-label="Close" onClick={() => dialog.current?.close()}>
            <svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M5 5l10 10M15 5L5 15" /></svg>
          </button>
        </div>
        <Setting icon="📄" name="Captions in videos" about="Show captions when a video starts. You can still turn them off in the player."
          on={settings.captions} change={(on) => onSettings({ ...settings, captions: on })} />
        <Setting icon="🔊" name="Sound effects" about="Short sounds for right and wrong answers. Every result is also shown as text."
          on={settings.sounds} change={(on) => onSettings({ ...settings, sounds: on })} />
        <Setting icon="〰" name="Reduce motion" about="Stop moving and fading effects."
          on={settings.still} change={(on) => onSettings({ ...settings, still: on })} />
        <p className="lp-dialog-note">Keyboard: Tab to move, Enter or Space to choose. Listen buttons never play by themselves.</p>
      </dialog>
    </div>
  );
}

function Setting({ icon, name, about, on, change }: { icon: string; name: string; about: string; on: boolean; change: (on: boolean) => void }) {
  const id = `lp-set-${name.replace(/\W+/g, '-').toLowerCase()}`;
  return (
    <div className="lp-setting">
      <span aria-hidden="true" className="lp-setting-icon">{icon}</span>
      <div className="min-w-0 flex-1">
        <p id={id} className="lp-setting-name">{name}</p>
        <p id={`${id}-about`} className="lp-setting-about">{about}</p>
      </div>
      <button type="button" role="switch" aria-checked={on} aria-labelledby={id} aria-describedby={`${id}-about`}
        className="lp-switch" onClick={() => change(!on)}><span aria-hidden="true" /></button>
    </div>
  );
}
