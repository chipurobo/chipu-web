/* The lesson's characters, drawn to match the lesson design mockups: Chipu
 * (the black and green ChipuRobo robot), Amina, her orange robot, and her
 * brother Baraka. They are decoration: each screen's picture description is
 * what screen readers hear, so every drawing is hidden from them. */

const SKIN = '#8B5A3C';
const SKIN_DARK = '#6B4430';
const HAIR = '#2B1A12';

function Chipu() {
  return (
    <svg viewBox="0 0 120 124" aria-hidden="true" focusable="false">
      <ellipse cx="60" cy="119" rx="20" ry="3.5" fill="rgba(31,38,35,0.14)" />
      <line x1="60" y1="28" x2="60" y2="14" stroke="#1F2623" strokeWidth="3" />
      <path d="M53 12 a7 7 0 0 1 7 -7 v14 a7 7 0 0 1 -7 -7 Z" fill="#8BC34A" />
      <path d="M60 5 a7 7 0 0 1 0 14 Z" fill="#3E9B3A" />
      <circle cx="24" cy="50" r="12" fill="#3E9B3A" />
      <circle cx="96" cy="50" r="12" fill="#3E9B3A" />
      <circle cx="24" cy="50" r="6" fill="#8BC34A" />
      <circle cx="96" cy="50" r="6" fill="#8BC34A" />
      <rect x="27" y="26" width="66" height="50" rx="16" fill="#1F2623" />
      <rect x="35" y="32" width="18" height="5" rx="2.5" fill="#3A4541" />
      <circle cx="47" cy="49" r="9" fill="#fff" />
      <circle cx="73" cy="49" r="9" fill="#fff" />
      <circle cx="48.5" cy="50" r="4.2" fill="#1F2623" />
      <circle cx="74.5" cy="50" r="4.2" fill="#1F2623" />
      <circle cx="47" cy="48" r="1.4" fill="#fff" />
      <circle cx="73" cy="48" r="1.4" fill="#fff" />
      <circle cx="38" cy="62" r="3" fill="#3E9B3A" />
      <circle cx="82" cy="62" r="3" fill="#3E9B3A" />
      <path d="M50 62 Q60 70 70 62" stroke="#8BC34A" strokeWidth="3.2" strokeLinecap="round" fill="none" />
      <path d="M38 92 L24 106" stroke="#1F2623" strokeWidth="4" strokeLinecap="round" />
      <circle cx="22" cy="108" r="6" fill="#3E9B3A" />
      <path d="M82 86 L96 72" stroke="#1F2623" strokeWidth="4" strokeLinecap="round" />
      <circle cx="99" cy="69" r="6" fill="#3E9B3A" />
      <path d="M34 80 H86 Q86 112 60 112 Q34 112 34 80 Z" fill="#1F2623" />
      <path d="M40 86 Q42 102 56 108" stroke="#8BC34A" strokeWidth="3.2" strokeLinecap="round" fill="none" />
      <circle cx="60" cy="92" r="8" fill="none" stroke="#3E9B3A" strokeWidth="5" />
      <path d="M60 84 a8 8 0 0 1 8 8" fill="none" stroke="#8BC34A" strokeWidth="5" />
      <circle cx="60" cy="92" r="2.6" fill="#1F2623" />
    </svg>
  );
}

function Robot() {
  const line = '#D9730D';
  return (
    <svg viewBox="0 0 120 132" aria-hidden="true" focusable="false">
      <line x1="60" y1="12" x2="60" y2="24" stroke={line} strokeWidth="3" />
      <circle cx="60" cy="10" r="6" fill="#E5484D" stroke="#B4232A" strokeWidth="1.5" />
      <circle cx="24" cy="42" r="6" fill="#FBBF24" stroke="#F59E0B" strokeWidth="3" strokeDasharray="3 2" />
      <circle cx="96" cy="42" r="6" fill="#FBBF24" stroke="#F59E0B" strokeWidth="3" strokeDasharray="3 2" />
      <rect x="29" y="24" width="62" height="40" rx="10" fill="#FBA834" stroke={line} strokeWidth="2.5" />
      <rect x="36" y="30" width="48" height="28" rx="6" fill="#1E3A5F" />
      <path d="M44 43 Q48 38 52 43 M68 43 Q72 38 76 43" stroke="#5EEAD4" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <path d="M51 49 Q60 55 69 49" stroke="#5EEAD4" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <rect x="54" y="64" width="12" height="5" fill={line} />
      <rect x="22" y="70" width="10" height="30" rx="5" fill="#FBA834" stroke={line} strokeWidth="2" />
      <rect x="88" y="70" width="10" height="30" rx="5" fill="#FBA834" stroke={line} strokeWidth="2" />
      <circle cx="27" cy="104" r="6" fill="#FDE68A" stroke={line} strokeWidth="2" />
      <circle cx="93" cy="104" r="6" fill="#FDE68A" stroke={line} strokeWidth="2" />
      <rect x="33" y="68" width="54" height="42" rx="8" fill="#FBA834" stroke={line} strokeWidth="2.5" />
      <rect x="41" y="76" width="38" height="22" rx="4" fill="#1E3A5F" />
      <circle cx="51" cy="84" r="3" fill="#F87171" />
      <circle cx="60" cy="84" r="3" fill="#FBBF24" />
      <circle cx="69" cy="84" r="3" fill="#4ADE80" />
      <rect x="48" y="91" width="24" height="2.4" rx="1.2" fill="#5EEAD4" />
      <rect x="44" y="110" width="10" height="12" fill="#FBA834" stroke={line} strokeWidth="2" />
      <rect x="66" y="110" width="10" height="12" fill="#FBA834" stroke={line} strokeWidth="2" />
      <rect x="40" y="121" width="18" height="7" rx="3.5" fill="#334155" />
      <rect x="62" y="121" width="18" height="7" rx="3.5" fill="#334155" />
    </svg>
  );
}

function Face({ cy }: { cy: number }) {
  return (
    <>
      <circle cx="52" cy={cy} r="2.6" fill={HAIR} />
      <circle cx="68" cy={cy} r="2.6" fill={HAIR} />
      <circle cx="45.5" cy={cy + 7} r="3.6" fill="#E07A6A" opacity="0.75" />
      <circle cx="74.5" cy={cy + 7} r="3.6" fill="#E07A6A" opacity="0.75" />
      <path d={`M54 ${cy + 9} Q60 ${cy + 14} 66 ${cy + 9}`} stroke={HAIR} strokeWidth="2" strokeLinecap="round" fill="none" />
    </>
  );
}

function Amina() {
  return (
    <svg viewBox="0 0 120 156" aria-hidden="true" focusable="false">
      <circle cx="40" cy="22" r="14" fill={HAIR} />
      <circle cx="80" cy="22" r="14" fill={HAIR} />
      <path d="M50 72 Q40 96 43 114" stroke={SKIN} strokeWidth="7" strokeLinecap="round" fill="none" />
      <path d="M70 72 Q86 62 88 44" stroke={SKIN} strokeWidth="7" strokeLinecap="round" fill="none" />
      <circle cx="88" cy="41" r="5" fill={SKIN} />
      <rect x="49" y="126" width="7" height="18" fill={SKIN_DARK} />
      <rect x="64" y="126" width="7" height="18" fill={SKIN_DARK} />
      <ellipse cx="51" cy="146" rx="8" ry="4" fill="#F87171" />
      <ellipse cx="69" cy="146" rx="8" ry="4" fill="#F87171" />
      <path d="M48 68 H72 L87 126 Q60 133 33 126 Z" fill="#1FAF9A" stroke="#138A78" strokeWidth="2" strokeLinejoin="round" />
      {[[52, 82], [66, 80], [46, 98], [60, 94], [74, 100], [42, 114], [56, 110], [70, 116], [80, 114]].map(([x, y]) =>
        <circle key={`${x}-${y}`} cx={x} cy={y} r="2.6" fill="#FACC15" />)}
      <rect x="56" y="60" width="8" height="10" fill={SKIN} />
      <circle cx="60" cy="42" r="22" fill={SKIN} />
      <path d="M38 40 Q39 18 60 18 Q81 18 82 40 Q72 27 60 27 Q48 27 38 40 Z" fill={HAIR} />
      <path d="M40 32 Q60 21 80 32" stroke="#FACC15" strokeWidth="4" strokeLinecap="round" fill="none" />
      <Face cy={42} />
    </svg>
  );
}

function Baraka() {
  return (
    <svg viewBox="0 0 120 156" aria-hidden="true" focusable="false">
      <rect x="31" y="68" width="8" height="40" rx="4" fill={SKIN} />
      <rect x="81" y="68" width="8" height="40" rx="4" fill={SKIN} />
      <rect x="48" y="120" width="8" height="20" fill={SKIN_DARK} />
      <rect x="64" y="120" width="8" height="20" fill={SKIN_DARK} />
      <rect x="45" y="138" width="13" height="7" rx="3" fill="#334155" />
      <rect x="62" y="138" width="13" height="7" rx="3" fill="#334155" />
      <rect x="44" y="104" width="32" height="18" rx="3" fill="#64748B" />
      <rect x="39" y="64" width="42" height="44" rx="9" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="2.5" />
      <rect x="56" y="56" width="8" height="10" fill={SKIN} />
      <circle cx="60" cy="40" r="21" fill={SKIN} />
      <path d="M39 38 Q40 15 60 15 Q80 15 81 38 Q72 25 60 25 Q48 25 39 38 Z" fill={HAIR} />
      <Face cy={40} />
    </svg>
  );
}

const characters = { chipu: Chipu, robot: Robot, amina: Amina, baraka: Baraka } as const;
type LessonCharacter = keyof typeof characters;

/** Draws Chipu, Amina, her robot or Baraka; returns null for any other
 *  picture. Lesson data names Chipu by key and the others by their emoji stand-in. */
export function CharacterArt({ emoji, label, height }: { emoji: string; label: string; height: number }) {
  const who: LessonCharacter | null = emoji === 'chipu' ? 'chipu'
    : emoji === '🤖' && /robot/i.test(label) ? 'robot'
    : label === 'Amina' ? 'amina' : label === 'Baraka' ? 'baraka' : null;
  if (!who) return null;
  const Art = characters[who];
  return <span className="lp-avatar" style={{ height, width: height * 0.82 }}><Art /></span>;
}
