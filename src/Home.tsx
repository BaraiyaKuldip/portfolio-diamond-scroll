import { useState, type ReactNode, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDown,
  ArrowUpRight,
  ArrowUp,
  Copy,
  Check,
  Globe2,
} from "lucide-react";
import {
  profile as bio,
  name,
  projects,
  num,
  skills,
  details,
  process,
  labs,
} from "./data";
import { go, useUI } from "./engine";
export function Action({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link className="action mono" data-cursor="Open" to={to}>
      {children}
      <ArrowUpRight size={17} />
    </Link>
  );
}
export function Social() {
  return (
    <div className="social mono">
      {Object.entries(bio.social).map(([k, v]) => (
        <a href={v} key={k} target="_blank" rel="noreferrer">
          {k} ↗
        </a>
      ))}
      <a href={bio.resume} download>
        Résumé ↓
      </a>
    </div>
  );
}
export function Email() {
  const [state, set] = useState("");
  return (
    <div className="email">
      <button
        data-cursor="Copy"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(bio.email);
            set("Copied");
          } catch {
            set("Select to copy");
            window
              .getSelection()
              ?.selectAllChildren(document.querySelector(".email span")!);
          }
          setTimeout(() => set(""), 2500);
        }}
      >
        <span>{bio.email}</span>
        {state === "Copied" ? <Check /> : <Copy />}
      </button>
      <small aria-live="polite">{state}</small>
    </div>
  );
}
export function Beat({
  a,
  b,
  children,
  cls = "",
}: {
  a: number;
  b: number;
  children: ReactNode;
  cls?: string;
}) {
  return (
    <section className={"beat " + cls} data-range={`${a},${b}`}>
      <div className="plane">{children}</div>
    </section>
  );
}
export function Display({ item: p }: { item: (typeof projects)[number] }) {
  return (
    <>
      <div className="caption">
        <div className="mono eyebrow">
          {num(p.id)} / 04　 Concept · {p.year}
        </div>
        <h2>{p.title}</h2>
        <p>{p.category}</p>
        <small>{p.stack.join(" / ")}</small>
        <Action to={"/work/" + p.slug}>View case study</Action>
      </div>
      <Link
        className="display"
        data-cursor="View"
        to={"/work/" + p.slug}
        onPointerMove={(e) => {
          e.currentTarget.style.setProperty(
            "--tilt",
            String(e.clientX / innerWidth - 0.65),
          );
        }}
      >
        <img
          src={p.image}
          alt={p.description}
          decoding="async"
          fetchPriority="low"
        />
      </Link>
    </>
  );
}
export function Skills({ index: i }: { index: number }) {
  const [j, set] = useState(0);
  return (
    <div className="skills">
      <div className="mono eyebrow">Creative DNA　/　{num(i)}</div>
      <h2>{skills[i][0]}</h2>
      <div>
        {skills[i].slice(1).map((label, k) => (
          <button
            key={label}
            aria-pressed={j === k}
            onFocus={() => set(k)}
            onPointerEnter={() => set(k)}
            onClick={() => set(k)}
          >
            {label}
          </button>
        ))}
      </div>
      <p aria-live="polite">↳ {details[i][j]}</p>
    </div>
  );
}
function Title({ text }: { text: string }) {
  return (
    <span aria-label={text}>
      {text.split("").map((c, i) => (
        <i key={i} aria-hidden style={{ "--i": i } as CSSProperties}>
          {c}
        </i>
      ))}
    </span>
  );
}
export default function Home() {
  const lite = useUI((s) => s.lite);
  return (
    <div className="journey">
      <Beat a={0} b={0.12} cls="origin">
        <div className="identity">
          <div className="mono eyebrow">Creative {bio.role}</div>
          <h1>
            <Title text={bio.first} />
            <Title text={bio.last} />
          </h1>
          <p>Building experiences beyond the interface.</p>
          <div className="mono stack">
            {bio.specialty} <b>/</b> WebGL <b>/</b> Creative development
          </div>
        </div>
        <button
          className="explore mono"
          onClick={() =>
            lite
              ? document.querySelectorAll(".beat")[1].scrollIntoView()
              : go(0.145)
          }
        >
          <span>
            <ArrowDown size={17} />
          </span>
          Scroll to explore
        </button>
        <div className="place mono">
          <Globe2 size={15} />
          {bio.location}
        </div>
      </Beat>
      <Beat a={0.12} b={0.166} cls="interior">
        <h2>
          I don’t just
          <br />
          build websites.
        </h2>
      </Beat>
      <Beat a={0.166} b={0.24} cls="interior">
        <div>
          <h2>
            I create digital
            <br />
            experiences.
          </h2>
          <p>
            I’m {bio.first}, a {bio.role.toLowerCase()} working where code,
            motion and design meet. I build interfaces that respond to the way
            you move.
          </p>
          <Action to="/about">More about me</Action>
        </div>
      </Beat>
      {skills.map((s, i) => (
        <Beat key={s[0]} a={0.24 + i * 0.03} b={0.27 + i * 0.03}>
          <Skills index={i} />
        </Beat>
      ))}
      {projects.map((p, i) => (
        <Beat
          key={p.slug}
          a={0.36 + i * 0.0725}
          b={0.4325 + i * 0.0725}
          cls={"showcase work" + i}
        >
          <Display item={p} />
          {i === 3 && (
            <Link to="/work" className="all mono">
              View all work ↗
            </Link>
          )}
        </Beat>
      ))}
      {process.map(([title, desc], i) => (
        <Beat key={title} a={0.65 + i * 0.02} b={0.67 + i * 0.02} cls="process">
          <div>
            <div className="mono eyebrow">Process　/　{num(i)} — 05</div>
            <h2>{title}</h2>
            <p>{desc}</p>
            <div className="ticks" style={{ width: `${20 + i * 20}%` }} />
          </div>
        </Beat>
      ))}
      <Beat a={0.75} b={0.84} cls="play">
        <div>
          <h2>
            Digital
            <br />
            playground.
          </h2>
          <div className="samples">
            {labs.map(([label], i) => (
              <Link
                key={label}
                to="/playground"
                data-cursor="Play"
                onClick={() => useUI.setState({ lab: i })}
              >
                {num(i)}　{label}
              </Link>
            ))}
          </div>
          <Action to="/playground">Explore the lab</Action>
        </div>
      </Beat>
      <Beat a={0.84} b={0.92} cls="human">
        <img alt="" className="portrait" loading="lazy" src="/portrait.webp" />
        <div>
          <div className="mono eyebrow">
            {name}　/　{bio.location}
          </div>
          <h2>
            Behind every
            <br />
            interaction,
            <br />
            there’s a human.
          </h2>
          <p>
            I like the moment a complex problem becomes a simple gesture. That’s
            what brings me back to the browser every day.
          </p>
          <Action to="/about">More about my story</Action>
        </div>
      </Beat>
      <Beat a={0.92} b={1} cls="final">
        <div>
          <h2>
            Let’s build
            <br />
            something
            <br />
            unexpected.
          </h2>
          <Email />
          <Action to="/contact">Contact me</Action>
          <Social />
        </div>
        <button className="back mono" onClick={() => go(0)}>
          Back to top <ArrowUp size={16} />
        </button>
        <small className="complete mono">08 / 08 — End of transmission</small>
      </Beat>
    </div>
  );
}
