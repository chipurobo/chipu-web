/**
 * The activities on a lesson screen: choosing an answer, putting the steps in
 * order, spotting the mistake, the score card and the talk timer. Sizes are in
 * the design's own units. Every state says in words what its colour shows.
 */
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { checkQuizAnswer, type LearningQuiz } from '../../../lib/learningOutcomes';
import type { LessonScreen } from '../../../lib/learningRecords';
import type { LessonArt } from '../lessonArt';

export type Tone = 'right' | 'wrong' | 'reveal' | 'info';
export interface PickState { wrong: number[]; outcome?: 'correct' | 'revealed'; answer?: number; feedback?: string }
type Of<K extends LessonScreen['kind']> = Extract<LessonScreen, { kind: K }>;
const letters = ['A', 'B', 'C', 'D'];
const marks: Record<Tone, ReactNode> = {
  right: <path d="M5 12.500l4.500 4.500L19 7.500" />, wrong: <path d="M7 7l10 10M17 7L7 17" />,
  reveal: <path d="M9 9a3 3 0 1 1 4.500 2.600c-1 .600-1.500 1.200-1.500 2.400M12 17.500h.01" />, info: <path d="M12 11v6M12 7h.01" />,
};
const Disc = ({ tone }: { tone: Tone }) => <svg aria-hidden="true" className={`sl-disc is-${tone}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.200" strokeLinecap="round" strokeLinejoin="round">{marks[tone]}</svg>;

/** Feedback in words. It can take focus, so it is never lost when a button goes away. */
export function Status({ text, tone, at, className = '' }: { text: string; tone: Tone; at?: RefObject<HTMLDivElement>; className?: string }) {
  return <div ref={at} role="status" tabIndex={text ? 0 : -1} className={text ? `sl-status is-${tone} ${className}` : 'sr-only'}>{text && <><Disc tone={tone} /><p>{text}</p></>}</div>;
}
const toneOf = (state: PickState): Tone => (state.outcome === 'correct' ? 'right' : state.outcome ? 'reveal' : 'wrong');

/** One question with big answers. `check` says if the answer is right, and what to tell the learner. */
function Choices({ label, prompt, choices, state, onState, check, look = '' }: {
  label: string; prompt: string; choices: string[]; state: PickState; onState: (state: PickState) => void; look?: string;
  check: (choice: number, tries: number) => Promise<{ correct: boolean; feedback: string; answer: number | null }>;
}) {
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  async function choose(choice: number) {
    if (pending || state.outcome || state.wrong.includes(choice)) return;
    setPending(true); setFailed(false);
    try {
      const result = await check(choice, state.wrong.length + 1);
      if (result.correct) onState({ wrong: state.wrong, outcome: 'correct', answer: choice, feedback: result.feedback });
      else onState({ wrong: [...state.wrong, choice], feedback: result.feedback, ...(result.answer !== null ? { outcome: 'revealed' as const, answer: result.answer } : {}) });
    } catch { setFailed(true); } finally { setPending(false); }
  }
  return <div className={`sl-panel ${look}`}>
    <p className="sl-qlabel" aria-hidden="true">{label}</p>
    <p tabIndex={0} className="sl-question"><span className="sr-only">{label}: </span>{prompt}</p>
    <ul className="sl-choices">
      {choices.map((choice, n) => {
        const wrong = state.wrong.includes(n); const right = !!state.outcome && state.answer === n;
        const look = right ? (state.outcome === 'correct' ? 'right' : 'answer') : wrong ? 'wrong' : undefined;
        return <li key={choice}><button type="button" className="sl-choice" data-state={look} aria-disabled={!!state.outcome || wrong || undefined} onClick={() => void choose(n)}>
          <span className="sl-letter">{letters[n]}<span className="sr-only">: </span></span><span className="sl-choice-text">{choice}</span>
          {look && <span className="sl-tag">{look === 'answer' ? <span aria-hidden="true">★ </span> : <Disc tone={look === 'right' ? 'right' : 'wrong'} />}{look === 'right' ? 'Correct!' : look === 'answer' ? 'The answer' : 'Not quite'}</span>}
        </button></li>;
      })}
    </ul>
    <Status text={failed ? 'We couldn’t check that answer. Check your connection and choose again.' : state.feedback ?? ''} tone={failed ? 'wrong' : toneOf(state)} />
  </div>;
}

export function Question({ screen, quiz, ...rest }: { screen: Of<'question'>; quiz?: LearningQuiz; state: PickState; onState: (state: PickState) => void }) {
  const question = quiz?.questions.find((item) => item.id === screen.question);
  if (!quiz || !question) return <div className="sl-panel"><p className="sl-question" role="status">Loading the question…</p></div>;
  // The server marks each try, so the right answer is never in the learner's browser first.
  return <Choices {...rest} label={screen.progress} prompt={question.prompt} choices={question.choices}
    look={`${screen.quiz === 'end' ? 'is-final' : ''}${screen.words && screen.quiz === 'end' ? ' is-narrow' : ''}`}
    check={(choice, tries) => checkQuizAnswer(quiz.id, question.id, choice, tries)} />;
}

export function Choice({ screen, ...rest }: { screen: Of<'choice'>; state: PickState; onState: (state: PickState) => void }) {
  return <Choices {...rest} label={screen.progress} prompt={screen.question} choices={screen.choices} look="is-fix"
    check={async (choice, tries) => {
      const correct = choice === screen.answer; const shown = correct || tries >= 2;
      return { correct, feedback: correct ? screen.correct : shown ? screen.reveal : screen.incorrect, answer: shown ? screen.answer : null };
    }} />;
}

export function Spot({ screen, state, onState }: { screen: Of<'spot'>; state: PickState; onState: (state: PickState) => void }) {
  function choose(line: number) {
    if (state.outcome || state.wrong.includes(line)) return;
    if (line === screen.mistake) { onState({ wrong: state.wrong, outcome: 'correct', answer: line, feedback: screen.correct }); return; }
    const wrong = [...state.wrong, line];
    onState(wrong.length >= 2 ? { wrong, outcome: 'revealed', answer: screen.mistake, feedback: screen.reveal } : { wrong, feedback: screen.incorrect });
  }
  return <div className="sl-spot">
    <p tabIndex={0} className="sl-spot-title">{screen.title}</p>
    <p tabIndex={state.feedback ? undefined : 0} className={state.feedback ? 'sr-only' : 'sl-spot-question'} id="spot-question">{screen.question}</p>
    <ol aria-labelledby="spot-question">
      {screen.lines.map((line, n) => {
        const found = !!state.outcome && state.answer === n; const fine = state.wrong.includes(n);
        const look = found ? (state.outcome === 'correct' ? 'found' : 'answer') : fine ? 'fine' : undefined;
        return <li key={line}><button type="button" className="sl-line" data-state={look} aria-disabled={!!state.outcome || fine || undefined} onClick={() => choose(n)}>
          <span>Step {n + 1}: {line}</span>
          {look && <span className="sl-line-tag"><span className="sr-only">, </span>{look === 'found' ? 'Wrong place' : look === 'answer' ? 'The mistake' : 'This step is fine'}</span>}
        </button></li>;
      })}
    </ol>
    <Status text={state.feedback ?? ''} tone={toneOf(state)} />
  </div>;
}

const ordinal = ['1st', '2nd', '3rd', '4th', '5th', '6th'];
/** Put the steps in order: choose a card, then its place. No dragging. */
export function Order({ screen, art, solved, onMood, onSolved }: {
  screen: Of<'order'>; art?: LessonArt | null; solved: boolean; onMood: (mood: 'calm' | 'wrong' | 'right') => void; onSolved: (tries: number) => void;
}) {
  const [places, setPlaces] = useState<(number | null)[]>(() => screen.cards.map((_, n) => (solved ? n : null)));
  const [selected, setSelected] = useState<number | null>(null);
  const [tries, setTries] = useState(0);
  const [checked, setChecked] = useState(solved);
  const [status, setStatus] = useState<{ text: string; tone: Tone }>(solved ? { text: screen.success, tone: 'right' } : { text: `Choose a step card to start. ${screen.question}`, tone: 'info' });
  const box = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLButtonElement | null)[]>([]);
  const name = (card: number) => screen.cards[card].label;
  const say = (text: string) => setStatus({ text, tone: 'info' });
  const firstWrong = places.findIndex((card, n) => card !== null && card !== n);
  const hinted = checked && !solved && tries >= 2 ? places[firstWrong] : null;
  const full = places.every((card) => card !== null);

  function select(card: number) {
    if (solved) return;
    if (selected === card) { setSelected(null); say(`${name(card)}, not selected.`); return; }
    setSelected(card);
    say(places.includes(card) ? `${name(card)}, selected. Choose a new place, or return it to the cards.` : `${name(card)}, selected. Choose its place.`);
  }
  function choose(place: number) {
    if (solved) return;
    const there = places[place];
    if (selected === null) { if (there === null) say('Choose a step card first.'); else select(there); return; }
    if (there === selected) { select(selected); return; }
    const from = places.indexOf(selected);
    const next = [...places]; next[place] = selected; if (from >= 0) next[from] = there;
    setPlaces(next); setSelected(null); setChecked(false); onMood('calm');
    let text = `${name(selected)} is in the ${ordinal[place]} place.`;
    if (there !== null) text += from >= 0 ? ` ${name(there)} moved to the ${ordinal[from]} place.` : ` ${name(there)} went back to the cards.`;
    say(next.every((card) => card !== null) ? 'All five places are full. Choose Check order.' : text);
  }
  function putBack() {
    const card = selected!;
    setPlaces(places.map((item) => (item === card ? null : item))); setSelected(null); setChecked(false); onMood('calm');
    say(`${name(card)} is back in the cards.`);
    requestAnimationFrame(() => cards.current[card]?.focus());
  }
  function check() {
    const count = tries + 1;
    setTries(count); setChecked(true);
    if (firstWrong < 0) { setStatus({ text: screen.success, tone: 'right' }); onSolved(count); }
    else {
      const card = places[firstWrong]!; onMood('wrong');
      setStatus(count >= 2 ? { text: `Hint: ${name(card)} belongs in the ${ordinal[card]} place. ${screen.hint}`, tone: 'reveal' } : { text: `${name(card)} ${screen.wrong}`, tone: 'wrong' });
    }
    requestAnimationFrame(() => box.current?.focus());
  }
  const face = (card: number) => <>
    {art?.cards[name(card)] ? <span aria-hidden="true" className="sl-card-art" dangerouslySetInnerHTML={{ __html: art.cards[name(card)].svg }} />
      : <span aria-hidden="true" className="sl-card-art">{screen.cards[card].emoji}</span>}
    <span className="sl-card-name">{name(card)}</span>
  </>;
  const edge = (card: number) => ({ borderColor: art?.cards[name(card)]?.color });
  return <div className="sl-order">
    <p tabIndex={0} className="sl-order-how">{screen.instruction}</p>
    <h3 tabIndex={0} className="sl-order-title">Step cards</h3>
    <ul className="sl-cards" aria-label="Step cards">
      {screen.start.map((card, slot) => places.includes(card) ? null : <li key={card} style={{ gridColumn: slot + 1 }}>
        <button ref={(node) => { cards.current[card] = node; }} type="button" className="sl-card" style={edge(card)} aria-pressed={selected === card} onClick={() => select(card)}>
          {face(card)}{selected === card && <span aria-hidden="true" className="sl-pill is-selected">Selected</span>}
        </button></li>)}
      {full && <li className="sr-only">All the cards are in places.</li>}
    </ul>
    <h3 className="sr-only">Places</h3>
    <ol className="sl-places">
      {places.map((card, n) => {
        const ok = checked && card === n; const bad = checked && card !== null && card !== n;
        const here = hinted === n;
        const words = [`${ordinal[n]} place`, card === null ? (selected !== null ? 'empty, place here' : 'empty') : name(card), ok ? 'right place' : bad ? 'not the right place' : '', here ? `${name(n)} goes here` : ''].filter(Boolean).join(', ');
        return <li key={ordinal[n]}>
          <span aria-hidden="true" className={here ? 'sl-place-name is-here' : 'sl-place-name'}>{here ? `Its place: ${ordinal[n]}` : `${ordinal[n]} place`}</span>
          <button type="button" aria-label={words} aria-pressed={card !== null && selected !== null ? card === selected : undefined} onClick={() => choose(n)}
            className={card === null ? 'sl-card is-empty' : 'sl-card'} style={card !== null && (!bad || card === hinted) ? edge(card) : undefined}
            data-ready={(card === null && selected !== null) || undefined} data-state={bad && card !== hinted ? 'wrong' : undefined} data-glow={(card !== null && card === hinted) || undefined} data-here={here || undefined}>
            {card === null ? <span className="sl-card-empty">{selected !== null ? 'Place here' : 'Empty'}</span> : face(card)}
            {card !== null && <span aria-hidden="true" className={selected === card ? 'sl-pill is-selected' : 'sl-pill'}>{selected === card ? 'Selected' : ordinal[n]}</span>}
            {(ok || (bad && card !== hinted)) && <span className="sl-badge"><Disc tone={ok ? 'right' : 'wrong'} /></span>}
          </button>
        </li>;
      })}
    </ol>
    <Status at={box} className="sl-order-status" text={status.text} tone={status.tone} />
    {!solved && selected !== null && places.includes(selected) ? <button type="button" className="sl-order-btn is-quiet" onClick={putBack}>Return to cards</button>
      : !solved && full && <button type="button" className="sl-order-btn" onClick={check}>Check order</button>}
  </div>;
}

export function Results({ screen, correct, total, onReview }: { screen: Of<'results'>; correct: number; total: number; onReview: () => void }) {
  const stars = total > 0 && correct >= total ? 3 : total > 0 && correct === total - 1 ? 2 : 1;
  const line = stars === 3 ? screen.lines.all : stars === 2 ? screen.lines.most : screen.lines.few;
  return <div className="sl-results">
    <div className="sl-score">
      <p aria-hidden="true" className="sl-stars">{[1, 2, 3].map((n) => <svg key={n} viewBox="0 0 24 24" className={n <= stars ? 'is-won' : undefined}><path d="M12 1.800l3 6.800 7.300.800-5.500 5 1.600 7.300L12 18l-6.400 3.700 1.600-7.300-5.500-5L9 8.600z" /></svg>)}</p>
      <p tabIndex={0} className="sl-score-line">Score: {correct} / {total}<span className="sr-only">, {stars} {stars === 1 ? 'star' : 'stars'}</span></p>
      <p tabIndex={0} className={stars === 1 ? 'sl-score-few' : 'sl-score-say'}>{line}</p>
    </div>
    {stars === 1 && screen.reviewTo && <button type="button" className="sl-review" onClick={onReview}>Review</button>}
  </div>;
}

/** A quiet two-minute timer. Nothing depends on it: the button below always works. */
export function TalkTimer({ seconds }: { seconds: number }) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    const end = Date.now() + seconds * 1000;
    const tick = setInterval(() => { const now = Math.max(0, Math.round((end - Date.now()) / 1000)); setLeft(now); if (!now) clearInterval(tick); }, 1000);
    return () => clearInterval(tick);
  }, [seconds]);
  const clock = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  return <div className="sl-timer">
    <svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="26" /><circle cx="30" cy="30" r="26" className="is-left" pathLength="100" strokeDasharray={`${(left / seconds) * 100} 100`} /></svg>
    <p role="timer" tabIndex={0} aria-label={`Time left to talk: ${clock}`}>{clock}</p>
    <p role="status" className="sr-only">{left === 0 ? 'Time is up. You can go back to the lesson page.' : ''}</p>
  </div>;
}
