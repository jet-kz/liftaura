"use client";

import { useEffect, useRef } from "react";

export type GlobeTag = { label: string; lat: number; lon: number };

type Props = {
  tags: GlobeTag[];
  /** Changes whenever the tag set changes, so labels can re-animate. */
  tagKey: string | number;
};

const DEG = Math.PI / 180;
const TILT_DEFAULT = -0.38;
const SPIN = 0.0018; // radians per frame at 60fps

/** Deterministic pseudo-random so the dot field is identical on every render. */
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/** Points scattered over a sphere, thinned by a soft noise field so it reads as texture, not a mesh. */
function buildDots(count: number) {
  const rand = rng(42);
  const pts: [number, number, number, number][] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const t = golden * i + (rand() - 0.5) * 0.6;
    const x = Math.cos(t) * r;
    const z = Math.sin(t) * r;
    const n =
      Math.sin(x * 3.1 + 1.3) * Math.cos(y * 2.7 - 0.4) + Math.sin(z * 3.7 + y * 1.9) * 0.6 + (rand() - 0.5) * 0.9;
    if (n < -0.35) continue;
    pts.push([x + (rand() - 0.5) * 0.02, y + (rand() - 0.5) * 0.02, z + (rand() - 0.5) * 0.02, 0.6 + rand() * 0.9]);
  }
  return pts;
}

function toXYZ(lat: number, lon: number): [number, number, number] {
  const la = lat * DEG;
  const lo = lon * DEG;
  return [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)];
}

export default function GlobeVisual({ tags, tagKey }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tagRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const tagsRef = useRef(tags);
  const state = useRef({ yaw: 0, tilt: TILT_DEFAULT, vYaw: 0, target: null as number | null, dragging: false });
  const drawRef = useRef<(() => void) | null>(null);
  const reducedRef = useRef(false);

  // When the tag set changes, turn the globe so those tags face the viewer.
  useEffect(() => {
    tagsRef.current = tags;
    const s = state.current;
    let sx = 0;
    let sz = 0;
    for (const t of tags) {
      sx += Math.sin(t.lon * DEG);
      sz += Math.cos(t.lon * DEG);
    }
    const want = -Math.atan2(sx, sz);
    // nearest equivalent angle to the current yaw
    const diff = ((((want - s.yaw) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI)) - Math.PI;
    s.target = s.yaw + diff;
    if (reducedRef.current) {
      s.yaw = s.target;
      s.target = null;
    }
    // position the freshly mounted labels straight away
    requestAnimationFrame(() => drawRef.current?.());
  }, [tags]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    reducedRef.current = reduced;
    const dots = buildDots(2600);
    const s = state.current;
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = wrap.clientWidth;
      h = wrap.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const project = (x: number, y: number, z: number) => {
      const cy = Math.cos(s.yaw);
      const sy = Math.sin(s.yaw);
      const x1 = x * cy + z * sy;
      const z1 = -x * sy + z * cy;
      const ct = Math.cos(s.tilt);
      const st = Math.sin(s.tilt);
      const y2 = y * ct - z1 * st;
      const z2 = y * st + z1 * ct;
      return [x1, y2, z2] as const;
    };

    const draw = () => {
      const R = Math.min(w, h) * 0.36;
      const cx = w / 2;
      const cy = h / 2;
      ctx.clearRect(0, 0, w, h);

      // soft shadow under the sphere
      const g = ctx.createRadialGradient(cx, cy + R * 1.18, 0, cx, cy + R * 1.18, R * 0.9);
      g.addColorStop(0, "rgba(2,12,27,0.10)");
      g.addColorStop(1, "rgba(2,12,27,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(cx, cy + R * 1.18, R * 0.9, R * 0.12, 0, 0, Math.PI * 2);
      ctx.fill();

      for (const [x, y, z, size] of dots) {
        const [px, py, pz] = project(x, y, z);
        const depth = (pz + 1) / 2; // 0 back .. 1 front
        const a = pz > 0 ? 0.25 + depth * 0.5 : 0.06 + depth * 0.16;
        ctx.fillStyle = `rgba(74,90,115,${a.toFixed(3)})`;
        const r = size * (0.7 + depth * 0.6);
        ctx.fillRect(cx + px * R - r / 2, cy - py * R - r / 2, r, r);
      }

      tagsRef.current.forEach((t, i) => {
        const el = tagRefs.current[i];
        if (!el) return;
        const [x, y, z] = toXYZ(t.lat, t.lon);
        const [px, py, pz] = project(x, y, z);
        const front = Math.max(0, Math.min(1, (pz + 0.15) / 0.45));
        el.style.transform = `translate(${cx + px * R}px, ${cy - py * R}px) translate(-12px, -50%) scale(${0.88 + front * 0.12})`;
        el.style.setProperty("--depth", front.toFixed(3));
        el.style.zIndex = String(Math.round(front * 10));
      });
    };

    const tick = () => {
      if (!s.dragging) {
        if (s.target !== null) {
          const d = s.target - s.yaw;
          s.yaw += d * 0.06;
          if (Math.abs(d) < 0.002) s.target = null;
        } else {
          s.yaw += SPIN + s.vYaw;
          s.vYaw *= 0.95;
        }
        s.tilt += (TILT_DEFAULT - s.tilt) * 0.03;
      }
      draw();
      if (visible && !reduced) raf = requestAnimationFrame(tick);
    };

    // drag to spin
    let lastX = 0;
    let lastY = 0;
    const down = (e: PointerEvent) => {
      s.dragging = true;
      s.target = null;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!s.dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      s.yaw += dx * 0.006;
      s.vYaw = dx * 0.002;
      s.tilt = Math.max(-1.1, Math.min(0.6, s.tilt - dy * 0.004));
      if (reduced) draw();
    };
    const up = () => {
      s.dragging = false;
    };

    const ro = new ResizeObserver(() => {
      resize();
      draw();
    });
    ro.observe(wrap);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible && !reduced) raf = requestAnimationFrame(tick);
    });
    io.observe(wrap);

    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);

    drawRef.current = draw;
    if (reduced && s.target !== null) {
      s.yaw = s.target;
      s.target = null;
    }
    resize();
    draw();

    return () => {
      drawRef.current = null;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
    };
  }, []);

  return (
    <div ref={wrapRef} className="globe" aria-hidden>
      <canvas ref={canvasRef} className="globe-canvas" />
      {tags.map((t, i) => (
        <span
          key={`${tagKey}-${t.label}`}
          ref={(el) => {
            tagRefs.current[i] = el;
          }}
          className="globe-tag"
          style={{ animationDelay: `${200 + i * 110}ms` }}
        >
          <span className="globe-tag-dot" />
          {t.label}
        </span>
      ))}
    </div>
  );
}
