"use client";

import { useEffect, useRef } from "react";

const steps = 76;
const contours = 16;

function paintAtlas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  scroll: number,
  pointer: { x: number; y: number },
) {
  const compact = width < 760;
  const point = (t: number, side: number) => {
    const bend = t * 6.1 + 2.35 + scroll * .45;
    const ridge = Math.sin(t * 7.3 - .5 + scroll * 1.15);
    const widthOfRibbon = (.055 + .11 * Math.sin(Math.PI * t) ** 2) * (compact ? 1.45 : 1);
    const lift = (1 - side ** 2) * ridge;
    const center = (compact ? .37 : .33) + .30 * t + Math.sin(bend) * .18;
    return [
      width * (center + side * widthOfRibbon + lift * .029 + pointer.x * .024),
      height * (.045 + t * .89 + side * (.048 + .05 * ridge) - lift * .063 + pointer.y * .023 - scroll * .06),
    ] as const;
  };
  const trace = (path: Path2D, side: number, reverse = false, offset = 0) => {
    for (let i = 0; i <= steps; i++) {
      const [x, y] = point((reverse ? steps - i : i) / steps, side);
      path.lineTo(x, y + offset);
    }
  };
  const strip = (from: number, to: number, depth = 0) => {
    const path = new Path2D();
    trace(path, from, false, depth);
    trace(path, to, true);
    path.closePath();
    return path;
  };

  ctx.clearRect(0, 0, width, height);

  // Layer the edge and the face to give the contours the depth of folded paper.
  ctx.fillStyle = "rgba(62, 101, 79, .09)";
  ctx.fill(strip(1, .94, compact ? 8 : 13));
  const paper = ctx.createLinearGradient(width * .17, height * .18, width * .7, height * .72);
  paper.addColorStop(0, "rgba(197, 213, 194, .50)");
  paper.addColorStop(.50, "rgba(160, 186, 160, .30)");
  paper.addColorStop(1, "rgba(228, 234, 220, .15)");
  ctx.fillStyle = paper;
  ctx.fill(strip(-1, 1));
  ctx.fillStyle = "rgba(255, 254, 246, .44)";
  ctx.fill(strip(-.76, -.32));
  ctx.fillStyle = "rgba(107, 146, 120, .08)";
  ctx.fill(strip(.36, .81));

  ctx.lineWidth = compact ? .9 : 1.2;
  for (let i = 0; i <= contours; i++) {
    const path = new Path2D();
    trace(path, (i / contours) * 2 - 1);
    ctx.strokeStyle = i % 4 === 0 ? "rgba(90, 126, 100, .24)" : "rgba(92, 132, 108, .13)";
    ctx.stroke(path);
  }

  const route = new Path2D();
  trace(route, -.13);
  ctx.lineWidth = 1.35;
  ctx.strokeStyle = "rgba(150, 119, 57, .56)";
  ctx.setLineDash([3, 6]);
  ctx.lineDashOffset = -scroll * 52;
  ctx.stroke(route);
  ctx.setLineDash([]);
  for (const t of [.19, .51, .81]) {
    const [x, y] = point(t, -.13);
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fillStyle = "#f8f9f5";
    ctx.fill();
    ctx.stroke();
  }
  const [x, y] = point(.24 + scroll * .57, -.13);
  ctx.beginPath();
  ctx.arc(x, y, 10, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(163, 135, 76, .16)";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y, 3.3, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(146, 112, 51, .84)";
  ctx.fill();
}

export default function LandingHeroAtlas() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const surface = canvas.current;
    const hero = surface?.parentElement;
    const ctx = surface?.getContext("2d");
    if (!surface || !hero || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = { x: 0, y: 0 };
    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = true;

    const draw = () => {
      frame = 0;
      if (!visible || !width || !height) return;
      const scroll = reduced.matches ? 0 : Math.max(0, Math.min(1, window.scrollY / height));
      paintAtlas(ctx, width, height, scroll, reduced.matches ? { x: 0, y: 0 } : pointer);
    };
    const queue = () => {
      if (visible && !frame) frame = requestAnimationFrame(draw);
    };
    const resize = () => {
      width = surface.clientWidth;
      height = surface.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      surface.width = Math.round(width * dpr);
      surface.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      queue();
    };
    const onScroll = () => {
      if (!reduced.matches) queue();
    };
    const onPointer = (event: PointerEvent) => {
      if (reduced.matches || event.pointerType !== "mouse") return;
      const box = hero.getBoundingClientRect();
      pointer.x = (event.clientX - box.left) / box.width - .5;
      pointer.y = (event.clientY - box.top) / box.height - .5;
      queue();
    };
    const resetPointer = () => {
      pointer.x = 0;
      pointer.y = 0;
      if (!reduced.matches) queue();
    };
    const resizeObserver = new ResizeObserver(resize);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) queue();
    });
    resizeObserver.observe(hero);
    visibility.observe(hero);
    window.addEventListener("scroll", onScroll, { passive: true });
    hero.addEventListener("pointermove", onPointer, { passive: true });
    hero.addEventListener("pointerleave", resetPointer);
    reduced.addEventListener("change", queue);
    resize();

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibility.disconnect();
      window.removeEventListener("scroll", onScroll);
      hero.removeEventListener("pointermove", onPointer);
      hero.removeEventListener("pointerleave", resetPointer);
      reduced.removeEventListener("change", queue);
    };
  }, []);

  return <canvas className="landing-hero-atlas" ref={canvas} aria-hidden="true" />;
}
