import { places } from "./content";
export function VillageMap({ stamps, ko }: { stamps: string[]; ko: boolean }) {
  const trees = Array.from({ length: 68 }, (_, i) => [
    ((i * 137) % 944) + 24,
    ((i * 83) % 436) + 12,
    6 + (i % 8),
  ]);
  return (
    <div className="map">
      <svg viewBox="0 0 1000 460" preserveAspectRatio="none" aria-hidden="true">
        <rect width="1000" height="460" fill="#c9cea9" />
        <path
          d="M-20 100Q180 60 300 130T640 95T1040 70M-10 366Q180 350 320 378T710 360T1050 390"
          fill="none"
          stroke="#aab991"
          strokeWidth="85"
        />
        {trees.map(([x, y, r], i) => (
          <g key={i}>
            <ellipse
              cx={x + 3}
              cy={y + 6}
              rx={r}
              ry={r / 2}
              fill="#6c8058"
              opacity=".4"
            />
            <circle
              cx={x}
              cy={y}
              r={r}
              fill={["#708758", "#879960", "#a9ad6f"][i % 3]}
            />
          </g>
        ))}
        <path
          d="M0 225Q240 270 490 225T1000 232M200 0Q195 125 220 460M780 0Q790 220 770 460M498 0L505 460"
          fill="none"
          stroke="#b2a68a"
          strokeWidth="31"
        />
        <path
          d="M0 225Q240 270 490 225T1000 232M200 0Q195 125 220 460M780 0Q790 220 770 460M498 0L505 460"
          fill="none"
          stroke="#e4d4ac"
          strokeWidth="24"
        />
        <ellipse cx="495" cy="225" rx="69" ry="37" fill="#e7d8b4" />
        <ellipse
          cx="495"
          cy="225"
          rx="25"
          ry="14"
          fill="#789e95"
          stroke="#f3e6c8"
          strokeWidth="5"
        />
        {[120, 370, 620, 880].map((x) => (
          <g key={x}>
            <path d={`M${x} 220v22`} stroke="#604f35" strokeWidth="3" />
            <circle cx={x} cy="218" r="4" fill="#fae3a2" />
          </g>
        ))}
      </svg>
      <div className="map-pins">
        {places.map(([id, title, kr], i) => (
          <a key={id} href={"#/place/" + id} className="pin">
            <svg viewBox="0 0 100 78" aria-hidden="true">
              <ellipse
                cx="53"
                cy="69"
                rx="40"
                ry="7"
                fill="#65764e"
                opacity=".4"
              />
              <path
                d="M15 34H80V66H15Z"
                fill={
                  [
                    "#e0bf93",
                    "#e5cb9d",
                    "#ad9e8f",
                    "#c48058",
                    "#d9c5a3",
                    "#c9a17c",
                    "#a7c2ae",
                    "#c0977c",
                  ][i]
                }
              />
              <path
                d={
                  [
                    "M7 37L48 7L88 37Z",
                    "M8 39L22 19H73L88 39Z",
                    "M10 35L29 10L47 35L65 10L86 35Z",
                    "M5 36L21 21H82L95 36Z",
                    "M7 36L49 10L89 36Z",
                    "M7 36L16 23H84L93 36Z",
                    "M10 36Q50 -7 90 36Z",
                    "M10 37V27L50 12L90 27V37Z",
                  ][i]
                }
                fill={
                  [
                    "#6d5347",
                    "#955747",
                    "#534e61",
                    "#435653",
                    "#7d604b",
                    "#b3654b",
                    "#5a7971",
                    "#7b4444",
                  ][i]
                }
              />
              <path d="M43 66V50Q50 40 57 50V66" fill="#455044" />
              <path d="M22 43h11v12H22zm44 0h8v12h-8z" fill="#f9e0a0" />
            </svg>
            <span>
              {ko ? kr : title}
              {stamps.includes(id) ? " ✓" : ""}
            </span>
          </a>
        ))}
      </div>
      <a
        className="treasure"
        href="#/treasure"
        aria-label={ko ? "숨겨진 보물" : "Hidden treasure"}
      >
        ✦
      </a>
    </div>
  );
}
