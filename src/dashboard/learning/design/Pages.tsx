/** My Courses down to the lesson page, and the learner's other pages. */
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { fetchAssignments, fetchEvidence } from '../../../lib/learningQueries';
import { learnerTitle } from '../../../lib/learnerCopy';
import { Art, Dot, Icon, type IconName } from './Parts';
import { useBare } from './frame';
import { Page } from './Shell';
import { SettingRows } from './Settings';
import { TalkScreen } from './ScreenLesson';
import { useLesson } from './useLesson';

const at = { home: '/dashboard', courses: '/dashboard/courses', subject: '/dashboard/courses/computer-studies', topic: '/dashboard/courses/computer-studies/program-development', lesson: '/dashboard/courses/computer-studies/program-development/lesson-1' };
const trail = [{ to: at.home, label: 'Home' }, { to: at.courses, label: 'My Courses' }, { to: at.subject, label: 'Computer Studies' }, { to: at.topic, label: 'Program Development' }];
const stateWord = { new: 'Not started', going: 'In progress', complete: 'Complete' };
const State = ({ state }: { state: keyof typeof stateWord }) => <span className={`cr-state ${state === 'complete' ? 'is-done' : state === 'going' ? 'is-now' : ''}`}>{stateWord[state]}</span>;
const Trouble = ({ error }: { error: unknown }) => (error ? <p role="alert" className="cr-error"><Icon name="warn" size={18} />We couldn’t load this. Check your connection, then load the page again.</p> : null);

function Item({ to, icon, tile = '', title, about, state }: { to: string; icon: IconName; tile?: string; title: string; about: string; state: keyof typeof stateWord }) {
  return <Link to={to} className="cr-item"><span className={`cr-tile ${tile}`}><Icon name={icon} /></span><span><b>{title}</b><small>{about}</small></span><State state={state} /><Icon name="right" /></Link>;
}

export function MyCourses() {
  const lesson = useLesson();
  return <Page title="My Courses" trail={trail.slice(0, 1)}>
    <h1>My Courses</h1>
    <p>Choose a subject to see its topics and lessons.</p>
    <section className="cr-card" aria-labelledby="subjects"><h2 id="subjects">Subjects</h2>
      <Trouble error={lesson.error} />
      <Item to={at.subject} icon="screen" title="Computer Studies" about="1 topic · 1 lesson" state={lesson.state} /></section>
    <p className="cr-dashed"><span className="cr-tile is-grey"><Icon name="book" /></span>More subjects will appear here when your teacher adds them.</p>
  </Page>;
}

export function ComputerStudies() {
  const lesson = useLesson();
  return <Page title="Computer Studies" trail={trail.slice(0, 2)}>
    <div className="cr-banner"><span className="cr-tile"><Icon name="screen" size={30} /></span><div><h1>Computer Studies</h1><p>Grade 10 and below. Topics follow the Computer Studies curriculum.</p></div></div>
    <section className="cr-card" aria-labelledby="topics"><h2 id="topics">Topics</h2>
      <Trouble error={lesson.error} />
      <Item to={at.topic} icon="code" tile="is-mint" title="Program Development" about="Strand 3.2 · 1 lesson available" state={lesson.state} /></section>
  </Page>;
}

function facts(lesson: ReturnType<typeof useLesson>) {
  const about = lesson.design?.about;
  return [about?.minutes, lesson.activities.length ? `${lesson.activities.length} activities` : '', about?.videos ? `${about.videos} short videos` : ''].filter(Boolean) as string[];
}

export function ProgramDevelopment() {
  const lesson = useLesson();
  return <Page title="Program Development" trail={trail.slice(0, 3)}>
    <div className="cr-banner is-mint"><span className="cr-tile"><Icon name="code" size={30} /></span><div><h1>Program Development</h1><p>Strand 3.2 · Learn how people give computers steps to follow.</p></div></div>
    <section className="cr-card" aria-labelledby="lessons"><h2 id="lessons">Lessons</h2>
      <Trouble error={lesson.error} />
      {lesson.loading ? <p role="status" className="cr-soon">Finding your lessons…</p> : lesson.found && <Link to={at.lesson} className="cr-item">
        <span className="cr-tile cr-num" aria-hidden="true">{lesson.number}</span><span><b>Lesson {lesson.number}: {lesson.title}</b><small>{facts(lesson).join(' · ')}</small></span><State state={lesson.state} /><Icon name="right" /></Link>}
      <div className="cr-item is-off"><span className="cr-tile is-grey"><Icon name="lock" /></span><span><b>Lesson {lesson.number + 1}</b><small>Coming soon</small></span></div>
    </section>
  </Page>;
}

export function LessonPage() {
  const lesson = useLesson();
  const about = lesson.design?.about;
  const icons: IconName[] = ['clock', 'list', 'film'];
  return <Page title={`Lesson ${lesson.number}`} trail={trail}>
    <section className="cr-lead" aria-label="About this lesson"><div>
      <p className="cr-eyebrow">PROGRAM DEVELOPMENT · LESSON {lesson.number}</p>
      <h1>{lesson.name || 'Your lesson'}</h1>
      {lesson.more && <p>{lesson.more}</p>}
      <ul className="cr-facts">{facts(lesson).map((fact, n) => <li key={fact}><Icon name={icons[n]} size={18} />{fact}</li>)}</ul>
      <Trouble error={lesson.error} />
      {lesson.found && <div className="cr-row">
        <button type="button" className="cr-btn has-play" aria-disabled={lesson.opening || undefined} onClick={() => lesson.open(lesson.state === 'complete')}><Dot name="play" />{lesson.state === 'new' ? 'Start lesson' : lesson.state === 'going' ? 'Continue lesson' : 'Review lesson'}</button>
        {lesson.state === 'going' && <button type="button" className="cr-btn is-quiet" aria-disabled={lesson.opening || undefined} onClick={() => lesson.open(true)}>Start from the beginning</button>}
      </div>}
    </div><Art name="friends" className="cr-lead-art" /></section>
    <div className="cr-two">
      <section className="cr-card" aria-labelledby="goals">
        {!!about?.goals?.length && <><h2 id="goals">What you will learn</h2>
          <ol className="cr-goals">{about.goals.map((goal, n) => <li key={goal}><span aria-hidden="true">{n + 1}</span>{goal}</li>)}</ol></>}
        <h2 id={about?.goals?.length ? undefined : 'goals'} style={{ fontSize: 24 }}>Made for every learner</h2>
        <ul className="cr-dotted">
          <li>All teaching is on-screen text that screen readers can read.</li>
          <li>Every video has captions and a written version.</li>
          <li>Two screens have an extra explanation with an optional Listen button. Nothing plays by itself.</li>
          <li>Activities use select and place. No dragging is needed.</li>
        </ul>
      </section>
      <section className="cr-card" aria-labelledby="acts"><h2 id="acts">Activities</h2>
        <ol className="cr-acts">{lesson.activities.map((activity, n) => {
          const state = n < lesson.done ? 'done' : n === lesson.done && lesson.state === 'going' ? 'now' : undefined;
          return <li key={activity.id} data-state={state}><span aria-hidden="true">{n + 1}</span><span>{activity.title}</span>{state && <em><span className="sr-only">: </span>{state === 'done' ? 'Done' : 'Up next'}</em>}</li>;
        })}</ol>
        {lesson.design?.optional?.talk && <Link to={`${at.lesson}/talk`} className="cr-talk"><Icon name="list" size={18} /><span><strong>Optional, teacher-led:</strong> Talk with a friend</span></Link>}
      </section>
    </div>
  </Page>;
}

export function TalkPage() {
  const lesson = useLesson();
  const navigate = useNavigate();
  useBare(true);
  if (lesson.lesson && lesson.design?.optional?.talk) return <TalkScreen lessonId={lesson.lesson.id} title={lesson.title} design={lesson.design} onBack={() => navigate(at.lesson)} />;
  return <div className="cr sl"><p role="status" className="sl-loading">{lesson.loading ? 'Opening…' : 'This activity is not here yet.'} <Link to={at.lesson}>Back to lesson page</Link></p></div>;
}

export function SettingsPage() {
  return <Page title="Accessibility settings" trail={trail.slice(0, 1)}>
    <h1>Accessibility settings</h1>
    <p>These settings are saved to your account and used in every lesson.</p>
    <section className="cr-card" aria-label="Settings"><SettingRows /></section>
    <section className="cr-always" aria-labelledby="always"><h2 id="always">Always on</h2>
      <ul className="cr-dotted">
        <li>Keyboard: use Tab to move, then Enter or Space to choose.</li>
        <li>A thick blue outline shows where you are.</li>
        <li>Screen readers read every heading, question, answer and result.</li>
        <li>Listen buttons never play by themselves.</li>
      </ul></section>
  </Page>;
}

/** What the teacher wrote about finished lessons. */
export function FeedbackPage() {
  const evidence = useQuery({ queryKey: ['competency-evidence'], queryFn: () => fetchEvidence() });
  const assignments = useQuery({ queryKey: ['learning-assignments'], queryFn: () => fetchAssignments() });
  const notes = new Map((evidence.data ?? []).filter((item) => item.feedback?.trim()).map((item) => [item.submission_id, item]));
  return <Page title="Feedback" trail={trail.slice(0, 1)}>
    <h1>Feedback</h1>
    <p>What your teacher said about your lessons.</p>
    <section className="cr-card" aria-label="Feedback from your teacher">
      <Trouble error={evidence.error} />
      {evidence.isPending ? <p role="status">Loading…</p> : !evidence.error && !notes.size ? <p>No feedback yet. When your teacher writes to you about a lesson, you will see it here.</p>
        : [...notes.values()].map((item) => <div key={item.submission_id} className="cr-item"><span className="cr-tile"><Icon name="chat" /></span>
          <span><b>{learnerTitle(assignments.data?.find((work) => work.id === item.assignment_id)?.title ?? 'Your lesson')}</b>{item.feedback}</span></div>)}
    </section>
  </Page>;
}

export function RankingPage() {
  return <Page title="Leaderboard" trail={trail.slice(0, 1)}>
    <h1>Leaderboard</h1>
    <p className="cr-dashed"><span className="cr-tile is-grey"><Icon name="trophy" /></span>The leaderboard is coming soon.</p>
  </Page>;
}
