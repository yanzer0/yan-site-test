"use client";

import * as React from "react";

/**
 * Holo Card (ProfitizeBuild component, adapted for /institucional).
 *
 * Two under-damped springs (stiffness 120, damping 10) chase the pointer, so the card tilts with a little weight and
 * overshoots when released. The light has no weight: a glare spot follows the pointer at once.
 *
 * Adaptations to the page rules ("only transform and opacity animate"):
 * - the glare is a fixed-size spot moved with transform, not a background gradient redrawn every frame;
 * - no holographic foil (it repainted with filter and background every frame, and its rainbow is off-brand);
 * - no idle sway: three cards swinging on their own pulled attention from the text;
 * - reduced motion leaves the card flat (three tilted cards in a column read as a layout bug);
 * - touch-action pan-y, so a finger on a full-width card still scrolls the page.
 *
 * One requestAnimationFrame loop per card, running only while the pointer is over it or the springs settle.
 */

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function onReducedMotionChange(cb: () => void): () => void {
  const mq = window.matchMedia(REDUCED_MOTION);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function useReducedMotion(): boolean {
  return React.useSyncExternalStore(
    onReducedMotionChange,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
}

class Spring {
  x = 0;
  v = 0;
  target = 0;
  constructor(
    public k: number,
    public d: number,
  ) {}
  step(dt: number): number {
    const a = this.k * (this.target - this.x) - this.d * this.v;
    this.v += a * dt;
    this.x += this.v * dt;
    return this.x;
  }
  get resting(): boolean {
    return Math.abs(this.target - this.x) < 0.01 && Math.abs(this.v) < 0.01;
  }
}

const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, n));

/** Tilt envelope from the original: rotateX ±11° and rotateY ±15° at maxTilt 14. */
const TILT_X_RATIO = 11 / 14;
const TILT_Y_RATIO = 15 / 14;
const GLARE = 320;

export interface HoloCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  /** Maximum tilt in degrees with the pointer on the edge. */
  maxTilt?: number;
  /** Accessible name of the card. */
  label?: string;
  /** Class for the inner (tilting) card. */
  cardClassName?: string;
}

export function HoloCard({
  children,
  maxTilt = 8,
  label = "Cartão",
  className,
  cardClassName,
  style,
  ...props
}: HoloCardProps): React.JSX.Element {
  const cardRef = React.useRef<HTMLDivElement | null>(null);
  const glareRef = React.useRef<HTMLDivElement | null>(null);
  const shadowRef = React.useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();

  const maxX = Math.abs(maxTilt) * TILT_X_RATIO;
  const maxY = Math.abs(maxTilt) * TILT_Y_RATIO;

  // motion state lives in refs: the loop never makes React render
  const springs = React.useRef({ sx: new Spring(120, 10), sy: new Spring(120, 10) });
  const light = React.useRef({ px: 0.5, py: 0.5, w: 0, h: 0, hovering: false });
  const raf = React.useRef(0);

  const render = React.useCallback(
    (rx: number, ry: number) => {
      const card = cardRef.current;
      if (!card) return;
      const { px, py, w, h, hovering } = light.current;
      card.style.transform = `rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg)`;
      const lean = (Math.abs(rx) + Math.abs(ry)) / Math.max(1, maxX + maxY);
      const glare = glareRef.current;
      if (glare) {
        glare.style.transform = `translate3d(${(px * w - GLARE / 2).toFixed(1)}px, ${(py * h - GLARE / 2).toFixed(1)}px, 0)`;
        glare.style.opacity = hovering ? (0.35 + lean * 0.5).toFixed(3) : (lean * 0.6).toFixed(3);
      }
      const sh = shadowRef.current;
      if (sh) {
        sh.style.transform = `translate3d(${(-ry * 1.8).toFixed(2)}px, ${(rx * 1.2).toFixed(2)}px, 0) scale(${(1 + lean * 0.08).toFixed(3)})`;
        sh.style.opacity = (0.55 + lean * 0.45).toFixed(3);
      }
    },
    [maxX, maxY],
  );

  const run = React.useCallback(() => {
    if (raf.current) return;
    let last = 0;
    const frame = (now: number) => {
      const dt = last ? clamp((now - last) / 1000, 0, 0.05) : 1 / 60;
      last = now;
      const { sx, sy } = springs.current;
      render(sx.step(dt), sy.step(dt));
      if (!light.current.hovering && sx.resting && sy.resting) {
        raf.current = 0;
        return;
      }
      raf.current = requestAnimationFrame(frame);
    };
    raf.current = requestAnimationFrame(frame);
  }, [render]);

  React.useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const track = React.useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (reduced) return;
      const card = cardRef.current;
      if (!card) return;
      const r = card.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      const px = clamp((e.clientX - r.left) / r.width, 0, 1);
      const py = clamp((e.clientY - r.top) / r.height, 0, 1);
      light.current = { px, py, w: card.offsetWidth, h: card.offsetHeight, hovering: true };
      springs.current.sy.target = (px - 0.5) * 2 * maxY;
      springs.current.sx.target = -(py - 0.5) * 2 * maxX;
      run();
    },
    [reduced, maxX, maxY, run],
  );

  const release = React.useCallback(() => {
    light.current.hovering = false;
    springs.current.sx.target = 0;
    springs.current.sy.target = 0;
    run();
  }, [run]);

  return (
    <div
      className={"hc" + (className ? " " + className : "")}
      data-motion={reduced ? "static" : "animated"}
      style={{ perspective: "1100px", ...style }}
      onPointerMove={(e) => {
        if (e.pointerType === "mouse") track(e);
      }}
      onPointerLeave={release}
      onPointerCancel={release}
      {...props}
    >
      <div ref={shadowRef} aria-hidden="true" className="hc__shadow" />
      <div ref={cardRef} role="group" aria-label={label} className={"hc__card" + (cardClassName ? " " + cardClassName : "")}>
        <div className="hc__body">{children}</div>
        <div className="hc__luz" aria-hidden="true">
          <div ref={glareRef} className="hc__glare" />
        </div>
      </div>
    </div>
  );
}
