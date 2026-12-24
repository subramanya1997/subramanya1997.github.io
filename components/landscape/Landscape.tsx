"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { createLandscape, cities, landscapes, type City } from "./scenes";

const allScenes = [landscapes[0], ...cities, ...landscapes.slice(1)];

export default function Landscape({ skyline }: { skyline?: City }) {
  const scenes = skyline ? cities : allScenes;
  const canvas = useRef<HTMLCanvasElement>(null);
  const previous = useRef<HTMLCanvasElement>(null);
  const [scene, setScene] = useState(0);
  const first = skyline ? cities.findIndex((city) => city.id === skyline) : 0;
  const current = scenes[(Math.max(0, first) + scene) % scenes.length];
  const [playing, setPlaying] = useState(false);
  const elapsed = useRef(0);
  const render = useRef<(time: number) => void>(() => {});
  const advance = useEffectEvent(() => change(1));

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPlaying(!motion.matches);
    sync();
    motion.addEventListener("change", sync);
    return () => motion.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const element = canvas.current!;
    const root = document.documentElement;
    function rebuild() {
      render.current = createLandscape(element, current.id);
      render.current(elapsed.current);
    }
    rebuild();
    const theme = new MutationObserver(() => {
      previous.current?.getAnimations().forEach((animation) => animation.cancel());
      rebuild();
    });
    theme.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    return () => theme.disconnect();
  }, [current]);

  // Pausing keeps the expensive terrain layer. Only visible playback counts
  // towards the next scene, and manual navigation restarts the 12s interval.
  useEffect(() => {
    if (!playing) return;
    const element = canvas.current!;
    const start = elapsed.current;
    let timer: number | undefined;
    let visible = false;
    let last = 0;

    function tick() {
      const now = performance.now();
      elapsed.current += Math.min((now - last) / 1000, 0.15);
      last = now;
      if (elapsed.current - start >= 12) {
        window.clearInterval(timer);
        advance();
      } else {
        render.current(elapsed.current);
      }
    }

    function sync() {
      window.clearInterval(timer);
      if (visible && !document.hidden) {
        last = performance.now();
        timer = window.setInterval(tick, 1000 / 12);
      }
    }

    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    intersection.observe(element);
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.clearInterval(timer);
      intersection.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [current, playing]);

  function change(step: number) {
    // Wipe the previous frame away a few columns at a time. Only allocate
    // the extra backing buffer when someone actually changes the scene.
    const overlay = previous.current!;
    const source = canvas.current!;
    overlay.getAnimations().forEach((animation) => animation.cancel());
    if (playing && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      overlay.width = source.width;
      overlay.height = source.height;
      overlay.getContext("2d")?.drawImage(source, 0, 0);
      const end = step > 0 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)";
      overlay.animate([{ clipPath: "inset(0 0 0 0)" }, { clipPath: end }], {
        duration: 380,
        easing: "steps(28)",
      });
    }
    setScene((current) => (current + step + scenes.length) % scenes.length);
  }

  return (
    <figure className="landscape">
      <div className="landscape-art">
        <canvas
          ref={canvas}
          width={skyline ? 1600 : 1200}
          height={720}
          role="img"
          aria-label={current.description}
        />
        <canvas className="scene-wipe" ref={previous} width={0} height={0} aria-hidden="true" />
      </div>
      <figcaption>
        <button type="button" onClick={() => change(-1)} aria-label="Previous landscape">
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="m10 3-5 5 5 5" />
          </svg>
        </button>
        <span aria-live={playing ? "off" : "polite"}>{current.name}</span>
        <button type="button" onClick={() => change(1)} aria-label="Next landscape">
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="m6 3 5 5-5 5" />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => setPlaying(!playing)}
          aria-label={playing ? "Pause animation" : "Play animation"}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor" stroke="none">
            <path d={playing ? "M4 3h3v10H4zM9 3h3v10H9z" : "M4 2v12l10-6z"} />
          </svg>
        </button>
      </figcaption>
    </figure>
  );
}
