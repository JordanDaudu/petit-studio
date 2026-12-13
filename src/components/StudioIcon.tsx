import { useId } from 'react'

function GradientSwatch() {
  const id = useId()
  return (
    <g transform="rotate(-9 22 22)">
      <defs>
        <linearGradient id={id}>
          <stop stopColor="#a993d9" />
          <stop offset=".52" stopColor="#e6a2bd" />
          <stop offset="1" stopColor="#f4ca81" />
        </linearGradient>
      </defs>
      <rect x="4" y="10" width="36" height="20" rx="5" fill={`url(#${id})`} />
      <path d="M9 15h13" fill="none" stroke="#fff0db" />
      <path d="m9 26-3 5v4h6v-4z" fill="#b6a0df" />
      <path d="m35 26-3 5v4h6v-4z" fill="#f5c880" />
    </g>
  )
}

const drawings = {
  solid: (
    <g transform="rotate(-6 22 22)">
      <path fill="#d4b296" d="M16 5h12v7H16z" />
      <path fill="#f9e4d5" d="M15 12h14v6l6 5v11q0 4-4 4H13q-4 0-4-4V23l6-5z" />
      <path fill="#b4789b" d="M10 26q6-4 12-1t12 0v9q0 3-3 3H13q-3 0-3-3z" />
      <path fill="none" d="M15 15h14m-16 8 3-3" />
    </g>
  ),
  gradient: <GradientSwatch />,
  frame: (
    <g transform="rotate(-7 22 22)">
      <path
        fill="#efc487"
        fillRule="evenodd"
        d="M5 7h34v30H5z M12 14v16h20V14z"
      />
      <path
        d="m5 7 7 7m27-7-7 7m7 23-7-7M5 37l7-7"
        fill="none"
        stroke="#a57963"
      />
      <rect
        x="8"
        y="10"
        width="28"
        height="24"
        rx="1"
        fill="none"
        stroke="#ffebc2"
      />
    </g>
  ),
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
  palettes: (
    <g transform="rotate(-12 22 22)">
      <path
        fill="#ecc6a3"
        d="M38 19c0-8-7-13-16-13C12 6 5 13 5 23c0 9 7 15 16 15 4 0 6-2 5-5l-1-3c-1-3 1-5 5-5 5 0 8-1 8-6Z"
      />
      <circle cx="13" cy="22" r="3.1" fill="#91b9a9" />
      <circle cx="18" cy="14" r="3.1" fill="#a89bd5" />
      <circle cx="28" cy="14" r="3.1" fill="#d57d96" />
      <ellipse cx="17" cy="30" rx="2.7" ry="2" fill="#fff3da" />
    </g>
  ),
  symbols: (
    <>
      <path
        fill="#f5cb79"
        d="m18 5 4.2 8 9.2 1.7-6.5 6.5.8 9.4-8-4.1-8.5 3.6L11 21l-6.2-6.9 9.1-1.2Z"
      />
      <path
        fill="#e89eae"
        d="M24 24c2-5 7-4 9-1 4-2 9 .8 7 6-1.6 4-8 8.6-11 10-1.5-2.8-7.7-10.2-5-15Z"
      />
      <path fill="none" stroke="#fff2cb" d="m14 17 3-1 1.5-4" />
    </>
  ),
  templates: (
    <>
      <rect
        x="11"
        y="6"
        width="23"
        height="30"
        rx="3"
        transform="rotate(12 23 21)"
        fill="#aca0cf"
      />
      <g transform="rotate(-8 20 24)">
        <rect x="7" y="10" width="24" height="29" rx="3" fill="#fff1d6" />
        <rect x="11" y="14" width="16" height="9" rx="1.5" fill="#a9cfbc" />
        <path d="M12 27h14m-14 5h8" fill="none" stroke="#987995" />
      </g>
    </>
  ),
  creations: (
    <g transform="rotate(-8 22 22)">
      <path fill="#a49bc2" d="M6 20h32l-2 16H9Z" />
      <path fill="#b9accf" d="M13 20v-7c0-9 17-9 17 0v7h-4v-7c0-4-9-4-9 0v7Z" />
      <rect x="5" y="16" width="34" height="9" rx="3" fill="#f5cf9d" />
      <path
        fill="#d88d9e"
        d="M17 25c0-4 4-5 6-2 3-3 7-1 6 2-.8 3-4 5.6-6.4 7-2.3-1.6-5.6-4.5-5.6-7Z"
      />
    </g>
  ),
  light: (
    <>
      <path
        fill="none"
        stroke="#ae764c"
        strokeWidth="3.2"
        d="M22 3v5m0 28v5M3 22h5m28 0h5M8 8l4 4m20 20 4 4m0-28-4 4M12 32l-4 4"
      />
      <circle cx="22" cy="22" r="10.5" fill="#f5c672" />
      <path d="M16 21c0-3 2-5 5-6" fill="none" stroke="#fff3c9" />
    </>
  ),
  dark: (
    <>
      <path
        fill="#d5b7e7"
        d="M29 5C14 2 5 13 7 25c2 11 15 16 26 8-8 0-15-5-15-13 0-7 4-12 11-15Z"
      />
      <path
        fill="#f2cd85"
        d="m33 11 1.5 4.7 4.5 1.5-4.5 1.6L33 24l-1.6-5.2-4.6-1.6 4.6-1.5Z"
      />
    </>
  ),
  system: (
    <>
      <rect x="5" y="6" width="34" height="25" rx="5" fill="#c7b4d8" />
      <rect x="9" y="10" width="26" height="17" rx="2" fill="#b6dad0" />
      <path fill="#e8cfad" d="M19 31h7l1 5h5v2H12v-2h6z" />
      <path d="m13 20 6-6" fill="none" stroke="#fff3d5" />
    </>
  ),
  help: (
    <g transform="rotate(7 22 22)">
      <path fill="#adcbb9" d="M12 6h21v31H13c-3 0-5-2-5-5V11c0-3 1-5 4-5Z" />
      <path d="M13 33h19m-18-24v20" fill="none" stroke="#6f9084" />
      <path d="M19 15c1-5 10-4 9 1-1 4-6 4-6 8" fill="none" strokeWidth="2.7" />
      <circle cx="22" cy="27.5" r="1.3" fill="#534553" stroke="none" />
    </g>
  ),
  menu: (
    <>
      <rect x="6" y="7" width="32" height="30" rx="7" fill="#f4d7ae" />
      <path d="M13 15h18m-18 7h18m-18 7h12" fill="none" strokeWidth="2.8" />
    </>
  ),
  close: (
    <>
      <rect x="6" y="7" width="32" height="30" rx="7" fill="#e9bdd0" />
      <path d="m15 15 14 14m0-14L15 29" fill="none" strokeWidth="2.8" />
    </>
  ),
}

export function StudioIcon({
  kind,
  placement = 'section',
}: {
  kind: keyof typeof drawings
  placement?: 'section' | 'header' | 'tool'
}) {
  return (
    <svg
      className={placement + '-icon'}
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
