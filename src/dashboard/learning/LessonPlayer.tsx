/**
 * Plays a screen-by-screen lesson design: one screen at a time, each with a
 * caption bar showing the narration, a Listen again button, and Back and Next.
 * Everything works with Tab, Shift+Tab, Enter or Space and the arrow keys in
 * the Back and Next bar. Pictures are stand-ins until the real artwork arrives.
 */
import { useEffect, useRef, useState, type DragEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { checkQuizAnswer, fetchQuizAttempts, listQuizzes, submitQuiz, type AnswerCheck, type LearningQuiz } from '../../lib/learningOutcomes';
import { submitLearningWork } from '../../lib/learningQueries';
import type { CompetencyEvidence, LearningSubmission, LessonDesign, LessonPicture, LessonScreen } from '../../lib/learningRecords';
import { learnerTitle } from '../../lib/learnerCopy';
import { speak } from '../../lib/speech';
import { Mascot } from './ui/LearnerArt';
import { Confetti, FriendlyAlert } from './ui/LearnerKit';
import { Bar } from './ui/LessonBar';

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
  return (
    <figure className="flex flex-col items-center gap-2 text-center">
      {picture.emoji === 'chipu'
        ? <Mascot size={size === 'lg' ? 104 : 72} />
        : <span aria-hidden="true" className={`lp-picture flex items-center justify-center rounded-full ${box}`}>{picture.emoji}</span>}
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
  const [cc, setCc] = useState(() => read('chipurobo:captions', 'on') === 'on');
  const [voice, setVoice] = useState(() => read('chipurobo:voice', 'on') === 'on');
  const [speaking, setSpeaking] = useState(false);
  const stopVoice = useRef<(() => void) | null>(null);
  const [nudge, setNudge] = useState('');
  const [answers, setAnswers] = useState<Record<string, QuestionState>>({});
  const [saved, setSaved] = useState<Partial<Record<QuizStage, boolean>>>({});
  const [tries, setTries] = useState<Record<string, number>>({});
  const [done, setDone] = useState<Record<number, boolean>>({});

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

  /** What the screen says, and for a question the question and its choices. */
  function narration(item: LessonScreen = screen): string {
    if (item.kind === 'question') {
      const question = quizFor(item.quiz)?.questions.find((entry) => entry.id === item.question);
      if (!question) return item.say;
      return [item.say, question.prompt, ...question.choices.map((choice, n) => `${letters[n]}: ${choice}.`)].join(' ');
    }
    if (item.kind === 'results') return [item.say, resultLine(item)].join(' ');
    return item.say;
  }
  function stop() { stopVoice.current?.(); stopVoice.current = null; setSpeaking(false); }
  function say(text: string) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    stop();
    setSpeaking(true);
    stopVoice.current = speak(text, () => { stopVoice.current = null; setSpeaking(false); });
  }
  const extra = feedbackFor(screen);
  function listenAgain() { say([narration(), extra].filter(Boolean).join(' ')); }

  // A new screen: focus its heading, remember the place and play its narration.
  useEffect(() => {
    write(placeKey(assignmentId), String(index));
    setNudge('');
    heading.current?.focus();
    window.scrollTo?.({ top: 0 });
    if (voice) say(narration()); else stop();
    return () => stop();
  }, [index]); // eslint-disable-line react-hooks/exhaustive-deps

  function feedbackFor(item: LessonScreen): string {
    if (item.kind === 'question') return answers[`${item.quiz}:${item.question}`]?.feedback ?? '';
    return '';
  }
  function scoreFor(stage: QuizStage) {
    const quiz = quizFor(stage);
    if (!quiz) return { correct: 0, total: 0 };
    const local = quiz.questions.filter((question) => answers[`${stage}:${question.id}`]?.outcome === 'correct').length;
    const complete = quiz.questions.every((question) => answers[`${stage}:${question.id}`]?.outcome);
    if (complete) return { correct: local, total: quiz.questions.length };
    const latest = attempts.data?.find((attempt) => attempt.quiz_id === quiz.id);
    return { correct: latest ? latest.feedback.filter((item) => item.correct).length : local, total: quiz.questions.length };
  }
  function stars(score: { correct: number; total: number }) {
    return score.total > 0 && score.correct >= score.total ? 3 : score.correct === score.total - 1 ? 2 : 1;
  }
  function resultLine(item: Extract<LessonScreen, { kind: 'results' }>) {
    const count = stars(scoreFor('end'));
    return count === 3 ? item.lines.all : count === 2 ? item.lines.most : item.lines.few;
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

  return (
    <div className={`lp lp-tone-${activity?.tone ?? 'sky'} space-y-4`}>
      <h1 className="sr-only">{learnerTitle(title)}</h1>
      <div className="lp-stage">
        <div className="lp-topline" aria-hidden="true">
          <span className="lp-chip">Activity {activityNumber + 1} · {activity?.title}</span>
        </div>
        <h2 id="stage-heading" ref={heading} tabIndex={0} className="lp-banner">
          <span className="sr-only">Activity {activityNumber + 1} of {activities.length}, {activity?.title}. Screen {index + 1} of {screens.length}. </span>
          {screen.banner ?? activity?.title}
        </h2>

        <div key={index} className="lp-body stage-pop">
          {screen.characters?.length ? <div className="lp-characters">{screen.characters.map((picture) => <Picture key={picture.label} picture={picture} size="lg" />)}</div> : null}
          <div className="lp-content">
            <Screen screen={screen} index={index} quiz={screen.kind === 'question' ? quizFor(screen.quiz) : undefined}
              answer={screen.kind === 'question' ? answers[`${screen.quiz}:${screen.question}`] : undefined}
              onAnswer={(state, feedback) => { if (screen.kind === 'question') { setAnswers((current) => ({ ...current, [`${screen.quiz}:${screen.question}`]: state })); if (voice && feedback) say(feedback); } }}
              onDone={(key, count) => { setDone((current) => ({ ...current, [index]: true })); if (key && count !== undefined) setTries((current) => ({ ...current, [key]: count })); setNudge(''); }}
              onSpeak={(text) => { if (voice) say(text); }}
              design={design} encouragementSeed={index}
              results={screen.kind === 'results' ? scoreFor('end') : undefined}
              onReview={(id) => {
                const to = screens.findIndex((item) => item.id === id);
                if (to < 0) return;
                // Reviewing also finishes the lesson, so the teacher still sees it.
                if (!submissions.length) finish.mutate(undefined, { onSuccess: () => setIndex(to) }); else setIndex(to);
              }}
              finished={submissions.length > 0}
              reviews={reviews} last={last} />
          </div>
        </div>
      </div>

      {/* The caption bar: the narration as text, on by default. Turned off, it
          stays for screen readers. Listen again replays this screen only. */}
      <div className="lp-captions">
        <p tabIndex={0} className={cc ? 'lp-caption-text' : 'sr-only'}><span className="sr-only">Captions: </span>{narration()}{extra ? ` ${extra}` : ''}</p>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button type="button" className="lp-tool" aria-pressed={cc} onClick={() => { setCc(!cc); write('chipurobo:captions', cc ? 'off' : 'on'); }}>CC<span className="sr-only"> captions</span></button>
          <button type="button" className="lp-tool" aria-pressed={voice} onClick={() => { const next = !voice; setVoice(next); write('chipurobo:voice', next ? 'on' : 'off'); if (!next) stop(); }}>
            <span aria-hidden="true">{voice ? '🔊 ' : '🔇 '}</span>Voice
          </button>
          <button type="button" className="lp-tool" aria-label="Listen again: replay this screen's audio" onClick={listenAgain}>
            <span aria-hidden="true">{speaking ? '🔊' : '🔈'} </span>Listen again
          </button>
        </div>
      </div>

      <p role="alert" className={nudge ? 'lp-nudge' : 'sr-only'}>{nudge}</p>
      <FriendlyAlert error={saveQuiz.error ?? finish.error} />
      <Bar back={goBack} next={last ? undefined : goNext} nextDisabled={!!blocked || busy} onBlocked={() => { if (blocked) setNudge(blocked); }}
        nextLabel={busy ? 'Saving…' : screen.nextLabel ?? (screen.kind === 'results' ? 'Finish' : 'Next')} />
    </div>
  );
}

function Screen({ screen, index, quiz, answer, onAnswer, onDone, onSpeak, design, encouragementSeed, results, onReview, finished, reviews, last }: {
  screen: LessonScreen; index: number; quiz?: LearningQuiz; answer?: QuestionState;
  onAnswer: (state: QuestionState, feedback: string) => void; onDone: (key?: string, count?: number) => void; onSpeak: (text: string) => void;
  design: LessonDesign; encouragementSeed: number; results?: { correct: number; total: number };
  onReview: (id: string) => void; finished: boolean; reviews: CompetencyEvidence[]; last: boolean;
}) {
  switch (screen.kind) {
    case 'scene': return <>
      {screen.bubble && <p tabIndex={0} className="lp-bubble">{screen.bubble}</p>}
      {screen.keyIdea && <div className="lp-card text-center"><p className="lp-eyebrow">Key idea</p><p tabIndex={0} className="lp-key">{screen.keyIdea}</p></div>}
      {screen.steps?.length ? <ol className="lp-steps">{screen.steps.map((step, n) => <li key={step.label} tabIndex={0} className="lp-step">
        <span className="lp-num" aria-hidden="true">{n + 1}</span><span aria-hidden="true" className="text-4xl">{step.emoji}</span>
        <span><span className="sr-only">Step {n + 1}: </span>{step.label}</span></li>)}</ol> : null}
      {screen.pictures?.length ? <div className="lp-pictures" role="img" aria-label={screen.pictures.map((picture) => picture.label).join(', ')}>
        {screen.pictures.map((picture) => <Picture key={picture.label} picture={picture} />)}</div> : null}
      {screen.tag && <p tabIndex={0} className="lp-tag">{screen.tag}</p>}
      {last && reviews[0] && <div className="lp-card"><h3 className="text-xl">Your teacher said</h3><p tabIndex={0} className="text-xl font-semibold">{reviews[0].feedback}</p></div>}
      {last && finished && <p tabIndex={0} className="lp-tag">Your teacher can see that you finished.</p>}
    </>;
    case 'video': return <VideoCard key={index} screen={screen} />;
    case 'question': return <Question key={index} screen={screen} quiz={quiz} state={answer} onAnswer={onAnswer} />;
    case 'order': return <OrderSteps key={index} screen={screen} onDone={(count) => onDone('order', count)} onSpeak={onSpeak} />;
    case 'bug': return <FindBug key={index} screen={screen} onDone={(count) => onDone('bug', count)} onSpeak={onSpeak} />;
    case 'blank': return <FillBlank key={index} screen={screen} onDone={() => onDone()} onSpeak={onSpeak} />;
    case 'talk': return <Talk key={index} screen={screen} onDone={() => onDone()} />;
    case 'encourage': {
      const text = design.encouragement[encouragementSeed % design.encouragement.length] ?? 'Well done!';
      return <div className="lp-card text-center"><p tabIndex={0} className="lp-big">{text}</p><p className="mt-3 text-xl font-bold"><span aria-hidden="true">✓ </span>{screen.saved}</p></div>;
    }
    case 'results': {
      const correct = results?.correct ?? 0; const total = results?.total ?? 0;
      const stars = correct >= total && total > 0 ? 3 : correct === total - 1 ? 2 : 1;
      const line = stars === 3 ? screen.lines.all : stars === 2 ? screen.lines.most : screen.lines.few;
      return <div className="lp-card text-center space-y-3">
        <Confetti show={stars === 3} />
        <p className="text-6xl" aria-hidden="true">{'⭐'.repeat(stars)}{'☆'.repeat(3 - stars)}</p>
        <p tabIndex={0} className="lp-big">Score: {correct} / {total}, {stars} {stars === 1 ? 'star' : 'stars'}</p>
        <p tabIndex={0} className="text-2xl font-bold">{line}</p>
        {stars === 1 && screen.reviewTo && <button type="button" className="btn-secondary" onClick={() => onReview(screen.reviewTo!)}>Review the key ideas</button>}
      </div>;
    }
  }
}

function VideoCard({ screen }: { screen: Extract<LessonScreen, { kind: 'video' }> }) {
  return <div className="lp-card space-y-4">
    <p className="lp-video-tag"><span aria-hidden="true">▶ </span>Video</p>
    <h3 tabIndex={0} className="text-2xl">{screen.title}</h3>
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

function Question({ screen, quiz, state, onAnswer }: {
  screen: Extract<LessonScreen, { kind: 'question' }>; quiz?: LearningQuiz; state?: QuestionState;
  onAnswer: (state: QuestionState, feedback: string) => void;
}) {
  const question = quiz?.questions.find((entry) => entry.id === screen.question);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const current = state ?? { tries: 0, wrong: [] };
  const finished = !!current.outcome;
  const group = useRef<HTMLParagraphElement>(null);
  const shown = useShowWhen(current.feedback);
  if (!quiz || !question) return <p className="text-xl font-bold">Loading the question…</p>;
  async function choose(choice: number) {
    if (pending || finished || current.wrong.includes(choice)) return;
    setPending(true); setError(null);
    try {
      const result: AnswerCheck = await checkQuizAnswer(quiz!.id, question!.id, choice, current.wrong.length + 1);
      const next: QuestionState = result.correct
        ? { tries: current.tries + 1, wrong: current.wrong, outcome: 'correct', answer: choice, feedback: result.feedback }
        : result.answer !== null
          ? { tries: current.tries + 1, wrong: [...current.wrong, choice], outcome: 'revealed', answer: result.answer, feedback: result.feedback }
          : { tries: current.tries + 1, wrong: [...current.wrong, choice], feedback: result.feedback };
      onAnswer(next, result.feedback);
    } catch (caught) { setError(caught as Error); }
    finally { setPending(false); }
  }
  return <div className="space-y-4">
    <span className="lp-progress" aria-hidden="true">{screen.progress}</span>
    <p ref={group} tabIndex={0} className="lp-question"><span className="sr-only">{screen.progress}: </span>{question.prompt}</p>
    <div className="grid gap-3">
      {question.choices.map((choice, n) => {
        const wrong = current.wrong.includes(n);
        const right = finished && current.answer === n;
        const mark = right ? (current.outcome === 'correct' ? 'Correct!' : 'The answer') : wrong ? 'Not quite' : '';
        return <button key={n} type="button" className="lp-choice" data-state={right ? 'right' : wrong ? 'wrong' : undefined}
          aria-disabled={finished || wrong || pending || undefined} onClick={() => void choose(n)}>
          <span className="lp-letter" aria-hidden="true">{letters[n]}</span>
          <span className="flex-1">{choice}</span>
          {mark && <span className="lp-mark"><span aria-hidden="true">{right ? '✓ ' : '✗ '}</span>{mark}</span>}
        </button>;
      })}
    </div>
    <p ref={shown} role="status" className={current.feedback ? `lp-feedback ${current.outcome === 'correct' ? 'is-right' : current.outcome === 'revealed' ? 'is-reveal' : 'is-wrong'}` : 'sr-only'}>
      {current.feedback && <><span aria-hidden="true">{current.outcome === 'correct' ? '✓ ' : current.outcome === 'revealed' ? '? ' : '✗ '}</span>
        <span className="sr-only">{current.outcome === 'correct' ? 'Correct! ' : current.outcome === 'revealed' ? '' : 'Not quite. '}</span>{current.feedback}</>}
    </p>
    <FriendlyAlert error={error} />
  </div>;
}

function OrderSteps({ screen, onDone, onSpeak }: { screen: Extract<LessonScreen, { kind: 'order' }>; onDone: (count: number) => void; onSpeak: (text: string) => void }) {
  const [slots, setSlots] = useState<(number | null)[]>(() => screen.cards.map(() => null));
  const [picked, setPicked] = useState<number | null>(null);
  const [tries, setTries] = useState(0);
  const [message, setMessage] = useState('');
  const [wrongAt, setWrongAt] = useState<number | null>(null);
  const [solved, setSolved] = useState(false);
  const [hint, setHint] = useState(false);
  const shown = useShowWhen(message);
  const pool = screen.start.filter((card) => !slots.includes(card));
  const glow = tries >= 2 && !solved ? slots.findIndex((card, n) => card !== n) : -1;
  // A hint after 10 seconds without a move.
  useEffect(() => { if (solved) return; setHint(false); const timer = setTimeout(() => setHint(true), 10000); return () => clearTimeout(timer); }, [slots, picked, solved]);
  function place(slot: number, card = picked) {
    if (solved) return;
    if (card === null) { if (slots[slot] !== null) { const next = [...slots]; next[slot] = null; setSlots(next); } return; }
    const next = slots.map((item) => (item === card ? null : item));
    next[slot] = card;
    setSlots(next); setPicked(null); setWrongAt(null); setMessage('');
  }
  function check() {
    const firstWrong = slots.findIndex((card, n) => card !== n);
    const count = tries + 1;
    setTries(count);
    if (firstWrong < 0) { setSolved(true); setMessage(screen.success); onSpeak(screen.success); onDone(count); return; }
    setWrongAt(firstWrong);
    const text = count >= 2 ? screen.reveal : screen.wrong;
    setMessage(text); onSpeak(text);
    setSlots(slots.map((card, n) => (card === n ? card : null)));
  }
  const full = slots.every((card) => card !== null);
  return <div className="space-y-5">
    <p className="lp-hint-key">Keyboard: press Enter on a card, then Enter on a slot. With a mouse, you can drag.</p>
    <div>
      <h3 className="lp-row-title">Mixed-up steps</h3>
      <div className="lp-cards">
        {pool.length ? pool.map((card) => <button key={card} type="button" draggable className="lp-card-btn" aria-pressed={picked === card}
          data-glow={glow >= 0 && card === glow || undefined}
          onDragStart={(event: DragEvent) => { event.dataTransfer.setData('text/plain', String(card)); setPicked(card); }}
          onClick={() => setPicked(picked === card ? null : card)}>
          <span aria-hidden="true" className="text-4xl">{screen.cards[card].emoji}</span>
          <span><span className="sr-only">Card: </span>{screen.cards[card].label}</span>
        </button>) : <p className="text-xl font-semibold">All the cards are in the slots.</p>}
      </div>
    </div>
    <div>
      <h3 className="lp-row-title">Your answer</h3>
      <ol className="lp-slots">
        {slots.map((card, n) => <li key={n}>
          <button type="button" className="lp-slot" data-state={solved ? 'right' : wrongAt === n ? 'wrong' : undefined}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => { event.preventDefault(); place(n, Number(event.dataTransfer.getData('text/plain'))); }}
            onClick={() => place(n)}>
            <span className="lp-num" aria-hidden="true">{n + 1}</span>
            {card === null
              ? <span><span className="sr-only">Slot {n + 1}, </span>empty</span>
              : <span className="flex items-center gap-2"><span aria-hidden="true" className="text-3xl">{screen.cards[card].emoji}</span><span><span className="sr-only">Slot {n + 1}: </span>{screen.cards[card].label}</span></span>}
            {solved && <span className="lp-mark"><span aria-hidden="true">✓</span><span className="sr-only">Correct</span></span>}
          </button>
        </li>)}
      </ol>
    </div>
    {!solved && <button type="button" className="btn-play" aria-disabled={!full || undefined} onClick={() => { if (full) check(); }}>Check my steps</button>}
    <p ref={shown} role="status" className={message ? `lp-feedback ${solved ? 'is-right' : 'is-wrong'}` : 'sr-only'}>
      {message && <><span aria-hidden="true">{solved ? '✓ ' : '✗ '}</span>{message}</>}
    </p>
    {hint && !solved && <p role="status" className="lp-hint"><span aria-hidden="true">💡 </span>{screen.hint}</p>}
  </div>;
}

function FindBug({ screen, onDone, onSpeak }: { screen: Extract<LessonScreen, { kind: 'bug' }>; onDone: (count: number) => void; onSpeak: (text: string) => void }) {
  const [tries, setTries] = useState(0);
  const [wrong, setWrong] = useState<number[]>([]);
  const [found, setFound] = useState(false);
  const message = found ? screen.correct : wrong.length ? screen.incorrect : '';
  const shown = useShowWhen(`${message}${wrong.length}`);
  function pick(n: number) {
    if (found) return;
    const count = tries + 1; setTries(count);
    if (n === screen.bug) { setFound(true); onSpeak(screen.correct); onDone(count); } else { setWrong([...wrong, n]); onSpeak(screen.incorrect); }
  }
  return <div className="space-y-4">
    <ol className="grid gap-3">{screen.lines.map((line, n) => <li key={line}>
      <button type="button" className="lp-choice" data-state={found && n === screen.bug ? 'bug' : wrong.includes(n) ? 'fine' : undefined} onClick={() => pick(n)}>
        <span className="lp-letter" aria-hidden="true">{n + 1}</span><span className="flex-1"><span className="sr-only">Step {n + 1}: </span>{line}</span>
        {found && n === screen.bug && <span className="lp-mark"><span aria-hidden="true">🐞 </span>The bug</span>}
        {wrong.includes(n) && <span className="lp-mark"><span aria-hidden="true">✓ </span>This step is fine</span>}
      </button></li>)}</ol>
    <p ref={shown} role="status" className={message ? `lp-feedback ${found ? 'is-right' : 'is-wrong'}` : 'sr-only'}>{message && <><span aria-hidden="true">{found ? '✓ ' : '✗ '}</span>{message}</>}</p>
  </div>;
}

function FillBlank({ screen, onDone, onSpeak }: { screen: Extract<LessonScreen, { kind: 'blank' }>; onDone: () => void; onSpeak: (text: string) => void }) {
  const [wrong, setWrong] = useState<number[]>([]);
  const [right, setRight] = useState(false);
  const filled = right ? screen.line.replace('______', screen.choices[screen.answer]) : screen.line;
  const shown = useShowWhen(right || wrong.length ? `${right}${wrong.length}` : '');
  function pick(n: number) {
    if (right || wrong.includes(n)) return;
    if (n === screen.answer) { setRight(true); onSpeak(screen.correct); onDone(); } else { setWrong([...wrong, n]); onSpeak(screen.incorrect); }
  }
  return <div className="space-y-4">
    <p tabIndex={0} className="lp-question" data-state={right ? 'right' : undefined}>{filled}</p>
    <div className="grid gap-3">{screen.choices.map((choice, n) => {
      const mark = right && n === screen.answer ? 'Correct!' : wrong.includes(n) ? 'Not quite' : '';
      return <button key={choice} type="button" className="lp-choice" data-state={right && n === screen.answer ? 'right' : wrong.includes(n) ? 'wrong' : undefined}
        aria-disabled={right || wrong.includes(n) || undefined} onClick={() => pick(n)}>
        <span className="lp-letter" aria-hidden="true">{letters[n]}</span><span className="flex-1">{choice}</span>
        {mark && <span className="lp-mark"><span aria-hidden="true">{mark === 'Correct!' ? '✓ ' : '✗ '}</span>{mark}</span>}
      </button>; })}</div>
    <p ref={shown} role="status" className={right || wrong.length ? `lp-feedback ${right ? 'is-right' : 'is-wrong'}` : 'sr-only'}>
      {(right || wrong.length > 0) && <><span aria-hidden="true">{right ? '✓ ' : '✗ '}</span>{right ? screen.correct : screen.incorrect}</>}
    </p>
  </div>;
}

function Talk({ screen, onDone }: { screen: Extract<LessonScreen, { kind: 'talk' }>; onDone: () => void }) {
  const [left, setLeft] = useState(screen.waitSeconds ?? 0);
  useEffect(() => {
    if (!screen.waitSeconds) return;
    if (left <= 0) { onDone(); return; }
    const timer = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(timer);
  }, [left]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div className="space-y-4">
    <p tabIndex={0} className="lp-bubble">{screen.question}</p>
    {screen.pictures?.length ? <ol className="lp-steps">{screen.pictures.map((picture) => <li key={picture.label} tabIndex={0} className="lp-step">
      <span aria-hidden="true" className="text-4xl">{picture.emoji}</span><span>{picture.label}</span></li>)}</ol> : null}
    {screen.waitSeconds ? (left > 0
      ? <div className="flex flex-wrap items-center gap-3">
          <p className="text-xl font-bold" aria-live="off">Next is ready in {left} seconds.</p>
          <button type="button" className="btn-secondary" onClick={() => { setLeft(0); }}>Teacher: skip the wait</button>
        </div>
      : <p className="text-xl font-bold">When you are ready, press Next.</p>) : null}
  </div>;
}

