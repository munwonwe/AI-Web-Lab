import { useEffect, useRef, useState } from "react";
import { asset } from "../content.ts";
import type { AtticEnvironment } from "../features/environment.ts";

const drops = Array.from({length: 26}, (_, i) => ({
  left: ((i * 37) % 99) + "%",
  top: ((i * 61) % 90) + "%",
  animationDelay: "-" + i * .31 + "s",
  animationDuration: 1.4 + (i % 7) * .28 + "s",
}));
export function AtticScene({image, environment, motion, lights}: {
  image: string; environment: AtticEnvironment; motion: boolean; lights: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className="attic-scene room-scene" data-environment={environment} data-scene-active={inView ? "yes" : "no"}>
      <img className="room-image" src={asset("dreamscape/" + image)} alt="따뜻한 조명과 지붕 너머의 고요한 도시가 보이는 다락방" fetchPriority="high" />
      {motion && <div className="room-effects" aria-hidden="true">
        {lights && <span className="attic-lamp" />}
        <div className={environment === "rain" ? "rain attic-particles" : "attic-particles"}>
          {drops.map((style, i) => <i key={i} style={style} />)}
        </div>
      </div>}
    </div>
  );
}
