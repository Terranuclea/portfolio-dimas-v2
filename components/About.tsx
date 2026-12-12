import { profile, education, competitionNote } from "@/content/profile";

export default function About() {
  return (
    <section id="field" className="section hair-top">
      <div className="eyebrow-row">
        <span className="mono num">01</span>
        <span className="mono">Field</span>
        <span className="mono faint" style={{ marginLeft: "auto" }}>
          Profile · verified
        </span>
      </div>

      <div className="about-grid">
        <div>
          <h2 className="statement">
            Geophysics, computation, and the ground between them.
          </h2>
          <div className="about-body lede" style={{ marginTop: 30, maxWidth: "46ch" }}>
            <p>
              I study geological and geophysical engineering at{" "}
              <strong style={{ fontWeight: 600, color: "var(--ink)" }}>
                UPN Veteran Yogyakarta
              </strong>
              . My work sits where the subsurface meets software: reading rock through
              geophysics, then building the pipelines and agents that make sense of what comes back.
            </p>
            <p>
              Outside coursework I work on geoscience R&amp;D, geospatial technology, and
              embedded systems, and I compete in national and international paper and
              business-case competitions with an energy-exploration and geothermal focus.
            </p>
            <p className="mono-sm faint" style={{ marginTop: 26 }}>
              {competitionNote}
            </p>
          </div>
        </div>

        <aside aria-label="Profile specification">
          <div className="spec-row">
            <span className="mono-sm faint">Discipline</span>
            <span style={{ fontSize: 15 }}>Geological / Geophysical Engineering</span>
            <span className="mono-sm faint spec-end">B.Eng.</span>
          </div>
          <div className="spec-row">
            <span className="mono-sm faint">Institution</span>
            <span style={{ fontSize: 15 }}>UPN Veteran Yogyakarta</span>
            <span className="mono-sm faint spec-end">2026 —</span>
          </div>
          <div className="spec-row">
            <span className="mono-sm faint">Focus</span>
            <span style={{ fontSize: 15 }}>
              Energy exploration · geothermal · geoscience R&amp;D
            </span>
            <span className="mono-sm faint spec-end">01</span>
          </div>
          <div className="spec-row">
            <span className="mono-sm faint">Methods</span>
            <span style={{ fontSize: 15 }}>
              Geospatial tech · AI agents · embedded systems
            </span>
            <span className="mono-sm faint spec-end">02</span>
          </div>
          <div className="spec-row">
            <span className="mono-sm faint">Based in</span>
            <span style={{ fontSize: 15 }}>{profile.location}</span>
            <span className="mono-sm faint spec-end">ID</span>
          </div>

          <div style={{ marginTop: 26, display: "flex", gap: 10, flexWrap: "wrap" }}>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="mono"
              style={{
                border: "1px solid var(--ink)",
                padding: "10px 16px",
                textDecoration: "none",
                color: "var(--ink)",
              }}
            >
              LinkedIn ↗
            </a>
            <a
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
              className="mono"
              style={{
                border: "1px solid var(--hair)",
                padding: "10px 16px",
                textDecoration: "none",
                color: "var(--ink)",
              }}
            >
              GitHub ↗
            </a>
          </div>
        </aside>
      </div>
    </section>
  );
}
