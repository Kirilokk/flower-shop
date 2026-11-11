import type { CSSProperties } from 'react'

const FALL_ORDER = [0, 5, 2, 8, 10, 3, 6, 11, 1, 9, 4, 7]
const DRIFT_X = [-30, 25, -45, 40, -20, 55, -35, 30, -55, 20, -25, 45]
const TILT = [8, -10, 12, -6, 10, -12, 6, -8, 12, -10, 8, -6]

const HEAD_Y = 148

const petals = Array.from({ length: 12 }, (_, i) => {
  const angle = i * 30
  const startY = HEAD_Y - 54 * Math.cos((angle * Math.PI) / 180)
  const groundY = 352 + (i % 3) * 3
  return {
    angle,
    style: {
      '--dx': `${DRIFT_X[i]}px`,
      '--dy': `${Math.round(groundY - startY)}px`,
      '--rot': `${90 - angle + TILT[i] + (i % 2 ? 360 : -360)}deg`,
      '--delay': `${0.8 + FALL_ORDER.indexOf(i) * 0.5}s`,
    } as CSSProperties,
  }
})

function NotFoundIllustration() {
  return (
    <svg
      viewBox="0 0 300 380"
      aria-hidden="true"
      className="h-auto w-72 max-w-full"
    >
      <line
        x1="20"
        y1="368"
        x2="280"
        y2="368"
        strokeWidth="3"
        strokeLinecap="round"
        className="stroke-gray-200"
      />
      <path
        d="M150 170 C150 240 138 300 150 366"
        fill="none"
        strokeWidth="8"
        strokeLinecap="round"
        className="stroke-green-700"
      />
      <path
        d="M148 300 C118 296 98 276 94 254 C120 258 142 274 148 300 Z"
        className="fill-green-500"
      />
      <path
        d="M149 262 C180 258 200 240 204 220 C178 224 156 238 149 262 Z"
        className="fill-green-600"
      />

      {petals.map((petal) => (
        <g key={petal.angle} className="petal" style={petal.style}>
          <ellipse
            cx="0"
            cy="-54"
            rx="14"
            ry="34"
            strokeWidth="2"
            transform={`translate(150 ${HEAD_Y}) rotate(${petal.angle})`}
            className="fill-white stroke-gray-300"
          />
        </g>
      ))}

      <g transform={`translate(150 ${HEAD_Y})`}>
        <circle
          r="32"
          strokeWidth="3"
          className="fill-yellow-400 stroke-yellow-500"
        />
        <circle cx="-9" cy="-8" r="3" className="fill-yellow-500" />
        <circle cx="8" cy="-4" r="3" className="fill-yellow-500" />
        <circle cx="-2" cy="10" r="3" className="fill-yellow-500" />
      </g>
    </svg>
  )
}

export default NotFoundIllustration
