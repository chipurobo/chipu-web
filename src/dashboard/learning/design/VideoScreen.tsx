/**
 * A lesson video: the cover with a big Play button, then a player whose
 * buttons all have words, then the end card. It never starts by itself, and
 * captions are our own text, so they are large and can be read by anyone.
 */
import { useEffect, useRef, useState } from 'react';
import type { LessonCue, LessonScreen } from '../../../lib/learningRecords';
import { Dialog } from './Dialog';
import { Icon } from './Parts';

type Video = Extract<LessonScreen, { kind: 'video' }>;
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
/** To the nearest ten seconds: "1 minute 40 seconds". */
function about(seconds: number) {
  const near = Math.max(10, Math.round(seconds / 10) * 10); const minutes = Math.floor(near / 60); const rest = near % 60;
  return [minutes && `${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`, rest && `${rest} seconds`].filter(Boolean).join(' ');
}
const cueAt = (cues: LessonCue[], time: number) => [...cues].reverse().find((cue) => cue.at <= time);
const sayCue = (cue: LessonCue) => `${cue.who.toUpperCase()}: ${cue.text}${cue.sound ? ` [${cue.sound}]` : ''}`;

export function VideoCover({ screen, captions, onPlay }: { screen: Video; captions: boolean; onPlay: () => void }) {
  return <div className="sl-cover">
    {screen.file && <button type="button" className="sl-play" aria-label={`Play video: ${screen.title}`} onClick={onPlay}><Icon name="play" size={44} fill /></button>}
    <p tabIndex={0} className="sl-cover-info">{screen.file ? `${screen.seconds ? `About ${about(screen.seconds)}. ` : ''}${screen.captionsInPicture ? 'Captions are always on' : screen.cues?.length || screen.captions ? `Captions ${captions ? 'on' : 'off'}` : 'No captions yet'}. Press Play when you are ready.`
      : 'This video is coming soon. Choose “Read the video text” to find out what happens in it.'}</p>
  </div>;
}

export function VideoPlayer({ screen, poster, captions, onClose, onNext }: { screen: Video; poster?: string; captions: boolean; onClose: () => void; onNext: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const main = useRef<HTMLButtonElement>(null);
  const again = useRef<HTMLButtonElement>(null);
  const [playing, setPlaying] = useState(true);
  const [time, setTime] = useState(0);
  const [length, setLength] = useState(screen.seconds ?? 0);
  const [ended, setEnded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [cc, setCc] = useState(captions);
  useEffect(() => { main.current?.focus(); video.current?.play()?.catch(() => setPlaying(false)); }, []);
  useEffect(() => { if (ended) again.current?.focus(); }, [ended]);
  const cue = screen.cues?.length && !screen.captionsInPicture ? cueAt(screen.cues, time) : undefined;
  function replay() { const node = video.current; if (!node) return; node.currentTime = 0; setEnded(false); void node.play(); requestAnimationFrame(() => main.current?.focus()); }
  const toggle = () => { const node = video.current; if (node) void (node.paused ? node.play() : node.pause()); };
  return <div className={screen.captionsInPicture ? 'sl-player is-clear' : 'sl-player'} role="group" aria-label={`Video: ${screen.title}`}>
    <video ref={video} src={screen.file ?? undefined} poster={poster} playsInline preload="auto" onClick={toggle} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
      onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)} onLoadedMetadata={(event) => { if (Number.isFinite(event.currentTarget.duration)) setLength(event.currentTarget.duration); }}
      onEnded={() => setEnded(true)} onError={() => setFailed(true)}>
      {screen.captions && <track kind="captions" src={screen.captions} srcLang="en" label="English" default={!screen.cues?.length} />}
    </video>
    {failed && <p role="alert" className="sl-caption">The video could not play. Choose “Read the video text” to find out what happens.</p>}
    {cc && cue && !ended && !failed && <p className="sl-caption">{sayCue(cue)}</p>}
    <div className="sl-controls" {...(ended ? { inert: '' } : {})}>
      <button ref={main} type="button" onClick={toggle}><Icon name={playing ? 'pause' : 'play'} fill={!playing} />{playing ? 'Pause' : 'Play'}</button>
      <button type="button" onClick={replay}><Icon name="replay" />Replay</button>
      <button type="button" aria-label="Back 10 seconds" onClick={() => { if (video.current) video.current.currentTime = Math.max(0, video.current.currentTime - 10); }}><Icon name="rewind" fill />10 s</button>
      <span className="sl-track" aria-hidden="true"><span style={{ width: `${length ? Math.min(100, (time / length) * 100) : 0}%` }} /></span>
      <span className="sl-time"><span className="sr-only">Time: </span>{clock(time)} / {clock(length)}</span>
      {!screen.captionsInPicture && <button type="button" className="sl-cc" aria-label="CC, captions" aria-pressed={cc} onClick={() => setCc(!cc)}>CC</button>}
      <button type="button" aria-label="Close the video" onClick={onClose}><Icon name="close" /></button>
    </div>
    {ended && <div className="sl-ended">
      <p role="status">Video finished</p>
      <div><button ref={again} type="button" onClick={replay}>Watch again</button><button type="button" className="is-next" onClick={onNext}>Next</button></div>
    </div>}
  </div>;
}

export function VideoText({ screen, onClose }: { screen: Video; onClose: () => void }) {
  return <Dialog title={`Video text: ${screen.title}`} side onClose={onClose}>
    <div className="sl-transcript" tabIndex={0} role="group" aria-label="Video text">
      {screen.cues?.length ? <dl>{screen.cues.map((cue) => <div key={cue.at}><dt>{clock(cue.at)}</dt><dd>{sayCue(cue)}</dd></div>)}</dl> : <p>{screen.transcript}</p>}
    </div>
  </Dialog>;
}
