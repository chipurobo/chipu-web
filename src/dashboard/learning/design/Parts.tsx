/** Icons and small parts shared by the learner's sign in, Home, course pages and lessons. */
import type { ReactNode } from 'react';
import art from './art.json';

const paths = {
  flag: 'M5 21V4M5 4h11l-2 4 2 4H5', home: 'M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6', book: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h7',
  chat: 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.6A8 8 0 1 1 21 12zM8.5 12h.01M12 12h.01M15.5 12h.01', trophy: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3',
  arrow: 'M5 12h14M13 6l6 6-6 6', back: 'M19 12H5M11 6l-6 6 6 6', left: 'M15 6l-6 6 6 6', right: 'M9 6l6 6-6 6', down: 'M6 9l6 6 6-6', close: 'M6 6l12 12M18 6L6 18',
  sliders: 'M3 8h3M11 8h10M3 16h10M18 16h3M8.500 5.500a2.500 2.500 0 1 0 0 5a2.500 2.500 0 0 0 0-5M15.500 13.500a2.500 2.500 0 1 0 0 5a2.500 2.500 0 0 0 0-5',
  out: 'M10 4H5v16h5M14 8l4 4-4 4M18 12H9', page: 'M6 3h12v18H6zM9 8h6M9 12h6M9 16h4', sound: 'M4 10v4h3l5 4V6l-5 4zM16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11', pulse: 'M3 12h4l3-7 4 14 3-7h4',
  clock: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M12 7v5l3 2', list: 'M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1', film: 'M3 6h12v12H3zM15 10l6-3v10l-6-3', lock: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3',
  screen: 'M3 5h18v11H3zM9 20h6M12 16v4', code: 'M8 8l-4 4 4 4M16 8l4 4-4 4M13.500 6l-3 12', warn: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M12 8v5M12 16h.01',
  blocks: 'M4.5 3h4A1.5 1.5 0 0 1 10 4.5v4A1.5 1.5 0 0 1 8.500 10h-4A1.5 1.5 0 0 1 3 8.500v-4A1.5 1.5 0 0 1 4.5 3zM15.500 3h4A1.5 1.5 0 0 1 21 4.5v4a1.5 1.5 0 0 1-1.500 1.500h-4A1.5 1.5 0 0 1 14 8.500v-4A1.5 1.5 0 0 1 15.500 3zM4.5 14h4a1.5 1.5 0 0 1 1.500 1.500v4A1.5 1.5 0 0 1 8.500 21h-4A1.5 1.5 0 0 1 3 19.500v-4A1.5 1.5 0 0 1 4.5 14zM14 17.500h7M17.500 14v7', bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.6 1 2.5h6c0-.9.2-1.7 1-2.5A6 6 0 0 0 12 3z', spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z',
  replay: 'M5 5v5h5M5.500 10a7.500 7.500 0 1 1-1 5', rewind: 'M12 7l-6 5 6 5zM20 7l-6 5 6 5z', pause: 'M8 5v14M16 5v14', play: 'M7 4l13 8-13 8z',
} as const;
export type IconName = keyof typeof paths;
export function Icon({ name, size = 20, fill = false }: { name: IconName; size?: number; fill?: boolean }) {
  return <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width={size} height={size} fill={fill ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>;
}
/** The lime star beside "Challenge of the week". */
export const Star = () => <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width={20} height={20} fill="#8CC63F" stroke="#1B7A3A" strokeWidth="1.5" strokeLinejoin="round"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" /></svg>;
/** The small lime circle inside the big buttons. */
export const Dot = ({ name }: { name: 'arrow' | 'play' }) => <span aria-hidden="true" className="cr-dot"><Icon name={name} size={16} /></span>;

/** A drawing from the design. Always beside words that say the same thing, so it is hidden from screen readers. */
export function Art({ name, className }: { name: keyof typeof art; className?: string }) {
  return <span aria-hidden="true" className={className} dangerouslySetInnerHTML={{ __html: art[name] }} />;
}
export function Brand({ children }: { children?: ReactNode }) {
  return <><Art name="face" className="cr-brand-face" /><span className="cr-brand-name">CHIPUROBO</span>{children}</>;
}
