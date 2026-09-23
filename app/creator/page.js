import fs from "node:fs";
import path from "node:path";
import Link from "next/link";

const SITE_URL = "https://www.toolbench.cc/about";

export const metadata = {
  title: "Haroon Ahmad — Software Engineering Student & Web Developer | ToolBench",
  description:
    "Meet Haroon Ahmad, a Software Engineering student and web developer, and the founder and developer behind ToolBench. Explore his projects, technical skills, education, certifications, and professional background.",
  alternates: { canonical: SITE_URL },
  openGraph: {
    title: "Haroon Ahmad — Software Engineering Student & Web Developer",
    description: "Founder & developer of ToolBench. Projects, skills, education and contact.",
    url: SITE_URL,
  },
};

/* ----------------------------------------------------------------
   Asset auto-detection
   Drop files into /public at the paths below and they appear here
   automatically — no code changes needed. Nothing is invented if a
   file is missing: a clearly-labelled placeholder renders instead.
------------------------------------------------------------------- */
const publicDir = path.join(process.cwd(), "public");
function firstExisting(candidates) {
  for (const rel of candidates) {
    try {
      if (fs.existsSync(path.join(publicDir, rel))) return "/" + rel;
    } catch {}
  }
  return null;
}
const PHOTO = firstExisting(["profile/haroon-ahmad.jpg", "profile/haroon-ahmad.jpeg", "profile/haroon-ahmad.png"]);
const CV = firstExisting(["cv/haroon-ahmad-cv.pdf"]);
const SHOT_TOOLBENCH = firstExisting(["projects/toolbench.jpg", "projects/toolbench.png"]);
const SHOT_ATH = firstExisting(["projects/asim-trading-hub.jpg", "projects/asim-trading-hub.png"]);
const CERT_IMG = (slug) => firstExisting([`certs/${slug}.jpg`, `certs/${slug}.png`]);

/* ----------------------------------------------------------------
   Content — edit these arrays directly to update the page.
   Nothing here is invented: unfilled facts are left as clear
   placeholders rather than guessed at.
------------------------------------------------------------------- */
const SKILL_MODULES = [
  { label: "FRONTEND", items: ["HTML", "CSS", "JavaScript", "React.js", "Next.js"] },
  { label: "BACKEND", items: ["Node.js", "Express.js", "Backend Development"] },
  { label: "DATABASES", items: ["MongoDB", "MySQL"] },
  { label: "TOOLS", items: ["Git", "GitHub"] },
];

const CERTIFICATIONS = [
  { slug: "navttc", org: "NAVTTC", title: "Advanced Web Application Development — MERN Stack" },
  { slug: "saylani", org: "Saylani Mass IT Training", title: "Backend Development" },
  { slug: "pm-youth-program", org: "PM's Special Initiative for Youth", title: "Soft Skills Development" },
  { slug: "neotech", org: "Neotech", title: "[Add training / certification title]" },
];

const TIMELINE = [
  "Software Engineering Education",
  "Web Development",
  "MERN Stack",
  "Backend Development",
  "Real-World Projects",
  "ToolBench",
  "Continuous Learning",
];

const LEARNING = ["Backend Development", "Advanced JavaScript", "React / Next.js", "Full-Stack Web Development", "Cloud Technologies"];

const SOCIALS = [
  {
    code: "IN",
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/haroon-ahmad-98207a183/"
  },
  {
    code: "GH",
    label: "GitHub",
    href: "https://github.com/HAROONAKBAR06"
  },
  {
    code: "FB",
    label: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61592603501129"
  },
  {
    code: "@",
    label: "Email",
    href: "mailto:ersonand4@gmail.com"
  }
];

function PhotoFrame() {
  return (
    <div className="portfolio-photo">
      {PHOTO ? (
        <img src={PHOTO} alt="Haroon Ahmad" />
      ) : (
        <div className="pf-photo-placeholder">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="8" r="4" />
            <path d="M4 20c0-4.4 3.6-7 8-7s8 2.6 8 7" />
          </svg>
          <span>UPLOAD PROFESSIONAL PHOTO<br />/public/profile/haroon-ahmad.jpg</span>
        </div>
      )}
    </div>
  );
}

function CertThumb({ slug }) {
  const img = CERT_IMG(slug);
  return (
    <div className="cert-thumb">
      {img ? (
        <img src={img} alt="" />
      ) : (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="3" y="4" width="18" height="14" rx="2" />
          <path d="M3 8h18M8 16h4" />
        </svg>
      )}
    </div>
  );
}

function ProjectShot({ src, label }) {
  return (
    <div className="project-shot">
      {src ? (
        <img src={src} alt={label} />
      ) : (
        <div className="ph">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="26" height="26">
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <circle cx="9" cy="11" r="2" />
            <path d="M21 16l-5-4-4 3-3-2-6 5" />
          </svg>
          <span>{label}</span>
        </div>
      )}
    </div>
  );
}

export default function AboutPage() {
  return (
    <>
      {/* HERO ------------------------------------------------- */}
      <section className="portfolio-hero">
        <div className="container">
          <div className="portfolio-hero-inner">
            <PhotoFrame />
            <div>
              <div className="pf-status">
                <span className="dot" />
                CURRENTLY MANAGING TOOLBENCH
              </div>
              <h1>Haroon Ahmad</h1>
              <div className="pf-role">Software Engineering Student · Web Developer · Founder of ToolBench</div>
              <p className="pf-intro">
                I'm a Software Engineering student and web developer interested in building
                practical web applications, digital products, and useful online tools. I enjoy
                turning ideas into functional web experiences and continuously improving my
                development skills through real-world projects.
              </p>
              <div className="pf-hero-actions">
                <a href="#projects" className="btn btn-primary">View My Projects</a>
                {CV ? (
                  <a href={CV} className="btn btn-ghost" target="_blank" rel="noopener noreferrer">Download CV</a>
                ) : (
                  <span className="chip-muted-dark" title="Add /public/cv/haroon-ahmad-cv.pdf to enable">CV — add file to enable</span>
                )}
                <a href="#connect" className="btn btn-ghost">Connect With Me</a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="ruler" role="presentation" />

      {/* QUICK PROFILE ----------------------------------------- */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div className="spec-tag">QUICK PROFILE</div>
          </div>
          <div className="spec-sheet">
            <div className="spec-row"><span className="k">Name</span><span className="v">Haroon Ahmad</span></div>
            <div className="spec-row"><span className="k">Role</span><span className="v">Software Engineering Student &amp; Web Developer</span></div>
            <div className="spec-row"><span className="k">Current focus</span><span className="v">Web Development · Full-Stack · Backend</span></div>
            <div className="spec-row"><span className="k">Education</span><span className="v">BS Software Engineering</span></div>
            <div className="spec-row"><span className="k">University</span><span className="v">CECOS University of IT &amp; Emerging Sciences</span></div>
            <div className="spec-row"><span className="k">Location</span><span className="v">Pakistan</span></div>
          </div>
        </div>
      </section>

      {/* ABOUT ME ------------------------------------------------ */}
      <section className="section section-alt">
        <div className="container">
          <div className="prose">
            <h2>About Me</h2>
            <p>
              I am a Software Engineering student and web developer with an interest in
              building practical web applications and digital products. My development
              journey includes working with modern web technologies, developing personal
              and academic projects, and continuously expanding my knowledge of frontend
              and backend development.
            </p>
            <p>
              One of my main projects is ToolBench, an online utility platform that I am
              building and developing to provide useful digital tools through a simple web
              experience.
            </p>
          </div>
        </div>
      </section>

      {/* EDUCATION ------------------------------------------------ */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div className="spec-tag">EDUCATION</div>
          </div>
          <div className="founder-card" style={{ maxWidth: 640 }}>
            <div className="founder-avatar" style={{ fontSize: 15 }}>BS</div>
            <div className="founder-body">
              <h3>BS Software Engineering</h3>
              <div className="founder-role">CECOS University of IT &amp; Emerging Sciences</div>
              <p style={{ marginBottom: 0 }}>
                Currently pursuing a Bachelor's degree in Software Engineering, with academic
                and practical exposure to programming, software development, databases, web
                technologies, and software engineering principles.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SKILLS ------------------------------------------------ */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-head">
            <div className="spec-tag">TECHNICAL SKILLS</div>
          </div>
          <div className="module-grid">
            {SKILL_MODULES.map((mod) => (
              <div className="module-card" key={mod.label}>
                <span className="m-label">{mod.label}</span>
                <div className="pill-row">
                  {mod.items.map((s) => <span className="skill-pill" key={s}>{s}</span>)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CERTIFICATIONS ------------------------------------------------ */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div className="spec-tag">TRAINING &amp; CERTIFICATIONS</div>
          </div>
          <div className="cert-grid">
            {CERTIFICATIONS.map((c) => (
              <div className="cert-card" key={c.slug}>
                <CertThumb slug={c.slug} />
                <div className="cert-body">
                  <h4>{c.title}</h4>
                  <div className="cert-org">{c.org}</div>
                  {!CERT_IMG(c.slug) && (
                    <div className="cert-note">Add certificate to /public/certs/{c.slug}.jpg</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROJECTS ------------------------------------------------ */}
      <section className="section section-alt" id="projects">
        <div className="container">
          <div className="section-head">
            <div className="spec-tag">FEATURED PROJECTS</div>
            <h2>What I've built</h2>
          </div>
          <div className="project-grid">
            <div className="project-card">
              <ProjectShot src={SHOT_TOOLBENCH} label="ToolBench screenshot — add /public/projects/toolbench.jpg" />
              <div className="project-body">
                <div className="project-tag">PROJECT 01</div>
                <h3>ToolBench — Online Utility Platform</h3>
                <div className="project-role">Role: Founder &amp; Developer</div>
                <p>
                  A browser-based platform of practical tools for everyday digital tasks —
                  file utilities, PDF tools, image tools, text utilities, developer tools,
                  calculators and converters. Built with Next.js and React, running entirely
                  client-side with no file ever uploaded to a server.
                </p>
                <div className="project-actions">
                  <a href="https://toolbench.cc/" target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">Live Website</a>
                </div>
              </div>
            </div>

            <div className="project-card">
              <ProjectShot src={SHOT_ATH} label="Asim Trading Hub screenshot — add /public/projects/asim-trading-hub.jpg" />
              <div className="project-body">
                <div className="project-tag">PROJECT 02</div>
                <h3>Asim Trading Hub</h3>
                <div className="project-role">Role: Web Developer</div>
                <p>
                  A business-focused website developed for a tyre importing and trading
                  business, providing an online presence for products and company information.
                </p>
                <div className="project-actions">
                  <a href="https://asimtradinghub.com/" target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">Live Website</a>
                </div>
              </div>
            </div>
          </div>

          <div className="editable-card" style={{ marginTop: 22 }}>
            <h4>Other Projects</h4>
            <p>More projects can be added here — name, description, screenshot, technologies, role, and links.</p>
          </div>
        </div>
      </section>

      {/* EXPERIENCE ------------------------------------------------ */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div className="spec-tag">EXPERIENCE</div>
          </div>
          <div className="editable-card">
            <h4>[Organization Name] — [Role]</h4>
            <p>Add internship or work experience here: duration and a few responsibilities.</p>
          </div>
        </div>
      </section>

      {/* CURRENTLY LEARNING ------------------------------------------------ */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-head">
            <div className="spec-tag">CURRENTLY LEARNING</div>
          </div>
          <div className="learning-row">
            {LEARNING.map((l) => (
              <div className="learning-chip" key={l}><span className="dot" />{l}</div>
            ))}
          </div>
        </div>
      </section>

      {/* DEVELOPMENT JOURNEY ------------------------------------------------ */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div className="spec-tag">DEVELOPMENT JOURNEY</div>
          </div>
          <div className="pf-timeline">
            {TIMELINE.map((t, i) => (
              <div className="pf-t-item" key={t}>
                <div className="pf-t-node">{String(i + 1).padStart(2, "0")}</div>
                <span className="lbl">{t}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BUILDING TOOLBENCH ------------------------------------------------ */}
      <section className="section section-alt">
        <div className="container">
          <div className="build-panel">
            <div className="spec-tag"> MAIN PROJECT</div>
            <h2>Building ToolBench</h2>
            <p>
              ToolBench is not only a website I showcase — it's an ongoing software project
              I'm building and developing. Through it, I'm applying my knowledge of web
              development to create a practical digital product that people can actually
              interact with and use.
            </p>
            <a href="https://toolbench.cc/" target="_blank" rel="noopener noreferrer" className="btn btn-primary">Visit ToolBench →</a>
          </div>
        </div>
      </section>

      {/* CONNECT ------------------------------------------------ */}
      <section className="section" id="connect">
        <div className="container">
          <div className="section-head">
            <div className="spec-tag">LET'S CONNECT</div>
            <h2>Get in touch</h2>
            <p>Interested in my work, projects, or collaboration? Feel free to connect.</p>
          </div>
          <div className="social-row">
            {SOCIALS.map((s) =>
              s.href ? (
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="social-badge" key={s.code}>
                  <span className="code">{s.code}</span>{s.label}
                </a>
              ) : (
                <span className="social-badge muted" key={s.code} title={`Add your ${s.label} URL`}>
                  <span className="code">{s.code}</span>Add {s.label}
                </span>
              )
            )}
          </div>
        </div>
      </section>
    </>
  );
}
