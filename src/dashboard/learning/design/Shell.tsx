/**
 * The frame around every learner page: header, menu and the Report a Concern
 * card, as the product mockups draw them. A lesson fills the whole page, so it
 * asks for the frame to be left off.
 *
 * Tab reaches the words as well as the buttons: our learners move through a page
 * with Tab alone, so every heading, line of text and picture is a Tab stop.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { trackLearningActivity } from '../../../lib/learningOutcomes';
import { LEARNER_LOGIN_PATH } from '../../../lib/loginPaths';
import { useAuth } from '../../../lib/auth';
import { useLearnerMemory } from '../learnerSettings';
import { ConcernButton } from './Concern';
import { firstName } from './frame';
import { Art, Brand, Icon, type IconName } from './Parts';
import './learner.css';

const menu: { to: string; icon: IconName; label: string; also?: string }[] = [
  { to: '/dashboard', icon: 'home', label: 'Home' },
  { to: '/dashboard/courses', icon: 'book', label: 'My Courses' },
  { to: '/dashboard/feedback', icon: 'chat', label: 'Feedback' },
  { to: '/dashboard/ranking', icon: 'trophy', label: 'Leaderboard' },
];
/** Pages drawn in the new look. Older learner pages keep their own styles inside the frame. */
const drawn = /^\/dashboard(\/(courses|feedback|ranking|settings)(\/.*)?)?\/?$/;

export function LearnerShell() {
  const { profile } = useAuth();
  const { pathname } = useLocation();
  const { settings } = useLearnerMemory();
  const [bare, setBare] = useState(false);
  const before = useRef<string | null>(null);
  /** A move to a new page whose heading has not been focused yet. */
  const due = useRef(false);
  useEffect(() => { if (profile) trackLearningActivity('dashboard_open'); }, [profile?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  // Moving to another page puts focus on its heading, so it is read out and Tab goes on from there.
  // The first page keeps "Skip to main content" first, and a lesson looks after its own focus.
  useEffect(() => {
    if (before.current !== pathname) { due.current = before.current !== null; before.current = pathname; } else if (bare) due.current = false;
    if (!due.current || bare) return;
    const wait = setTimeout(() => {
      due.current = false;
      const heading = document.querySelector<HTMLElement>('#dashboard-main h1');
      if (heading) { if (!heading.hasAttribute('tabindex')) heading.tabIndex = -1; heading.focus(); } else document.getElementById('dashboard-main')?.focus();
    }, 60);
    return () => clearTimeout(wait);
  }, [pathname, bare]);

  const skip = <a href="#dashboard-main" className="cr-skip">Skip to main content</a>;
  // The same <main> in the same place either way, so opening a lesson does not load its page twice.
  return <div className="cr cr-shell" data-still={settings.still || undefined}>
    {skip}
    {!bare && <header className="cr-header">
      <Link to="/dashboard" className="cr-brand" aria-label="ChipuRobo home"><Brand /></Link>
      <ConcernButton where={document.title} />
      <ProfileMenu />
    </header>}
    <div className={bare ? undefined : 'cr-body'}>
      {!bare && <div>
        <nav aria-label="Main" className="cr-nav"><ul>{menu.map((item) => {
          const here = item.to === '/dashboard' ? pathname === item.to : pathname.startsWith(item.to);
          return <li key={item.to}><Link to={item.to} className={here ? 'is-here' : undefined} aria-current={pathname === item.to ? 'page' : here ? 'true' : undefined}>
            <span className="cr-nav-tile"><Icon name={item.icon} /></span>{item.label}</Link></li>;
        })}</ul></nav>
        <section className="cr-worry" aria-label="Need help?"><p tabIndex={0}>Something worrying you, online or in class? You can tell us privately.</p><ConcernButton where={document.title} /></section>
      </div>}
      <main id="dashboard-main" tabIndex={-1} className={bare || drawn.test(pathname) ? undefined : 'admin-zone'}><Outlet context={setBare} /></main>
    </div>
  </div>;
}

/** The learner's name, opening their settings and Sign out. Plain buttons and links, closed with Escape. */
function ProfileMenu() {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const away = (event: Event) => { if (!box.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [open]);
  return <div ref={box} className="cr-profile" onKeyDown={(event) => { if (event.key === 'Escape' && open) { setOpen(false); button.current?.focus(); } }}
    onBlur={(event) => { if (event.relatedTarget && !box.current?.contains(event.relatedTarget)) setOpen(false); }}>
    <button ref={button} type="button" aria-expanded={open} aria-controls="profile-menu" onClick={() => setOpen(!open)}>
      <Art name="face" className="cr-avatar" />{firstName(profile?.full_name) || 'My account'}<Icon name="down" size={18} /></button>
    {open && <ul id="profile-menu" className="cr-menu">
      <li><Link to="/dashboard/settings"><Icon name="sliders" />Accessibility settings</Link></li>
      <li><button type="button" onClick={async () => { await signOut(); navigate(LEARNER_LOGIN_PATH, { replace: true }); }}><Icon name="out" />Sign out</button></li>
    </ul>}
  </div>;
}

/** A page in the frame: its title, and the way back up to it. */
export function Page({ title, trail, children }: { title: string; trail?: { to: string; label: string }[]; children: ReactNode }) {
  useEffect(() => { document.title = `${title} · ChipuRobo`; }, [title]);
  return <div className="cr-page">
    {trail && <nav aria-label="Breadcrumb" className="cr-crumbs"><ol>
      {trail.map((item) => <li key={item.to}><Link to={item.to}>{item.label}</Link><Icon name="right" size={14} /></li>)}
      <li><span tabIndex={0} aria-current="page">{title}</span></li>
    </ol></nav>}
    {children}
  </div>;
}
