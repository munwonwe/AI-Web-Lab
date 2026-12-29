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
        {places.map(([id, title, kr]) => (
          <a key={id} href={"#/place/" + id} className="pin">
            <img src={import.meta.env.BASE_URL + id + ".webp"} alt="" loading="lazy" />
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
