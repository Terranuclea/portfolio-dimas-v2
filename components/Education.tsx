import { education } from "@/content/profile";

export default function Education() {
  return (
    <section id="education" className="section hair-top">
      <div className="eyebrow-row">
        <span className="mono num">02</span>
        <span className="mono">Education</span>
        <span className="mono faint" style={{ marginLeft: "auto" }}>
          Two plates
        </span>
      </div>

      <h2 className="statement" style={{ marginTop: 34, maxWidth: "22ch" }}>
        Trained to read what you cannot see.
      </h2>

      <div style={{ marginTop: "clamp(30px, 5vw, 64px)" }}>
        {education.map((e, i) => (
          <div key={e.school} className="spec-row" style={{ gridTemplateColumns: "74px minmax(0,1fr) auto" }}>
            <span className="mono-sm faint">P.{String(i + 1).padStart(2, "0")}</span>
            <div>
              <div
                style={{
                  fontSize: "clamp(18px, 2vw, 26px)",
                  fontWeight: 600,
                  letterSpacing: "-0.02em",
                  lineHeight: 1.15,
                }}
              >
                {e.school}
              </div>
              <div className="lede" style={{ marginTop: 6, fontSize: 14.5 }}>
                {[e.degree, e.field].filter(Boolean).join(" — ") || "Senior secondary"}
              </div>
              {e.note ? (
                <div className="mono-sm faint" style={{ marginTop: 10 }}>
                  {e.note}
                </div>
              ) : null}
            </div>
            <span className="mono-sm faint spec-end" style={{ whiteSpace: "nowrap" }}>
              {e.period}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
