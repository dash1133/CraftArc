// Shared pieces for the kit's short animations: scene dots, the cursor, and the schematic grid
// (rows by the three levels, cell text blurred because it is a schematic).

export const LEVELS = ["Developing", "Proficient", "Distinctive"] as const;
// Placeholder behavior text, shown blurred. Generic on purpose: never a client's wording.
const FILLER = [
  "Follows the plan others set and asks for help on new ground",
  "Makes sound calls on familiar ground and explains the reasoning",
  "Sets the bar others follow and brings new thinking to the team",
  "Spots issues when prompted and shares what they see",
  "Raises issues early and proposes a clear way forward",
  "Shapes the agenda and changes how the team decides",
];
export const filler = (i: number) => FILLER[i % FILLER.length];

export function SceneDots({ count, active }: { count: number; active: number }) {
  return <div className="ck-scenedots" aria-hidden="true">{Array.from({ length: count }, (_, i) => <i key={i} className={i === active ? "ck-on" : ""} />)}</div>;
}

export function Cursor({ x, y, visible, clicked }: { x: number; y: number; visible: boolean; clicked?: boolean }) {
  return (
    <span className="ck-cursor" style={{ left: x, top: y, opacity: visible ? 1 : 0 }} aria-hidden="true">
      <svg width="18" height="20" viewBox="0 0 18 20"><path d="M2 1.5v15.2l4.1-3.9 2.7 6.1 2.6-1.1-2.7-6h5.8z" fill="#1d293d" stroke="#fff" strokeWidth="1.3" strokeLinejoin="round" /></svg>
      {clicked && <i className="ck-ripple" />}
    </span>
  );
}

export function SchematicGrid({ first, groups, highlight, pressed, compact = true }: { first: string; groups: { name?: string; rows: string[] }[]; highlight?: string; pressed?: boolean; compact?: boolean }) {
  let idx = -1;
  return (
    <div className={`ck-fgrid ${compact ? "ck-fgrid-compact" : ""}`}>
      <div className="ck-fgrid-h">{first}</div>{LEVELS.map((l) => <div key={l} className="ck-fgrid-h">{l}</div>)}
      {groups.map((g, gi) => (
        <div key={g.name ?? gi} style={{ display: "contents" }}>
          {g.name && <div className="ck-fgrid-g">{g.name}</div>}
          {g.rows.map((r) => {
            idx += 1;
            const on = r === highlight;
            return (
              <div key={r} style={{ display: "contents" }}>
                <div className={`ck-fgrid-n ${on ? "ck-on" : ""} ${on && pressed ? "ck-press" : ""}`}>{r}</div>
                {LEVELS.map((l, j) => <div key={l} className={`ck-fgrid-c ${on ? "ck-on" : ""}`}><span className="ck-blur">{filler(idx + j)}</span></div>)}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
