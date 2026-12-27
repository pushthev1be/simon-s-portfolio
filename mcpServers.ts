/** MCP servers I built and published. Tool names and descriptions follow each server's own source. */
export interface McpServer {
  id: string; name: string; icon: string; blurb: string; categories: string[]; badges: string[]; points: string[]; asks: string[];
  tools: { area: string; items: [string, string][] }[];
  needs: string[]; install: { label: string; code: string; note?: string }[];
  language: string; runs: string; access: string; clients: string; status?: string; repo: string; guide: string;
}

export const MCP_SERVERS: McpServer[] = [
  {
    id: 'paystack', name: 'Paystack Read-Only', icon: 'fa-receipt',
    blurb: 'Lets an AI assistant look up live Paystack payments, subscriptions and settlements, with no way to move money.',
    categories: ['Payments', 'Developer Tools'], badges: ['Read-only', 'Runs locally', 'Works with live keys'],
    points: [
      'A fixed list of 19 read endpoints. It cannot charge, refund, transfer or cancel anything.',
      'Codes that could charge a saved card are masked in every response.',
      'Your key is only ever sent to Paystack, and never appears in a reply or an error.',
    ],
    asks: ['Did the payment with this reference go through?', 'Why didn’t this subscription renew?', 'What did we settle to the bank this week?'],
    tools: [
      { area: 'Transactions', items: [
        ['list_transactions', 'List transactions, newest first.'], ['get_transaction', 'One transaction by its numeric id.'],
        ['verify_transaction', 'Look up a transaction by its reference and see whether it succeeded.'],
        ['transaction_timeline', 'Step-by-step log of what the customer did at checkout.'], ['transaction_totals', 'Total volume and count in a date range.'],
      ] },
      { area: 'Customers', items: [['list_customers', 'List customers.'], ['get_customer', 'One customer by email or code, with subscriptions and saved cards (codes masked).']] },
      { area: 'Subscriptions', items: [
        ['list_plans', 'List subscription plans.'], ['get_plan', 'One plan by id or code, with its subscriptions.'],
        ['list_subscriptions', 'List subscriptions, optionally for one plan or customer.'], ['get_subscription', 'One subscription: status, next payment date, invoices.'],
      ] },
      { area: 'Money', items: [
        ['get_balance', 'Current balance per currency.'], ['balance_ledger', 'History of balance changes.'],
        ['list_settlements', 'Payouts from Paystack to the bank account.'], ['settlement_transactions', 'Transactions included in one settlement.'],
      ] },
      { area: 'Problems', items: [
        ['list_refunds', 'List refunds. It cannot create one.'], ['get_refund', 'One refund by id.'], ['list_disputes', 'List chargebacks and disputes.'], ['get_dispute', 'One dispute by id.'],
      ] },
    ],
    needs: ['Node.js 20 or newer', 'Your Paystack secret key saved in a file that holds only the key, outside any git repo', 'Replies include customer names and emails, so use an AI account you trust with that'],
    install: [
      { label: 'Claude Code', code: 'claude mcp add paystack --scope user \\\n  -e PAYSTACK_KEY_FILE=/home/you/.paystack/live_key \\\n  -- npx -y github:pushthev1be/paystack-readonly-mcp', note: 'Change the path to your own key file, then type /mcp in Claude Code to check it is connected.' },
      { label: 'Claude Desktop / Cursor', code: '{\n  "mcpServers": {\n    "paystack": {\n      "command": "npx",\n      "args": ["-y", "github:pushthev1be/paystack-readonly-mcp"],\n      "env": { "PAYSTACK_KEY_FILE": "/home/you/.paystack/live_key" }\n    }\n  }\n}', note: 'Add this to the app’s MCP config, then fully quit and reopen it.' },
      { label: 'Codex', code: '[mcp_servers.paystack]\ncommand = "npx"\nargs = ["-y", "github:pushthev1be/paystack-readonly-mcp"]\nenv = { PAYSTACK_KEY_FILE = "/home/you/.paystack/live_key" }', note: 'Add this to ~/.codex/config.toml, then restart Codex.' },
    ],
    language: 'JavaScript', runs: 'On your computer', access: 'Read-only', clients: 'Claude, Cursor, Codex',
    repo: 'https://github.com/pushthev1be/paystack-readonly-mcp', guide: '/paystack-mcp/',
  },
  {
    id: 'shipyard', name: 'Shipyard', icon: 'fa-ship',
    blurb: 'Turns "deploy my app" into one plan across GitHub, Vercel or Render, DNS, Stripe and both app stores, and runs it step by step.',
    categories: ['Deployment', 'Developer Tools'], badges: ['Asks before changes', 'Runs locally', '9 providers'],
    points: [
      'Every step is automatic, needs your approval, or is handed to you.',
      'The deploy URL, DNS record and Stripe webhook are wired together for you.',
      'The webhook’s signing secret goes straight to the host and never through the chat.',
    ],
    asks: ['Which platforms are connected?', 'Deploy me/my-app to Vercel at app.example.com with a Stripe webhook.', 'Show the plan. What is waiting on me?'],
    tools: [
      { area: 'Plan', items: [
        ['shipyard_status', 'Which providers are connected, whether each credential works, and how to connect the rest.'],
        ['shipyard_plan_deploy', 'Build the ordered plan for an app. Changes nothing.'], ['shipyard_get_plan', 'Show every step with its kind, status and latest result.'],
      ] },
      { area: 'Run', items: [
        ['shipyard_advance', 'Run every automatic step that is ready, and list what waits on you.'],
        ['shipyard_apply_step', 'Run one step. Approval steps only preview until you confirm.'],
        ['shipyard_complete_handoff', 'Report a step you did yourself. It checks the result where it can.'],
      ] },
      { area: 'Check', items: [['shipyard_verify', 'Check that the live app answers and the Stripe webhook is enabled.']] },
    ],
    needs: ['Node.js and git', 'Access tokens for only the providers you use, with the narrowest access they offer', 'Start with a Stripe test key'],
    install: [
      { label: '1. Get and build it', code: 'git clone https://github.com/pushthev1be/shipyard-MCP.git\ncd shipyard-MCP\nnpm install\nnpm run build' },
      { label: '2. Add to Claude Code', code: 'claude mcp add shipyard --scope user \\\n  -e GITHUB_TOKEN=github_pat_... \\\n  -e VERCEL_TOKEN=... \\\n  -e STRIPE_API_KEY=rk_test_... \\\n  -- node /home/you/shipyard-MCP/dist/index.js', note: 'Use your own path and only the tokens you need. The full guide covers Cursor, Codex and every provider.' },
    ],
    language: 'TypeScript', runs: 'On your computer', access: 'Makes changes after you approve', clients: 'Claude, Cursor, Codex', status: 'Prototype',
    repo: 'https://github.com/pushthev1be/shipyard-MCP', guide: '/shipyard-mcp/',
  },
  {
    id: 'devbrain', name: 'DevBrain', icon: 'fa-brain',
    blurb: 'Long-term memory for a coding agent. It saves what broke and why, then reads it back before the next task.',
    categories: ['Knowledge & Memory', 'Developer Tools'], badges: ['Runs locally', 'No account', 'No AI model inside'],
    points: [
      'Finds a past fix from the exact error text.',
      'Looks things up at the start of a session, on your request and when a command fails, without being asked.',
      'Memory is a file on your computer, and secrets are removed before anything is saved.',
    ],
    asks: ['Have we seen this error before?', 'What did we decide about the login flow, and why?', 'Save what we just fixed.'],
    tools: [
      { area: 'Memory', items: [
        ['get_context', 'Ranked history for the task you are starting, and what has not been reviewed yet.'],
        ['search_knowledge', 'Put in the exact error text and get back what fixed it last time.'], ['save_entry', 'Save a fix, decision or lesson: the root cause first, then the fix.'],
      ] },
    ],
    needs: ['Node.js 20 or newer', 'Claude Code'],
    install: [{ label: 'Claude Code', code: '/plugin marketplace add pushthev1be/devbrain\n/plugin install devbrain@devbrain', note: 'Type both inside Claude Code, then restart it.' }],
    language: 'TypeScript', runs: 'On your computer', access: 'Reads and writes its own memory file', clients: 'Claude Code (plugin)',
    repo: 'https://github.com/pushthev1be/devbrain', guide: '/devbrain/',
  },
  {
    id: 'text-me', name: 'Text Me', icon: 'fa-comment-sms',
    blurb: 'Lets Claude text your own phone when something is done or needs you, through the SMS provider you already use or a free Telegram bot.',
    categories: ['Messaging', 'Developer Tools'], badges: ['Only messages you', 'Daily limit', '8 providers'],
    points: [
      'Your number is fixed in the settings and the tool has no "to" field, so it can’t message anyone else.',
      'Works with Twilio, Sent, Telnyx, Plivo, Vonage, Termii, textbee and Telegram. Switching is a settings change.',
      'Runs on your computer with no hosting, or online behind a secret key.',
    ],
    asks: ['Text me when the build finishes.', 'Text me a one-line summary of what you changed.', 'Did that last text get delivered?'],
    tools: [
      { area: 'Messages', items: [
        ['text_me', 'Send a message to your own phone.'],
        ['check_text', 'Check whether it was delivered, or why it failed. Twilio, Sent, Telnyx and Plivo only.'],
      ] },
    ],
    needs: ['Node.js 24.2 or newer', 'An account with one provider. Telegram is free', 'For SMS, many countries make you register as a sender first'],
    install: [
      { label: '1. Get it and pick a provider', code: 'git clone https://github.com/pushthev1be/text-me-mcp.git\ncd text-me-mcp\nnpm install\nnpm run setup', note: 'Setup asks for your provider and keys and saves them to a .env file on your computer.' },
      { label: '2. Add to Claude Code', code: 'claude mcp add text-me --scope user \\\n  -- node /home/you/text-me-mcp/server.js --stdio', note: 'Use your own path. The full guide covers Claude Desktop, Cursor and claude.ai.' },
    ],
    language: 'JavaScript', runs: 'On your computer or online', access: 'Sends messages to you only', clients: 'Claude, Cursor', status: 'Prototype',
    repo: 'https://github.com/pushthev1be/text-me-mcp', guide: 'https://github.com/pushthev1be/text-me-mcp#readme',
  },
];
