export function Hinario({ className }) {
  return (
    <svg viewBox="0 0 200 160" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <path d="M100 30 C78 18 46 16 18 22 V136 C46 130 78 132 100 144 Z" strokeWidth="3" />
      <path d="M100 30 C122 18 154 16 182 22 V136 C154 130 122 132 100 144 Z" strokeWidth="3" />
      <path d="M100 30 V144" strokeWidth="2" />
      {[52, 60, 68, 76, 84].map((y) => (
        <path key={`e${y}`} d={`M30 ${y - 4} C52 ${y - 8} 72 ${y - 7} 90 ${y - 1}`} strokeWidth="1.2" opacity="0.7" />
      ))}
      {[52, 60, 68, 76, 84].map((y) => (
        <path key={`d${y}`} d={`M110 ${y - 1} C128 ${y - 7} 148 ${y - 8} 170 ${y - 4}`} strokeWidth="1.2" opacity="0.7" />
      ))}
      <ellipse cx="48" cy="72" rx="5" ry="3.6" transform="rotate(-20 48 72)" fill="currentColor" />
      <path d="M52.5 70 V48" strokeWidth="1.6" />
      <ellipse cx="70" cy="66" rx="5" ry="3.6" transform="rotate(-20 70 66)" fill="currentColor" />
      <path d="M74.5 64 V42 L52.5 48" strokeWidth="1.6" />
      <ellipse cx="132" cy="64" rx="5" ry="3.6" transform="rotate(-20 132 64)" fill="currentColor" />
      <path d="M136.5 62 V42" strokeWidth="1.6" />
      <ellipse cx="156" cy="72" rx="5" ry="3.6" transform="rotate(-20 156 72)" fill="currentColor" />
      <path d="M160.5 70 V48" strokeWidth="1.6" />
      {[100, 110, 120].map((y) => (
        <g key={y} opacity="0.45">
          <path d={`M32 ${y} H86`} strokeWidth="1" />
          <path d={`M114 ${y} H168`} strokeWidth="1" />
        </g>
      ))}
    </svg>
  );
}
