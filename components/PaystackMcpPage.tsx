import React, { useState } from 'react';
import { useIsMobile } from '../hooks/useIsMobile';
import { MoreGuides } from './Guides';
import { Code, Step } from './McpSetupPage';

const REPO = 'https://github.com/pushthev1be/paystack-readonly-mcp';
const NPM = 'https://www.npmjs.com/package/paystack-readonly-mcp';

type Client = 'claude-code' | 'json' | 'codex';
const CLIENTS: { id: Client; label: string }[] = [
  { id: 'claude-code', label: 'Claude Code' },
  { id: 'json', label: 'Claude Desktop / Cursor' },
  { id: 'codex', label: 'Codex CLI' },
];

const CONFIG: Record<Client, { where: string; code: string; note: string }> = {
  'claude-code': {
    where: 'Run in any terminal (use your own path to the key file):',
    code: `claude mcp add paystack --scope user \\
  -e PAYSTACK_KEY_FILE=/home/you/.paystack/live_key \\
  -- npx -y paystack-readonly-mcp`,
    note: 'Start Claude Code and type /mcp to check that "paystack" is connected.',
  },
  json: {
    where: 'Claude Desktop: Settings → Developer → Edit Config. Cursor: Settings → MCP. Add:',
    code: `{
  "mcpServers": {
    "paystack": {
      "command": "npx",
      "args": ["-y", "paystack-readonly-mcp"],
      "env": { "PAYSTACK_KEY_FILE": "/home/you/.paystack/live_key" }
    }
  }
}`,
    note: 'Fully quit and reopen the app (Claude Desktop keeps running in the system tray).',
  },
  codex: {
    where: 'Edit ~/.codex/config.toml (Windows: %USERPROFILE%\\.codex\\config.toml):',
    code: `[mcp_servers.paystack]
command = "npx"
args = ["-y", "paystack-readonly-mcp"]
env = { PAYSTACK_KEY_FILE = "/home/you/.paystack/live_key" }`,
    note: 'Restart Codex. /mcp lists connected servers.',
  },
};

const TOOLS: [string, string[]][] = [
  ['Transactions', ['list_transactions', 'get_transaction', 'verify_transaction', 'transaction_timeline', 'transaction_totals']],
  ['Customers', ['list_customers', 'get_customer']],
  ['Subscriptions', ['list_plans', 'get_plan', 'list_subscriptions', 'get_subscription']],
  ['Money', ['get_balance', 'balance_ledger', 'list_settlements', 'settlement_transactions']],
  ['Problems', ['list_refunds', 'get_refund', 'list_disputes', 'get_dispute']],
];

const ASK = [
  'Did the payment with reference ord_4817 go through? If not, show me the checkout timeline.',
  'Which subscriptions failed to renew this month, and who are the customers?',
  'What did we settle to the bank this week, and which transactions were in it?',
  'Are there any open disputes waiting on me?',
];

const SAFETY: [string, string][] = [
  ['A fixed list of 19 read endpoints', 'There is no generic "make any request" tool. It cannot charge, refund, transfer, create or cancel anything, whatever the AI asks for.'],
  ['"Read" is checked, not assumed', 'Some Paystack GET endpoints change things (pausing a bulk charge is a GET). Those are not on the list.'],
  ['Card codes are masked', 'With your secret key, a card authorization code can charge that card again. Every response replaces it with [redacted]. Last4, bank and card type still show.'],
  ['The key stays home', 'It runs on your computer and only ever sends your key to api.paystack.co. It never appears in a response or an error.'],
  ['You always know which account', 'Every tool says [Paystack live, read-only] or [Paystack test, read-only].'],
];

const label: React.CSSProperties = { fontSize: 10, fontWeight: 800, letterSpacing: '0.45em', textTransform: 'uppercase', color: '#16a34a', marginBottom: 12 };
const h2: React.CSSProperties = { fontFamily: "'Space Grotesk', sans-serif", fontSize: 'clamp(26px,3.4vw,36px)', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.1, marginBottom: 14 };
const body: React.CSSProperties = { fontSize: 13, color: '#444', lineHeight: 1.75 };
const inline: React.CSSProperties = { background: '#f4f4f4', padding: '1px 6px', fontSize: 12 };
const link: React.CSSProperties = { color: '#16a34a', fontWeight: 700 };

const PaystackMcpPage: React.FC = () => {
  const isMobile = useIsMobile();
  const [client, setClient] = useState<Client>('claude-code');
  const cfg = CONFIG[client];

  return (
    <main style={{ padding: isMobile ? '104px 20px 80px' : '128px 48px 112px', minHeight: '70vh' }}>
      <div style={{ maxWidth: 880, margin: '0 auto' }}>
        <a href="/guides/" style={{ fontSize: 10, fontWeight: 800, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#999' }}>← Guides</a>

        <header style={{ padding: '28px 0 28px', borderBottom: '1px solid #e8e8e8', marginBottom: 12 }}>
          <div style={label}>Open source · MCP server</div>
          <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 'clamp(38px,6vw,64px)', fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1 }}>Paystack, read-only</h1>
          <p style={{ ...body, marginTop: 18, maxWidth: 680 }}>
            Ask Claude, Cursor or Codex about your <b>live</b> Paystack account: did this payment go through, why didn't that subscription renew, what landed in the bank this week.
            Paystack's own MCP server only takes test keys, because it can also refund and send money. This one can read your live data and can't do anything else.
            I built it to support customers for Renbite, a restaurant app that bills Nigerian restaurants through Paystack.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 20 }}>
            <a href={REPO} target="_blank" rel="noopener noreferrer" className="pill active">GitHub ↗</a>
            <a href={NPM} target="_blank" rel="noopener noreferrer" className="pill">npm ↗</a>
            <span className="pill static">MIT licence</span>
          </div>
        </header>

        <figure style={{ margin: '24px 0 8px' }}>
          <img src="/paystack-mcp/card.svg" alt="A terminal: verify_transaction returns status success with the card code redacted; asking for a refund is refused because there is no refund tool" style={{ width: '100%', display: 'block', border: '1px solid #1f1f1f' }} />
        </figure>

        <section style={{ padding: '36px 0', borderBottom: '1px solid #e8e8e8' }}>
          <div style={label}>Why it's safe on a live key</div>
          <h2 style={h2}>It can look. It can't touch.</h2>
          {SAFETY.map(([q, a]) => (
            <div key={q} style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '260px 1fr', gap: isMobile ? 4 : 20, padding: '14px 0', borderTop: '1px solid #eee' }}>
              <div style={{ fontSize: 12, fontWeight: 800 }}>{q}</div>
              <div style={body}>{a}</div>
            </div>
          ))}
          <p style={{ ...body, marginTop: 14 }}>Refunds, cancellations and payouts stay in your Paystack dashboard, where you approve them yourself.</p>
        </section>

        <section style={{ padding: '36px 0 12px', borderBottom: '1px solid #e8e8e8' }}>
          <div style={label}>Setup</div>
          <h2 style={h2}>Three steps</h2>

          <Step n={1} title="Have Node.js 20+ and your secret key">
            <p>Get <a href="https://nodejs.org" target="_blank" rel="noopener noreferrer" style={link}>Node.js</a> 20 or newer. Your secret key is in the Paystack dashboard under <b>Settings → API Keys &amp; Webhooks</b>. Use the test key first if you want to try it safely.</p>
          </Step>

          <Step n={2} title="Put the key in its own file">
            <p>A file that holds only the key, outside any git repo, keeps it out of your AI app's config:</p>
            <Code title="macOS / Linux" code={'mkdir -p ~/.paystack && nano ~/.paystack/live_key   # paste sk_live_..., save'} />
            <Code title="Windows · PowerShell" code={'mkdir $HOME\\.paystack; notepad $HOME\\.paystack\\live_key   # paste sk_live_..., save'} />
            <p>Or skip the file and set <span style={inline}>PAYSTACK_SECRET_KEY</span> instead of <span style={inline}>PAYSTACK_KEY_FILE</span>.</p>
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
          <h2 style={h2}>The 19 tools</h2>
          {TOOLS.map(([group, names]) => (
            <div key={group} style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '160px 1fr', gap: isMobile ? 6 : 20, padding: '14px 0', borderTop: '1px solid #eee' }}>
              <div style={{ fontSize: 12, fontWeight: 800 }}>{group}</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {names.map(n => <span key={n} style={{ ...inline, fontFamily: 'var(--mono)' }}>{n}</span>)}
              </div>
            </div>
          ))}
          <p style={{ ...body, marginTop: 14 }}>
            Amounts come back in kobo (₦1 = 100). Responses include customer names and emails, so only use it with an AI account you trust with that.
            Source, tests and issues are on <a href={REPO} target="_blank" rel="noopener noreferrer" style={link}>GitHub</a>. Not affiliated with Paystack.
          </p>
        </section>
        <MoreGuides current="paystack" />
      </div>
    </main>
  );
};

export default PaystackMcpPage;
