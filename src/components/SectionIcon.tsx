const drawings = {
  caption: (
    <>
      <g transform="rotate(-9 22 25)">
        <path fill="#bda1da" d="M8 11h23a3 3 0 0 1 3 3v23H11a3 3 0 0 1-3-3z" />
        <path
          fill="#fff2db"
          d="M11 9h20v25H11a3 3 0 0 0-3 3V12a3 3 0 0 1 3-3Z"
        />
        <path d="M13 10v24m4-8h6m-6 4h4" fill="none" stroke="#b79797" />
      </g>
      <path fill="#ccafe7" d="M18 24c1-9 6-18 19-20 1 8-2 15-9 19l-3-1-1 3z" />
      <path d="M16 29 32 10m-6 7 5-1" fill="none" />
    </>
  ),
  preview: (
    <>
      <path d="m18 36 6-12 6 12m-6-9v11" fill="none" />
      <g transform="rotate(-23 23 19)">
        <path fill="#b6d2bb" d="M6 15h8v9H6z" />
        <path fill="#70988e" d="M10 14h12v11H10z" />
        <path fill="#bce2cd" d="m17 14 17-3v17l-17-3z" />
        <ellipse cx="34" cy="19.5" rx="4" ry="9" fill="#fff0cb" />
        <path d="M33.6 15c1 1 1.7 3.5 1.3 6" fill="none" stroke="#a18567" />
      </g>
      <circle cx="24" cy="25" r="2.8" fill="#f1bf76" />
    </>
  ),
  tools: (
    <>
      <g transform="rotate(-10 21 25)">
        <rect x="6" y="8" width="26" height="14" rx="4" fill="#e5a78a" />
        <rect
          x="10"
          y="11"
          width="18"
          height="7"
          rx="2"
          fill="#fff0cf"
          stroke="#c2816b"
        />
        <rect x="5" y="21" width="29" height="15" rx="4" fill="#ffd5af" />
        <circle cx="11" cy="28" r="3" fill="#cb7190" />
        <circle cx="19.5" cy="28" r="3" fill="#b79bd7" />
        <circle cx="28" cy="28" r="3" fill="#94c6b2" />
      </g>
      <path fill="#bd8a68" d="m29 18 8-13q2-2 3 0l-8 15z" />
      <path fill="#fff2d7" d="m28 17 5 3-2 4-5-3z" />
      <path fill="#bf6f87" d="M26 21c-4 1-2 5-6 7 6 1 11-1 11-5z" />
    </>
  ),
}

export function SectionIcon({ kind }: { kind: keyof typeof drawings }) {
  return (
    <svg
      className="section-icon"
      viewBox="0 0 44 44"
      aria-hidden="true"
      focusable="false"
      stroke="#534553"
      strokeWidth="1.6"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {drawings[kind]}
    </svg>
  )
}
