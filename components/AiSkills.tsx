import React, { useEffect, useRef, useState } from 'react';
import SectionHead from './SectionHead';
import { Crumbs, Facts, Filters, Install, Search } from './Directory';
import { useHash } from '../hooks/useHash';

type Line = { mark: 'ok' | 'fix' | 'wait'; text: string };
type Run = { say: string; steps: string[]; result: Line[]; reply?: { say: string; result: Line[] }; clip?: string; poster?: string; pixel?: boolean };
type Skill = { id: string; name: string; tag: string; blurb: string; points: string[]; run: Run; link?: { href: string; label: string } };

const SKILLS: Skill[] = [
  {
    id: 'roblox-combat-animation', name: 'Roblox combat animation', tag: 'Blender · Roblox',
    blurb: 'Builds sword swings, gun stances and flips in Blender, and measures them before anyone has to judge by eye.',
    points: ['Moves the whole body, not only the arms', 'Checks feet, reach and loops by numbers', 'Shows a preview before the game is touched'],
    run: {
      say: 'he looks stiff, only his arms move',
      steps: ['Read the lessons from past animations', 'Pose hips, chest, then arms in Blender', 'Measure feet, body and hands', 'Render a preview'],
      result: [{ mark: 'ok', text: 'Body moves with the arms' }, { mark: 'ok', text: 'Feet stay flat on the floor' }],
      clip: '/blender/sword-slashes.mp4', poster: '/blender/sword-slashes.jpg',
    },
  },
  {
    id: 'powerhouse-playtest', name: 'Game playtest & port', tag: 'Roblox Studio',
    blurb: 'Tries a change in a test place first, loads the gear needed to test it, then moves it into the real game with a backup.',
    points: ['Knows the test place from the live game', 'Backs up every script it edits', "Merges around other developers' work"],
    run: {
      say: 'add the new weapons to my bag so i can test them',
      steps: ['Check which place is open', 'Back up the scripts', 'Load the weapons and play', 'Read the console for errors'],
      result: [{ mark: 'ok', text: 'Weapons in the bag, swap works' }, { mark: 'wait', text: 'Not in the live game until you say so' }],
      clip: '/blender/weapon-swap.mp4', poster: '/blender/weapon-swap.jpg',
    },
  },
  {
    id: 'itch-pack-release', name: 'Itch pack release', tag: 'Game assets',
    blurb: 'Turns finished sprites or 3D models into a pack that is ready to upload: zip, cover, labelled GIFs, page text and license.',
    points: ['One folder, ready to upload', 'Opens the zip like a buyer would', 'Catches missing GIFs and placeholder text'],
    run: {
      say: 'make another itch pack like the last one',
      steps: ['Show one finished sample first', 'Build the sprites and GIFs', 'Write the page text', 'Check the zip like a buyer'],
      result: [{ mark: 'ok', text: 'Cover is 630x500' }, { mark: 'ok', text: 'Every GIF on the page exists' }],
      clip: '/uploads/previews/frontier-v2.gif', pixel: true,
    },
  },
  {
    id: 'review-my-session', name: 'Review my session', tag: 'Code review',
    blurb: 'A second pair of eyes on a whole working session. It compares what was claimed with what is true, then ranks the problems.',
    points: ['Reads the session, commits and migrations together', 'Tries to prove its own findings wrong', 'Numbers them, so you can say "fix 1 and 3"'],
    run: {
      say: "review my session and commits, don't assume anything",
      steps: ['Collect commits and unsaved work', 'List every "fixed" and "deployed"', 'Check each one against the code'],
      result: [
        { mark: 'fix', text: '1. Bug fixed in one screen, still in two others' },
        { mark: 'fix', text: '2. Marked as deployed, but the old version is live' },
        { mark: 'ok', text: 'Login and payments: checked, fine' },
        { mark: 'wait', text: 'Which numbers should I fix?' },
      ],
      reply: {
        say: 'fix 1 and 2',
        result: [
          { mark: 'ok', text: '1. Fixed in all three screens' },
          { mark: 'ok', text: '2. New version is live, checked on the site' },
          { mark: 'ok', text: 'Tests run again, all pass' },
        ],
      },
    },
  },
  {
    id: 'lean-code', name: 'Lean code', tag: 'Every edit',
    blurb: 'Makes the agent write like an engineer who pays for every line. If deleting a line breaks nothing, the line goes.',
    points: ['No dead code or empty TODOs', 'Smallest change that fixes the problem', 'Matches the style already in the file'],
    run: {
      say: 'fix the date bug in this file',
      steps: ['Find the line that is wrong', 'Look for a fix that deletes code', 'Match the style of the file', 'Remove what nothing uses'],
      result: [{ mark: 'ok', text: 'Bug fixed, 2 lines changed' }, { mark: 'ok', text: 'One unused helper deleted' }, { mark: 'ok', text: 'No new packages' }],
    },
  },
  {
    id: 'backend-repo-scaffold', name: 'Backend repo scaffold', tag: 'Node.js · Express',
    blurb: 'Fixes a backend bug with the smallest change that works, and gives a new service one clean structure that runs.',
    points: ['A fix stays small, with no surprise rebuild', 'Looks for the same bug in other places', 'New services check their settings at startup'],
    run: {
      say: 'one bad link takes the whole server down, fix it',
      steps: ['Name the cause before any code', 'Make the smallest fix', 'Search for the same bug nearby', 'Run it again to prove it'],
      result: [{ mark: 'ok', text: 'Cause: a missing user crashed the handler' }, { mark: 'ok', text: '2 lines changed, in one file' }, { mark: 'ok', text: 'Same bug fixed on the teams link' }],
    },
  },
  {
    id: 'devbrain', name: 'DevBrain memory', tag: 'Open source plugin', link: { href: '/devbrain/', label: 'How to install it' },
    blurb: 'Memory that lasts between sessions. The agent writes down what broke and why, then looks there first next time.',
    points: ['Finds a past fix from the exact error text', 'Saves the cause, not only the fix', 'Kept in a file on your own computer by default'],
    run: {
      say: 'the build is failing again',
      steps: ['Copy the exact error', 'Search past fixes for it', 'Check the old fix against the code', 'Save anything new'],
      result: [{ mark: 'ok', text: 'Seen before: same error, cause on record' }, { mark: 'ok', text: 'Fix applied, build passes' }],
    },
  },
  {
    id: 'pitch-deck', name: 'Pitch deck', tag: 'PowerPoint',
    blurb: 'Builds an investor deck with one accent colour, lots of space and nothing decorative. The file opens in PowerPoint.',
    points: ['10 to 12 slides in a proven order', 'Three palettes, never mixed', 'Cuts words when a slide feels busy'],
    run: {
      say: 'make me a pitch deck for demo day',
      steps: ['Pick one palette', 'Lay out problem, traction, market, ask', 'Build the slides', 'Look at every slide'],
      result: [{ mark: 'ok', text: 'One accent colour on every slide' }, { mark: 'ok', text: 'Saved as a PowerPoint file' }],
    },
  },
  {
    id: 'funnel-activation-audit', name: 'Funnel audit', tag: 'Product analytics',
    blurb: 'Finds where new users stop, and whether that is bad tracking, too many steps, or a product they did not want.',
    points: ['Never mixes visits with people', 'Marks a missing number as unknown, not fine', 'Three fixes at most, ranked'],
    run: {
      say: "why aren't people using it after they sign up",
      steps: ['Write down each stage', 'Label numbers measured or estimated', 'Find the biggest drop', 'Rule out bad tracking first'],
      result: [{ mark: 'fix', text: 'Biggest drop: between signup and first use' }, { mark: 'fix', text: 'Cause: three screens before anything useful' }, { mark: 'wait', text: 'Check again a week after the fix' }],
    },
  },
];

const DEPLOY: { id: string; label: string; note: string; points: string[]; run: Run }[] = [
  {
    id: 'flutter', label: 'Flutter app', note: 'Two stores, signing keys, and people still on old versions.',
    points: ['Backend first, so older app versions keep working', 'Picks a version number both stores will accept', 'Checks the signing key before you upload', 'iPhone builds on a cloud Mac, no Mac needed'],
    run: {
      say: 'build the new version for play store and app store',
      steps: ['Preview at phone size', 'Run analyze and tests', 'Ship the backend', 'Set the version for both stores', 'Build Android and iPhone'],
      result: [{ mark: 'ok', text: 'Signing key matches Play Console' }, { mark: 'ok', text: 'iPhone build is on TestFlight' }, { mark: 'wait', text: 'Your turn: upload the bundle and roll it out' }],
    },
  },
  {
    id: 'game', label: 'Game', note: 'It has to feel right, run on a phone, and never lose a save.',
    points: ['Plays a full match, menu to end screen', 'Tests touch controls both ways up', 'Loads an old save in the new version', 'Render for the web, one zip for itch.io'],
    run: {
      say: 'put the new version of the game up',
      steps: ['Play a full match', 'Try it on a phone', 'Load a save from the old version', 'Put the online server up first', 'Release the game'],
      result: [{ mark: 'ok', text: 'Old save loads, nothing lost' }, { mark: 'ok', text: 'Public link plays on phone and computer' }, { mark: 'wait', text: 'Release note ready to paste' }],
    },
  },
  {
    id: 'production', label: 'Production', note: 'Real users, accounts and money, so order and undo matter most.',
    points: ['Database, then backend, then website', 'Starts the new version on a spare port first', 'Keeps the old version ready to swap back', 'Only does the steps you named'],
    run: {
      say: 'deploy the backend and check its live',
      steps: ['Run tests and compare with before', 'Update the database', 'Start the new version on a spare port', 'Swap it in, keep the old one', 'Use the change on the live site'],
      result: [{ mark: 'ok', text: 'Live, and the logs are clean' }, { mark: 'ok', text: 'Previous version kept for undo' }, { mark: 'wait', text: 'Still to do: nothing' }],
    },
  },
];

const MARK: Record<Line['mark'], { icon: string; word: string }> = {
  ok: { icon: 'fa-check', word: 'Good' }, fix: { icon: 'fa-wrench', word: 'Fix' }, wait: { icon: 'fa-arrow-right', word: 'Next' },
};
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const Result: React.FC<{ lines: Line[]; show: boolean }> = ({ lines, show }) => (
  <ul className={`run-result${show ? ' show' : ''}`}>
    {lines.map(r => (
      <li key={r.text} className={r.mark}><i className={`fas ${MARK[r.mark].icon}`} aria-hidden="true"></i><span className="sr-only">{MARK[r.mark].word}: </span>{r.text}</li>
    ))}
  </ul>
);

/** An example run played like a terminal: the message types itself, the steps tick off, then the result (and the
 *  clip, if there is one). Starts when it scrolls into view. With reduced motion it opens on the finished run. */
const RunPreview: React.FC<{ run: Run; label: string }> = ({ run, label }) => {
  const box = useRef<HTMLDivElement>(null);
  const [calm] = useState(still);
  const last = run.steps.length + 1; // 0 typing, 1..n steps, n+1 result
  const [go, setGo] = useState(calm);
  const [typed, setTyped] = useState(calm ? run.say.length : 0);
  const [at, setAt] = useState(calm ? last : 0);
  const done = at >= last;

  useEffect(() => {
    if (go || !box.current) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) setGo(true); }, { threshold: 0.4 });
    io.observe(box.current);
    return () => io.disconnect();
  }, [go]);

  useEffect(() => {
    if (!go || done) return;
    const typing = typed < run.say.length;
    const t = setTimeout(() => typing ? setTyped(n => n + 1) : setAt(n => n + 1), typing ? 32 : at === 0 ? 350 : 650);
    return () => clearTimeout(t);
  }, [go, typed, at, done, run]);

  const replay = () => { setTyped(0); setAt(0); setGo(true); };

  return (
    <div className={`run${run.clip ? ' has-clip' : ''}`} ref={box}>
      <div className="run-bar">
        <span>Example run</span>
        <button type="button" onClick={replay} aria-label={`Replay the ${label} example`}><i className="fas fa-redo" aria-hidden="true"></i> Replay</button>
      </div>
      <div className="run-body">
        <p className="run-say">
          <span className="sr-only">{run.say}</span>
          <span aria-hidden="true"><b>&gt;</b> {run.say.slice(0, typed)}{!done && <i className="run-caret" />}</span>
        </p>
        <ol className="run-steps">
          {run.steps.map((s, i) => (
            <li key={s} className={at > i + 1 ? 'done' : at === i + 1 ? 'now' : ''}><i className={`fas ${at > i + 1 ? 'fa-check' : 'fa-circle'}`} aria-hidden="true"></i>{s}</li>
          ))}
        </ol>
        <Result lines={run.result} show={done} />
        {run.reply && (
          <div className={`run-reply${done ? ' show' : ''}`}>
            <p><b>&gt;</b> {run.reply.say}</p>
            <Result lines={run.reply.result} show={done} />
          </div>
        )}
      </div>
      {run.clip && (
        <div className={`run-clip${done ? ' show' : ''}`}>
          {done && (run.clip.endsWith('.mp4')
            ? <video src={run.clip} poster={run.poster} autoPlay={!calm} controls={calm} muted loop playsInline aria-label={`${label}: finished result`} />
            : <img src={calm ? '/uploads/itch-frontier-v2.png' : run.clip} alt={`${label}: finished result`} style={run.pixel ? { imageRendering: 'pixelated' } : undefined} />)}
          {!done && <span>Result plays here</span>}
        </div>
      )}
    </div>
  );
};

const Points: React.FC<{ items: string[] }> = ({ items }) => (
  <ul className="skill-points">{items.map(p => <li key={p}>{p}</li>)}</ul>
);

/** Skills with a cleaned, general copy in public/skills/: the ones that beat working without them in testing.
 *  The text is the result shown on the skill's page. */
const SHARED: Record<string, string> = {
  'forward-deploy': 'Passed 30 of 30 checks with it, 26 of 30 without. One task, three tries each.',
  'itch-pack-release': 'Passed 33 of 33 checks with it, 29 of 33 without. One task, three tries each.',
  'backend-repo-scaffold': 'On a crash bug, fixed both places it happened in 3 of 3 tries. Without it, one was left every time. About even on two other tasks.',
};
const SITE = 'https://simonolawuyi.com';

/** The skill's file, loaded ahead of the click because Safari only allows copying directly inside one. */
function useSkillFile(id: string, on: boolean) {
  const [text, setText] = useState('');
  useEffect(() => {
    if (!on) return;
    let live = true;
    fetch(`/skills/${id}.md`).then(r => r.text()).then(t => { if (live && t.startsWith('---')) setText(t); }).catch(() => {});
    return () => { live = false; };
  }, [id, on]);
  return text;
}

const FileButtons: React.FC<{ id: string; name: string; text: string }> = ({ id, name, text }) => {
  const [state, setState] = useState<'' | 'copied' | 'failed'>('');
  useEffect(() => {
    if (!state) return;
    const t = setTimeout(() => setState(''), 2500);
    return () => clearTimeout(t);
  }, [state]);
  const copy = async () => {
    try {
      if (!text) throw new Error('not loaded');
      await navigator.clipboard.writeText(text);
      setState('copied');
    } catch { setState('failed'); }
  };
  return (
    <>
      <button type="button" className="dir-go" onClick={copy} aria-label={`Copy the ${name} skill`}><i className={`fas ${state === 'copied' ? 'fa-check' : 'fa-copy'}`} aria-hidden="true"></i> {state === 'copied' ? 'Copied' : 'Copy skill'}</button>
      <a className="dir-go alt" href={`/skills/${id}.md`} download="SKILL.md" aria-label={`Download the ${name} skill as a .md file`}><i className="fas fa-download" aria-hidden="true"></i> Download .md</a>
      <p className="dir-note" role="status">{state === 'failed' ? "Couldn't copy. Use Download instead." : ''}</p>
    </>
  );
};

type Listing = { id: string; name: string; tag: string; blurb: string };
const FORWARD: Listing = { id: 'forward-deploy', name: 'Forward deploy', tag: 'Flutter · Games · Production', blurb: 'Gets a project from "it works on my machine" to "it\'s live and checked", with a different path for an app, a game or a production site.' };
const ALL: Listing[] = [FORWARD, ...SKILLS];

/** Skills stay under their own heading, so unrelated ones never mix. */
const GROUPS: { id: string; label: string; skills: string[] }[] = [
  { id: 'deploy', label: 'Deploy', skills: ['forward-deploy'] },
  { id: 'code', label: 'Write code', skills: ['lean-code', 'backend-repo-scaffold'] },
  { id: 'review', label: 'Review & memory', skills: ['review-my-session', 'devbrain'] },
  { id: 'roblox', label: 'Roblox', skills: ['roblox-combat-animation', 'powerhouse-playtest'] },
  { id: 'packs', label: 'Asset packs', skills: ['itch-pack-release'] },
  { id: 'business', label: 'Business', skills: ['pitch-deck', 'funnel-activation-audit'] },
];

const badge = (id: string) => SHARED[id] ? 'Free to copy' : id === 'devbrain' ? 'Plugin' : 'Preview';

const Row: React.FC<{ s: Listing }> = ({ s }) => (
  <a href={`#${s.id}`} className="skill-row">
    <span className="skill-row-name"><strong>{s.name}</strong><span>{s.blurb}</span></span>
    <span className="skill-row-tag">{s.tag}</span>
    <span className={`skill-row-badge${SHARED[s.id] || s.id === 'devbrain' ? ' on' : ''}`}>{badge(s.id)}</span>
  </a>
);

const Detail: React.FC<{ s: Listing }> = ({ s }) => {
  const [path, setPath] = useState(0);
  const [more, setMore] = useState(false);
  const group = GROUPS.find(g => g.skills.includes(s.id))!;
  const skill = SKILLS.find(x => x.id === s.id);
  const v = DEPLOY[path];
  const shared = SHARED[s.id];
  const text = useSkillFile(s.id, !!shared);
  const related = ALL.filter(x => x.id !== s.id && group.skills.includes(x.id));
  const rows: [string, React.ReactNode][] = [['Category', group.label], ['Made for', s.tag], ['Status', badge(s.id)]];
  if (text) rows.push(['File', `SKILL.md, ${text.trimEnd().split('\n').length} lines`]);
  if (shared) rows.push(['Tested', shared]);

  return (
    <>
      <Crumbs home="AI Skills" group={group} name={s.name} />
      <h1 className="dir-title">{s.name}</h1>
      <p className="dir-lead">{s.blurb}</p>
      <div className="dir-detail">
        <div className="dir-body">
          {shared && (
            <>
              <h2>Install in Claude Code</h2>
              <Install options={[
                { label: 'Mac / Linux', code: `curl -fsSL --create-dirs ${SITE}/skills/${s.id}.md -o ~/.claude/skills/${s.id}/SKILL.md` },
                { label: 'Windows PowerShell', code: `irm ${SITE}/skills/${s.id}.md -OutFile (New-Item -Force "$HOME\\.claude\\skills\\${s.id}\\SKILL.md")` },
              ]} />
              <p className="dir-note">This replaces any skill you already have with the same name.</p>
            </>
          )}
          <h2>What it does</h2>
          {skill ? <Points items={skill.points} /> : (
            <>
              <div className="skill-tabs" role="group" aria-label="What are you shipping?">
                {DEPLOY.map((d, i) => <button key={d.id} type="button" aria-pressed={i === path} onClick={() => setPath(i)}>{d.label}</button>)}
              </div>
              <div aria-live="polite"><p className="skill-note">{v.note}</p><Points items={v.points} /></div>
            </>
          )}
          <h2>See it work</h2>
          {skill ? <RunPreview run={skill.run} label={s.name} /> : <RunPreview key={v.id} run={v.run} label={`Forward deploy, ${v.label}`} />}
          {text && (
            <>
              <h2>SKILL.md</h2>
              <pre id="skill-md" className={`skill-md${more ? ' open' : ''}`} tabIndex={0} aria-label={`${s.name} SKILL.md`}>{text}</pre>
              <button type="button" className="skill-more" aria-expanded={more} aria-controls="skill-md" onClick={() => setMore(m => !m)}>{more ? 'Show less' : 'Show the whole file'}</button>
            </>
          )}
        </div>
        <Facts rows={rows}>
          {shared && <FileButtons id={s.id} name={s.name} text={text} />}
          {skill?.link && <a className="dir-go" href="/mcp/#devbrain">Install DevBrain →</a>}
        </Facts>
      </div>
      {related.length > 0 && (
        <div className="skill-related"><h2>More in {group.label}</h2><div className="skill-list">{related.map(x => <Row key={x.id} s={x} />)}</div></div>
      )}
    </>
  );
};

/** Listed the way a skills directory does: search and filters, one row per skill, then a page of its own.
 *  /skills/#roblox opens a group and /skills/#lean-code opens a skill. */
const AiSkills: React.FC = () => {
  const hash = useHash();
  const [q, setQ] = useState('');
  const open = ALL.find(s => s.id === hash);
  useEffect(() => { window.scrollTo(0, 0); }, [open?.id]);

  if (open) return <section className="sec"><div className="wrap"><Detail key={open.id} s={open} /></div></section>;

  const pick = GROUPS.some(g => g.id === hash) ? hash : 'all';
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const groups = GROUPS.filter(g => pick === 'all' || g.id === pick).map(g => ({
    ...g, list: ALL.filter(s => g.skills.includes(s.id) && words.every(w => `${s.id} ${s.name} ${s.tag} ${s.blurb} ${g.label}`.toLowerCase().includes(w))),
  })).filter(g => g.list.length);
  const total = groups.reduce((n, g) => n + g.list.length, 0);

  return (
    <section className="sec">
      <div className="wrap">
        <SectionHead
          eyebrow="AI skills"
          title="Skills I taught my AI agent"
          intro="A skill is a written playbook an AI coding agent follows. Open one to see it work. The ones marked Free to copy beat working without them in my tests, so I share the file."
        />
        <Search value={q} onChange={setQ} label="Search skills" />
        <div className="dir-layout">
          <Filters label="Skill groups" active={pick} items={[{ id: 'all', label: 'All skills', count: ALL.length }, ...GROUPS.map(g => ({ id: g.id, label: g.label, count: g.skills.length }))]} />
          <div>
            <p className="dir-count" role="status">{total} {total === 1 ? 'skill' : 'skills'}</p>
            {groups.map(g => (
              <section key={g.id} className="skill-group">
                <h2>{g.label}</h2>
                <div className="skill-list">{g.list.map(s => <Row key={s.id} s={s} />)}</div>
              </section>
            ))}
            {!total && <p className="dir-empty">No skill matches that. <a href="#all" onClick={() => setQ('')} className="text-link">Show all</a></p>}
          </div>
        </div>
        <p className="skill-end">Want your team's way of working turned into skills like these? <a href="/hire/#book" className="text-link">Book a call →</a></p>
      </div>
    </section>
  );
};

export default AiSkills;
