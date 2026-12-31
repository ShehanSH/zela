import { useEffect, useRef } from "react";

/** Snow shows from 1 December to 6 January, then switches itself off. */
function isSnowSeason(date = new Date()) {
  return date.getMonth() === 11 || (date.getMonth() === 0 && date.getDate() <= 6);
}

type Flake = {
  x: number;
  y: number;
  r: number;
  speed: number;
  phase: number;
  angle: number;
  spin: number;
};

/** A six-armed snowflake with a small pair of branches on each arm. */
function snowflakePath(r: number) {
  const path = new Path2D();
  for (let arm = 0; arm < 6; arm += 1) {
    const angle = (arm * Math.PI) / 3;
    const point = (distance: number, turn = 0, length = 0): [number, number] => [
      Math.cos(angle) * distance + Math.cos(angle + turn) * length,
      Math.sin(angle) * distance + Math.sin(angle + turn) * length,
    ];
    path.moveTo(0, 0);
    path.lineTo(...point(r));
    for (const turn of [Math.PI / 4, -Math.PI / 4]) {
      path.moveTo(...point(r * 0.55));
      path.lineTo(...point(r * 0.55, turn, r * 0.35));
    }
  }
  return path;
}

/**
 * Light Christmas snow drawn on one canvas above the page. It never takes taps,
 * and it stays off for visitors who ask their device to reduce motion.
 */
export function Snowfall() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let width = 0;
    let height = 0;
    let flakes: Flake[] = [];
    let frame = 0;
    let last = performance.now();

    const makeFlake = (y: number): Flake => ({
      x: Math.random() * width,
      y,
      r: 4 + Math.random() * 5,
      speed: 18 + Math.random() * 30,
      phase: Math.random() * Math.PI * 2,
      angle: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.8,
    });

    function resize() {
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas!.clientWidth;
      height = canvas!.clientHeight;
      canvas!.width = width * scale;
      canvas!.height = height * scale;
      context!.setTransform(scale, 0, 0, scale, 0, 0);
      // Fewer flakes on small screens so products stay easy to see.
      const count = Math.min(55, Math.round(width / 20));
      flakes = Array.from({ length: count }, () => makeFlake(Math.random() * height));
    }

    function draw(now: number) {
      const seconds = Math.min((now - last) / 1000, 0.05);
      last = now;
      context!.clearRect(0, 0, width, height);
      context!.lineCap = "round";

      flakes.forEach((flake, index) => {
        flake.y += flake.speed * seconds;
        flake.x += Math.sin(now / 1400 + flake.phase) * 12 * seconds;
        if (flake.y > height + flake.r) flakes[index] = makeFlake(-flake.r);
        flake.angle += flake.spin * seconds;

        const shape = snowflakePath(flake.r);
        context!.save();
        context!.translate(flake.x, flake.y);
        context!.rotate(flake.angle);
        // Blue underneath, white on top: visible on white pages and on photos.
        context!.strokeStyle = "rgba(122, 160, 204, 0.75)";
        context!.lineWidth = 2.2;
        context!.stroke(shape);
        context!.strokeStyle = "rgba(255, 255, 255, 0.95)";
        context!.lineWidth = 0.8;
        context!.stroke(shape);
        context!.restore();
      });

      frame = requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener("resize", resize);
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  if (!isSnowSeason()) return null;
  return <canvas ref={ref} className="snowfall" aria-hidden="true" />;
}
