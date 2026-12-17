import type { CompetencyId, LearningLevel } from './learningFramework';

/** Persisted with each assignment, so later edits to a lesson cannot rewrite evidence. */
export interface LessonLearningPlan {
  frameworkVersion: '0.1';
  pathwayId: string;
  level: LearningLevel;
  competencyIds: CompetencyId[];
  steps: string[];
  evidenceBrief: string;
  delivery?: 'blockly';
  blocklyLessonId?: string;
  expectedResult?: string;
  contentVersion?: string;
  activityKind?: 'capstone';
  requirements?: string[];
  /** Learner stages: the real-life problem that opens the lesson… */
  problem?: string;
  /** …and the short ideas to learn before building. */
  ideas?: { title: string; body: string }[];
  /** A short story the learner reads (or hears) before the quiz: what we are
   *  about to do, in words a small child understands, one sentence per line. */
  story?: string[];
  /** Heading above the story. */
  storyHeading?: string;
  /** Robo's line, and the step's name, for any step this lesson words itself. */
  stepWords?: Partial<Record<'story' | 'welcome' | 'quiz' | 'activity' | 'history' | 'idea' | 'code' | 'final' | 'recap', { label?: string; say?: string }>>;
  /** The "We will" list on the Get ready step. A line may start with a picture. */
  weWill?: string[];
  /** A line for learners who share a computer. */
  together?: string;
  /** What the final quiz says when it is finished. */
  doneLine?: string;
  /** A guided activity after the quick quiz: the lesson's mid-stage quiz, then
   *  an optional question to talk over with a partner. */
  activity?: { talk?: string };
  /** A short text step before the blocks. A line may start with a picture. */
  history?: { heading: string; lines: string[] };
  /** A closing step: the short list of what was learned. */
  recap?: string[];
  /** A step that teaches a new idea: lines, then simple cards, then more lines. */
  idea?: { heading: string; before: string[]; cards: string[]; after: string[] };
  /** A lesson with no blocks step. Pressing Next on the final quiz records it as finished. */
  noBlocks?: boolean;
  /** A screen-by-screen lesson design. When present, the lesson plays these screens. */
  lessonDesign?: LessonDesign;
}

export type LessonTone = 'sky' | 'cream' | 'mint' | 'peach' | 'lilac' | 'lavender' | 'night' | 'lemon' | 'sunny' | 'purple';
/** A picture for now: an emoji (or 'chipu' for the ChipuRobo guide) with its words. */
export interface LessonPicture { emoji: string; label: string }
/** Someone speaking in a speech bubble. */
export interface LessonBubble { who: string; text: string }
interface LessonScreenBase {
  /** A name other screens can point at, such as a Review button. */
  id?: string;
  activity: string;
  banner?: string;
  characters?: LessonPicture[];
  /** What the picture shows, for screen readers (the sheet's Image Description). */
  alt?: string;
  bubbles?: LessonBubble[];
  /** The teaching text card at the foot of the screen. Part of the screen, not a caption. */
  text?: string;
  /** An extra teaching point, always shown as text. */
  explanation?: string;
  /** Offer a Listen button that reads only the explanation, when the learner asks. */
  listen?: boolean;
  /** A different name for the Next button, such as Start. */
  nextLabel?: string;
  /** What screen readers call the Next button, when it says more than the label. */
  nextName?: string;
  /** The screen's number in the design, such as 2.3. Only screen designs drawn by ScreenLesson have it. */
  step?: string;
  /** Words for the activity label, when they differ from the activity's title. */
  chip?: string;
  /** Every piece of text the picture shows, in reading order. */
  words?: LessonWord[];
  /** A Start button on the picture itself. */
  start?: boolean;
  /** The last screen: its button finishes the lesson. */
  finish?: boolean;
  celebrate?: boolean;
}
/** One piece of text on a picture. `who` is read out first, for screen readers. */
export interface LessonWord { kind: 'bubble' | 'note' | 'name' | 'step' | 'line' | 'block' | 'idea' | 'key'; text: string; who?: string }
/** One line of a video's captions and its written version. */
export interface LessonCue { at: number; who: string; text: string; sound?: string }
export type LessonScreen = LessonScreenBase & (
  | { kind: 'scene'; pictures?: LessonPicture[]; picturesTitle?: string; steps?: LessonPicture[]; keyIdea?: string; tag?: string }
  | { kind: 'video'; title: string; file?: string | null; captions?: string | null; /** The captions are drawn in the video itself, so the player adds none. */ captionsInPicture?: boolean; watch: string; transcript: string; seconds?: number; cues?: LessonCue[] }
  | { kind: 'question'; quiz: 'pre' | 'end'; question: string; progress: string }
  | { kind: 'order'; cards: LessonPicture[]; start: number[]; instruction: string; question: string; hint: string; success: string; successText: string; wrong: string; reveal: string }
  | { kind: 'bug'; question: string; lines: string[]; bug: number; correct: string; incorrect: string; noTouch: string }
  | { kind: 'blank'; question: string; line: string; choices: string[]; answer: number; correct: string; incorrect: string }
  | { kind: 'spot'; title: string; lines: string[]; mistake: number; question: string; correct: string; incorrect: string; reveal: string }
  | { kind: 'choice'; progress: string; question: string; choices: string[]; answer: number; correct: string; incorrect: string; reveal: string }
  | { kind: 'talk'; question?: string; pictures?: LessonPicture[]; tag?: string; waitSeconds?: number }
  | { kind: 'encourage'; saved: string }
  | { kind: 'results'; reviewTo?: string; banners?: { all: string; most: string; few: string }; lines: { all: string; most: string; few: string } }
);
export interface LessonDesign {
  activities: { id: string; title: string; tone: LessonTone }[];
  screens: LessonScreen[];
  encouragement: string[];
  /** Screens reached from the lesson page, outside the lesson's own order. */
  optional?: { talk?: LessonScreen };
  about?: { minutes: string; videos: number; goals?: string[] };
}

export function newLearningPlan(): LessonLearningPlan {
  return { frameworkVersion: '0.1', pathwayId: 'creative-coding', level: 'beginner',
    competencyIds: ['algorithms'], steps: [], evidenceBrief: '' };
}

export function cleanLearningPlan(plan: LessonLearningPlan): LessonLearningPlan {
  const story = plan.story?.map((line) => line.trim()).filter(Boolean);
  return { ...plan, steps: plan.steps.map((step) => step.trim()).filter(Boolean),
    evidenceBrief: plan.evidenceBrief.trim(), ...(story?.length ? { story } : { story: undefined }) };
}

export function hasUsableLearningPlan(plan: LessonLearningPlan | null | undefined): plan is LessonLearningPlan {
  return !!plan && plan.competencyIds.length > 0 && plan.steps.some((step) => step.trim())
    && !!plan.evidenceBrief.trim();
}

/** CBC performance levels: Below (BE), Approaching (AE), Meeting (ME) and Exceeding (EE) expectations. */
export type ReviewBand = 'below' | 'approaching' | 'meeting' | 'exceeding';
export interface LearningAssignment {
  id: string;
  school_id: string;
  lesson_id: string;
  title: string;
  instructions: string;
  due_date: string | null;
  learning_plan: LessonLearningPlan;
  assigned_by: string | null;
  created_at: string;
  /** True when the learner opened it from the lesson path; false when a teacher set it. */
  self_started?: boolean;
}
export interface AssignmentRecipient {
  assignment_id: string;
  student_id: string;
}
export interface CompetencyEvidence {
  id: string;
  assignment_id: string;
  student_id: string;
  evidence_text: string;
  evidence_url: string | null;
  recorded_by: string | null;
  recorded_at: string;
  reviews: Partial<Record<CompetencyId, ReviewBand>>;
  feedback: string;
  submission_id?: string | null;
}

export interface LearningSubmission {
  id: string;
  assignment_id: string;
  student_id: string;
  evidence_text: string;
  evidence_url: string | null;
  reflection: string;
  submitted_at: string;
  blockly_workspace?: Record<string, unknown> | null;
  generated_code?: string | null;
  run_output?: string | null;
}

export interface LearningAccount {
  id: string;
  role: 'teacher' | 'learner';
  full_name: string;
  login: string;
  student_id: string | null;
  admission_number?: string | null;
}
