import { skillGroups } from "@/content/profile";

export default function Skills() {
  return (
    <section id="capability" className="section hair-top">
      <div className="eyebrow-row">
        <span className="mono num">04</span>
        <span className="mono">Capability</span>
        <span className="mono faint" style={{ marginLeft: "auto" }}>
          Working spec sheet
        </span>
      </div>

      <h2 className="statement" style={{ marginTop: 34, maxWidth: "20ch" }}>
        A working spec sheet, not a keyword list.
      </h2>

      <div className="skill-grid" style={{ marginTop: "clamp(32px, 5vw, 64px)" }}>
        {skillGroups.map((g, i) => (
          <div key={g.label} className="skill-col">
            <div className="mono-sm faint">0{i + 1}</div>
            <div
              style={{
                fontSize: 17,
                fontWeight: 600,
                letterSpacing: "-0.02em",
                marginTop: 10,
                lineHeight: 1.2,
              }}
            >
              {g.label}
            </div>
            <ul>
              {g.items.map((it) => (
                <li key={it}>{it}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
