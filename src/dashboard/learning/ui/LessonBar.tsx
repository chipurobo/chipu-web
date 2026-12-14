import type { KeyboardEvent } from 'react';
import type { BarProps } from './QuizRunner';

/** Left and Right arrows move between Back and Next, like a toolbar. */
function moveBetween(event: KeyboardEvent<HTMLElement>) {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  const buttons = Array.from(event.currentTarget.querySelectorAll('button'));
  const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
  if (at < 0) return;
  const to = buttons[at + (event.key === 'ArrowRight' ? 1 : -1)];
  if (to) { event.preventDefault(); to.focus(); }
}

const Chevron = ({ back }: { back?: boolean }) => <svg aria-hidden="true" viewBox="0 0 12 20" width="10" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d={back ? 'M9 3L3 10l6 7' : 'M3 3l6 7-6 7'} /></svg>;

/** Back and Next: the only way to move around a lesson. */
export function Bar({ back, next, nextLabel = 'Next', nextName, nextDisabled, onBlocked, middle, pack }: BarProps) {
  return (
    <nav aria-label="Back and next" onKeyDown={moveBetween} className={pack ? 'lesson-bar is-pack' : `lesson-bar sticky bottom-3 z-10 flex items-center justify-between gap-3 rounded-full border-2 border-slate-200 bg-white/95 px-3 py-3 shadow-[0_4px_0_#e2e8f0]`}>
      {back ? <button type="button" className="btn-secondary" onClick={back}>{pack ? <Chevron back /> : <span aria-hidden="true">← </span>}Back</button> : <span />}
      {middle !== undefined && <div className="lesson-bar-middle">{middle}</div>}
      {/* aria-disabled, never disabled: the button stays in the Tab order so
          JAWS and NVDA users can always find it. */}
      {next && <button type="button" className="btn-play" aria-label={nextName} aria-disabled={nextDisabled || undefined} onClick={() => { if (!nextDisabled) next(); else onBlocked?.(); }}>{nextLabel}{pack ? <Chevron /> : <span aria-hidden="true"> →</span>}</button>}
    </nav>
  );
}
