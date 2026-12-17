/**
 * Plays a lesson drawn screen by screen: the design's own picture, with every
 * word on it as real text in the same place, so it can be read aloud, enlarged
 * and reached with Tab. Below 960 px the picture comes first and the words
 * follow it. Order on every screen: heading, picture, words, activity, text
 * card, explanation, then Back and Next. Every new screen starts at the top bar,
 * so Report a Concern, Accessibility and Exit come before the card each time.
 */
import { Fragment, useEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchQuizAttempts, listQuizzes, submitQuiz, type LearningQuiz } from '../../../lib/learningOutcomes';
import { submitLearningWork } from '../../../lib/learningQueries';
import type { CompetencyEvidence, LearningSubmission, LessonDesign, LessonScreen } from '../../../lib/learningRecords';
import { learnerTitle } from '../../../lib/learnerCopy';
import { speak } from '../../../lib/speech';
import { Confetti } from '../ui/LearnerKit';
import { lookOf, piecesOf, useLessonArt, type ArtScreen, type ArtSlot } from '../lessonArt';
import { useLearnerMemory } from '../learnerSettings';
import { Choice, Order, Question, Results, Spot, TalkTimer, type PickState } from './Activities';
import { VideoCover, VideoPlayer, VideoText } from './VideoScreen';
import { ConcernButton } from './Concern';
import { Dialog } from './Dialog';
import { SettingRows } from './Settings';
import { Art, Icon } from './Parts';
import { chime } from './sounds';
import './learner.css';

type Stage = 'pre' | 'end';
const shortTitle = (title: string) => learnerTitle(title).split(/[?:]/)[0] + (title.includes('?') ? '?' : '');

/** Text in the place, size and lines the design gives it. */
function Placed({ text, slot }: { text: string; slot?: ArtSlot }) {
  if (!slot) return <>{text}</>;
  return <>{piecesOf(text, slot).map((piece, n) => piece.color ? <span key={n} className="sl-tint" style={{ '--tint': piece.color } as never}>{piece.text}</span> : <Fragment key={n}>{piece.text}</Fragment>)}</>;
}
const spot = (slot?: ArtSlot) => (slot ? { style: lookOf(slot), 'data-at': slot.centre ? 'middle' : 'left' } : {});

/** The bar over every lesson screen. */
function TopBar({ title, page, place, label, at, total, video, topRef, onExit }: { title: string; /** The browser tab's title, which screen readers say first. */ page: string; /** Which screen this is, read after the title. */ place: string; label: string; at: number; total: number; topRef: React.RefObject<HTMLHeadingElement>; video?: Extract<LessonScreen, { kind: 'video' }>; onExit: () => void }) {
  const [open, setOpen] = useState<'' | 'text' | 'settings'>('');
  useEffect(() => { document.title = `${page} · ChipuRobo`; }, [page]);
  return <div className="sl-top">
    <h1 ref={topRef} tabIndex={0} className="sl-top-title"><Art name="face" className="cr-brand-face" /><span>Lesson 1: {shortTitle(title)}<span className="sr-only"> {place}</span></span></h1>
    <a href="#lesson-card" className="cr-skip" onClick={(event) => { event.preventDefault(); document.querySelector<HTMLElement>('#stage-heading, .sl-player button')?.focus(); }}>Skip to the lesson card</a>
    <div className="sl-top-progress">
      <p tabIndex={0}>{label}</p>
      <ol aria-hidden="true">{Array.from({ length: total }, (_, n) => <li key={n} data-state={n < at ? 'done' : n === at ? 'now' : undefined} />)}</ol>
    </div>
    <div className="sl-top-buttons">
      <ConcernButton where={`Lesson: ${learnerTitle(title)}. ${label}`} />
      {video && <button type="button" className="cr-outline" aria-haspopup="dialog" onClick={() => setOpen('text')}><Icon name="page" size={18} />Read the video text</button>}
      <button type="button" className="cr-outline" aria-haspopup="dialog" onClick={() => setOpen('settings')}><Icon name="sliders" size={18} />Accessibility</button>
      <button type="button" className="cr-outline" onClick={onExit}><Icon name="close" size={18} />Exit lesson</button>
    </div>
    {open === 'text' && video && <VideoText screen={video} onClose={() => setOpen('')} />}
    {open === 'settings' && <Dialog title="Accessibility" onClose={() => setOpen('')}>
      <SettingRows />
      <p tabIndex={0} className="cr-note">Keyboard: Tab to move, Enter or Space to choose. Listen buttons never play by themselves.</p>
    </Dialog>}
  </div>;
}

/** Back and Next. Left and Right arrows also move between them. */
function Moves({ back, next, label = 'Next', off, why, hint }: { hint?: string; back?: () => void; next: () => void; label?: string; off?: boolean; why?: () => void }) {
  function arrows(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    const buttons = event.currentTarget.querySelectorAll('button');
    event.preventDefault(); buttons[event.key === 'ArrowLeft' ? 0 : buttons.length - 1]?.focus();
  }
  // aria-disabled, never disabled: the buttons keep their place in the Tab order.
  return <nav className="sl-moves" aria-label="Back and next" onKeyDown={arrows}>
    <button type="button" className="sl-back" aria-disabled={!back || undefined} onClick={back}><Icon name="left" />Back</button>
    {hint && <p tabIndex={0} className="sl-hint">{hint}</p>}
    <button type="button" className="sl-next" aria-disabled={off || undefined} onClick={() => (off ? why?.() : next())}>{label}<Icon name="right" /></button>
  </nav>;
}

function Explanation({ text, listen, slot }: { text: string; listen: boolean; slot?: ArtSlot }) {
  const [state, setState] = useState<'Listen' | 'Stop' | 'Listen again'>('Listen');
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []);
  function toggle() {
    if (state === 'Stop') { stop.current?.(); stop.current = null; setState('Listen again'); return; }
    setState('Stop');
    stop.current = speak(text, () => { stop.current = null; setState('Listen again'); });
  }
  return <div className="sl-explain">
    <h3 tabIndex={0} className="sl-explain-title" {...spot(slot && { ...slot, y: slot.y - 16, h: 15, fs: 12, lh: 1.25, fw: 700, color: '#1b7a3a' })}>Explanation</h3>
    <p tabIndex={0} className="sl-explain-text" {...spot(slot)}><Placed text={text} slot={slot} /></p>
    {listen && 'speechSynthesis' in window && <button type="button" className="sl-listen" aria-label={state === 'Stop' ? 'Stop reading the explanation' : `${state} to the explanation`} onClick={toggle}>
      <Icon name={state === 'Stop' ? 'pause' : 'sound'} />{state}</button>}
  </div>;
}

/** A picture taller than the page opens at its top when Tab reaches it, not at its foot. */
const fromTheTop = ({ currentTarget }: FocusEvent<HTMLElement>) => { if (currentTarget.matches(':focus-visible')) requestAnimationFrame(() => currentTarget.scrollIntoView({ block: 'start' })); };

/** The stage: picture, words and whatever the learner does on this screen. */
function StageView({ screen, art, state, heading, chip, place, children, after }: {
  screen: LessonScreen; art?: ArtScreen; state?: string; heading: string; chip: string; place: string;
  children?: ReactNode; after?: ReactNode;
}) {
  const slots = art?.slots ?? {};
  // Without a banner the activity label is the heading. A banner the page writes itself has no place in the picture.
  const at = screen.banner ? slots.banner : heading === chip ? slots.chip : undefined;
  // With a banner as the heading, the activity label stays part of the picture.
  const drawn = (state && art?.states?.[state]) || art?.art || '';
  const svg = `<svg viewBox="0 0 960 540" focusable="false">${at && at === slots.chip ? drawn : drawn.replace(/class="w" ([^>]*>(?:Activity \d|Optional): )/, '$1')}</svg>`;
  let step = 0;
  return <section className={`sl-canvas${art ? ' has-art' : ''} is-${screen.kind}`} aria-labelledby="stage-heading">
    <h2 id="stage-heading" tabIndex={0} className={screen.kind === 'results' ? 'sl-heading is-results' : 'sl-heading'} {...spot(at)}>
      <span className="sr-only">{place} </span><Placed text={heading} slot={at} />
    </h2>
    {art && <div className="sl-picture" onFocus={fromTheTop} {...(screen.alt ? { role: 'img', tabIndex: 0, 'aria-label': `Picture: ${screen.alt}` } : {})}>
      <div aria-hidden="true" className="sl-art" dangerouslySetInnerHTML={{ __html: svg }} /></div>}
    {!art && screen.alt && <p tabIndex={0} className="sl-alt"><strong>Picture: </strong>{screen.alt}</p>}
    {!!screen.words?.length && <div className="sl-words">{screen.words.map((word, n) => {
      if (word.kind === 'step') step += 1;
      const before = word.who ? `${word.who}${word.kind === 'bubble' ? ' says' : ''}: ` : word.kind === 'step' ? `Step ${step}: ` : '';
      return <p key={`${word.text}-${n}`} tabIndex={0} className={`sl-word is-${word.kind}`} {...spot(slots[`w${n}`])}>
        {before && <span className="sl-who">{before}</span>}<Placed text={word.text} slot={slots[`w${n}`]} /></p>;
    })}</div>}
    {children}
    {screen.text && <p tabIndex={0} className="sl-text" {...spot(slots.text)}><Placed text={screen.text} slot={slots.text} /></p>}
    {screen.explanation && <Explanation text={screen.explanation} listen={!!screen.listen} slot={slots.explanation} />}
    {after}
  </section>;
}

export function ScreenLesson({ assignmentId, lessonId, title, design, submissions, reviews }: {
  assignmentId: string; lessonId: string; title: string; design: LessonDesign; submissions: LearningSubmission[]; reviews: CompetencyEvidence[];
}) {
  const { screens, activities } = design;
  const { settings, places, setPlace } = useLearnerMemory();
  const art = useLessonArt(lessonId);
  const navigate = useNavigate();
  const qc = useQueryClient();
  // Coming back opens the activity the learner was on, from its first screen. A finished lesson starts again.
  const [index, setIndex] = useState(() => {
    const at = places[lessonId]?.at ?? 0;
    return at > 0 && at < screens.length ? screens.findIndex((item) => item.activity === screens[at].activity) : 0;
  });
  const screen = screens[index];
  const number = activities.findIndex((item) => item.id === screen.activity);
  const top = useRef<HTMLHeadingElement>(null);
  const [nudge, setNudge] = useState('');
  const [picks, setPicks] = useState<Record<string, PickState>>({});
  const [mood, setMood] = useState<'start' | 'calm' | 'wrong' | 'right'>('start');
  const [orderTries, setOrderTries] = useState(0);
  const [saved, setSaved] = useState<Partial<Record<Stage, boolean>>>({});
  const [playing, setPlaying] = useState(false);

  const quizzes = useQuery({ queryKey: ['learning-quizzes'], queryFn: listQuizzes });
  const attempts = useQuery({ queryKey: ['quiz-attempts'], queryFn: fetchQuizAttempts });
  const quizFor = (stage: Stage): LearningQuiz | undefined => quizzes.data?.find((quiz) => quiz.lesson_id === lessonId && quiz.stage === stage);
  const pickKey = screen.kind === 'question' ? `${screen.quiz}:${screen.question}` : `screen:${index}`;
  const pick = picks[pickKey] ?? { wrong: [] };
  const onPick = (state: PickState) => {
    setPicks((current) => ({ ...current, [pickKey]: state })); setNudge('');
    if (settings.sounds) chime(state.outcome === 'correct');
  };

  const saveQuiz = useMutation({
    mutationFn: async (stage: Stage) => {
      const quiz = quizFor(stage); const answers: Record<string, number> = {};
      if (!quiz) return;
      for (const question of quiz.questions) {
        const state = picks[`${stage}:${question.id}`];
        if (!state?.outcome) return; // came back part-way through: nothing complete to save
        // The first try is the learner's own answer when the right one had to be shown.
        answers[question.id] = state.outcome === 'correct' ? state.answer! : state.wrong[0];
      }
      await submitQuiz(quiz.id, answers);
    },
    onSuccess: (_, stage) => { setSaved((current) => ({ ...current, [stage]: true })); void qc.invalidateQueries({ queryKey: ['quiz-attempts'] }); },
  });
  const finish = useMutation({
    mutationFn: async () => { if (!submissions.length) await submitLearningWork({ assignmentId, text: summary(), url: '', reflection: '' }); },
    onSuccess: async () => { setPlace(lessonId, 0); await qc.invalidateQueries({ queryKey: ['learning-submissions'] }); navigate('/dashboard'); },
  });

  // A new screen: start at the top bar and remember the place.
  useEffect(() => {
    setPlace(lessonId, index); setNudge(''); setPlaying(false); setMood(orderTries ? 'right' : 'start');
    document.body.scrollTo?.({ top: 0 }); // the body scrolls, not the window (index.css)
    top.current?.focus({ preventScroll: true });
  }, [index, art === undefined]); // eslint-disable-line react-hooks/exhaustive-deps

  function scoreFor(stage: Stage) {
    const quiz = quizFor(stage);
    if (!quiz) return { correct: 0, total: 0 };
    const mine = quiz.questions.map((question) => picks[`${stage}:${question.id}`]);
    if (mine.every((state) => state?.outcome)) return { correct: mine.filter((state) => state.outcome === 'correct').length, total: mine.length };
    const latest = attempts.data?.find((attempt) => attempt.quiz_id === quiz.id);
    return { correct: latest?.feedback.filter((item) => item.correct).length ?? 0, total: mine.length };
  }
  function summary() {
    const story = scoreFor('pre'); const final = scoreFor('end');
    return [`Finished "${learnerTitle(title)}".`, `Story quiz: ${story.correct} of ${story.total}.`, `Final quiz: ${final.correct} of ${final.total}.`,
      orderTries ? `Put the steps in order: ${orderTries} ${orderTries === 1 ? 'try' : 'tries'}.` : ''].filter(Boolean).join(' ');
  }

  const waiting = screen.kind === 'question' || screen.kind === 'choice' ? (pick.outcome ? '' : 'Choose an answer first.')
    : screen.kind === 'spot' ? (pick.outcome ? '' : 'Find the step that is in the wrong place first.')
      : screen.kind === 'order' ? (orderTries ? '' : 'Put the steps in order first.') : '';
  const busy = saveQuiz.isPending || finish.isPending;
  const go = (to: number) => { if (!busy) setIndex(Math.max(0, Math.min(to, screens.length - 1))); };
  function next() {
    if (busy) return;
    if (waiting) { setNudge(''); requestAnimationFrame(() => setNudge(waiting)); return; }
    if (screen.finish) { finish.mutate(); return; }
    const move = () => setIndex(index + 1);
    const quiz = screen.kind === 'question' ? quizFor(screen.quiz) : undefined;
    // The last question of a quiz saves the whole quiz before moving on.
    if (screen.kind === 'question' && quiz && !saved[screen.quiz] && quiz.questions[quiz.questions.length - 1].id === screen.question) { saveQuiz.mutate(screen.quiz, { onSuccess: move }); return; }
    move();
  }

  const score = scoreFor('end');
  const level = score.total > 0 && score.correct >= score.total ? 'all' : score.total > 0 && score.correct === score.total - 1 ? 'most' : 'few';
  const chip = `Activity ${number + 1}: ${screen.chip ?? activities[number].title}`;
  const name = screen.kind === 'results' ? screen.banners?.[level] ?? screen.lines[level] : screen.banner ?? chip;
  const label = `Activity ${number + 1} of ${activities.length}: ${activities[number].title}`;
  const state = screen.kind === 'order' ? mood : screen.kind === 'results' ? (level === 'few' ? 'few' : undefined)
    : pick.outcome ? (pick.outcome === 'correct' ? 'right' : 'reveal') : pick.wrong.length ? 'wrong' : undefined;
  const picture = art?.screens[index];
  const error = saveQuiz.error ?? finish.error;

  return <div className="cr sl" data-still={settings.still || undefined}>
    <TopBar title={title} page="Lesson 1" topRef={top} place={`Screen ${index + 1} of ${screens.length}.`} label={label} at={number} total={activities.length} video={screen.kind === 'video' ? screen : undefined} onExit={() => navigate('/dashboard')} />
    {art === undefined ? <p role="status" className="sl-loading">Opening your lesson…</p> : <div className="sl-page">
      <div id="lesson-card" className="sl-stage" key={index}>
        {screen.kind === 'video' && playing
          ? <VideoPlayer screen={screen} poster={art?.posters[screen.step ?? '']} captions={settings.captions} onNext={next}
              onClose={() => { setPlaying(false); requestAnimationFrame(() => document.querySelector<HTMLElement>('.sl-play')?.focus()); }} />
          : <StageView screen={screen} art={picture} state={state} heading={name} chip={chip}
              place={`${name === chip ? '' : `${label}. `}Screen ${index + 1} of ${screens.length}.`}
              after={screen.finish && reviews[0]?.feedback ? <p tabIndex={0} className="sl-teacher"><strong>Your teacher said: </strong>{reviews[0].feedback}</p> : undefined}>
              {screen.kind === 'video' && <VideoCover screen={screen} captions={settings.captions} onPlay={() => setPlaying(true)} />}
              {screen.kind === 'question' && <Question screen={screen} quiz={quizFor(screen.quiz)} state={pick} onState={onPick} />}
              {screen.kind === 'choice' && <Choice screen={screen} state={pick} onState={onPick} />}
              {screen.kind === 'spot' && <Spot screen={screen} state={pick} onState={onPick} />}
              {screen.kind === 'order' && <Order screen={screen} art={art} solved={orderTries > 0}
                onMood={(to) => { setMood(to); if (to === 'wrong' && settings.sounds) chime(false); }}
                onSolved={(count) => { setOrderTries(count); setMood('right'); setNudge(''); if (settings.sounds) chime(true); }} />}
              {screen.kind === 'results' && <Results screen={screen} {...score} onReview={() => go(screens.findIndex((item) => item.id === screen.reviewTo))} />}
              {screen.kind !== 'order' && screen.start && <button type="button" className={`sl-start ${index > 5 ? 'is-low' : ''}`} onClick={next}>Start<Icon name="play" fill /></button>}
              {screen.finish && <button type="button" className="sl-finish" onClick={next}>Finish lesson</button>}
            </StageView>}
        {screen.celebrate && !settings.still && <Confetti show />}
      </div>
      <p role="alert" className={nudge ? 'sl-nudge' : 'sr-only'}>{nudge}</p>
      {error && <p role="alert" className="sl-nudge">We couldn’t save that. Check your connection, then choose Next again.</p>}
      <Moves back={index > 0 ? () => go(index - 1) : undefined} next={next} off={!!waiting || busy} hint={waiting && !nudge && screen.kind !== 'order' && !pick.wrong.length ? 'Choose an answer to go on.' : undefined} why={next} label={busy ? 'Saving…' : screen.finish ? 'Finish lesson' : 'Next'} />
    </div>}
  </div>;
}

/** Talk with a friend: an optional screen a teacher can lead, opened from the lesson page. */
export function TalkScreen({ lessonId, title, design, onBack }: { lessonId: string; title: string; design: LessonDesign; onBack: () => void }) {
  const art = useLessonArt(lessonId);
  const { settings } = useLearnerMemory();
  const top = useRef<HTMLHeadingElement>(null);
  const navigate = useNavigate();
  const screen = design.optional?.talk;
  useEffect(() => { top.current?.focus(); }, [art]);
  if (!screen || screen.kind !== 'talk') return null;
  return <div className="cr sl" data-still={settings.still || undefined}>
    <TopBar title={title} page="Talk with a friend" topRef={top} place="Optional screen." label="Optional: Talk with a friend (teacher-led)" at={design.activities.length - 1} total={design.activities.length} onExit={() => navigate('/dashboard')} />
    {art === undefined ? <p role="status" className="sl-loading">Opening…</p> : <div className="sl-page">
      <div id="lesson-card" className="sl-stage"><StageView screen={screen} art={art?.screens.find((item) => item.step === 'Optional')} heading={screen.banner ?? 'Talk with a friend'} chip="" place="Optional.">
        <TalkTimer seconds={screen.waitSeconds ?? 120} />
      </StageView></div>
      <Moves next={onBack} label="Back to lesson page" />
    </div>}
  </div>;
}
