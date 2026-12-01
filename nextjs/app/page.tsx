import { profile } from "@/content/profile";
import Receipt from "./components/home/Receipt";
import CopyEmailButton from "./components/home/CopyEmailButton";
import SnakeTrigger from "./components/home/SnakeTrigger";
import ThemeToggle from "./components/home/ThemeToggle";
import PayoutStateMachine from "./components/home/PayoutStateMachine";
import { DownloadIcon, GitHubIcon, LinkedInIcon, MailIcon } from "./components/home/icons";

const { links } = profile;
const mailto = `mailto:${links.email}?subject=${encodeURIComponent("Let's talk")}`;
const blogHref = "/blog";

function SectionHead({ num, title, lede }: { num: string; title: string; lede?: string }) {
  return (
    <div className="section-head">
      <span className="section-num">{num}</span>
      <div>
        <h2>{title}</h2>
        {lede ? <p>{lede}</p> : null}
      </div>
    </div>
  );
}

function Chips({ items }: { items: readonly string[] }) {
  if (!items.length) return null;
  return (
    <ul className="chips" aria-label="Stack">
      {items.map((s) => (
        <li key={s}>{s}</li>
      ))}
    </ul>
  );
}

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <header className="topbar">
        <div className="wrap topbar-inner">
          <a className="wordmark" href="#main" aria-label={`${profile.name}, top of page`}>
            {profile.name}
          </a>
          <div className="topbar-right">
          <nav aria-label="Primary">
            <ul className="topnav">
              <li className="nav-work"><a href="#work">Work</a></li>
              <li className="nav-hide-sm"><a href="#cases">Case studies</a></li>
              <li className="nav-hide-sm"><a href={blogHref}>Blog</a></li>
              <li><a className="nav-resume" href={links.resume}>Resume ↓</a></li>
            </ul>
          </nav>
          <ThemeToggle />
          </div>
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        {/* ── Hero: the 7-second screen ── */}
        <section className="wrap hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="mono-label">{profile.hero.eyebrow}</p>
            <h1 id="hero-title">
              I build the <em>payment systems</em> marketplaces run on.
            </h1>
            <p className="hero-sub">
              Founding engineer at <strong>JamJuice</strong>, a live-music booking marketplace, since 2023. One of two
              engineers, and the lead on Stripe Connect payouts, ACH, and automated billing. The platform has processed{" "}
              <strong className="tnum">$9.7M+</strong> across <strong className="tnum">24,000+</strong> bookings.
            </p>
            <p className="print-only hero-meta">
              {links.email} · linkedin.com/in/dalvarino · github.com/AspireVenom · dalvarino.net · {profile.location}
            </p>
            <div className="hero-ctas">
              <a className="btn btn-primary" href={mailto}>
                <MailIcon /> Email me
              </a>
              <a className="btn" href={links.resume}>
                <DownloadIcon /> Resume<span className="hide-xs">&nbsp;(PDF)</span>
              </a>
              <a className="btn" href={links.linkedin} target="_blank" rel="noreferrer">
                <LinkedInIcon /> LinkedIn
              </a>
            </div>
            <p className="hero-meta no-print">{profile.location} · 4+ years shipping production marketplace and payments systems in TypeScript / Node.js</p>
          </div>
          <Receipt />
        </section>

        {/* ── Experience ── */}
        <section id="work" className="section" aria-labelledby="work-title">
          <div className="wrap">
            <div className="section-head">
              <span className="section-num">01</span>
              <div>
                <h2 id="work-title">Experience</h2>
                <p>Reverse chronological. Every claim here traces to my resume or the work itself.</p>
              </div>
            </div>
            <ol className="ledger">
              {profile.roles.map((role) => (
                <li className="entry" key={role.id}>
                  <div className="entry-when">
                    <div>
                      {role.start} – <span className={role.end === "Present" ? "current" : undefined}>{role.end}</span>
                    </div>
                    <div>{role.location}</div>
                  </div>
                  <div>
                    <h3 className="entry-org">{role.org}</h3>
                    <p className="entry-title">{role.title}</p>
                    <p className="entry-blurb">{role.orgBlurb}</p>
                    {role.headline ? <p className="entry-headline">{role.headline.text}</p> : null}
                    {role.bullets.length ? (
                      <ul className="bullets">
                        {role.bullets.map((b) => (
                          <li key={b.text}>{b.text}</li>
                        ))}
                      </ul>
                    ) : null}
                    {"engagements" in role && role.engagements ? (
                      <div className="engagements">
                        {role.engagements.map((e) => (
                          <div className="engagement" key={e.id}>
                            <h4>
                              {e.client} <span>· {e.blurb}{"dates" in e && e.dates ? ` · ${e.dates}` : ""}</span>
                            </h4>
                            <ul className="bullets">
                              {e.bullets.map((b) => (
                                <li key={b.text}>{b.text}</li>
                              ))}
                            </ul>
                            <Chips items={e.stack} />
                          </div>
                        ))}
                      </div>
                    ) : null}
                    <Chips items={role.stack} />
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ── Case studies ── */}
        <section id="cases" className="section" aria-labelledby="cases-title">
          <div className="wrap">
            <div className="section-head">
              <span className="section-num">02</span>
              <div>
                <h2 id="cases-title">Case studies</h2>
                <p>Real problems from production payment systems. What broke, why it was hard, and what I built so it can&apos;t happen again.</p>
              </div>
            </div>
            <div className="cases">
              {profile.cases.map((c, i) => (
                <details className="case" id={`case-${c.id}`} key={c.id} open={i === 0}>
                  <summary>
                    <div>
                      <span className="mono-label">{c.kicker}</span>
                      <h3 className="case-title">{c.title}</h3>
                    </div>
                    <span className="case-toggle" aria-hidden="true">+</span>
                  </summary>
                  <div className="case-body">
                    <dl className="case-grid">
                      <dt className="mono-label">Problem</dt>
                      <dd>{c.problem}</dd>
                      <dt className="mono-label">Constraint</dt>
                      <dd>{c.constraint}</dd>
                      <dt className="mono-label">Decision</dt>
                      <dd>{c.decision}</dd>
                      <dt className="mono-label">Under the hood</dt>
                      <dd>
                        <ul className="case-details">
                          {c.details.map((d) => (
                            <li key={d}>{d}</li>
                          ))}
                        </ul>
                      </dd>
                      <dt className="mono-label">Result</dt>
                      <dd className="case-result">{c.result}</dd>
                    </dl>
                    {c.id === "payout-ledger" ? <PayoutStateMachine /> : null}
                    <Chips items={c.stack} />
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ── How I work ── */}
        <section id="how" className="section" aria-labelledby="how-title">
          <div className="wrap">
            <SectionHead num="03" title="How I work" />
            <ul className="principles">
              {profile.principles.map((p) => (
                <li key={p.title}>
                  <h3>{p.title}</h3>
                  <p>{p.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Skills ── */}
        <section id="skills" className="section" aria-labelledby="skills-title">
          <div className="wrap">
            <div className="section-head">
              <span className="section-num">04</span>
              <div>
                <h2 id="skills-title">Skills</h2>
              </div>
            </div>
            <dl className="skills">
              {Object.entries(profile.skills).map(([group, items]) => (
                <div className="skill-row" key={group}>
                  <dt className="mono-label">{group}</dt>
                  <dd>{items.join(" · ")}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ── Education ── */}
        <section id="education" className="section" aria-labelledby="edu-title">
          <div className="wrap edu">
            <h2 id="edu-title" className="mono-label" style={{ margin: 0, paddingTop: "0.5em" }}>
              05 · Education
            </h2>
            <div>
              <p className="edu-school">{profile.education.school}</p>
              <p>{profile.education.degree}</p>
              <p className="mono-label tnum" style={{ marginTop: 4 }}>
                {profile.education.dates} · {profile.education.location}
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* ── Contact: the total ── */}
      <footer id="contact" className="contact" aria-labelledby="contact-title">
        <div className="wrap">
          <p className="mono-label">Amount due</p>
          <h2 id="contact-title">
            One conversation. <em>Let&apos;s talk.</em>
          </h2>
          <p className="lede">
            Hiring for a founding, backend, or payments role? Email is the fastest way to reach me.
          </p>
          <div className="contact-links">
            <a className="btn btn-primary" href={mailto}>
              <MailIcon /> {links.email}
            </a>
            <CopyEmailButton email={links.email} />
            <a className="btn" href={links.linkedin} target="_blank" rel="noreferrer">
              <LinkedInIcon /> LinkedIn
            </a>
            <a className="btn" href={links.github} target="_blank" rel="noreferrer">
              <GitHubIcon /> GitHub
            </a>
            <a className="btn" href={links.resume}>
              <DownloadIcon /> Resume
            </a>
          </div>
          <div className="contact-foot">
            <span>© {new Date().getFullYear()} {profile.name} · {profile.location}</span>
            <nav aria-label="Footer">
              <a href={blogHref}>Blog</a>
              <span className="print-tip">Tip: this page prints as a resume (⌘P)</span>
              <SnakeTrigger />
            </nav>
          </div>
        </div>
      </footer>
    </>
  );
}
