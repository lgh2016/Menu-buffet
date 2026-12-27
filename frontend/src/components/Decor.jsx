export const Prawn = ({ className }) => (
  <svg viewBox="0 0 160 150" className={className} aria-hidden="true" fill="none"
    stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M119 44C94 18 45 22 23 55C-1 92 32 137 76 123Q95 117 99 99L88 94C65 112 41 91 55 75C65 63 81 77 106 62L130 46L111 50" />
    <path d="M119 44L140 34L131 44M114 41C144 18 127 3 94 12C66 20 42 19 31 5M115 43C146 30 156 56 139 69C125 79 107 81 106 93" />
    <circle cx="105" cy="46" r="3.3" fill="currentColor" stroke="none" />
    <path d="M70 28Q87 46 74 69M49 33Q67 43 63 70M31 45Q49 48 55 75M18 65Q33 62 51 82M16 85Q31 78 54 91M24 105Q36 89 61 97M43 120Q49 103 70 100M67 125Q65 111 80 99" />
    <path d="M88 94Q67 85 79 77Q92 77 95 88Q96 71 108 75Q114 84 99 99Z" />
    <path d="M83 68L99 59M99 66Q103 72 114 72M109 61Q118 66 125 63M93 65L99 70" strokeWidth="1.6" />
  </svg>
);

const GrillSword = () => (
  <g>
    <path d="M77 29L80 5L83 29M77 73V111H83V73M70 111H90L88 116H72Z" />
    <rect x="74" y="116" width="12" height="37" rx="5" />
    <path d="M75 125H85M75 144H85M68 32Q73 25 88 29Q97 30 95 41L91 49L69 47Q63 41 68 32ZM68 53L90 54Q98 58 95 68Q94 76 83 74L68 72Q60 67 64 58Z" />
    <path d="M74 35L78 41M82 34L87 42M71 60L75 66M79 60L84 67" strokeWidth="1.7" />
  </g>
);

export const GrillSwords = ({ className }) => (
  <svg viewBox="0 0 160 160" className={className} aria-hidden="true" fill="none"
    stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <g transform="rotate(41 80 90)"><GrillSword /></g>
    <g transform="rotate(-41 80 90)"><GrillSword /></g>
  </svg>
);

export const Wave = ({ className = "" }) => (
  <svg viewBox="0 0 120 12" fill="none" className={className} aria-hidden="true" preserveAspectRatio="none">
    <path
      d="M2 8 Q 8 2, 14 8 T 26 8 T 38 8 T 50 8 T 62 8 T 74 8 T 86 8 T 98 8 T 110 8 T 122 8"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
    />
  </svg>
);

export const Flame = ({ className = "" }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12 2c1 3-2 4.5-2 7a4 4 0 0 0 8 0c0-1.5-.5-2.5-1.5-3.5C16 7 15 8 14.5 8 15.5 5.5 14 3 12 2Zm-3.5 9C7 13 6 14.5 6 16.5A6 6 0 0 0 18 16.5c0-1.2-.3-2.2-.8-3a5.5 5.5 0 0 1-8.7-2.5Z" />
  </svg>
);

export const ShrimpMark = ({ className = "" }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <path
      d="M44 10c-12 0-24 8-26 22-1 8 3 15 10 18 8 3 17 0 21-7 3-5 2-11-2-14-4-4-11-4-14 0"
      stroke="currentColor"
      strokeWidth="4"
      strokeLinecap="round"
    />
    <path d="M44 10l8-6M44 10l10 1" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    <circle cx="40" cy="34" r="2.4" fill="currentColor" />
  </svg>
);
