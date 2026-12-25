import React, { useEffect, useRef, useState } from 'react';
import SectionHead from './SectionHead';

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
    blurb: 'Gives every backend the same shape. A fix arrives as a whole service that runs, not a snippet to paste in.',
    points: ['Routes, controllers and services kept apart', 'Stops at startup if a setting is missing', 'Lists exactly which files changed'],
    run: {
      say: 'the payment webhook keeps failing, fix it',
      steps: ['Name the cause before any code', 'Build the full service with the fix', 'Check every setting at startup', 'List what changed'],
      result: [{ mark: 'ok', text: 'Cause: the body was parsed before the signature check' }, { mark: 'ok', text: 'Runs with one install and one start command' }, { mark: 'wait', text: 'Add your own keys to the .env file' }],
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

/** Skills with a cleaned, general copy in public/skills/: the ones that beat working without them in testing. */
const SHARED = ['forward-deploy', 'itch-pack-release'];

const SkillFile: React.FC<{ id: string; name: string }> = ({ id, name }) => {
  const href = `/skills/${id}.md`;
  const [text, setText] = useState('');
  const [state, setState] = useState<'' | 'copied' | 'failed'>('');

  // loaded ahead of the click, because Safari only allows copying directly inside one
  useEffect(() => {
    let on = true;
    fetch(href).then(r => r.text()).then(t => { if (on && t.startsWith('---')) setText(t); }).catch(() => {});
    return () => { on = false; };
  }, [href]);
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
    <div className="skill-file">
      <div>
        <button type="button" onClick={copy} aria-label={`Copy the ${name} skill`}><i className={`fas ${state === 'copied' ? 'fa-check' : 'fa-copy'}`} aria-hidden="true"></i> {state === 'copied' ? 'Copied' : 'Copy skill'}</button>
        <a href={href} download="SKILL.md" aria-label={`Download the ${name} skill as a .md file`}><i className="fas fa-download" aria-hidden="true"></i> Download .md</a>
      </div>
      <p role="status">{state === 'failed' ? "Couldn't copy. Use Download instead." : <>To use it in Claude Code, save it as <code>~/.claude/skills/{id}/SKILL.md</code></>}</p>
    </div>
  );
};

/** Forward deploy: one skill, three variations. The tabs swap the text and the example run. */
const ForwardDeploy: React.FC = () => {
  const [pick, setPick] = useState(0);
  const v = DEPLOY[pick];
  return (
    <article id="forward-deploy" className="skill-lead">
      <div className="skill-text">
        <div className="skill-tag">Ship it · 3 variations</div>
        <h2>Forward deploy</h2>
        <p>How I get from "it works on my machine" to "it's live and checked". The loop stays the same. What can go wrong changes with what I'm shipping, so it picks a path.</p>
        <div className="skill-tabs" role="group" aria-label="What are you shipping?">
          {DEPLOY.map((d, i) => (
            <button key={d.id} type="button" aria-pressed={i === pick} onClick={() => setPick(i)}>{d.label}</button>
          ))}
        </div>
        <div aria-live="polite">
          <p className="skill-note">{v.note}</p>
          <Points items={v.points} />
        </div>
        <SkillFile id="forward-deploy" name="Forward deploy" />
      </div>
      <RunPreview key={v.id} run={v.run} label={`Forward deploy, ${v.label}`} />
    </article>
  );
};

/** The groups at the top of the page. Only the picked group is on screen, so unrelated skills never mix. */
const GROUPS: { id: string; label: string; hint: string; skills: string[] }[] = [
  { id: 'deploy', label: 'Deploy', hint: 'Apps, games, websites', skills: ['forward-deploy'] },
  { id: 'code', label: 'Write code', hint: 'Clean code and backends', skills: ['lean-code', 'backend-repo-scaffold'] },
  { id: 'review', label: 'Review & memory', hint: 'Check work, remember fixes', skills: ['review-my-session', 'devbrain'] },
  { id: 'roblox', label: 'Roblox', hint: 'Animation and playtests', skills: ['roblox-combat-animation', 'powerhouse-playtest'] },
  { id: 'packs', label: 'Asset packs', hint: 'Sprites and 3D for itch.io', skills: ['itch-pack-release'] },
  { id: 'business', label: 'Business', hint: 'Pitch decks and user numbers', skills: ['pitch-deck', 'funnel-activation-audit'] },
];

const SkillCard: React.FC<{ s: Skill; wide: boolean }> = ({ s, wide }) => {
  const run = <RunPreview run={s.run} label={s.name} />;
  return (
    <article id={s.id} className={wide ? 'skill-lead' : 'skill-card'}>
      {!wide && run}
      <div className="skill-text">
        <div className="skill-tag">{s.tag}</div>
        <h2>{s.name}</h2>
        <p>{s.blurb}</p>
        <Points items={s.points} />
        {SHARED.includes(s.id) && <SkillFile id={s.id} name={s.name} />}
        {s.link && <a href={s.link.href} className="text-link skill-link">{s.link.label} →</a>}
      </div>
      {wide && run}
    </article>
  );
};

const AiSkills: React.FC = () => {
  // /skills/#roblox (or a skill's own name) opens that group, so a group can be shared as a link
  const [pick, setPick] = useState(() => {
    const h = window.location.hash.slice(1);
    return Math.max(0, GROUPS.findIndex(g => g.id === h || g.skills.includes(h)));
  });
  const group = GROUPS[pick];
  const shown = SKILLS.filter(s => group.skills.includes(s.id));
  const choose = (i: number) => {
    setPick(i);
    window.history.replaceState(null, '', `#${GROUPS[i].id}`);
  };

  return (
    <section className="sec">
      <div className="wrap">
        <SectionHead
          eyebrow="AI skills"
          title="Skills I taught my AI agent"
          intro="A skill is a written playbook an AI coding agent follows. These are built around how I work, so each one knows my steps, my checks and the mistakes I don't want to repeat. Forward deploy and Itch pack release are free to copy."
        />
        <div className="skill-groups" role="group" aria-label="Skill groups">
          {GROUPS.map((g, i) => (
            <button key={g.id} type="button" aria-pressed={i === pick} onClick={() => choose(i)}>
              <strong>{g.label}</strong><span>{g.hint}</span>
            </button>
          ))}
        </div>
        {group.id === 'deploy' ? <ForwardDeploy /> : (
          <div key={group.id} className={shown.length > 1 ? 'skill-grid' : undefined}>
            {shown.map(s => <SkillCard key={s.id} s={s} wide={shown.length === 1} />)}
          </div>
        )}
        <p className="skill-end">Want your team's way of working turned into skills like these? <a href="/hire/#book" className="text-link">Book a call →</a></p>
      </div>
    </section>
  );
};

export default AiSkills;
