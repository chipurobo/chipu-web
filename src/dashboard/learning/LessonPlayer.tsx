/**
 * Plays a screen-by-screen lesson design: one screen at a time, with Back and
 * Next. There is no narration and no caption bar: each screen's own text does
 * the teaching, and pictures have descriptions for screen readers. An extra
 * explanation can have a Listen button that reads only that text, and only
 * when pressed. Everything works with Tab, Shift+Tab, Enter or Space and the
 * arrow keys in the Back and Next bar; Fix the steps is select-and-place, with
 * no dragging. Pictures are stand-ins until the real artwork arrives.
 */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { checkQuizAnswer, fetchQuizAttempts, listQuizzes, submitQuiz, type AnswerCheck, type LearningQuiz } from '../../lib/learningOutcomes';
import { submitLearningWork } from '../../lib/learningQueries';
import type { CompetencyEvidence, LearningSubmission, LessonDesign, LessonPicture, LessonScreen } from '../../lib/learningRecords';
import { learnerTitle } from '../../lib/learnerCopy';
import { speak } from '../../lib/speech';
import { CharacterArt } from './ui/LessonCharacters';
import { Confetti, FriendlyAlert, Loading } from './ui/LearnerKit';
import { Bar } from './ui/LessonBar';
import { groupRect, headingRow, iconFor, lookOf, placeAt, useLessonArt, usePlayerSettings, type ArtScreen, type ArtSlot, type LessonArt } from './lessonArt';
import { At, LessonTopBar, Marked, StageChips } from './LessonStage';

type QuizStage = 'pre' | 'end';
type QuestionState = { tries: number; wrong: number[]; outcome?: 'correct' | 'revealed'; answer?: number; feedback?: string };
const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
/** Brings new feedback into view: it sits at the foot of the screen, where the
 *  sticky Back and Next bar would cover it. */
function useShowWhen(value: unknown) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (!value) return;
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    ref.current?.scrollIntoView?.({ block: 'center', behavior: still ? 'auto' : 'smooth' });
  }, [value]);
  return ref;
}
const placeKey = (assignmentId: string) => `chipurobo:lesson-screen:${assignmentId}`;
const read = (key: string, fallback: string) => { try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; } };
const write = (key: string, value: string) => { try { localStorage.setItem(key, value); } catch { /* private window */ } };

function Picture({ picture, size = 'md' }: { picture: LessonPicture; size?: 'md' | 'lg' }) {
  const box = size === 'lg' ? 'h-24 w-24 text-6xl' : 'h-16 w-16 text-4xl';
  const art = CharacterArt({ emoji: picture.emoji, label: picture.label, height: size === 'lg' ? 124 : 88 });
  return (
    <figure className="flex flex-col items-center gap-2 text-center">
      {art
        ?? <span aria-hidden="true" className={`lp-picture flex items-center justify-center rounded-full ${box}`}>{picture.emoji}</span>}
      <figcaption className="lp-label">{picture.label}</figcaption>
    </figure>
  );
}

export function LessonPlayer({ assignmentId, lessonId, title, design, submissions, reviews }: {
  assignmentId: string; lessonId: string; title: string; design: LessonDesign;
  submissions: LearningSubmission[]; reviews: CompetencyEvidence[];
}) {
  const { screens, activities } = design;
  // Coming back opens the activity the learner was on, from its first screen.
  const [index, setIndex] = useState(() => {
    const saved = Number(read(placeKey(assignmentId), '0'));
    if (!Number.isFinite(saved) || saved <= 0 || saved >= screens.length) return 0;
    return screens.findIndex((item) => item.activity === screens[saved].activity);
  });
  const screen = screens[index];
  const activityNumber = activities.findIndex((item) => item.id === screen.activity);
  const activity = activities[activityNumber];
  const qc = useQueryClient();
  const heading = useRef<HTMLHeadingElement>(null);
  const [nudge, setNudge] = useState('');
  const [answers, setAnswers] = useState<Record<string, QuestionState>>({});
  const [saved, setSaved] = useState<Partial<Record<QuizStage, boolean>>>({});
  const [tries, setTries] = useState<Record<string, number>>({});
  const [done, setDone] = useState<Record<number, boolean>>({});
  const loaded = useLessonArt(lessonId, screens.length);
  const art = loaded ?? null;
  const look = art?.screens[index];
  const [settings, setSettings] = usePlayerSettings();

  const quizzes = useQuery({ queryKey: ['learning-quizzes'], queryFn: listQuizzes });
  const attempts = useQuery({ queryKey: ['quiz-attempts'], queryFn: fetchQuizAttempts });
  const quizFor = (stage: QuizStage): LearningQuiz | undefined => quizzes.data?.find((quiz) => quiz.lesson_id === lessonId && quiz.stage === stage);

  const saveQuiz = useMutation({
    mutationFn: async (stage: QuizStage) => {
      const quiz = quizFor(stage);
      if (!quiz) return;
      const picks: Record<string, number> = {};
      for (const question of quiz.questions) {
        const state = answers[`${stage}:${question.id}`];
        if (!state?.outcome) return; // came back part-way through: nothing complete to save
        picks[question.id] = state.outcome === 'correct' ? state.answer! : state.wrong[0];
      }
      await submitQuiz(quiz.id, picks);
    },
    onSuccess: (_, stage) => { setSaved((current) => ({ ...current, [stage]: true })); void qc.invalidateQueries({ queryKey: ['quiz-attempts'] }); },
  });
  const finish = useMutation({
    mutationFn: () => submitLearningWork({ assignmentId, text: summary(), url: '', reflection: '' }),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['learning-submissions'] }); },
  });

  // A new screen: focus its heading and remember the place. Nothing plays by
  // itself: the screen's own text does the teaching.
  useEffect(() => {
    write(placeKey(assignmentId), String(index));
    setNudge('');
    heading.current?.focus();
    window.scrollTo?.({ top: 0 });
  }, [index, loaded === undefined]); // eslint-disable-line react-hooks/exhaustive-deps

  function scoreFor(stage: QuizStage) {
    const quiz = quizFor(stage);
    if (!quiz) return { correct: 0, total: 0 };
    const local = quiz.questions.filter((question) => answers[`${stage}:${question.id}`]?.outcome === 'correct').length;
    const complete = quiz.questions.every((question) => answers[`${stage}:${question.id}`]?.outcome);
    if (complete) return { correct: local, total: quiz.questions.length };
    const latest = attempts.data?.find((attempt) => attempt.quiz_id === quiz.id);
    return { correct: latest ? latest.feedback.filter((item) => item.correct).length : local, total: quiz.questions.length };
  }
  function summary() {
    const story = scoreFor('pre'); const final = scoreFor('end');
    return [`Finished "${learnerTitle(title)}".`, `Story quiz: ${story.correct} of ${story.total}.`, `Final quiz: ${final.correct} of ${final.total}.`,
      tries.order !== undefined ? `Fix the steps: ${tries.order} ${tries.order === 1 ? 'try' : 'tries'}.` : '',
      tries.bug !== undefined ? `Find the bug: ${tries.bug} ${tries.bug === 1 ? 'try' : 'tries'}.` : ''].filter(Boolean).join(' ');
  }

  /** Can the learner move on from this screen yet? */
  function ready(item: LessonScreen): string {
    if (item.kind === 'question') return answers[`${item.quiz}:${item.question}`]?.outcome ? '' : 'Choose an answer first.';
    if (item.kind === 'order' || item.kind === 'bug' || item.kind === 'blank') return done[index] ? '' : 'Finish this activity first.';
    if (item.kind === 'talk' && item.waitSeconds) return done[index] ? '' : 'Take a moment to talk with your friend first.';
    return '';
  }
  const blocked = ready(screen);
  const busy = saveQuiz.isPending || finish.isPending;

  function goNext() {
    if (busy) return;
    if (blocked) { setNudge(blocked); return; }
    const move = () => setIndex((current) => Math.min(current + 1, screens.length - 1));
    // The last question of a quiz saves the whole quiz before moving on.
    if (screen.kind === 'question' && !saved[screen.quiz]) {
      const quiz = quizFor(screen.quiz);
      const last = quiz?.questions[quiz.questions.length - 1]?.id === screen.question;
      if (last) { saveQuiz.mutate(screen.quiz, { onSuccess: move }); return; }
    }
    // Finishing the results screen tells the teacher the lesson is done.
    if (screen.kind === 'results' && !submissions.length) { finish.mutate(undefined, { onSuccess: move }); return; }
    move();
  }
  const goBack = index > 0 ? () => { if (!busy) setIndex(index - 1); } : undefined;
  const last = index === screens.length - 1;
  // A screen that only introduces the characters shows them side by side, as the design does.
  const castOnly = screen.kind === 'scene' && (screen.characters?.length ?? 0) > 1 && !screen.bubbles?.length && !screen.text
    && !screen.explanation && !screen.pictures?.length && !screen.steps?.length && !screen.keyIdea && !screen.tag;

  const screenView = <Screen screen={screen} index={index} quiz={screen.kind === 'question' ? quizFor(screen.quiz) : undefined}
    answer={screen.kind === 'question' ? answers[`${screen.quiz}:${screen.question}`] : undefined}
    onAnswer={(state) => { if (screen.kind === 'question') setAnswers((current) => ({ ...current, [`${screen.quiz}:${screen.question}`]: state })); }}
    onDone={(key, count) => { setDone((current) => ({ ...current, [index]: true })); if (key && count !== undefined) setTries((current) => ({ ...current, [key]: count })); setNudge(''); }}
    design={design} encouragementSeed={index}
    results={screen.kind === 'results' ? scoreFor('end') : undefined}
    onReview={(id) => {
      const to = screens.findIndex((item) => item.id === id);
      if (to < 0) return;
      // Reviewing also finishes the lesson, so the teacher still sees it.
      if (!submissions.length) finish.mutate(undefined, { onSuccess: () => setIndex(to) }); else setIndex(to);
    }}
    finished={submissions.length > 0}
    reviews={reviews} last={last} art={art} plain={!!look} />;
  const headingWords = <>
    <span className="sr-only">Activity {activityNumber + 1} of {activities.length}, {activity?.title}. Screen {index + 1} of {screens.length}. </span>
    {screen.banner ?? activity?.title}
  </>;
  const nudgeLine = <p role="alert" className={nudge ? 'lp-nudge' : 'sr-only'}>{nudge}</p>;
  const talkTimer = screen.kind === 'talk' && screen.waitSeconds
    ? <Talk key={`timer-${index}`} screen={screen} onDone={() => { setDone((current) => ({ ...current, [index]: true })); setNudge(''); }} timerOnly /> : null;

  // Wait for the pictures, so the screen does not change shape under the learner.
  if (loaded === undefined) return <Loading>Opening your lesson</Loading>;
  if (art && look) return (
    <div className={`lp lp-pack${settings.still ? ' is-still' : ''}`}>
      <LessonTopBar title={learnerTitle(title)} chipIcon={art.chipIcon} activities={activities} current={activityNumber} settings={settings} onSettings={setSettings} />
      <PackStage key={index} after={last && (reviews[0] || submissions.length > 0) ? <>
        {reviews[0] && <div className="lp-card"><h3 className="text-xl">Your teacher said</h3><p tabIndex={0} className="text-xl font-semibold">{reviews[0].feedback}</p></div>}
        {submissions.length > 0 && <p tabIndex={0} className="lp-tag">Your teacher can see that you finished.</p>}
      </> : undefined} art={art} look={look} screen={screen} activity={`Activity ${activityNumber + 1} · ${activity?.title ?? ''}`}
        heading={<h2 id="stage-heading" ref={heading} tabIndex={0} className={`lp-at ${look.slots.banner?.loose ? 'is-loose' : 'is-box'} lp-heading${look.slots.banner ? '' : ' is-row'}${look.slots.banner?.one !== false ? ' is-one' : ''}`}
          style={lookOf(look.slots.banner ?? headingRow)}><span className="lp-at-text">{headingWords}</span></h2>}>
        {screenView}
      </PackStage>
      <FriendlyAlert error={saveQuiz.error ?? finish.error} />
      <Bar pack back={goBack} next={last ? undefined : goNext} nextDisabled={!!blocked || busy} onBlocked={() => { if (blocked) setNudge(blocked); }}
        middle={<>{nudgeLine}{talkTimer ?? (!nudge && blocked ? <p className="lp-bar-hint">{blocked === 'Finish this activity first.' && screen.kind === 'order' ? 'Put the steps in order, then choose Check order.' : blocked}</p> : null)}</>}
        nextLabel={busy ? 'Saving…' : screen.nextLabel ?? (screen.kind === 'results' ? 'Finish' : 'Next')} nextName={busy ? undefined : screen.nextName} />
    </div>
  );

  return (
    <div className={`lp lp-tone-${activity?.tone ?? 'sky'} space-y-4`}>
      <h1 className="sr-only">{learnerTitle(title)}</h1>
      <div className="lp-stage">
        <div className="lp-topline" aria-hidden="true">
          <span className="lp-chip">Activity {activityNumber + 1} · {activity?.title}</span>
        </div>
        <h2 id="stage-heading" ref={heading} tabIndex={0} className="lp-banner">{headingWords}</h2>

        <div key={index} className={`lp-body stage-pop${castOnly ? ' is-cast' : ''}`}>
          {screen.characters?.length
            // The figures are one picture: screen readers hear its description.
            ? <div className="lp-characters" role="img" tabIndex={0} aria-label={`Picture: ${screen.alt ?? screen.characters.map((picture) => picture.label).join(', ')}`}>
                {screen.characters.map((picture) => <Picture key={picture.label} picture={picture} size="lg" />)}
              </div>
            : screen.alt ? <p className="sr-only">Picture: {screen.alt}</p> : null}
          <div className="lp-content">
            {screen.bubbles?.map((bubble) => <p key={bubble.text} tabIndex={0} className="lp-bubble">
              {bubble.who && <span className="sr-only">{bubble.who} says: </span>}{bubble.text}</p>)}
            {screenView}
          </div>
        </div>
        {/* The teaching text card: part of the screen, not a caption. */}
        {screen.text && <p key={`text-${index}`} tabIndex={0} className="lp-textcard">{screen.text}</p>}
        {screen.explanation && <Explanation key={`explain-${index}`} text={screen.explanation} listen={!!screen.listen} />}
      </div>

      {nudgeLine}
      <FriendlyAlert error={saveQuiz.error ?? finish.error} />
      <Bar back={goBack} next={last ? undefined : goNext} nextDisabled={!!blocked || busy} onBlocked={() => { if (blocked) setNudge(blocked); }}
        nextLabel={busy ? 'Saving…' : screen.nextLabel ?? (screen.kind === 'results' ? 'Finish' : 'Next')} nextName={busy ? undefined : screen.nextName} />
    </div>
  );
}

/**
 * One screen drawn as the design pack draws it. The picture and the chips are
 * one layer; the heading, the words and any activity sit on it, in reading
 * order. Words the pack shows only in its picture are still here for screen
 * readers.
 */
function PackStage({ art, look, screen, activity, heading, after, children }: {
  art: LessonArt; look: ArtScreen; screen: LessonScreen; activity: string; heading: ReactNode; children: ReactNode;
  /** Shown under the picture and read after the tag, as before: the teacher's word on the last screen. */ after?: ReactNode;
}) {
  const slot = (role: string): ArtSlot | undefined => look.slots[role];
  // Pieces keep the order the lesson has always been read and tabbed in, wherever the pack draws them:
  // bubbles, question, key idea, video title, steps, pictures, tag, text, explanation, then the activity.
  const RANK = { bubble: 0, question: 1, keyIdea: 2, videoTitle: 3, step: 4, picture: 5, tag: 6, after: 6.5, text: 7, explanation: 8, panel: 9 } as const;
  const pieces: { rank: number; node: ReactNode }[] = [];
  const unshown: string[] = [];
  const add = (rank: keyof typeof RANK, node: ReactNode) => pieces.push({ rank: RANK[rank], node });
  const words = screen as Partial<Record<'text' | 'tag' | 'keyIdea' | 'question' | 'title', string>> & {
    bubbles?: { who?: string; text: string }[]; steps?: LessonPicture[]; pictures?: LessonPicture[];
    explanation?: string; listen?: boolean; picturesTitle?: string;
  };
  const panel = look.panel && screen.kind !== 'scene' && screen.kind !== 'talk';

  words.bubbles?.forEach((bubble, n) => {
    const at = slot(`bubble:${n}`);
    const said = <>{bubble.who && <span className="sr-only">{bubble.who} says: </span>}{bubble.text}</>;
    if (at) add('bubble', <At key={`b${n}`} slot={at} className="lp-bubble-at">{said}</At>); else unshown.push(`${bubble.who ? `${bubble.who} says: ` : ''}${bubble.text}`);
  });
  for (const [role, cls] of [['text', 'lp-text-at'], ['tag', 'lp-tag-at'], ['question', 'lp-question-at']] as const) {
    const text = words[role];
    if (!text || (role === 'question' && screen.kind !== 'talk')) continue;
    const at = slot(role);
    if (at) add(role, <At key={role} slot={at} className={cls}>{text}</At>); else unshown.push(text);
  }
  if (words.keyIdea) {
    const at = slot('keyIdea');
    if (at) add('keyIdea', <At key="key" slot={at} className="lp-key-at"><Marked text={words.keyIdea} mark={at.mark} /></At>); else unshown.push(words.keyIdea);
  }
  if (screen.kind === 'video' && slot('videoTitle')) add('videoTitle', <At key="vt" as="h3" slot={slot('videoTitle')!} className="lp-videotitle-at">{words.title}</At>);
  if (words.explanation) {
    const at = slot('explanation');
    if (at) add('explanation', <div key="ex" className="lp-at is-box lp-explain-at" style={lookOf(at)}>
      {at.icons && <span aria-hidden="true" className="lp-inlay" dangerouslySetInnerHTML={{ __html: at.icons }} />}
      <Explanation text={words.explanation} listen={!!words.listen} pack />
    </div>);
    else unshown.push(words.explanation);
  }
  // Steps and pictures are lists; each item sits in its own place.
  for (const [list, role, Tag] of [[words.steps, 'step', 'ol'], [screen.kind === 'scene' || screen.kind === 'talk' ? words.pictures : undefined, 'picture', 'ul']] as const) {
    if (!list?.length) continue;
    const places = list.map((_, n) => slot(`${role}:${n}`));
    const shown = places.filter((at): at is ArtSlot => !!at);
    const words = (item: LessonPicture, n: number) => <>{role === 'step' && <span className="sr-only">Step {n + 1}: </span>}{item.label}</>;
    if (role === 'picture' && slot('pictures')) {
      // The pack writes the labels on one line; each is still its own item to read and tab to.
      const at = slot('pictures')!;
      add('picture', <ul key="pics" className={`lp-at is-loose lp-label-at lp-inline-list`} style={lookOf(at)}>
        {list.map((item, n) => <li key={item.label} tabIndex={0}>{words(item, n)}</li>)}
      </ul>);
      continue;
    }
    if (!shown.length) {
      // The pack only draws these in its picture, so they are listed under it, to read and to tab to.
      add(role, <Tag key={role} className="lp-more">
        {list.map((item, n) => <li key={item.label} tabIndex={0}>{words(item, n)}</li>)}
      </Tag>);
      continue;
    }
    const box = groupRect(shown);
    add(role, <Tag key={role} className="lp-at lp-group" style={placeAt(box)}>
      {list.map((item, n) => places[n]
        ? <At key={item.label} as="li" slot={places[n]!} offset={box} number={n + 1} className={role === 'step' ? 'lp-step-at' : 'lp-label-at'}>
            {words(item, n)}</At>
        : <li key={item.label} tabIndex={0} className="lp-more-item">{words(item, n)}</li>)}
    </Tag>);
  }
  if (after) add('after', <div key="after" className="lp-more lp-after-at">{after}</div>);
  if (panel) add('panel', <div key="panel" className={`lp-panel is-${screen.kind}`} style={placeAt(look.panel!)}>{children}</div>);
  pieces.sort((a, b) => a.rank - b.rank);

  // The picture: one image with a description when it shows people, as before.
  const described = screen.characters?.length ? `Picture: ${screen.alt ?? screen.characters.map((item) => item.label).join(', ')}` : undefined;
  const names = screen.characters?.map((item, n) => ({ item, at: slot(`character:${n}`) })).filter((entry) => entry.at) ?? [];
  return (
    <section className="lp-stage2" aria-labelledby="stage-heading">
      <div className="lp-canvas stage-pop">
        {/* The heading comes first, then the picture, then the words: the order the screen is read and tabbed in.
            A heading the pack has no banner for sits between the two chips. */}
        <div className="lp-toprow">{!look.slots.banner && heading}<StageChips art={art} activity={activity} /></div>
        {look.slots.banner && heading}
        <div className={`lp-art${described ? ' is-picture' : ''}`} {...(described ? { role: 'img', tabIndex: 0, 'aria-label': described } : { 'aria-hidden': true })}>
          <svg viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" dangerouslySetInnerHTML={{ __html: look.art }} />
          {names.map(({ item, at }) => <span key={item.label} aria-hidden="true" className="lp-at is-box is-one lp-name-at" style={lookOf(at!)}><span className="lp-at-text">{item.label}</span></span>)}
        </div>
        {!described && screen.alt && <p className="sr-only">Picture: {screen.alt}</p>}
        {pieces.map((piece) => piece.node)}
        {unshown.length > 0 && <div className="sr-only">{unshown.map((text) => <p key={text}>{text}</p>)}</div>}
        {!panel && screen.kind !== 'scene' && screen.kind !== 'talk' && children}
      </div>
    </section>
  );
}

/** An extra teaching point, always shown as text. Its Listen button reads only
 *  this text, and only when the learner presses it; it never plays by itself. */
function Explanation({ text, listen, pack = false }: { text: string; listen: boolean; pack?: boolean }) {
  const [state, setState] = useState<'idle' | 'playing' | 'played'>('idle');
  const stopVoice = useRef<(() => void) | null>(null);
  useEffect(() => () => { stopVoice.current?.(); }, []);
  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;
  function toggle() {
    if (state === 'playing') { stopVoice.current?.(); stopVoice.current = null; setState('played'); return; }
    setState('playing');
    stopVoice.current = speak(text, () => { stopVoice.current = null; setState('played'); });
  }
  const label = state === 'playing' ? 'Stop' : state === 'played' ? 'Listen again' : 'Listen';
  return <div className={pack ? 'lp-explain-row' : 'lp-explain'}>
    <p tabIndex={0} className="flex-1"><span className="lp-explain-title">Explanation</span>{text}</p>
    {listen && canSpeak && <button type="button" className="lp-listen" data-state={state} onClick={toggle}
      aria-label={state === 'playing' ? 'Stop reading the explanation' : state === 'played' ? 'Listen again to the explanation' : 'Listen to the explanation'}>
      {pack ? <svg aria-hidden="true" viewBox="0 0 22 20" width="20" height="18" fill="currentColor"><path d="M2 7h4l5-4v14l-5-4H2z" /><path d="M14 6.5a5 5 0 0 1 0 7M16.5 4a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        : <span aria-hidden="true">{state === 'playing' ? '🔊 ' : '🔈 '}</span>}{label}
    </button>}
  </div>;
}

function Screen({ screen, index, quiz, answer, onAnswer, onDone, design, encouragementSeed, results, onReview, finished, reviews, last, art, plain }: {
  screen: LessonScreen; index: number; quiz?: LearningQuiz; answer?: QuestionState;
  onAnswer: (state: QuestionState) => void; onDone: (key?: string, count?: number) => void;
  design: LessonDesign; encouragementSeed: number; results?: { correct: number; total: number };
  onReview: (id: string) => void; finished: boolean; reviews: CompetencyEvidence[]; last: boolean;
  /** The design pack's pictures, when the lesson has them. */ art: LessonArt | null;
  /** The pack's stage shows the title and the step pictures itself. */ plain: boolean;
}) {
  switch (screen.kind) {
    case 'scene': return <>
      {screen.keyIdea && <div className="lp-card text-center"><p className="lp-eyebrow">Key idea</p><p tabIndex={0} className="lp-key">{screen.keyIdea}</p></div>}
      {screen.steps?.length ? <ol className="lp-steps">{screen.steps.map((step, n) => <li key={step.label} tabIndex={0} className="lp-step">
        <span className="lp-num" aria-hidden="true">{n + 1}</span><span aria-hidden="true" className="text-4xl">{step.emoji}</span>
        <span><span className="sr-only">Step {n + 1}: </span>{step.label}</span></li>)}</ol> : null}
      {screen.pictures?.length ? <div>
        {screen.picturesTitle && <p className="lp-row-title">{screen.picturesTitle}:</p>}
        <ul className="lp-pictures">{screen.pictures.map((picture) => <li key={picture.label} tabIndex={0}><Picture picture={picture} /></li>)}</ul>
      </div> : null}
      {screen.tag && <p tabIndex={0} className="lp-tag">{screen.tag}</p>}
      {last && reviews[0] && <div className="lp-card"><h3 className="text-xl">Your teacher said</h3><p tabIndex={0} className="text-xl font-semibold">{reviews[0].feedback}</p></div>}
      {last && finished && <p tabIndex={0} className="lp-tag">Your teacher can see that you finished.</p>}
    </>;
    case 'video': return <VideoCard key={index} screen={screen} hideTitle={plain} />;
    case 'question': return <Question key={index} screen={screen} quiz={quiz} state={answer} onAnswer={onAnswer} />;
    case 'order': return <OrderSteps key={index} screen={screen} art={art} onDone={(count) => onDone('order', count)} />;
    case 'bug': return <FindBug key={index} screen={screen} onDone={(count) => onDone('bug', count)} />;
    case 'blank': return <FillBlank key={index} screen={screen} onDone={() => onDone()} />;
    case 'talk': return <Talk key={index} screen={screen} onDone={() => onDone()} />;
    case 'encourage': {
      const text = design.encouragement[encouragementSeed % design.encouragement.length] ?? 'Well done!';
      return <div className="lp-card text-center"><p tabIndex={0} className="lp-big">{text}</p><p className="mt-3 text-xl font-bold"><span aria-hidden="true">✓ </span>{screen.saved}</p></div>;
    }
    case 'results': {
      const correct = results?.correct ?? 0; const total = results?.total ?? 0;
      // 4 correct = 3 stars, 3 correct = 2 stars, 2 or fewer = 1 star.
      const stars = correct >= total && total > 0 ? 3 : correct === total - 1 ? 2 : 1;
      const line = stars === 3 ? screen.lines.all : stars === 2 ? screen.lines.most : screen.lines.few;
      return <div className="lp-card text-center space-y-3">
        <Confetti show={stars === 3} />
        <p className="text-6xl" aria-hidden="true">{'⭐'.repeat(stars)}{'☆'.repeat(3 - stars)}</p>
        <p tabIndex={0} className="lp-big">Score: {correct} / {total}, {stars} {stars === 1 ? 'star' : 'stars'}</p>
        <p tabIndex={0} className="text-2xl font-bold">{line}</p>
        {stars === 1 && screen.reviewTo && <button type="button" className="btn-secondary" onClick={() => onReview(screen.reviewTo!)}>Review</button>}
      </div>;
    }
  }
}

function VideoCard({ screen, hideTitle = false }: { screen: Extract<LessonScreen, { kind: 'video' }>; hideTitle?: boolean }) {
  return <div className="lp-card space-y-4">
    {!hideTitle && <><p className="lp-video-tag"><span aria-hidden="true">▶ </span>Video</p>
    <h3 tabIndex={0} className="text-2xl">{screen.title}</h3></>}
    {screen.file
      // No autoplay: the learner presses Play. Captions are on by default.
      ? <video className="aspect-video w-full rounded-xl bg-black" controls playsInline preload="metadata">
          <source src={screen.file} />
          {screen.captions && <track kind="captions" src={screen.captions} srcLang="en" label="English" default />}
        </video>
      : <p tabIndex={0} className="lp-placeholder">This video is coming soon. You can read what happens in it below.</p>}
    <p tabIndex={0} className="text-xl font-semibold"><span className="font-extrabold">You will see: </span>{screen.watch}</p>
    <details className="lp-details"><summary>Read the video text</summary><p className="mt-2 whitespace-pre-wrap text-xl">{screen.transcript}</p></details>
  </div>;
}

/** Feedback as words with a tick or a cross, never colour or sound alone. */
function Feedback({ text, tone, at }: { text: string; tone: 'right' | 'wrong' | 'reveal' | 'hint' | 'info'; at: RefObject<HTMLParagraphElement> }) {
  const icon = tone === 'right' ? '✓ ' : tone === 'wrong' ? '✗ ' : tone === 'reveal' ? '★ ' : tone === 'hint' ? '💡 ' : '';
  // tabIndex -1: when the button that was pressed goes away, focus moves here instead of being lost.
  return <p ref={at} role="status" tabIndex={-1} className={text ? `lp-feedback is-${tone}` : 'sr-only'}>{text && <><span aria-hidden="true">{icon}</span>{text}</>}</p>;
}

function Question({ screen, quiz, state, onAnswer }: {
  screen: Extract<LessonScreen, { kind: 'question' }>; quiz?: LearningQuiz; state?: QuestionState;
  onAnswer: (state: QuestionState) => void;
}) {
  const question = quiz?.questions.find((entry) => entry.id === screen.question);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const current = state ?? { tries: 0, wrong: [] };
  const finished = !!current.outcome;
  const shown = useShowWhen(current.feedback);
  if (!quiz || !question) return <p className="text-xl font-bold">Loading the question…</p>;
  async function choose(choice: number) {
    if (pending || finished || current.wrong.includes(choice)) return;
    setPending(true); setError(null);
    try {
      const result: AnswerCheck = await checkQuizAnswer(quiz!.id, question!.id, choice, current.wrong.length + 1);
      onAnswer(result.correct
        ? { tries: current.tries + 1, wrong: current.wrong, outcome: 'correct', answer: choice, feedback: result.feedback }
        : result.answer !== null
          ? { tries: current.tries + 1, wrong: [...current.wrong, choice], outcome: 'revealed', answer: result.answer, feedback: result.feedback }
          : { tries: current.tries + 1, wrong: [...current.wrong, choice], feedback: result.feedback });
    } catch (caught) { setError(caught as Error); }
    finally { setPending(false); }
  }
  return <div className="space-y-4">
    <span className="lp-progress" aria-hidden="true">{screen.progress}</span>
    <p tabIndex={0} className="lp-question"><span className="sr-only">{screen.progress}: </span>{question.prompt}</p>
    <div className="grid gap-3">
      {question.choices.map((choice, n) => {
        const wrong = current.wrong.includes(n);
        const right = finished && current.answer === n;
        const mark = right ? (current.outcome === 'correct' ? 'Correct!' : 'The answer') : wrong ? 'Not quite' : '';
        return <button key={n} type="button" className="lp-choice" data-letter={n} data-state={right ? (current.outcome === 'correct' ? 'right' : 'answer') : wrong ? 'wrong' : undefined}
          aria-disabled={finished || wrong || pending || undefined} onClick={() => void choose(n)}>
          <span className="lp-letter" aria-hidden="true">{letters[n]}</span>
          <span className="flex-1">{choice}</span>
          {mark && <span className="lp-mark"><span aria-hidden="true">{right ? (current.outcome === 'correct' ? '✓ ' : '★ ') : '✗ '}</span>{mark}</span>}
        </button>;
      })}
    </div>
    <Feedback at={shown} text={current.feedback ?? ''} tone={current.outcome === 'correct' ? 'right' : current.outcome === 'revealed' ? 'reveal' : 'wrong'} />
    <FriendlyAlert error={error} />
  </div>;
}

const placeName = ['1st', '2nd', '3rd', '4th', '5th', '6th'];

/** Fix the steps: select a card, then choose its place. No dragging. */
/** A step card's picture: the pack's drawing when there is one, else the emoji. */
function CardArt({ art, card, small = false }: { art: LessonArt | null; card: LessonPicture; small?: boolean }) {
  const drawn = iconFor(art, card.label);
  if (!drawn) return <span aria-hidden="true" className={small ? 'text-3xl' : 'text-4xl'}>{card.emoji}</span>;
  // Only the drawing, above where the pack writes the card's name.
  const svg = drawn.svg.replace(/viewBox="([\d.-]+) ([\d.-]+) ([\d.]+) [\d.]+"/, (_, x, y, w) => `viewBox="${x} ${y} ${w} ${drawn.pt - 4}"`);
  return <span aria-hidden="true" className="lp-card-art" dangerouslySetInnerHTML={{ __html: svg }} />;
}

function OrderSteps({ screen, onDone, art = null }: { screen: Extract<LessonScreen, { kind: 'order' }>; onDone: (count: number) => void; art?: LessonArt | null }) {
  const [places, setPlaces] = useState<(number | null)[]>(() => screen.cards.map(() => null));
  const [selected, setSelected] = useState<number | null>(null);
  const [tries, setTries] = useState(0);
  const [status, setStatus] = useState<{ text: string; tone: 'info' | 'right' | 'wrong' | 'hint' | 'reveal' }>({ text: `Choose a step card to start. ${screen.question}`, tone: 'info' });
  const [wrongCard, setWrongCard] = useState<number | null>(null);
  const [solved, setSolved] = useState(false);
  const shown = useShowWhen(status.tone === 'info' ? '' : status.text);
  // The pressed button (Check order, Remove) goes away, so focus moves to the status.
  const focusStatus = () => requestAnimationFrame(() => shown.current?.focus());
  const name = (card: number) => screen.cards[card].label;
  const pool = screen.start.filter((card) => !places.includes(card));
  const empty = places.map((card, n) => (card === null ? placeName[n] : '')).filter(Boolean);
  // After two wrong tries, the next correct card is outlined and its place marked.
  const marked = tries >= 2 && !solved ? places.findIndex((card, n) => card !== n) : -1;
  // A hint after 10 seconds with nothing selected.
  useEffect(() => {
    if (solved || selected !== null) return;
    const timer = setTimeout(() => setStatus({ text: screen.hint, tone: 'hint' }), 10000);
    return () => clearTimeout(timer);
  }, [places, selected, solved, screen.hint]);

  function select(card: number) {
    if (solved) return;
    if (selected === card) { setSelected(null); setStatus({ text: `${name(card)}, not selected.`, tone: 'info' }); return; }
    setSelected(card); setWrongCard(null);
    setStatus({ text: `${name(card)}, selected. Choose its place${empty.length ? `: ${empty.join(', ')}` : ''}.`, tone: 'info' });
  }
  function choose(place: number) {
    if (solved) return;
    if (selected === null) {
      if (places[place] !== null) select(places[place]!);
      else setStatus({ text: 'Choose a step card first.', tone: 'info' });
      return;
    }
    const card = selected;
    const from = places.indexOf(card);
    const other = places[place];
    const next = [...places];
    next[place] = card;
    if (from >= 0) next[from] = other; // the two cards swap places
    setPlaces(next); setSelected(null); setWrongCard(null);
    let text = `${name(card)} placed ${placeName[place]}.`;
    if (other !== null && other !== card) text += from >= 0 ? ` ${name(other)} moved to ${placeName[from]}.` : ` ${name(other)} went back to the step cards.`;
    if (next.every((item) => item !== null)) text += ' All the places are filled. You can check the order.';
    setStatus({ text, tone: 'info' });
  }
  function remove() {
    if (selected === null || !places.includes(selected)) return;
    setPlaces(places.map((card) => (card === selected ? null : card)));
    setStatus({ text: `${name(selected)} is back in the step cards.`, tone: 'info' });
    setSelected(null); focusStatus();
  }
  function check() {
    const firstWrong = places.findIndex((card, n) => card !== n);
    const count = tries + 1;
    setTries(count); setSelected(null);
    focusStatus();
    if (firstWrong < 0) { setSolved(true); setStatus({ text: screen.success, tone: 'right' }); onDone(count); return; }
    const card = places[firstWrong]!;
    setWrongCard(card);
    setStatus({ text: `${name(card)} ${screen.wrong}${count >= 2 ? ` ${screen.reveal}` : ''}`, tone: 'wrong' });
    // Cards in the wrong places go back; correct cards stay.
    setPlaces(places.map((item, n) => (item === n ? item : null)));
  }
  const full = places.every((card) => card !== null);
  const selectedPlaced = selected !== null && places.includes(selected);
  return <div className="lp-order space-y-5">
    <p tabIndex={0} className="lp-instruction">{screen.instruction}</p>
    <div className="lp-order-cards">
      <h3 className="lp-row-title">Step cards</h3>
      <div className="lp-cards">
        {pool.length ? pool.map((card) => <button key={card} type="button" className="lp-card-btn" aria-pressed={selected === card}
          style={{ '--card': iconFor(art, screen.cards[card].label)?.color ?? undefined } as CSSProperties}
          data-glow={marked >= 0 && card === marked || undefined} data-state={wrongCard === card ? 'wrong' : undefined} onClick={() => select(card)}>
          <CardArt art={art} card={screen.cards[card]} />
          <span>{screen.cards[card].label}</span>
          {selected === card && <span className="lp-pill">Selected</span>}
          {wrongCard === card && <span className="lp-pill is-wrong"><span aria-hidden="true">✗ </span>Not in the right place</span>}
          {marked >= 0 && card === marked && <span className="lp-pill is-glow">Goes in the {placeName[marked]} place</span>}
        </button>) : <p className="text-xl font-semibold">All the cards are in places.</p>}
      </div>
    </div>
    <div className="lp-order-places">
      <h3 className="lp-row-title">Places</h3>
      <ol className="lp-slots">
        {places.map((card, n) => <li key={n}>
          <button type="button" className="lp-slot" aria-pressed={card !== null && selected === card}
            style={{ '--card': card !== null ? iconFor(art, screen.cards[card].label)?.color ?? undefined : undefined } as CSSProperties}
            data-state={solved ? 'right' : card === null ? (selected !== null ? 'ready' : undefined) : 'filled'} data-glow={n === marked || undefined}
            onClick={() => choose(n)}>
            <span className="lp-place-name">{placeName[n]} place<span className="sr-only">,</span></span>
            {card === null
              ? <span className="lp-place-empty">{n === marked ? 'Marked: the outlined card goes here' : selected !== null ? 'Place here' : 'Empty'}</span>
              : <span className="lp-placed"><CardArt art={art} card={screen.cards[card]} small /><span>{screen.cards[card].label}</span></span>}
            {card !== null && selected === card && <span className="lp-pill">Selected</span>}
            {solved && <span className="lp-mark"><span aria-hidden="true">✓ </span>Correct</span>}
          </button>
        </li>)}
      </ol>
    </div>
    <div className="lp-order-actions flex flex-wrap gap-3">
      {selectedPlaced && <button type="button" className="btn-secondary" onClick={remove}>Remove {name(selected!)}</button>}
      {full && !solved && <button type="button" className="btn-play" onClick={check}>Check order</button>}
    </div>
    <Feedback at={shown} text={status.text} tone={status.tone} />
    {solved && <p tabIndex={0} className="lp-textcard">{screen.successText}</p>}
  </div>;
}

function FindBug({ screen, onDone }: { screen: Extract<LessonScreen, { kind: 'bug' }>; onDone: (count: number) => void }) {
  const [tries, setTries] = useState(0);
  const [wrong, setWrong] = useState<number[]>([]);
  const [found, setFound] = useState(false);
  const [idle, setIdle] = useState(false);
  const message = found ? screen.correct : wrong.length ? screen.incorrect : idle ? screen.noTouch : '';
  const shown = useShowWhen(`${message}${wrong.length}`);
  // After 10 seconds with no choice, the instruction shows again.
  useEffect(() => { if (found || tries) return; const timer = setTimeout(() => setIdle(true), 10000); return () => clearTimeout(timer); }, [found, tries]);
  function pick(n: number) {
    if (found) return;
    const count = tries + 1; setTries(count);
    if (n === screen.bug) { setFound(true); onDone(count); } else if (!wrong.includes(n)) setWrong([...wrong, n]);
  }
  return <div className="space-y-4">
    <p tabIndex={0} className="lp-question">{screen.question}</p>
    <ol className="grid gap-3">{screen.lines.map((line, n) => <li key={line}>
      <button type="button" className="lp-choice" data-number={n} data-state={found && n === screen.bug ? 'bug' : wrong.includes(n) ? 'fine' : undefined} onClick={() => pick(n)}>
        <span className="lp-letter" aria-hidden="true">{n + 1}</span><span className="flex-1"><span className="sr-only">Step {n + 1}: </span>{line}</span>
        {found && n === screen.bug && <span className="lp-mark"><span aria-hidden="true">🐞 </span>The bug</span>}
        {wrong.includes(n) && <span className="lp-mark"><span aria-hidden="true">✓ </span>This step is fine</span>}
      </button></li>)}</ol>
    <Feedback at={shown} text={message} tone={found ? 'right' : wrong.length ? 'wrong' : 'hint'} />
  </div>;
}

function FillBlank({ screen, onDone }: { screen: Extract<LessonScreen, { kind: 'blank' }>; onDone: () => void }) {
  const [wrong, setWrong] = useState<number[]>([]);
  const [right, setRight] = useState(false);
  const filled = screen.line.replace('______', screen.choices[screen.answer]);
  const [before, after = ''] = screen.line.split('______');
  const shown = useShowWhen(right || wrong.length ? `${right}${wrong.length}` : '');
  function pick(n: number) {
    if (right || wrong.includes(n)) return;
    if (n === screen.answer) { setRight(true); onDone(); } else setWrong([...wrong, n]);
  }
  return <div className="space-y-4">
    <p tabIndex={0} className="lp-question">{screen.question}</p>
    <p tabIndex={0} className="lp-line" data-state={right ? 'right' : undefined}>
      {right ? <><span aria-hidden="true">✓ </span>{filled}</> : <>{before}<span className="lp-blank"><span className="sr-only">blank</span></span>{after}</>}
    </p>
    <div className="grid gap-3">{screen.choices.map((choice, n) => {
      const mark = right && n === screen.answer ? 'Correct!' : wrong.includes(n) ? 'Not quite' : '';
      return <button key={choice} type="button" className="lp-choice" data-letter={n} data-state={right && n === screen.answer ? 'right' : wrong.includes(n) ? 'wrong' : undefined}
        aria-disabled={right || wrong.includes(n) || undefined} onClick={() => pick(n)}>
        <span className="lp-letter" aria-hidden="true">{letters[n]}</span><span className="flex-1">{choice}</span>
        {mark && <span className="lp-mark"><span aria-hidden="true">{mark === 'Correct!' ? '✓ ' : '✗ '}</span>{mark}</span>}
      </button>; })}</div>
    <Feedback at={shown} text={right ? screen.correct : wrong.length ? screen.incorrect : ''} tone={right ? 'right' : 'wrong'} />
  </div>;
}

function Talk({ screen, onDone, timerOnly = false }: { screen: Extract<LessonScreen, { kind: 'talk' }>; onDone: () => void; timerOnly?: boolean }) {
  const [left, setLeft] = useState(screen.waitSeconds ?? 0);
  useEffect(() => {
    if (!screen.waitSeconds) return;
    if (left <= 0) { onDone(); return; }
    const timer = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(timer);
  }, [left]); // eslint-disable-line react-hooks/exhaustive-deps
  if (timerOnly) return left > 0
    ? <div className="flex flex-wrap items-center justify-center gap-3">
        <p className="lp-bar-hint" aria-live="off">Next is ready in {left} seconds.</p>
        {/* Finishes the wait at once, so Next works straight away. */}
        <button type="button" className="btn-secondary" onClick={() => { setLeft(0); onDone(); }}>Teacher: skip the wait</button>
      </div>
    : <p className="lp-bar-hint">When you are ready, press Next.</p>;
  return <div className="space-y-4">
    {screen.question && <p tabIndex={0} className="lp-question">{screen.question}</p>}
    {screen.pictures?.length ? <ol className="lp-steps">{screen.pictures.map((picture) => <li key={picture.label} tabIndex={0} className="lp-step">
      <span aria-hidden="true" className="text-4xl">{picture.emoji}</span><span>{picture.label}</span></li>)}</ol> : null}
    {screen.tag && <p tabIndex={0} className="lp-tag">{screen.tag}</p>}
    {screen.waitSeconds ? (left > 0
      ? <div className="flex flex-wrap items-center gap-3">
          <p className="text-xl font-bold" aria-live="off">Next is ready in {left} seconds.</p>
          <button type="button" className="btn-secondary" onClick={() => { setLeft(0); }}>Teacher: skip the wait</button>
        </div>
      : <p className="text-xl font-bold">When you are ready, press Next.</p>) : null}
  </div>;
}
