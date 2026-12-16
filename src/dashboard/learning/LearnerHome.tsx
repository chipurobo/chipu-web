/** A learner's Home: hello, the lesson to go on with, and the challenge of the week. */
import { Link } from 'react-router-dom';
import { useAuth } from '../../lib/auth';
import { Art, Dot, Icon } from './design/Parts';
import { firstName } from './design/frame';
import { Page } from './design/Shell';
import { useLesson } from './design/useLesson';

const words = {
  new: { hero: 'Start learning', card: 'Your next lesson', next: 'Start with: ', button: 'Start lesson' },
  going: { hero: 'Continue learning', card: 'Pick up where you left off', next: 'Next up: ', button: 'Continue lesson' },
  complete: { hero: 'See my courses', card: 'Your lessons', next: '', button: 'Review lesson' },
};

export function LearnerHome() {
  const { profile } = useAuth();
  const lesson = useLesson();
  const say = words[lesson.state];
  const name = firstName(profile?.full_name);
  const finished = lesson.state === 'complete';
  const now = new Date();
  const today = `${now.toLocaleDateString('en-GB', { weekday: 'long' })}, ${now.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}`;
  const last = lesson.number >= lesson.total;
  return <Page title="Home">
    <section className="cr-hero" aria-label="Welcome">
      <div className="cr-hero-words">
        <p tabIndex={0} className="cr-date">{today}</p>
        <h1 tabIndex={0}>Habari{name ? `, ${name}` : ''}!</h1>
        <p tabIndex={0}>{finished ? `You finished Lesson ${lesson.number}: ${lesson.name}${last ? ` Lesson ${lesson.number + 1} is coming soon.` : ''}` : lesson.state === 'going' ? `You have done ${lesson.done} of ${lesson.activities.length} activities in Lesson ${lesson.number}.` : lesson.found ? `Lesson ${lesson.number} is ready for you.` : 'Your lessons will show here.'}</p>
        {finished ? <Link to="/dashboard/courses" className="cr-btn has-dot">{say.hero}<Dot name="arrow" /></Link>
          : lesson.found && <button type="button" className="cr-btn has-dot" aria-disabled={lesson.opening || undefined} onClick={() => lesson.open()}>{say.hero}<Dot name="arrow" /></button>}
      </div>
      <Art name="chipu" className="cr-hero-art" label="Picture: Chipu, a friendly black and green robot, smiling and waving." />
    </section>
    <div className="cr-two">
      <section className="cr-card" aria-labelledby="home-lesson">
        <div className="cr-card-title"><span className="cr-tile"><Icon name="book" /></span><h2 tabIndex={0} id="home-lesson">{say.card}</h2></div>
        {lesson.error ? <p role="alert" tabIndex={0} className="cr-error"><Icon name="warn" size={18} />We couldn’t open your lesson. Check your connection, then load the page again.</p>
          : lesson.loading ? <p role="status" className="cr-soon">Finding your lesson…</p>
            : !lesson.found ? <p tabIndex={0} className="cr-soon">No lesson yet. Ask your teacher what to do today.</p> : <>
              <div className="cr-lesson">
                <p tabIndex={0} className="cr-eyebrow">Computer Studies, Lesson {lesson.number}</p>
                <h3 tabIndex={0}>{lesson.title}</h3>
                {lesson.activities.length > 0 && <>
                  <p tabIndex={0} className={finished ? 'cr-next is-done' : 'cr-next'}>{finished ? 'Lesson complete' : <>{say.next}<strong>{lesson.activities[Math.min(lesson.done, lesson.activities.length - 1)].title}</strong></>}</p>
                  <div className="cr-bar" aria-hidden="true"><span style={{ width: `${(lesson.done / lesson.activities.length) * 100}%` }} /></div>
                  <p tabIndex={0} className="cr-count">{lesson.done} of {lesson.activities.length} activities done</p>
                </>}
                <div className="cr-row">
                  <button type="button" className="cr-btn has-play" aria-disabled={lesson.opening || undefined} onClick={() => lesson.open(finished)}><Dot name="play" />{say.button}</button>
                  <Link to="/dashboard/courses" className="cr-link">See all my courses</Link>
                </div>
              </div>
              {finished && last && <p tabIndex={0} className="cr-soon"><Icon name="lock" size={18} /><span><strong>Lesson {lesson.number + 1}</strong> is coming soon.</span></p>}
            </>}
      </section>
      <section className="cr-card cr-challenge" aria-labelledby="home-challenge">
        <p tabIndex={0} className="cr-challenge-chip">Challenge of the week</p>
        <h2 tabIndex={0} id="home-challenge">Sort the morning routine</h2>
        <p tabIndex={0}>Wake up, brush, dress, breakfast… can you put the steps in the right order?</p>
        <ol className="cr-dots" aria-hidden="true"><li>1</li><li>2</li><li>3</li><li>?</li></ol>
        <p tabIndex={0} className="cr-count"><Icon name="clock" size={18} />About 5 minutes</p>
        <p tabIndex={0} className="cr-push" id="challenge-soon">This challenge is coming soon.</p>
        <button type="button" className="cr-btn is-dark has-dot" aria-disabled="true" aria-describedby="challenge-soon">Try the challenge<Dot name="arrow" /></button>
      </section>
    </div>
  </Page>;
}
