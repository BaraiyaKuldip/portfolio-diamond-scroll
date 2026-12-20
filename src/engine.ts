import { create } from "zustand";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useLayoutEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import { stops, projects } from "./data";

gsap.registerPlugin(ScrollTrigger);
gsap.ticker.lagSmoothing(0);
export const clamp = (n: number) => Math.min(1, Math.max(0, n));
export const step = (a: number, b: number, p: number) => {
  const x = clamp((p - a) / (b - a));
  return x * x * (3 - 2 * x);
};
export const band = (a: number, b: number, p: number, d = 0.025) =>
  step(a - d, a, p) * (1 - step(b, b + d, p));
export const frame = {
  p: 0,
  scroll: 0,
  x: 0,
  y: 0,
  menu: 0,
  preview: 0,
  accent: "#b1e6ff",
  advance: null as null | ((time: number) => void),
};
export const useUI = create(() => ({
  lite:
    matchMedia("(prefers-reduced-motion:reduce)").matches ||
    localStorage.getItem("lite") === "true",
  chapter: 0,
  menu: false,
  lab: 0,
  webgl: false,
}));
let lenis: Lenis | null = null;
const positions = new Map<string, number>();
export function go(p: number) {
  const y = p * (document.documentElement.scrollHeight - innerHeight);
  if (lenis) lenis.scrollTo(y, { duration: 0.9, force: true });
  else scrollTo(0, y);
}
export function useEngine() {
  const { pathname: path, key } = useLocation(),
    type = useNavigationType(),
    lite = useUI((s) => s.lite);
  useLayoutEffect(() => {
    history.scrollRestoration = "manual";
    const home = path === "/";
    const saved =
      type === "POP"
        ? (positions.get(key) ?? Number(sessionStorage.getItem("pos" + key)))
        : 0;
    const remember = () => sessionStorage.setItem("pos" + key, String(scrollY));
    addEventListener("pagehide", remember);
    lenis = lite
      ? null
      : new Lenis({
          lerp: 0.105,
          prevent: (node) => node.tagName === "TEXTAREA",
        });
    lenis?.on("scroll", ScrollTrigger.update);
    const pointer = (e: PointerEvent) => {
      frame.x = e.clientX / innerWidth - 0.5;
      frame.y = e.clientY / innerHeight - 0.5;
    };
    window.addEventListener("pointermove", pointer);
    const root = document.documentElement,
      getPanels = () =>
        Array.from(document.querySelectorAll<HTMLElement>("[data-range]")).map(
          (el) => ({ el, r: el.dataset.range!.split(",").map(Number) }),
        );
    let panels = getPanels();
    const meter = document.getElementById("percent");
    const project = projects.find((item) => path === "/work/" + item.slug);
    function sync(s: number) {
      const p = home
        ? s
        : path === "/about"
          ? 0.84 + s * 0.076
          : path === "/contact"
            ? 0.988
            : path === "/playground"
              ? 0.79
              : path.startsWith("/work")
                ? 0.36 + 0.28 * s
                : 0.15;
      frame.p = p;
      frame.scroll = s;
      const chapter = stops.slice(1).filter((stop) => p >= stop).length;
      if (useUI.getState().chapter !== Math.min(7, chapter))
        useUI.setState({ chapter: Math.min(7, chapter) });
      root.style.setProperty("--progress", String(s));
      if (meter) meter.textContent = Math.round(s * 100) + "%";
      const work =
        project ??
        (p >= 0.36 && p < 0.65
          ? projects[Math.floor((p - 0.36) / 0.0725)]
          : null);
      frame.accent = work?.accent ?? "#a8e7ff";
      root.style.setProperty("--ice", frame.accent);
      const world = document.getElementById("world");
      if (world) {
        world.style.opacity = String(
          home
            ? 1 - 0.92 * band(0.24, 0.82, p) - 0.55 * band(0.86, 0.91, p, 0.015)
            : 0.28,
        );
        world.style.transform = `scale(${lite ? 1 : 1 + 0.32 * Math.sin(p * 10) ** 2}) translateX(${lite ? 0 : 3 * Math.sin(p * 16)}%)`;
      }
      if (lite) {
        for (const { el } of panels) {
          if (el.inert || el.style.opacity) {
            el.inert = false;
            el.removeAttribute("style");
          }
        }
        return;
      }
      for (const {
        el,
        r: [a, b],
      } of panels) {
        const t = (s - a) / (b - a),
          d = Math.min(0.003, (b - a) * 0.14),
          v = a === 0 ? 0 : 1 - step(a - 1.65 * d, a + 0.35 * d, s),
          u = b === 1 ? 0 : step(b - 1.65 * d, b + 0.35 * d, s),
          alpha = 1 - u - v;
        el.inert = alpha <= 0.5;
        el.style.visibility = alpha <= 0 ? "hidden" : "visible";
        if (alpha <= 0) continue;
        el.style.opacity = String(alpha);
        el.style.setProperty("--t", String(clamp(t)));
        el.style.setProperty("--exit", String(u));
        el.style.setProperty("--enter", String(v));
        el.style.setProperty("--phase", String(t - 0.5));
      }
    }
    const observer = new MutationObserver(() => {
      panels = getPanels();
      ScrollTrigger.refresh();
      sync(
        clamp(
          scrollY /
            Math.max(1, document.documentElement.scrollHeight - innerHeight),
        ),
      );
    });
    observer.observe(document.getElementById("main")!, {
      childList: true,
      subtree: true,
    });
    const model = { progress: 0 };
    const timeline = gsap
      .timeline({
        scrollTrigger: {
          start: 0,
          end: () =>
            Math.max(1, document.documentElement.scrollHeight - innerHeight),
          scrub: true,
          invalidateOnRefresh: true,
        },
      })
      .to(model, {
        progress: 1,
        duration: 1,
        ease: "none",
        onUpdate: () => sync(model.progress),
      });
    ScrollTrigger.refresh();
    if (lenis) lenis.scrollTo(saved, { immediate: true, force: true });
    else scrollTo(0, saved);
    ScrollTrigger.update();
    sync(
      clamp(
        scrollY /
          Math.max(1, document.documentElement.scrollHeight - innerHeight),
      ),
    );
    let last = -1;
    const tick = (time: number) => {
      if (useUI.getState().menu) {
        if (lenis && !lenis.isStopped) lenis.stop();
      } else if (lenis?.isStopped) lenis.start();
      lenis?.raf(time * 1000);
      if (document.hidden || time - last < (lite ? 0.12 : 0.013)) return;
      last = time;
      frame.advance?.(time);
    };
    gsap.ticker.add(tick);
    return () => {
      observer.disconnect();
      positions.set(key, scrollY);
      remember();
      removeEventListener("pagehide", remember);
      window.removeEventListener("pointermove", pointer);
      timeline.scrollTrigger?.kill();
      timeline.kill();
      gsap.ticker.remove(tick);
      lenis?.destroy();
      lenis = null;
    };
  }, [path, key, type, lite]);
}
