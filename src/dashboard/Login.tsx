import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Eye, EyeOff } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import type { UserRole } from '../lib/database.types';
import { fetchSchoolLoginOptions } from '../lib/learningQueries';
import { admissionLogin, learnerEmail, learnerPassword, normaliseAdmissionNumber } from '../lib/learnerLogin';
import { ConcernButton } from './learning/design/Concern';
import { Art, Brand, Dot, Icon } from './learning/design/Parts';
import './learning/design/learner.css';
import './Login.css';

const NOT_FOUND = 'We can’t find that admission number';
const STAFF_ROLES: UserRole[] = ['teacher', 'school_lead', 'admin'];

/**
 * Signs in, then checks the account belongs on this page. Returns an error
 * message to show, or null once the learner or teacher is on their dashboard.
 */
function useSignIn(accepted: UserRole[], wrongPageMessage: string, failedMessage: string) {
  const navigate = useNavigate();
  const { signIn, signOut } = useAuth();

  return async (identity: string, secret: string): Promise<string | null> => {
    try {
      const { error } = await signIn(identity, secret);
      if (error) {
        return /invalid login credentials/i.test(error) ? failedMessage
          : /fetch|network|connection/i.test(error) ? 'We couldn’t connect. Check your internet connection and try again.'
          : error;
      }
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) return 'Your session ended. Please sign in again.';
      const { data: account, error: accountError } = await supabase.from('profiles').select('role').eq('id', sessionData.session.user.id).single();
      if (accountError || !account || !accepted.includes(account.role)) {
        await signOut();
        return wrongPageMessage;
      }
      if (account.role === 'learner') {
        try { sessionStorage.setItem('chipurobo:learner-welcome', '1'); } catch { /* private mode */ }
      }
      navigate('/dashboard', { replace: true });
      return null;
    } catch {
      return 'We couldn’t connect. Check your internet connection and try again.';
    }
  };
}

/** chipurobo.com/dashboard/learner — school and admission number, nothing else. */
export function LearnerLogin() {
  const schools = useQuery({ queryKey: ['school-login-options'], queryFn: fetchSchoolLoginOptions });
  const [schoolCode, setSchoolCode] = useState('');
  const [admission, setAdmission] = useState('');
  const [problems, setProblems] = useState<{ school?: string; admission?: string }>({});
  const form = useLoginForm();
  const signIn = useSignIn(['learner'], 'This page is for learners. Teachers sign in on the teacher page.', NOT_FOUND);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const number = normaliseAdmissionNumber(admission);
    const found = {
      school: schoolCode ? undefined : 'Choose your school.',
      admission: !admission.trim() ? 'Type your admission number.' : /^[0-9]{4}$/.test(number) ? undefined : 'Your admission number is 4 digits, like 0001.',
    };
    setProblems(found);
    if (found.school || found.admission) { form.showError('Check your sign in'); return; }
    const login = admissionLogin(schoolCode, number);
    void form.run(async () => {
      const message = await signIn(learnerEmail(login), learnerPassword(login));
      if (message === NOT_FOUND) setProblems({ admission: `We can’t find ${number} at ${schools.data?.find((school) => school.code === schoolCode)?.name ?? 'this school'}. Check the number, or ask your teacher.` });
      return message;
    });
  };
  // A fixed field stops showing its problem, and the summary goes with the last one.
  const fixed = (field: 'school' | 'admission') => {
    const rest = { ...problems, [field]: undefined };
    setProblems(rest);
    if (!rest.school && !rest.admission) form.clearError();
  };
  const missing = form.error === NOT_FOUND ? [] : [['school', problems.school], ['admission', problems.admission]].filter((item) => item[1]) as [string, string][];

  return (
    <LoginShell title="Learner sign in" form={form} onSubmit={onSubmit} canSubmit={schools.isSuccess}
      summary={missing.length > 0 && <ul>{missing.map(([field, text]) => <li key={field}><a href={`#${field}`} onClick={(e) => { e.preventDefault(); document.getElementById(field)?.focus(); }}>{text}</a></li>)}</ul>}>
      <div className="login-field">
        <label htmlFor="school">School</label>
        <div className="login-select">
          <select id="school" className="login-input" disabled={schools.isPending || schools.isError} value={schoolCode}
            aria-required="true" aria-invalid={!!problems.school || undefined} aria-describedby={problems.school ? 'school-problem' : undefined}
            onChange={(event) => { setSchoolCode(event.target.value); fixed('school'); }}>
            <option value="">{schools.isPending ? 'Loading schools…' : 'Choose your school'}</option>
            {(schools.data ?? []).map((school) => <option key={school.id} value={school.code}>{school.name}</option>)}
          </select><Icon name="down" />
        </div>
        {problems.school && <p id="school-problem" tabIndex={0} className="cr-error"><Icon name="warn" size={18} />{problems.school}</p>}
        {schools.isError && <div role="alert" tabIndex={0} className="cr-error">We couldn’t load the schools. Check your connection. <button type="button" className="login-again" onClick={() => void schools.refetch()}>Try again</button></div>}
      </div>
      <div className="login-field">
        <label htmlFor="admission">Admission number</label>
        <input id="admission" type="text" inputMode="numeric" maxLength={4} autoComplete="username" autoCapitalize="off" spellCheck={false}
          aria-required="true" aria-invalid={!!problems.admission || undefined} aria-describedby={problems.admission ? 'admission-problem' : undefined}
          className="login-input login-admission" placeholder="0001" value={admission} onChange={(e) => { setAdmission(e.target.value.replace(/[^0-9]/g, '')); fixed('admission'); }} />
        {problems.admission && <p id="admission-problem" tabIndex={0} className="cr-error"><Icon name="warn" size={18} /><span>{problems.admission}</span></p>}
      </div>
    </LoginShell>
  );
}

/** chipurobo.com/dashboard/teacher — email or username and password. Admins and school leads sign in here too. */
export function TeacherLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const form = useLoginForm();
  const signIn = useSignIn(
    STAFF_ROLES,
    'This page is for teachers. Learners sign in at chipurobo.com/dashboard/learner.',
    'Those details didn’t match. Check your email or username and password, then try again.',
  );

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const value = email.trim().toLowerCase();
    void form.run(() => signIn(value.includes('@') ? value : `${value}@chipurobo.local`, password));
  };

  return (
    <LoginShell title="Teacher sign in" form={form} onSubmit={onSubmit} canSubmit>
      <div className="login-field">
        <label htmlFor="email">Email or username</label>
        <input id="email" type="text" required autoComplete="username" autoCapitalize="off" spellCheck={false} className="login-input"
          placeholder="Your email or username" value={email} onChange={(e) => { setEmail(e.target.value); form.clearError(); }} />
      </div>
      <div className="login-field">
        <label htmlFor="password">Password</label>
        <div className="login-password">
          <input id="password" type={showPassword ? 'text' : 'password'} required autoComplete="current-password" className="login-input"
            placeholder="Your password" value={password} onChange={(e) => { setPassword(e.target.value); form.clearError(); }} />
          <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-controls="password" onClick={() => setShowPassword(!showPassword)}>
            {showPassword ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
          </button>
        </div>
        <Link to="/dashboard/forgot-password" className="login-forgot">Forgot your password?</Link>
      </div>
    </LoginShell>
  );
}

function useLoginForm() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const errorRef = useRef<HTMLDivElement>(null);

  const showError = (message: string) => {
    setError(message);
    requestAnimationFrame(() => errorRef.current?.focus());
  };
  const run = async (attempt: () => Promise<string | null>) => {
    setError(null);
    setSubmitting(true);
    const message = await attempt();
    setSubmitting(false);
    if (message) showError(message);
  };
  return { submitting, error, errorRef, showError, clearError: () => setError(null), run };
}

function LoginShell({ title, form, onSubmit, canSubmit, summary, children }: {
  title: string; form: ReturnType<typeof useLoginForm>; onSubmit: (e: FormEvent) => void; canSubmit: boolean; /** What to fix, under the error. */ summary?: ReactNode; children: ReactNode;
}) {
  const { sessionExpired } = useAuth();
  const { submitting, error, errorRef } = form;
  // Learners move through a page with Tab alone, so on their page the words are Tab stops too.
  const words = title === 'Learner sign in' ? 0 : undefined;
  // The page title is the first thing a screen reader says on arrival.
  useEffect(() => { document.title = `${title} · ChipuRobo`; }, [title]);

  return (
    <div className="cr cr-shell login">
      <a className="cr-skip" href="#login-form">Skip to sign in</a>
      <header className="cr-header">
        <Link to="/" className="cr-brand" aria-label="ChipuRobo home"><Brand /></Link>
        <ConcernButton where={title} />
        <Link to="/" className="login-back"><Icon name="back" size={18} />Back to website</Link>
      </header>

      <main className="login-main">
        <section className="login-welcome" aria-labelledby="login-welcome-title">
          <h2 tabIndex={words} id="login-welcome-title">Learn to program<br />{' '}with Chipu.</h2>
          <div className="login-art" tabIndex={words} role="img" aria-label="Chipu, the black and green ChipuRobo robot, waves. Around Chipu are the words Build it and Try something new.">
            <div aria-hidden="true" className="login-scene">
              <Art name="chipu" className="login-chipu" />
              <span className="login-sticker is-build"><Icon name="blocks" />Build it.</span>
              <span className="login-sticker is-idea"><Icon name="bulb" size={26} /></span>
              <span className="login-sticker is-new"><Icon name="code" />Try something new!</span>
            </div>
          </div>
        </section>

        <section className="login-card" aria-labelledby="login-title">
          <div className="login-title"><span className="login-face"><Art name="face" /></span><h1 tabIndex={words} id="login-title">{title}</h1></div>
          {sessionExpired && <div role="status" tabIndex={words} className="login-notice">Your session ended. Please sign in again.</div>}
          {error && <div id="login-error" ref={errorRef} tabIndex={words ?? -1} role="alert" className="login-error"><Icon name="warn" /><div><p>{error}</p>{summary}</div></div>}

          <form id="login-form" tabIndex={-1} noValidate={title === 'Learner sign in'} onSubmit={onSubmit} aria-busy={submitting}>
            {/* Only here to disable every field while signing in. The heading
                already names the form, so it is not announced as a group. */}
            <fieldset className="login-fields" role="none" disabled={submitting}>{children}</fieldset>
            <button type="submit" className="cr-btn has-dot login-submit" disabled={submitting || !canSubmit}>
              {submitting ? <><span className="login-spinner" aria-hidden="true" />Signing in…</> : <>Sign in<Dot name="arrow" /></>}
            </button>
          </form>
          <span role="status" className="sr-only">{submitting ? 'Signing you in. Please wait.' : ''}</span>
        </section>
      </main>
    </div>
  );
}
