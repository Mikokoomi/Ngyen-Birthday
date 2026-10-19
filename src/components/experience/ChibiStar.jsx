export function ChibiStar({ face = true }) {
  return <svg className="chibi-star" viewBox="0 0 100 100" aria-hidden="true">
    <path d="M44 15Q50 2 57 16L65 32 84 35Q99 37 88 49L75 62 77 82Q79 95 66 89L50 80 32 89Q19 95 22 80L25 62 11 48Q1 37 16 35L36 32Z" fill="#ffe1a4" stroke="#d8a36f" strokeWidth="2" strokeLinejoin="round" />
    <path d="m45 20-8 20-18 2" fill="none" stroke="#fff5d8" strokeWidth="4" strokeLinecap="round" />
    {face && <g><ellipse cx="39" cy="53" rx="2.7" ry="4" fill="#79525a" /><ellipse cx="61" cy="53" rx="2.7" ry="4" fill="#79525a" /><path d="M45 62Q50 67 55 62" fill="none" stroke="#79525a" strokeWidth="2" strokeLinecap="round" /><ellipse cx="31" cy="61" rx="6" ry="3.5" fill="#f1a7af" /><ellipse cx="69" cy="61" rx="6" ry="3.5" fill="#f1a7af" /></g>}
  </svg>
}
