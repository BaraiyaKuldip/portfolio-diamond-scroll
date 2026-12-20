import { useState, type FormEvent, type CSSProperties } from "react";
import { Link, useParams } from "react-router-dom";
import { Action, Beat, Display, Email, Skills, Social } from "./Home";
import { profile as bio, projects, name, num, skills } from "./data";
import { go, useUI } from "./engine";

export function About() {
  const [focus, set] = useState(0);
  const entries = [
    ["Practice", bio.experience],
    ["Focus", `${bio.specialty} · ${bio.secondary}`],
    ["Interests", bio.interests],
    ["Education", bio.education],
    ["Now", bio.availability],
  ].filter(([, v]) => v);
  return (
    <div className="page about">
      <div className="opening">
        <img alt="" className="portrait" src="/portrait.webp" />
        <div className="mono eyebrow">About / {name}</div>
        <h1>
          The human
          <br />
          behind the
          <br />
          interface.
        </h1>
        <p>
          I’m {bio.first}, a {bio.specialty} developer based in {bio.location}.
          I work from the interaction out: what should a person see, feel and
          understand when they touch the screen?
        </p>
        <a className="action mono" href={bio.resume} download>
          Download résumé ↓
        </a>
      </div>
      <div className="archive">
        {entries.map(([k, v], i) => (
          <article
            key={k}
            tabIndex={0}
            onClick={(e) => e.currentTarget.scrollIntoView({ block: "center" })}
          >
            <div className="mono">
              {num(i)} / {k}
            </div>
            <h2>{v}</h2>
          </article>
        ))}
      </div>
      <div className="toolbox">
        <div className="filters">
          {skills.map(([s], i) => (
            <button key={s} aria-pressed={focus === i} onClick={() => set(i)}>
              {s}
            </button>
          ))}
        </div>
        <Skills index={focus} key={focus} />
        <Action to="/contact">Get in touch</Action>
      </div>
    </div>
  );
}
export function Work() {
  const [index, toggle] = useState(false),
    [filter, set] = useState("All"),
    [hover, select] = useState(0),
    lite = useUI((s) => s.lite);
  const list = projects.filter(
    (p) => filter === "All" || p.stack.includes(filter),
  );
  return (
    <div
      className={"archiveWork " + (index ? "listing" : "")}
      style={{ "--count": list.length } as CSSProperties}
    >
      <div className="controls">
        <h1 className="mono">Selected work</h1>
        <button
          className="mono"
          onClick={() => {
            go(0);
            toggle(!index);
          }}
        >
          {index ? "◈　Gallery" : "☰　Index"}
        </button>
        <div className="filters">
          {[
            "All",
            "React",
            "WebGL",
            "Creative Development",
            "UI Development",
            "Experiments",
          ].map((k) => (
            <button
              key={k}
              aria-pressed={filter === k}
              onClick={() => {
                scrollTo(0, 0);
                set(k);
                select(0);
              }}
            >
              {k}
            </button>
          ))}
        </div>
      </div>
      {index ? (
        <div className="rows">
          {list.map((p, i) => (
            <Link
              key={p.slug}
              onFocus={() => select(i)}
              onPointerEnter={() => select(i)}
              to={"/work/" + p.slug}
              data-cursor="View"
            >
              <small className="mono">{num(p.id)}</small>
              {p.title}
              <small>{p.category}</small>
            </Link>
          ))}
          <img key={list[hover]?.slug} alt="" src={list[hover]?.image} />
        </div>
      ) : (
        list.map((p, i) => (
          <Beat
            key={p.slug}
            a={i / list.length}
            b={(i + 1) / list.length}
            cls={"showcase work" + p.id}
          >
            <Display item={p} />
          </Beat>
        ))
      )}
      {!index && !lite && list.length > 1 && (
        <button
          className="next mono"
          onClick={() => {
            const current = Math.min(
              list.length - 1,
              Math.floor(
                (scrollY /
                  (document.documentElement.scrollHeight - innerHeight)) *
                  list.length +
                  0.001,
              ),
            );
            go(
              current === list.length - 1 ? 0 : (current + 1.45) / list.length,
            );
          }}
          aria-label="Cycle projects"
        >
          Cycle work ↓
        </button>
      )}
    </div>
  );
}
export function Case() {
  const { slug } = useParams(),
    p = projects.find((x) => x.slug === slug),
    [phone, set] = useState(false);
  if (!p) return <Lost />;
  const next = projects[(p.id + 1) % 4];
  return (
    <div className="page case" style={{ "--ice": p.accent } as CSSProperties}>
      <div className="mono eyebrow">
        Selected work　 /　{num(p.id)}　·　Concept study　{p.year}
      </div>
      <h1>{p.title}</h1>
      <p>{p.description}</p>
      <button
        data-cursor="View"
        className={"mock " + (phone ? "phone" : "")}
        aria-label="Toggle narrow crop"
        onClick={() => set(!phone)}
      >
        <img src={p.image} alt={p.category} />
        <span className="mono">{phone ? "Full width" : "Narrow crop"} ↗</span>
      </button>
      <div className="meta mono">
        {p.role}　 /　{p.stack.join(" + ")}
      </div>
      {p.study.map((s, i) => (
        <article key={s}>
          <div className="mono">
            {num(i)} /{" "}
            {
              [
                "Question",
                "Art direction",
                "Development approach",
                "Concept outcome",
              ][i]
            }
          </div>
          <h2>{s}</h2>
        </article>
      ))}
      {p.liveUrl && <a href={p.liveUrl}>Live site ↗</a>}
      {p.githubUrl && <a href={p.githubUrl}>GitHub ↗</a>}
      <Action to="/work">Project archive</Action>
      <Link className="nextCase" data-cursor="Next" to={"/work/" + next.slug}>
        <img src={next.image} alt="" />
        <div className="mono">Next project ↗</div>
        <h2>{next.title}</h2>
      </Link>
    </div>
  );
}
const endpoint = import.meta.env.VITE_CONTACT_ENDPOINT;
export function Contact() {
  const [status, set] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget,
      data = new FormData(form);
    const body = Array.from(data.entries())
      .map(([k, v]) => `${k}: ${v}`)
      .join("\n");
    if (!endpoint) {
      location.href = `mailto:${bio.email}?subject=${encodeURIComponent("Project inquiry — " + data.get("Name"))}&body=${encodeURIComponent(body)}`;
      set("Finish sending in your email app, or use the address above.");
      return;
    }
    set("Sending…");
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        body,
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) throw Error();
      set("Message sent. Thank you.");
      form.reset();
    } catch {
      set("Unable to send. Please try again or email me directly.");
    }
  }
  return (
    <div className="page contact">
      <div className="mono eyebrow">Contact / {bio.availability}</div>
      <h1>
        Have an idea?
        <br />
        Let’s make it real.
      </h1>
      <Email />
      <form onSubmit={submit}>
        <label>
          Name
          <input
            required
            pattern=".*\S.*"
            autoComplete="name"
            name="Name"
            placeholder="Your name"
          />
        </label>
        <label>
          Email
          <input
            type="email"
            autoComplete="email"
            required
            name="email"
            placeholder="you@domain.com"
          />
        </label>
        <label>
          Project type
          <select name="Project" required defaultValue="">
            <option disabled value="">
              Select a type
            </option>
            {[
              "Website",
              "React application",
              "Interactive experience",
              "Other",
            ].map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
        <label>
          Budget (optional)
          <input name="Budget" placeholder="Range and currency" />
        </label>
        <label>
          Message
          <textarea
            rows={3}
            required
            name="Message"
            placeholder="What are you working on?"
          />
        </label>
        <button className="action mono" disabled={status === "Sending…"}>
          {endpoint ? "Send message ↗" : "Open in email app ↗"}
        </button>
        <span role="status">{status}</span>
      </form>
      <a className="mono" href={"mailto:" + bio.email}>
        Email directly ↗
      </a>
      <Social />
    </div>
  );
}
export function Lost() {
  return (
    <div className="page">
      <div className="mono eyebrow">Signal lost</div>
      <h1>404</h1>
      <p>You’ve drifted beyond the interface.</p>
      <Action to="/">Return to origin</Action>
    </div>
  );
}
