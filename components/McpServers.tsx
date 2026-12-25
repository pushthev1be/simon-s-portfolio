import React, { useEffect, useState } from 'react';
import SectionHead from './SectionHead';
import { Crumbs, Facts, Filters, Install, Search, Tabs } from './Directory';
import { useHash } from '../hooks/useHash';
import { MCP_SERVERS, McpServer } from '../mcpServers';

const CATEGORIES = [...new Set(MCP_SERVERS.flatMap(s => s.categories))].map(label => ({ id: label.toLowerCase().replace(/[^a-z]+/g, '-'), label }));
const has = (s: McpServer, id: string) => s.categories.some(c => CATEGORIES.find(x => x.label === c)?.id === id);
const count = (s: McpServer) => s.tools.reduce((n, g) => n + g.items.length, 0);

const Badges: React.FC<{ s: McpServer }> = ({ s }) => (
  <ul className="mcp-badges">{s.badges.map(b => <li key={b}><i className="fas fa-check" aria-hidden="true"></i>{b}</li>)}</ul>
);

const Card: React.FC<{ s: McpServer }> = ({ s }) => (
  <a href={`#${s.id}`} className="mcp-card">
    <div className="mcp-top">
      <span className="mcp-icon" aria-hidden="true"><i className={`fas ${s.icon}`}></i></span>
      <div><h2>{s.name}</h2><span className="mcp-by">pushthev1be</span></div>
    </div>
    <Badges s={s} />
    <p>{s.blurb}</p>
    <div className="mcp-foot"><span>{count(s)} tools</span><span>{s.language}</span><span>MIT</span>{s.status && <span>{s.status}</span>}</div>
  </a>
);

const Detail: React.FC<{ s: McpServer }> = ({ s }) => {
  const [tab, setTab] = useState(0);
  return (
    <>
      <Crumbs home="MCP Servers" name={s.name} />
      <div className="mcp-top big">
        <span className="mcp-icon" aria-hidden="true"><i className={`fas ${s.icon}`}></i></span>
        <div><h1>{s.name}</h1><span className="mcp-by">by <a href="https://github.com/pushthev1be" target="_blank" rel="noopener noreferrer">pushthev1be</a></span></div>
      </div>
      <Tabs label={`${s.name} sections`} items={['Overview', `Tools (${count(s)})`, 'Install']} active={tab} onPick={setTab} />
      <div className="dir-detail">
        <div className="dir-body">
          {tab === 0 && (
            <>
              <p className="dir-lead">{s.blurb}</p>
              <Badges s={s} />
              <h2>What makes it different</h2>
              <ul className="skill-points">{s.points.map(p => <li key={p}>{p}</li>)}</ul>
              <h2>Things to ask</h2>
              <ul className="mcp-asks">{s.asks.map(a => <li key={a}>{a}</li>)}</ul>
            </>
          )}
          {tab === 1 && s.tools.map(g => (
            <section key={g.area} className="mcp-tools">
              <h2>{g.area}</h2>
              <dl>{g.items.map(([name, what]) => <div key={name}><dt>{name}</dt><dd>{what}</dd></div>)}</dl>
            </section>
          ))}
          {tab === 2 && (
            <>
              <h2>Before you start</h2>
              <ul className="skill-points">{s.needs.map(n => <li key={n}>{n}</li>)}</ul>
              <h2>Add it</h2>
              <Install options={s.install} />
            </>
          )}
        </div>
        <Facts rows={[['Licence', 'MIT'], ['Language', s.language], ['Runs', s.runs], ['Access', s.access], ['Works with', s.clients], ...(s.status ? [['Status', s.status] as [string, string]] : [])]}>
          {tab !== 2 && <button type="button" className="dir-go" onClick={() => setTab(2)}><i className="fas fa-download" aria-hidden="true"></i> Install</button>}
          <a className="dir-go alt" href={s.repo} target="_blank" rel="noopener noreferrer">Source on GitHub ↗</a>
          <a className="dir-go alt" href={s.guide}>Full guide →</a>
        </Facts>
      </div>
    </>
  );
};

/** MCP servers I built, listed the way an MCP directory does: filters and search, a card each, then a page of its own. */
const McpServers: React.FC = () => {
  const hash = useHash();
  const [q, setQ] = useState('');
  const open = MCP_SERVERS.find(s => s.id === hash);
  useEffect(() => { window.scrollTo(0, 0); }, [open?.id]);

  if (open) return <section className="sec"><div className="wrap"><Detail key={open.id} s={open} /></div></section>;

  const cat = CATEGORIES.some(c => c.id === hash) ? hash : 'all';
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = MCP_SERVERS.filter(s => {
    const text = [s.name, s.blurb, ...s.categories, ...s.tools.flatMap(g => g.items.map(i => i[0]))].join(' ').toLowerCase();
    return (cat === 'all' || has(s, cat)) && words.every(w => text.includes(w));
  });
  return (
    <section className="sec">
      <div className="wrap">
        <SectionHead eyebrow="MCP servers" title="MCP servers I built" intro="An MCP server gives an AI assistant like Claude, Cursor or Codex new tools to work with. These are open source and run on your own computer." />
        <Search value={q} onChange={setQ} label="Search servers and tools" />
        <div className="dir-layout">
          <Filters label="Categories" active={cat} items={[{ id: 'all', label: 'All servers', count: MCP_SERVERS.length }, ...CATEGORIES.map(c => ({ ...c, count: MCP_SERVERS.filter(s => has(s, c.id)).length }))]} />
          <div>
            <p className="dir-count" role="status">{shown.length} {shown.length === 1 ? 'server' : 'servers'}</p>
            <div className="mcp-grid">{shown.map(s => <Card key={s.id} s={s} />)}</div>
            {!shown.length && <p className="dir-empty">No server matches that. <a href="#all" onClick={() => setQ('')} className="text-link">Show all</a></p>}
          </div>
        </div>
        <p className="skill-end">Setting up Blender or Roblox Studio with an AI agent instead? <a href="/mcp-setup/" className="text-link">Read the setup guide →</a></p>
      </div>
    </section>
  );
};

export default McpServers;
