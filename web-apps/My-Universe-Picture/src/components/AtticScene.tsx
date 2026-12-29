import { useEffect, useRef, useState, type ReactNode } from "react";
import { asset } from "../content.ts";
import type { AtticEnvironment } from "../features/environment.ts";

const drops = Array.from({length: 28}, (_, i) => ({
  left: ((i * 37) % 99) + "%",
  top: ((i * 61) % 90) + "%",
  animationDelay: "-" + i * .31 + "s",
  animationDuration: 1.4 + (i % 7) * .28 + "s",
}));
export function AtticScene({image, environment, motion, lights, intensity=65, children}: {
  image: string; environment: AtticEnvironment; motion: boolean; lights: boolean; intensity?:number; children?:ReactNode;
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
    <div ref={ref} className="attic-scene room-scene" data-environment={environment} data-scene-active={inView ? "yes" : "no"} data-lights={lights?"on":"off"}>
      <img className="room-image" src={asset("cozy/twilight/" + image)} alt="나무 지붕과 책장, 소파, 창문이 있는 작은 다락방" fetchPriority="high" width={1536} height={1024} />
      <span className="attic-lamp" aria-hidden="true"/>
      {motion && intensity>0 && <div className="room-effects" aria-hidden="true" style={{opacity:intensity/100}}>
        <div className={environment === "rain" ? "rain attic-particles" : "attic-particles"}>
          {drops.slice(0,Math.ceil(28*intensity/100)).map((style, i) => <i key={i} style={style} />)}
        </div>
      </div>}
      <img className="sleepy-pom" src={asset("cozy/puppy.webp")} alt="러그 위에서 잠든 포메라니안" data-rest={motion && intensity > 0 ? "breathing" : "still"}/>
      {children}
    </div>
  );
}
