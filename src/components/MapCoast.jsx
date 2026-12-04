// A schematic of coastal Karnataka, drawn to one scale (80 px per degree) from
// real coordinates: home in Udupi, routes to the two cities I'm open to.
const project = (lon, lat) => [
  Math.round((lon - 73.9) * 80 * 10) / 10,
  Math.round(((14.1 - lat) * 80 + 6) * 10) / 10,
]

const coast = [
  [75.05, 12.3],
  [74.99, 12.5],
  [74.83, 12.87],
  [74.7, 13.35],
  [74.66, 13.63],
  [74.55, 13.98],
  [74.48, 14.1],
].map(([lon, lat]) => project(lon, lat))

const udupi = project(74.74, 13.34)
const mangaluru = project(74.86, 12.91)
const bengaluru = project(77.59, 12.97)

const coastPath = coast.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ')
const seaPath = `M0 0 L${coast[coast.length - 1][0]} 0 ${coast
  .slice()
  .reverse()
  .map(([x, y]) => `L${x} ${y}`)
  .join(' ')} L${coast[0][0]} 160 L0 160 Z`

export default function MapCoast() {
  return (
    <svg
      className="map"
      viewBox="0 0 320 160"
      role="img"
      aria-label="Map of coastal Karnataka: home in Udupi, with routes to Mangaluru and Bengaluru"
    >
      <defs>
        <pattern id="map-waves" width="16" height="8" patternUnits="userSpaceOnUse">
          <path className="map__wave" d="M0 5 q4 -3 8 0 t8 0" />
        </pattern>
      </defs>
      <path className="map__sea" d={seaPath} />
      <path className="map__sea-texture" d={seaPath} fill="url(#map-waves)" />
      <path className="map__coast" d={coastPath} />

      <text className="map__label map__label--sea" x="10" y="132">
        Arabian Sea
      </text>
      <text className="map__label map__label--state" x="190" y="40">
        Karnataka
      </text>

      <path
        className="map__route"
        d={`M${udupi[0]} ${udupi[1]} Q${(udupi[0] + bengaluru[0]) / 2} ${
          udupi[1] - 46
        } ${bengaluru[0]} ${bengaluru[1]}`}
      />
      <path
        className="map__route"
        d={`M${udupi[0]} ${udupi[1]} Q${udupi[0] + 22} ${
          (udupi[1] + mangaluru[1]) / 2
        } ${mangaluru[0]} ${mangaluru[1]}`}
      />

      <circle className="map__pulse" cx={udupi[0]} cy={udupi[1]} r="5" />
      <circle className="map__home" cx={udupi[0]} cy={udupi[1]} r="4.5" />
      <circle className="map__city" cx={mangaluru[0]} cy={mangaluru[1]} r="3.2" />
      <circle className="map__city" cx={bengaluru[0]} cy={bengaluru[1]} r="3.2" />

      <text
        className="map__label map__label--home"
        x={udupi[0] - 9}
        y={udupi[1] + 4}
        textAnchor="end"
      >
        Udupi
      </text>
      <text className="map__label" x={mangaluru[0] + 8} y={mangaluru[1] + 4}>
        Mangaluru
      </text>
      <text
        className="map__label"
        x={bengaluru[0] - 6}
        y={bengaluru[1] + 16}
        textAnchor="end"
      >
        Bengaluru
      </text>
    </svg>
  )
}
