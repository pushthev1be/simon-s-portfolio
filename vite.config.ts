import path from 'path';
import fs from 'fs';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

const SITE = 'https://simonolawuyi.com';

/** Pages that get their own URL so search engines can index them. Each is the app's index.html with its
 *  own title, description and canonical link; the router picks the page from the path. */
const PAGES = [
  {
    path: 'work',
    title: 'Work — AI products & browser games — Simon Olawuyi',
    description: 'Products and games Simon Olawuyi has shipped: Oracle Odds AI, StudyGenius AI, DevBrain, CrossCheck, TuneCity and Naija 5s.',
  },
  {
    path: 'art',
    title: 'Art & Assets — Blender 3D, animation & pixel-art packs — Simon Olawuyi',
    description: 'Blender models, combat animations and VFX for a Roblox game, plus pixel-art sprite packs for game developers on itch.io.',
  },
  {
    path: 'skills',
    title: 'AI Skills — how my AI agent builds, tests and ships — Simon Olawuyi',
    description: 'Playbooks Simon Olawuyi wrote for an AI coding agent, with previews: deploying Flutter apps, games and production sites, Roblox combat animation, itch.io packs, backends, code review, pitch decks and agent memory.',
  },
  {
    path: 'mcp',
    title: 'MCP Servers — Paystack, Shipyard, DevBrain and Text Me — Simon Olawuyi',
    description: 'Open-source MCP servers by Simon Olawuyi for Claude, Cursor and Codex: read-only Paystack lookups, one-plan app deploys, long-term memory for coding agents, and texts to your own phone. Tools, install commands and source.',
  },
  {
    path: 'guides',
    title: 'Guides & Writing — Simon Olawuyi',
    description: 'Step-by-step build guides (Roblox aura emitters, Blender and Roblox Studio MCP setup, GitHub badges) and writing on AI.',
  },
  {
    path: 'hire',
    title: 'Hire me — book a free 30-minute call — Simon Olawuyi',
    description: 'AI products, full-stack web apps and games built for you. Book a free 30-minute call with Simon Olawuyi.',
  },
  {
    path: 'mcp-setup',
    title: 'Blender & Roblox Studio MCP Setup Guide (Claude, Gemini, Codex) — Simon Olawuyi',
    description: 'Step-by-step guide with screenshots to connect Blender and Roblox Studio to Claude Code, Claude Desktop, Gemini CLI and Codex over MCP, plus a copy-paste setup prompt.',
  },
  {
    path: 'aura-emitters',
    title: 'Fire & Lightning Aura Emitters in Roblox — Simon Olawuyi',
    description: 'How the fire and lightning aura particle emitters in my Roblox game are built: placement, settings, code and the rules for auras that read well in a fight, with screenshots.',
  },
  {
    path: 'paystack-mcp',
    title: 'Paystack Read-Only MCP Server (works with live keys) — Simon Olawuyi',
    description: 'Open-source MCP server that lets Claude, Cursor or Codex look up live Paystack transactions, subscriptions, settlements and disputes, with no way to move money. Setup in three steps.',
  },
  {
    path: 'shipyard-mcp',
    title: 'Shipyard: Deploy MCP Server for Vercel, Render, Stripe, App Store & Google Play — Simon Olawuyi',
    description: 'Open-source MCP server that turns "deploy my app" into one plan across GitHub, Vercel or Render, Hostinger DNS, Stripe, Codemagic, App Store Connect and Google Play. It asks before it changes anything.',
  },
  {
    path: 'devbrain',
    title: 'DevBrain: memory plugin for Claude Code — Simon Olawuyi',
    description: 'Open-source Claude Code plugin that gives your coding agent long-term memory: it records what it fixes and decides, and reads it back before the next task. No model, no account; memory stays on your machine.',
  },
  {
    path: 'github-badges',
    title: 'GitHub Achievements Tracker — Simon Olawuyi',
    description: 'My GitHub achievements and what each badge needs, refreshed daily by a small script and GitHub Action.',
  },
  {
    path: 'thoughts',
    title: 'AI Thoughts — Simon Olawuyi',
    description: 'Writing by Simon Olawuyi on AI, ChatGPT vs Claude, and where it is all going.',
  },
];

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function pageCopies() {
  let outDir = 'dist';
  return {
    name: 'page-copies',
    apply: 'build' as const,
    configResolved(c: { build: { outDir: string } }) { outDir = c.build.outDir; },
    closeBundle() {
      const html = fs.readFileSync(path.join(outDir, 'index.html'), 'utf-8');
      for (const p of PAGES) {
        const url = `${SITE}/${p.path}/`;
        const page = html
          .replace(/<title>[^<]*<\/title>/, `<title>${esc(p.title)}</title>`)
          .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(p.description)}`)
          .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(p.title)}`)
          .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(p.description)}`)
          .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`)
          .replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`);
        fs.mkdirSync(path.join(outDir, p.path), { recursive: true });
        fs.writeFileSync(path.join(outDir, p.path, 'index.html'), page);
      }
    },
  };
}

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3001,
        host: '0.0.0.0',
      },
      plugins: [react(), pageCopies()],
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
