import React from 'react';
import { Code } from './McpSetupPage';

/** Pieces shared by the two listings: AI Skills and MCP Servers. */

export const Search: React.FC<{ value: string; onChange: (v: string) => void; label: string }> = ({ value, onChange, label }) => (
  <div className="dir-search">
    <i className="fas fa-search" aria-hidden="true"></i>
    <input type="search" value={value} onChange={e => onChange(e.target.value)} placeholder={label} aria-label={label} />
  </div>
);

/** Filters down the side, each with a count. They are links, so a filtered list can be shared. */
export const Filters: React.FC<{ label: string; items: { id: string; label: string; count: number }[]; active: string }> = ({ label, items, active }) => (
  <nav className="dir-filters" aria-label={label}>
    {items.map(f => (
      <a key={f.id} href={`#${f.id}`} aria-current={f.id === active ? 'true' : undefined}>{f.label}<span>{f.count}</span></a>
    ))}
  </nav>
);

export const Crumbs: React.FC<{ home: string; group?: { id: string; label: string }; name: string }> = ({ home, group, name }) => (
  <nav className="dir-crumbs" aria-label="Breadcrumb">
    <a href="#all">{home}</a><i aria-hidden="true">/</i>
    {group && <><a href={`#${group.id}`}>{group.label}</a><i aria-hidden="true">/</i></>}
    <span aria-current="page">{name}</span>
  </nav>
);

/** The facts panel beside a listing. */
export const Facts: React.FC<{ rows: [string, React.ReactNode][]; children?: React.ReactNode }> = ({ rows, children }) => (
  <aside className="dir-facts" aria-label="Details">
    {children}
    <dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
  </aside>
);

export const Tabs: React.FC<{ label: string; items: string[]; active: number; onPick: (i: number) => void }> = ({ label, items, active, onPick }) => (
  <div className="dir-tabs" role="group" aria-label={label}>
    {items.map((t, i) => <button key={t} type="button" aria-pressed={i === active} onClick={() => onPick(i)}>{t}</button>)}
  </div>
);

/** One install command at a time, picked by client or system. */
export const Install: React.FC<{ options: { label: string; code: string; note?: React.ReactNode }[] }> = ({ options }) => {
  const [pick, setPick] = React.useState(0);
  const o = options[pick];
  return (
    <div>
      {options.length > 1 && (
        <div className="dir-picks" role="group" aria-label="Install with">
          {options.map((x, i) => <button key={x.label} type="button" className={`pill${i === pick ? ' active' : ''}`} aria-pressed={i === pick} onClick={() => setPick(i)}>{x.label}</button>)}
        </div>
      )}
      <Code key={o.label} title={o.label} code={o.code} />
      {o.note && <p className="dir-note">{o.note}</p>}
    </div>
  );
};
