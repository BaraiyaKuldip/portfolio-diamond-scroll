import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  useRef,
  useState,
  useEffect,
  useLayoutEffect,
  lazy,
  Suspense,
} from "react";
import { motion } from "motion/react";
import gsap from "gsap";
import { profile, name, num, chapters, targets, projects } from "./data";
import Home, { Social } from "./Home";
import { About, Work, Case, Contact, Lost } from "./Pages";
import { useEngine, useUI, frame, go } from "./engine";
const Scene = lazy(() => import("./Scene")),
  Lab = lazy(() => import("./Lab"));
const links = ["Home", "About", "Selected work", "Playground", "Contact"],
  paths = ["/", "/about", "/work", "/playground", "/contact"];
function Loader() {
  const [n, set] = useState(0);
  useEffect(() => {
    let active = true;
    const load = (src: string) => {
      const img = new Image();
      img.src = src;
      return img.decode();
    };
    for (const job of [
      load("/world.jpg"),
      load("/core.webp"),
      document.fonts.ready,
    ])
      Promise.resolve(job)
        .catch(() => {})
        .then(() => {
          if (active) set((v) => v + 1);
        });
    const timer = setTimeout(() => set(3), 4500);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, []);
  return (
    <div aria-hidden className={"loader " + (n >= 3 ? "ready" : "")}>
      <div className="diamond" />
      <strong>{String(Math.round((n / 3) * 100)).padStart(3, "0")}</strong>
      <span className="mono">
        {
          [
            "Initializing experience",
            "Loading environment",
            "Assembling geometry",
            "System online",
          ][Math.min(3, n)]
        }
      </span>
    </div>
  );
}
function Audio() {
  const [on, set] = useState(false),
    audio = useRef<AudioContext | null>(null);
  useEffect(
    () => () => {
      void audio.current?.close();
    },
    [],
  );
  function toggle() {
    if (!audio.current) {
      const ctx = (audio.current = new AudioContext()),
        gain = ctx.createGain();
      gain.gain.value = 0.035;
      gain.connect(ctx.destination);
      for (const f of [55, 82.41, 110, 110.22, 164.81]) {
        const o = ctx.createOscillator();
        o.frequency.value = f;
        o.connect(gain);
        o.start();
      }
    }
    if (on) void audio.current.suspend();
    else void audio.current.resume();
    set(!on);
  }
  return (
    <button
      className="sound mono"
      aria-label="Ambient sound"
      aria-pressed={on}
      onClick={toggle}
    >
      <span>
        {[4, 9, 15, 7, 12, 6, 3].map((v, i) => (
          <i key={i} style={{ height: v, animationDelay: `${-0.23 * i}s` }} />
        ))}
      </span>
      <span>Sound {on ? "on" : "off"}</span>
    </button>
  );
}
function Clock() {
  const [now, set] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => set(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="mono">
      {profile.location}　{" "}
      {now.toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata" })}
    </span>
  );
}
function Navigation() {
  const { menu, lite, chapter } = useUI(),
    { pathname } = useLocation(),
    home = pathname === "/",
    dialog = useRef<HTMLDialogElement>(null!),
    index = paths.indexOf(pathname);
  function change(menu: boolean) {
    useUI.setState({ menu });
    if (menu) dialog.current.showModal();
    else dialog.current.close();
  }
  useLayoutEffect(() => {
    change(false);
  }, [pathname]);
  useEffect(() => {
    gsap.to(frame, {
      menu: menu ? 1 : 0,
      preview: 0,
      duration: lite ? 0 : 0.55,
      overwrite: true,
    });
    document.body.classList.toggle("locked", menu);
  }, [menu, lite]);
  return (
    <>
      <header>
        <Link
          className="logo"
          to="/"
          aria-label={name + " home"}
          onClick={() => home && go(0)}
        >
          <svg viewBox="0 0 58 34" fill="currentColor">
            <path d="M0 2H8V15L21 2H32L17 17L32 32H21L8 19V32H0Z M35 2H46Q56 2 56 10Q56 15 51 17Q57 18 57 24Q57 32 47 32H35L28 25H45Q49 25 49 22Q49 20 45 20H23L20 17L24 13H44Q48 13 48 11Q48 9 44 9H28Z" />
          </svg>
          <sup>™</sup>
        </Link>
        <div className="chapter mono">
          <b>{home ? num(chapter) : index < 0 ? "—" : num(index)}</b> /{" "}
          {home ? "08" : "05"}
          <i />
          {home ? chapters[chapter] : links[index] || "Beyond"}
        </div>
        <div className="tools">
          <Audio />
          <button
            className="menu mono"
            aria-expanded={menu}
            onClick={() => change(true)}
          >
            Menu
            <span />
          </button>
        </div>
      </header>
      {home && (
        <nav className="rail mono" aria-label="Chapters">
          {!lite &&
            chapters.map((k, i) => (
              <button
                key={k}
                aria-label={k}
                title={k}
                aria-current={i === chapter}
                onClick={() => go(targets[i])}
              >
                <span>
                  {num(i)} {k}
                </span>
              </button>
            ))}
          <small id="percent">0%</small>
        </nav>
      )}
      {home && (
        <div className="availability mono">
          <i />
          {profile.availability}
        </div>
      )}
      <dialog
        ref={dialog}
        onCancel={() => change(false)}
        aria-label="Navigation"
        data-lenis-prevent
      >
        <button
          className="close mono"
          data-cursor="Close"
          onClick={() => change(false)}
        >
          Close　╳
        </button>
        <nav>
          {links.map((k, i) => (
            <motion.div
              key={k}
              initial={false}
              animate={{ opacity: menu ? 1 : 0, y: menu ? 0 : 24 }}
              transition={{ delay: lite ? 0 : i * 0.045 }}
            >
              <Link
                to={paths[i]}
                onPointerEnter={() =>
                  gsap.to(frame, { preview: i * 0.45, duration: 0.45 })
                }
                onClick={() => {
                  change(false);
                  if (paths[i] === pathname) go(0);
                }}
              >
                <small className="mono">{num(i)}</small>
                {k}
              </Link>
            </motion.div>
          ))}
        </nav>
        <div className="menufoot">
          <Social />
          <button
            className="mono"
            onClick={() => {
              localStorage.setItem("lite", String(!lite));
              useUI.setState({ lite: !lite });
            }}
          >
            Lite mode: {lite ? "on" : "off"}
          </button>
          <Clock />
        </div>
      </dialog>
    </>
  );
}
function Cursor() {
  const lite = useUI((s) => s.lite);
  useEffect(() => {
    if (lite || !matchMedia("(pointer:fine)").matches) return;
    const ring = document.getElementById("cursor")!,
      dot = document.getElementById("dot")!;
    let x = -100,
      y = -100,
      a = x,
      b = y;
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      const el = e.target as HTMLElement,
        txt = el.closest<HTMLElement>("[data-cursor]")?.dataset.cursor || "";
      if (ring.textContent !== txt) ring.textContent = txt;
      dot.style.transform = `translate(${x}px,${y}px)`;
      document.body.classList.toggle("custom", !el.closest("dialog,form"));
    };
    const tick = () => {
      a += (x - a) * 0.24;
      b += (y - b) * 0.24;
      ring.style.transform = `translate(${a}px,${b}px) translate(-50%,-50%)`;
    };
    const clear = () => document.body.classList.remove("custom");
    window.addEventListener("pointermove", move);
    document.addEventListener("mouseleave", clear);
    gsap.ticker.add(tick);
    return () => {
      clear();
      window.removeEventListener("pointermove", move);
      document.removeEventListener("mouseleave", clear);
      gsap.ticker.remove(tick);
    };
  }, [lite]);
  return (
    <>
      <div id="cursor" className="mono" aria-hidden />
      <div id="dot" />
    </>
  );
}
function Shell() {
  const { pathname: path, key } = useLocation(),
    navigate = useNavigate(),
    lite = useUI((s) => s.lite);
  useEngine();
  useLayoutEffect(() => {
    const title =
      projects.find((p) => "/work/" + p.slug === path)?.title ||
      links[paths.indexOf(path)] ||
      "Lost in space";
    document.title = `${path === "/" ? "Beyond the Interface" : title} — ${name} · ${profile.role}`;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute(
        "content",
        `${title} — ${name}, ${profile.specialty} ${profile.role} based in ${profile.location}. Creative development, interactive web projects and motion studies.`,
      );
    document
      .querySelector('meta[property="og:title"]')
      ?.setAttribute("content", document.title);
    document
      .querySelector('meta[property="og:image"]')
      ?.setAttribute(
        "content",
        location.origin +
          (projects.find((item) => path === "/work/" + item.slug)?.image ??
            "/world.jpg"),
      );
    document
      .querySelector('link[rel="canonical"]')
      ?.setAttribute("href", location.origin + path);
    if (key !== "default")
      document.getElementById("main")?.focus({ preventScroll: true });
    gsap.fromTo(
      ".aperture",
      { scale: 1 },
      {
        scale: 0,
        duration: lite ? 0 : 0.44,
        ease: "power3.in",
        overwrite: true,
      },
    );
  }, [path, key, lite]);
  useEffect(() => {
    if (lite) return;
    const handle = (e: MouseEvent) => {
      const a = (e.target as Element).closest("a");
      if (
        !a ||
        a.origin !== location.origin ||
        a.pathname === path ||
        a.download ||
        a.hasAttribute("download") ||
        a.target ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        e.altKey ||
        e.button !== 0
      )
        return;
      e.preventDefault();
      gsap.to(".aperture", {
        scale: 1,
        duration: 0.32,
        ease: "power3.out",
        overwrite: true,
        onComplete: () => {
          void navigate(a.pathname);
        },
      });
    };
    document.addEventListener("click", handle, true);
    return () => document.removeEventListener("click", handle, true);
  }, [navigate, path, lite]);
  return (
    <div className={(lite ? "lite " : "") + (path === "/" ? "home" : "sub")}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Suspense
        fallback={
          <div className="scene">
            <div id="world" />
          </div>
        }
      >
        {path !== "/playground" && <Scene />}
      </Suspense>
      <svg width="0" height="0" style={{ position: "fixed" }} aria-hidden>
        <filter id="refraction" colorInterpolationFilters="sRGB">
          <feTurbulence
            baseFrequency=".005 .022"
            numOctaves="2"
            result="flow"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="flow"
            scale="8"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </svg>
      <Navigation />
      <main tabIndex={-1} id="main" key={key}>
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/work" element={<Work />} />
            <Route path="/work/:slug" element={<Case />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/playground" element={<Lab />} />
            <Route path="*" element={<Lost />} />
          </Routes>
        </Suspense>
      </main>
      <div className="aperture" />
      <Cursor />
      <Loader />
    </div>
  );
}
export default function App() {
  return (
    <BrowserRouter>
      <Shell />
    </BrowserRouter>
  );
}
