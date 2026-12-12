import { profile } from "@/content/profile";
import AsciiPanel from "@/components/AsciiPanel";

const ASSET_BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "/portfolio-dimas";

export default function Contact() {
  return (
    <section id="contact" className="section hair-top">
      <div className="eyebrow-row">
        <span className="mono num">05</span>
        <span className="mono">Contact</span>
        <span className="mono faint" style={{ marginLeft: "auto" }}>
          {profile.location}
        </span>
      </div>

      <div className="contact-grid">
        <div>
          <h2 className="display contact-big" style={{ marginTop: "clamp(28px, 4vw, 56px)" }}>
            Let&rsquo;s talk.
          </h2>

          <p className="lede" style={{ maxWidth: "44ch", marginTop: 26 }}>
            Open to research collaboration, competition teams, and conversations about
            geoscience, geothermal, and the tooling that surrounds them.
          </p>

          <div style={{ marginTop: "clamp(36px, 5vw, 64px)" }}>
            <a
              className="contact-link"
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span style={{ fontSize: "clamp(18px, 2vw, 26px)", fontWeight: 500 }}>
                LinkedIn
              </span>
              <span className="mono faint handle">/in/dimas-syailendra-azis</span>
              <span className="arrow mono" aria-hidden="true">
                ↗
              </span>
            </a>
            <a
              className="contact-link"
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span style={{ fontSize: "clamp(18px, 2vw, 26px)", fontWeight: 500 }}>
                GitHub
              </span>
              <span className="mono faint handle">@Terranuclea</span>
              <span className="arrow mono" aria-hidden="true">
                ↗
              </span>
            </a>
            <div className="contact-link" style={{ cursor: "default" }}>
              <span style={{ fontSize: "clamp(18px, 2vw, 26px)", fontWeight: 500 }}>
                Location
              </span>
              <span className="mono faint handle">{profile.location}</span>
              <span className="arrow mono" aria-hidden="true">
                ·
              </span>
            </div>
          </div>
        </div>

        <AsciiPanel
          src={`${ASSET_BASE}/img/hand.jpg`}
          caption="Fig. 03 — the hand that reaches back"
          meta="Luminance map · one digit per cell"
        />
      </div>

      <footer
        className="mono-sm faint"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 16,
          flexWrap: "wrap",
          padding: "28px 0 34px",
          marginTop: "clamp(40px, 6vw, 80px)",
          borderTop: "1px solid var(--hair)",
        }}
      >
        <span>© 2026 Dimas Syailendra Azis</span>
        <span>Static site · GitHub Pages</span>
        <a href="#top" style={{ color: "var(--ink-faint)", textDecoration: "none" }}>
          Back to top ↑
        </a>
      </footer>
    </section>
  );
}
