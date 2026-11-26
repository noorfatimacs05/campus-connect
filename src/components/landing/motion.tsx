"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Lenis from "lenis";
import { cn } from "@/lib/utils";

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = () => typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches;
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

/**
 * Smooth scroll (Lenis) plus one rAF loop that writes scroll-linked CSS variables.
 * Mark elements with data-fx and read `--p` (0…1) in CSS:
 *   progress: element enters at the bottom (0) → leaves at the top (1)
 *   exit:     element top at viewport top (0) → element fully scrolled past (1)
 *   enter:    element top at viewport bottom (0) → element fully in view (1)
 *   pin:      a tall section with a sticky child, 0 → 1 across its scroll length
 *   hscroll:  like pin, and also sizes the section so its [data-track] scrolls sideways
 *   stack:    how far the next sibling has slid over this sticky card
 * It also hides the nav while scrolling down.
 */
export function ScrollEngine() {
  useEffect(() => {
    const root = document.documentElement;
    const lenis = reduced() ? null : new Lenis({ lerp: 0.09, anchors: { offset: -90 }, autoRaf: false });
    const wide = window.matchMedia("(min-width: 768px)");
    let els: HTMLElement[] = [];
    const last = new WeakMap<HTMLElement, string>();
    let vh = window.innerHeight;
    let dirty = true;

    function measure() {
      vh = window.innerHeight;
      els = Array.from(document.querySelectorAll<HTMLElement>("[data-fx]"));
      for (const el of document.querySelectorAll<HTMLElement>('[data-fx="hscroll"]')) {
        const track = el.querySelector<HTMLElement>("[data-track]");
        if (!track || !wide.matches || reduced()) {
          el.style.height = "";
          el.style.setProperty("--dist", "0px");
          continue;
        }
        const dist = Math.max(0, track.scrollWidth - window.innerWidth);
        el.style.setProperty("--dist", `${dist}px`);
        el.style.height = `${vh + dist}px`;
      }
      dirty = true;
    }
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);

    let lastY = window.scrollY;
    let navHidden = false;
    let raf = 0;
    function frame(time: number) {
      lenis?.raf(time);
      const y = window.scrollY;
      if (y !== lastY || dirty) {
        const goingDown = y > lastY;
        const hide = goingDown && y > 160;
        if (hide !== navHidden && Math.abs(y - lastY) > 2) {
          navHidden = hide;
          root.toggleAttribute("data-lp-nav-hidden", hide);
        }
        if (y < 160 && navHidden) {
          navHidden = false;
          root.removeAttribute("data-lp-nav-hidden");
        }
        lastY = y;
        dirty = false;
        // Read every rect first, then write, so the loop never forces layout mid-frame.
        const values: string[] = els.map((el) => {
          const r = el.getBoundingClientRect();
          let p = 0;
          switch (el.dataset.fx) {
            case "pin":
            case "hscroll": {
              const total = r.height - vh;
              p = total > 0 ? -r.top / total : 0;
              break;
            }
            case "exit":
              p = -r.top / r.height;
              break;
            case "enter":
              p = (vh - r.top) / r.height;
              break;
            case "stack": {
              const next = el.nextElementSibling as HTMLElement | null;
              if (!next) return "0";
              const d = next.getBoundingClientRect().top - r.top;
              p = 1 - (d - 18) / r.height;
              break;
            }
            default:
              p = (vh - r.top) / (vh + r.height);
          }
          return clamp(p).toFixed(4);
        });
        els.forEach((el, i) => {
          if (last.get(el) === values[i]) return;
          last.set(el, values[i]);
          el.style.setProperty("--p", values[i]);
        });
      }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      lenis?.destroy();
      root.removeAttribute("data-lp-nav-hidden");
    };
  }, []);
  return null;
}

/** Dot + trailing ring cursor. The ring grows over links and shows a label over [data-cursor="…"]. */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!finePointer() || reduced()) return;
    const root = document.documentElement;
    root.classList.add("lp-has-cursor");
    let x = -100, y = -100, rx = -100, ry = -100;
    let raf = 0;
    let state = "";
    function move(e: PointerEvent) {
      x = e.clientX;
      y = e.clientY;
      if (rx < -50) { rx = x; ry = y; }
      ring.current!.dataset.on = "1";
      dot.current!.dataset.on = "1";
      const t = e.target as Element | null;
      const labelled = t?.closest<HTMLElement>("[data-cursor]");
      const next = labelled ? "label" : t?.closest("a, button") ? "link" : "";
      const text = labelled?.dataset.cursor ?? "";
      if (next !== state || (labelled && label.current!.textContent !== text)) {
        state = next;
        ring.current!.dataset.state = next;
        label.current!.textContent = text;
      }
    }
    function leave() {
      ring.current!.dataset.on = "";
      dot.current!.dataset.on = "";
    }
    function loop() {
      rx += (x - rx) * 0.16;
      ry += (y - ry) * 0.16;
      dot.current!.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      ring.current!.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      root.classList.remove("lp-has-cursor");
    };
  }, []);
  return (
    <div aria-hidden className="lp-cursor">
      <div ref={ring} className="lp-cursor-ring"><span ref={label} /></div>
      <div ref={dot} className="lp-cursor-dot" />
    </div>
  );
}

/** Pulls its child toward the pointer while hovered, then springs back. */
export function Magnetic({ children, strength = 0.32, className }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !finePointer() || reduced()) return;
    function move(e: PointerEvent) {
      const r = el!.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      el!.style.setProperty("--mgx", `${dx * strength}px`);
      el!.style.setProperty("--mgy", `${dy * strength}px`);
    }
    function leave() {
      el!.style.setProperty("--mgx", "0px");
      el!.style.setProperty("--mgy", "0px");
    }
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [strength]);
  return <div ref={ref} className={cn("lp-magnetic", className)}>{children}</div>;
}

/** 3D tilt toward the pointer with a moving glare (`--rx`, `--ry`, `--gx`, `--gy`). */
export function Tilt({ children, className, style, max = 9, cursor }: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  max?: number;
  cursor?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !finePointer() || reduced()) return;
    function move(e: PointerEvent) {
      const r = el!.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      el!.style.setProperty("--ry", `${(px - 0.5) * max * 2}deg`);
      el!.style.setProperty("--rx", `${(0.5 - py) * max * 2}deg`);
      el!.style.setProperty("--gx", `${px * 100}%`);
      el!.style.setProperty("--gy", `${py * 100}%`);
    }
    function leave() {
      el!.style.setProperty("--ry", "0deg");
      el!.style.setProperty("--rx", "0deg");
    }
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [max]);
  return (
    <div ref={ref} className={cn("lp-tilt", className)} style={style} data-cursor={cursor}>
      {children}
    </div>
  );
}

/** Hero card fan: eases `--mx` / `--my` (-1…1) toward the pointer so the cards lean and spread with it. */
export function HeroDeck({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced()) return;
    let tx = 0, ty = 0, mx = 0, my = 0, raf = 0;
    function move(e: PointerEvent) {
      tx = (e.clientX / window.innerWidth) * 2 - 1;
      ty = (e.clientY / window.innerHeight) * 2 - 1;
    }
    function loop() {
      mx += (tx - mx) * 0.06;
      my += (ty - my) * 0.06;
      el!.style.setProperty("--mx", mx.toFixed(4));
      el!.style.setProperty("--my", my.toFixed(4));
      raf = requestAnimationFrame(loop);
    }
    if (finePointer()) {
      window.addEventListener("pointermove", move, { passive: true });
      raf = requestAnimationFrame(loop);
    }
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
    };
  }, []);
  return <div ref={ref} className={cn("lp-deck", className)}>{children}</div>;
}

/** Endless marquee that speeds up, skews and flips direction with scroll velocity. */
export function VelocityMarquee({ children, speed = 50, reverse = false, className }: {
  children: ReactNode;
  speed?: number;
  reverse?: boolean;
  className?: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = track.current;
    const box = wrap.current;
    if (!el || !box || reduced()) return;
    let half = el.scrollWidth / 2;
    const ro = new ResizeObserver(() => (half = el.scrollWidth / 2));
    ro.observe(el);
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(box);
    let x = 0, boost = 0, dir = 1, raf = 0;
    let lastT = performance.now();
    let lastY = window.scrollY;
    function tick(t: number) {
      const dt = Math.min(64, t - lastT) / 1000;
      lastT = t;
      const y = window.scrollY;
      const dy = y - lastY;
      lastY = y;
      if (dy) dir = dy > 0 ? 1 : -1;
      boost += (Math.min(60, Math.abs(dy)) - boost) * 0.08;
      if (visible && half > 0) {
        const v = (speed + boost * 22) * dir * (reverse ? 1 : -1);
        x += v * dt;
        if (x <= -half) x += half;
        if (x > 0) x -= half;
        const skew = clamp(boost * 0.35, 0, 10) * dir * (reverse ? 1 : -1);
        el!.style.transform = `translate3d(${x.toFixed(2)}px,0,0) skewX(${skew.toFixed(2)}deg)`;
      }
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [speed, reverse]);
  return (
    <div ref={wrap} className={cn("overflow-hidden", className)}>
      <div ref={track} className="flex w-max will-change-transform">
        <div className="flex shrink-0">{children}</div>
        <div className="flex shrink-0" aria-hidden>{children}</div>
      </div>
    </div>
  );
}

/** Flags its element with data-reveal="in" the first time it scrolls into view (CSS does the motion). */
export function Reveal({ children, className, delay = 0, as: Tag = "div", style }: {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "section" | "li" | "h2" | "p";
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.2, rootMargin: "0px 0px -60px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag
      ref={ref as never}
      data-reveal={shown ? "in" : ""}
      className={className}
      style={{ ...style, "--delay": `${delay}ms` } as CSSProperties}
    >
      {children}
    </Tag>
  );
}

/** A number that keeps ticking upward, like live votes landing. */
export function LiveCounter({ start, every = 2200, className }: { start: number; every?: number; className?: string }) {
  const [n, setN] = useState(start);
  useEffect(() => {
    if (reduced()) return;
    const id = setInterval(() => setN((v) => v + 1 + Math.round(Math.random())), every);
    return () => clearInterval(id);
  }, [every]);
  return (
    <span key={n} className={cn("inline-block tabular-nums animate-pop", className)}>
      {n.toLocaleString("en-US")}
    </span>
  );
}

/** Counts from 0 to `to` the first time it becomes visible. */
export function CountUp({ to, suffix = "", className }: { to: number; suffix?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      if (reduced()) {
        setN(to);
        return;
      }
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - t0) / 1600);
        setN(Math.round(to * (1 - Math.pow(1 - p, 4))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to]);
  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {n}
      {suffix}
    </span>
  );
}
