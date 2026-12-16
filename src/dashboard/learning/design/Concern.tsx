/**
 * Report a Concern, on every learner screen. It files the same private report
 * as the full page: only ChipuRobo's safeguarding team can open it, not the
 * learner's school, so the words say who will read it.
 */
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useAuth } from '../../../lib/auth';
import { createIncident } from '../../../lib/gql/queries';
import { sendEmail } from '../../../lib/sendEmail';
import { Dialog } from './Dialog';
import { Icon } from './Parts';

const INBOX = 'chipurobo@gmail.com';
const topics = ['Something that happened online', 'Something with someone in class', 'Something in this lesson or page', 'Something else'];

export function ConcernButton({ className = 'cr-flag', where }: { className?: string; /** The page or lesson it was sent from. */ where: string }) {
  const [open, setOpen] = useState(false);
  return <>
    <button type="button" className={className} aria-haspopup="dialog" onClick={() => setOpen(true)}><Icon name="flag" size={18} />Report a Concern</button>
    {open && <ConcernDialog where={where} onClose={() => setOpen(false)} />}
  </>;
}

function ConcernDialog({ where, onClose }: { where: string; onClose: () => void }) {
  const { profile, school } = useAuth();
  const [topic, setTopic] = useState('');
  const [more, setMore] = useState('');
  const [missing, setMissing] = useState(false);
  const first = useRef<HTMLInputElement>(null);
  const thanks = useRef<HTMLParagraphElement>(null);
  const send = useMutation({
    mutationFn: async () => {
      const today = new Date().toISOString().slice(0, 10);
      await createIncident({ school_id: school!.id, reported_by: profile!.id, learner_code: null, occurred_on: today, severity: 'medium',
        description: [`Concern type: ${topic}`, `Sent from: ${where}`, '', more.trim() || 'No extra details supplied.'].join('\n') });
      // The report is saved; a failed alert must not tell the learner it was not.
      await sendEmail({ to: INBOX, subject: `Safeguarding report — ${school!.name} (medium)`,
        text: `A safeguarding report has been filed.\n\nSchool:   ${school!.name}\nType:     ${topic}\nFrom:     ${where}\nLearner:  reporter account\n\nOpen the dashboard to read it. The detail is deliberately not in this email.` }).catch(() => null);
    },
  });
  // Once the thank-you is on the page, not before: otherwise focus is lost.
  useEffect(() => { if (send.isSuccess) thanks.current?.focus(); }, [send.isSuccess]);
  function submit(event: FormEvent) {
    event.preventDefault();
    if (send.isPending) return;
    if (!topic) { setMissing(true); first.current?.focus(); return; }
    send.mutate();
  }
  return (
    <Dialog title="Report a Concern" icon="flag" tone="warn" onClose={onClose}>
      {!profile || !school ? <>
        <p tabIndex={0}>Sign in first, then you can tell us privately.</p>
        <p tabIndex={0}>If you can’t sign in, or you feel unsafe right now, talk to a teacher or an adult you trust. They can write to us at <a href={`mailto:${INBOX}`}>{INBOX}</a>.</p>
        <button type="button" className="cr-btn" onClick={onClose}>Back to where I was</button>
      </> : send.isSuccess ? <>
        <p ref={thanks} tabIndex={0} className="cr-dialog-thanks">Thank you for telling us.</p>
        <p tabIndex={0}>The ChipuRobo safeguarding team will see your message. If you feel unsafe right now, talk to a teacher or an adult you trust.</p>
        <button type="button" className="cr-btn" onClick={onClose}>Back to where I was</button>
      </> : <form onSubmit={submit} noValidate>
        <fieldset aria-describedby={missing ? 'concern-missing' : undefined}>
          <legend>You can tell us privately. What is it about?</legend>
          {topics.map((item, n) => <label key={item} className="cr-radio">
            <input ref={n === 0 ? first : undefined} type="radio" name="concern" value={item} checked={topic === item} aria-invalid={missing || undefined} onChange={() => { setTopic(item); setMissing(false); }} />{item}
          </label>)}
        </fieldset>
        <label htmlFor="concern-more" className="cr-label">Tell us more (optional)</label>
        <textarea id="concern-more" rows={3} value={more} onChange={(event) => setMore(event.target.value)} />
        {missing && <p id="concern-missing" role="alert" tabIndex={0} className="cr-error"><Icon name="warn" size={18} />Choose what it is about.</p>}
        {send.isError && <p role="alert" tabIndex={0} className="cr-error"><Icon name="warn" size={18} />It was not sent. Check your connection and try again, or tell an adult you trust.</p>}
        <div className="cr-row">
          <button type="submit" className="cr-btn" aria-disabled={send.isPending || undefined}>{send.isPending ? 'Sending…' : 'Send privately'}</button>
          <button type="button" className="cr-btn is-quiet" onClick={onClose}>Cancel</button>
        </div>
        <p tabIndex={0} className="cr-note">Only ChipuRobo’s safeguarding team can read it. You are not in trouble for telling us.</p>
      </form>}
    </Dialog>
  );
}
