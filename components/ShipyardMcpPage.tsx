import React, { useState } from 'react';
import { useIsMobile } from '../hooks/useIsMobile';
import { MoreGuides } from './Guides';
import { Code, Step } from './McpSetupPage';

const REPO = 'https://github.com/pushthev1be/Master-deployment-MCP';

type Client = 'claude-code' | 'json' | 'codex';
const CLIENTS: { id: Client; label: string }[] = [
  { id: 'claude-code', label: 'Claude Code' },
  { id: 'json', label: 'Claude Desktop / Cursor' },
  { id: 'codex', label: 'Codex CLI' },
];

const CONFIG: Record<Client, { where: string; code: string; note: string }> = {
  'claude-code': {
    where: 'Run in any terminal, with your own path and only the tokens you need:',
    code: `claude mcp add shipyard --scope user \\
  -e GITHUB_TOKEN=github_pat_... \\
  -e VERCEL_TOKEN=... \\
  -e STRIPE_API_KEY=rk_test_... \\
  -- node /home/you/Master-deployment-MCP/dist/index.js`,
    note: 'Start Claude Code and type /mcp to check that "shipyard" is connected.',
  },
  json: {
    where: 'Claude Desktop: Settings → Developer → Edit Config. Cursor: Settings → MCP. Add:',
    code: `{
  "mcpServers": {
    "shipyard": {
      "command": "node",
      "args": ["/home/you/Master-deployment-MCP/dist/index.js"],
      "env": {
        "GITHUB_TOKEN": "github_pat_...",
        "VERCEL_TOKEN": "...",
        "STRIPE_API_KEY": "rk_test_..."
      }
    }
  }
}`,
    note: 'Fully quit and reopen the app (Claude Desktop keeps running in the system tray).',
  },
  codex: {
    where: 'Edit ~/.codex/config.toml (Windows: %USERPROFILE%\\.codex\\config.toml):',
    code: `[mcp_servers.shipyard]
command = "node"
args = ["/home/you/Master-deployment-MCP/dist/index.js"]
env = { GITHUB_TOKEN = "github_pat_...", VERCEL_TOKEN = "...", STRIPE_API_KEY = "rk_test_..." }`,
    note: 'Restart Codex. /mcp lists connected servers.',
  },
};

const KINDS: [string, string, string][] = [
  ['auto', '#64748b', 'Runs by itself: checks the repo, sets env vars, waits for builds, waits for HTTPS to come up.'],
  ['approval', '#d97706', 'Shows exactly what it will change, then waits for your yes: creating projects, deploying, writing DNS, creating webhooks, starting builds, releasing to Play.'],
  ['handoff', '#7c3aed', 'Steps only you should do, or that no API allows: creating store app records, the first Play upload, buying a domain, submitting for review. You say "done" and it checks your work.'],
];

const WIRING: [string, string][] = [
  ['DNS matches the host', 'Pick Vercel or Render and it writes the right Hostinger record for that host, then waits until HTTPS answers.'],
  ['Secrets skip the chat', 'The Stripe webhook\'s signing secret goes straight into the host\'s env vars and never shows up in a response. Your own secrets can be read from the server\'s environment too.'],
  ['iOS builds from Windows', 'Codemagic builds, signs and uploads to App Store Connect on its Macs. Then the plan waits for Apple and hands the build to TestFlight.'],
  ['Failed builds can be retried', 'If a deploy or build fails, its start step resets, so you fix the problem and approve a fresh one.'],
];

const PROVIDERS: [string, string, string][] = [
  ['GitHub', 'GITHUB_TOKEN', 'Fine-grained, deployed repos only, read'],
  ['Vercel', 'VERCEL_TOKEN', 'Scoped to one team'],
  ['Render', 'RENDER_API_KEY', 'Pin a workspace with RENDER_OWNER_ID'],
  ['Hostinger', 'HOSTINGER_API_TOKEN', 'Domain list and DNS'],
  ['Stripe', 'STRIPE_API_KEY', 'Restricted key, Webhook Endpoints only; start with test mode'],
  ['App Store Connect', 'ASC_KEY_ID, ASC_ISSUER_ID, ASC_PRIVATE_KEY_PATH', 'App Manager API key'],
  ['Google Play', 'GOOGLE_PLAY_SERVICE_ACCOUNT_PATH', 'Service account invited for one app'],
  ['Codemagic', 'CODEMAGIC_API_TOKEN', 'No scopes: it follows your team role'],
  ['xtool', 'XTOOL_COMMAND (optional)', 'Local iOS builds on Linux, macOS or WSL'],
];

const ASK = [
  'Check shipyard status: which platforms are connected?',
  'Deploy me/my-app to Vercel at app.example.com with a Stripe checkout webhook.',
  'Build the iOS app on Codemagic and give it to the Internal TestFlight group.',
  'Show the plan. What is waiting on me?',
];

const TOOLS = ['shipyard_status', 'shipyard_plan_deploy', 'shipyard_advance', 'shipyard_apply_step', 'shipyard_complete_handoff', 'shipyard_get_plan', 'shipyard_verify'];

const label: React.CSSProperties = { fontSize: 10, fontWeight: 800, letterSpacing: '0.45em', textTransform: 'uppercase', color: '#16a34a', marginBottom: 12 };
const h2: React.CSSProperties = { fontFamily: "'Space Grotesk', sans-serif", fontSize: 'clamp(26px,3.4vw,36px)', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.1, marginBottom: 14 };
const body: React.CSSProperties = { fontSize: 13, color: '#444', lineHeight: 1.75 };
const inline: React.CSSProperties = { background: '#f4f4f4', padding: '1px 6px', fontSize: 12 };
const link: React.CSSProperties = { color: '#16a34a', fontWeight: 700 };

const ShipyardMcpPage: React.FC = () => {
  const isMobile = useIsMobile();
  const [client, setClient] = useState<Client>('claude-code');
  const cfg = CONFIG[client];
  const row = (cols: string): React.CSSProperties => ({ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : cols, gap: isMobile ? 4 : 20, padding: '14px 0', borderTop: '1px solid #eee' });

  return (
    <main style={{ padding: isMobile ? '104px 20px 80px' : '128px 48px 112px', minHeight: '70vh' }}>
      <div style={{ maxWidth: 880, margin: '0 auto' }}>
        <a href="/guides/" style={{ fontSize: 10, fontWeight: 800, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#999' }}>← Guides</a>

        <header style={{ padding: '28px 0 28px', borderBottom: '1px solid #e8e8e8', marginBottom: 12 }}>
          <div style={label}>Open source · MCP server</div>
          <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 'clamp(38px,6vw,64px)', fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1 }}>Shipyard: one plan, every platform</h1>
          <p style={{ ...body, marginTop: 18, maxWidth: 680 }}>
            Shipping an app means jumping between GitHub, a host, DNS, Stripe and two app stores, then copying URLs and secrets from one dashboard to the next.
            Shipyard turns "deploy my app" into one plan your AI assistant runs step by step. It does the API work itself, <b>asks before it changes anything</b>,
            and hands you the steps only a person should do.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 20 }}>
            <a href={REPO} target="_blank" rel="noopener noreferrer" className="pill active">GitHub ↗</a>
            <span className="pill static">MIT licence</span>
            <span className="pill static">Prototype</span>
          </div>
        </header>

        <figure style={{ margin: '24px 0 8px' }}>
          <img src="/shipyard-mcp/pipeline.svg" alt="The shipyard pipeline: your app spec goes to the shipyard MCP server, which runs a web lane (GitHub, Vercel or Render, Hostinger DNS, Stripe, live check), an iOS lane (xtool or Codemagic, App Store Connect, your review submission) and an Android lane (Play Console, a local or Codemagic build, Google Play)" style={{ width: '100%', display: 'block', border: '1px solid #e8e8e8' }} />
        </figure>

        <section style={{ padding: '36px 0', borderBottom: '1px solid #e8e8e8' }}>
          <div style={label}>How a plan runs</div>
          <h2 style={h2}>Every step has one of three kinds</h2>
          {KINDS.map(([kind, color, text]) => (
            <div key={kind} style={row('160px 1fr')}>
              <div><span style={{ display: 'inline-block', padding: '3px 12px', borderRadius: 999, background: color, color: '#fff', fontSize: 11, fontWeight: 800 }}>{kind}</span></div>
              <div style={body}>{text}</div>
            </div>
          ))}
          <p style={{ ...body, marginTop: 14 }}>
            Sign-ups, payments, identity checks and store submissions are never automated. They stay with you by design.
          </p>
        </section>

        <section style={{ padding: '36px 0', borderBottom: '1px solid #e8e8e8' }}>
          <div style={label}>The glue</div>
          <h2 style={h2}>What it wires together for you</h2>
          {WIRING.map(([q, a]) => (
            <div key={q} style={row('260px 1fr')}>
              <div style={{ fontSize: 12, fontWeight: 800 }}>{q}</div>
              <div style={body}>{a}</div>
            </div>
          ))}
        </section>

        <section style={{ padding: '36px 0 12px', borderBottom: '1px solid #e8e8e8' }}>
          <div style={label}>Setup</div>
          <h2 style={h2}>Three steps</h2>

          <Step n={1} title="Get Node.js 20+ and build it">
            <p>Get <a href="https://nodejs.org" target="_blank" rel="noopener noreferrer" style={link}>Node.js</a> 20 or newer, then:</p>
            <Code title="Terminal" code={`git clone ${REPO}.git\ncd Master-deployment-MCP\nnpm install && npm run build`} />
          </Step>

          <Step n={2} title="Make tokens for the platforms you use">
            <p>Connect only what you deploy to, with the narrowest token each one offers:</p>
            {PROVIDERS.map(([name, env, scope]) => (
              <div key={name} style={{ ...row('150px 1fr 1fr'), padding: '10px 0', fontSize: 12 }}>
                <div style={{ fontWeight: 800 }}>{name}</div>
                <div style={{ fontFamily: 'var(--mono)', wordBreak: 'break-word' }}>{env}</div>
                <div style={{ color: '#555' }}>{scope}</div>
              </div>
            ))}
          </Step>

          <Step n={3} title="Add it to your AI app">
            <div role="tablist" style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '6px 0 4px' }}>
              {CLIENTS.map(c => (
                <button key={c.id} role="tab" aria-selected={client === c.id} className={`pill${client === c.id ? ' active' : ''}`} onClick={() => setClient(c.id)}>{c.label}</button>
              ))}
            </div>
            <p style={{ marginTop: 10 }}>{cfg.where}</p>
            <Code title={CLIENTS.find(c => c.id === client)!.label} code={cfg.code} />
            <p>{cfg.note}</p>
            <p>
              In Claude Code, also put <span style={inline}>mcp__shipyard__shipyard_apply_step</span> under <span style={inline}>"ask"</span> in your permissions,
              so the app checks with you before each change even if the AI says yes too early.
            </p>
          </Step>
        </section>

        <section style={{ padding: '36px 0', borderBottom: '1px solid #e8e8e8' }}>
          <div style={label}>Try it</div>
          <h2 style={h2}>Things to ask</h2>
          <ul style={{ ...body, margin: '0 0 0 18px' }}>
            {ASK.map(a => <li key={a} style={{ marginBottom: 6 }}>{a}</li>)}
          </ul>
        </section>

        <section style={{ padding: '36px 0 0' }}>
          <div style={label}>Reference</div>
          <h2 style={h2}>The 7 tools</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {TOOLS.map(n => <span key={n} style={{ ...inline, fontFamily: 'var(--mono)' }}>{n}</span>)}
          </div>
          <p style={{ ...body, marginTop: 18 }}>
            <b>Status:</b> a working prototype. It builds and passes its offline tests in CI, and every API call was checked against each platform's docs,
            but it hasn't run against real accounts yet. Start with a test-mode Stripe key and a throwaway project.
            Plans are kept in memory, so restarting the server clears them.
          </p>
          <p style={{ ...body, marginTop: 10 }}>
            Source, the contributing guide and issues are on <a href={REPO} target="_blank" rel="noopener noreferrer" style={link}>GitHub</a>. New platforms are welcome.
            Not affiliated with any of the platforms named here.
          </p>
        </section>
        <MoreGuides current="shipyard" />
      </div>
    </main>
  );
};

export default ShipyardMcpPage;
