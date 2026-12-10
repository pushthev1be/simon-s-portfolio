import React from 'react';
import { useIsMobile } from '../hooks/useIsMobile';
import { MoreGuides } from './Guides';
import { Code, Step } from './McpSetupPage';

const SOURCE = 'https://github.com/pushthev1be/devbrain';
const PLUGIN = 'https://github.com/pushthev1be/Devbrain-memory-Claudeplugin';
const PRIVACY = `${PLUGIN}/blob/main/PRIVACY.md`;

const TOOLS: [string, string][] = [
  ['get_context', 'Starting a non-trivial task: ranked history for it, and what has not been reviewed yet.'],
  ['search_knowledge', 'Before debugging an error: put the exact error text in and get back what fixed it last time.'],
  ['save_entry', 'After fixing, deciding or learning something non-obvious: the root cause first, then the fix.'],
];

const TRIGGERS: [string, string][] = [
  ['Session start', 'A short briefing from what this repository has stored, and the repo is registered the first time.'],
  ['Your request', 'What you ask for is matched against memory before any work starts.'],
  ['A failing command', 'The error is matched against past fixes and handed to the agent unasked.'],
  ['A turn that fixed something', 'The agent is asked to write it down, so the next session has it.'],
];

const COMMANDS: [string, string][] = [
  ['/devbrain:search <error>', 'Search memory yourself. Exact error text works best.'],
  ['/devbrain:backfill', 'Review commits DevBrain has not learned from yet and save what matters.'],
  ['/devbrain:dashboard', 'Everything saved, as a browsable graph on localhost.'],
];

const label: React.CSSProperties = { fontSize: 10, fontWeight: 800, letterSpacing: '0.45em', textTransform: 'uppercase', color: '#16a34a', marginBottom: 12 };
const h2: React.CSSProperties = { fontFamily: "'Space Grotesk', sans-serif", fontSize: 'clamp(26px,3.4vw,36px)', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.1, marginBottom: 14 };
const body: React.CSSProperties = { fontSize: 13, color: '#444', lineHeight: 1.75 };
const inline: React.CSSProperties = { background: '#f4f4f4', padding: '1px 6px', fontSize: 12 };
const link: React.CSSProperties = { color: '#16a34a', fontWeight: 700 };

const DevBrainPage: React.FC = () => {
  const isMobile = useIsMobile();
  const rows = (items: [string, string][], mono: boolean) => items.map(([k, v]) => (
    <div key={k} style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '240px 1fr', gap: isMobile ? 4 : 20, padding: '14px 0', borderTop: '1px solid #eee' }}>
      <div style={mono ? { fontSize: 12, fontFamily: 'var(--mono)' } : { fontSize: 12, fontWeight: 800 }}>{k}</div>
      <div style={body}>{v}</div>
    </div>
  ));

  return (
    <main style={{ padding: isMobile ? '104px 20px 80px' : '128px 48px 112px', minHeight: '70vh' }}>
      <div style={{ maxWidth: 880, margin: '0 auto' }}>
        <a href="/guides/" style={{ fontSize: 10, fontWeight: 800, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#999' }}>← Guides</a>

        <header style={{ padding: '28px 0 28px', borderBottom: '1px solid #e8e8e8', marginBottom: 12 }}>
          <div style={label}>Open source · Claude Code plugin</div>
          <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 'clamp(38px,6vw,64px)', fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1 }}>DevBrain</h1>
          <p style={{ ...body, marginTop: 18, maxWidth: 680 }}>
            Long-term memory for your coding agent. It writes down what it fixes and decides as it works, and reads it back before the next task,
            so the next session already knows what broke before, what was decided, and why. It matches on your wording and on the exact error text.
            There is no model in it and no account to make: memory is a file on your own machine.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 20 }}>
            <a href={SOURCE} target="_blank" rel="noopener noreferrer" className="pill active">Source ↗</a>
            <a href={PLUGIN} target="_blank" rel="noopener noreferrer" className="pill">Plugin ↗</a>
            <span className="pill static">MIT licence</span>
          </div>
        </header>

        <figure style={{ margin: '24px 0 8px' }}>
          <img src="/uploads/devbrain-landing.png" alt="DevBrain landing page: an agent asks about a TS2307 build error and search_knowledge returns the exact fix recorded the week before" style={{ width: '100%', display: 'block', border: '1px solid #1f1f1f' }} />
        </figure>

        <section style={{ padding: '36px 0 12px', borderBottom: '1px solid #e8e8e8' }}>
          <div style={label}>Setup</div>
          <h2 style={h2}>Two commands</h2>

          <Step n={1} title="Add it to Claude Code">
            <p>In Claude Code:</p>
            <Code title="Claude Code" code={'/plugin marketplace add pushthev1be/devbrain\n/plugin install devbrain@devbrain'} />
            <p>You need <a href="https://nodejs.org" target="_blank" rel="noopener noreferrer" style={link}>Node.js</a> 20 or newer. Restart Claude Code once it is installed.</p>
          </Step>

          <Step n={2} title="Start a session in any repository">
            <p>There is no setup step. The first session in a repository registers it with its detected stack, and memory lands in <span style={inline}>~/.devbrain/db.json</span>.</p>
            <p>Installing ends with "2 userConfig options not yet set". Both are optional, and leaving them blank is the normal setup: a MongoDB connection string to share one memory across machines or a team, and a dashboard token to reach the dashboard from another machine.</p>
          </Step>

          <Step n={3} title="Updating">
            <Code title="Claude Code" code={'/plugin update devbrain@devbrain'} />
          </Step>
        </section>

        <section style={{ padding: '36px 0', borderBottom: '1px solid #e8e8e8' }}>
          <div style={label}>How it works</div>
          <h2 style={h2}>Reading memory isn't left to chance</h2>
          <p style={{ ...body, marginBottom: 10 }}>An agent rarely stops to search on its own, so hooks do it at the four moments it pays off:</p>
          {rows(TRIGGERS, false)}
        </section>

        <section style={{ padding: '36px 0', borderBottom: '1px solid #e8e8e8' }}>
          <div style={label}>Reference</div>
          <h2 style={h2}>Three tools, three commands</h2>
          <p style={{ ...body, marginBottom: 10 }}>The agent calls these itself:</p>
          {rows(TOOLS, true)}
          <p style={{ ...body, margin: '22px 0 10px' }}>And you can run these:</p>
          {rows(COMMANDS, true)}
        </section>

        <section style={{ padding: '36px 0 0' }}>
          <div style={label}>Privacy</div>
          <h2 style={h2}>Nothing leaves your machine</h2>
          <p style={body}>
            The plugin runs no model and calls no AI service. Secrets are scrubbed before anything is stored, and nothing is written inside the plugin folder.
            With a MongoDB string set, entries go to your own database instead of the local file. The full statement is in <a href={PRIVACY} target="_blank" rel="noopener noreferrer" style={link}>PRIVACY.md</a>.
          </p>
          <p style={{ ...body, marginTop: 14 }}>
            Without a model it matches on words, not meaning: a request worded very differently from what was saved can be missed. The CLI, built from <a href={SOURCE} target="_blank" rel="noopener noreferrer" style={link}>source</a>, adds search by meaning with a Gemini key and shares the same store.
            Issues and pull requests go to the source repository.
          </p>
        </section>
        <MoreGuides current="devbrain" />
      </div>
    </main>
  );
};

export default DevBrainPage;
