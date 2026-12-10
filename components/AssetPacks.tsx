import React, { useState } from 'react';
import { PROJECTS, PERSONAL_INFO } from '../constants';
import { Project } from '../types';
import SectionHead from './SectionHead';

/** The cover, and on hover, focus or tap the pack's animated preview on top of it. The preview is only
 *  requested once someone asks for it, so the page doesn't load every GIF up front. */
const PackShot: React.FC<{ p: Project }> = ({ p }) => {
  const [on, setOn] = useState(false);
  const rendering = p.tags.includes('3D') ? 'auto' : 'pixelated';
  const hasPreview = Boolean(p.preview);
  return (
    <div
      className={`pack-shot${hasPreview ? ' has-preview' : ''}${on ? ' playing' : ''}`}
      onPointerEnter={hasPreview ? e => { if (e.pointerType === 'mouse') setOn(true); } : undefined}
      onPointerLeave={hasPreview ? e => { if (e.pointerType === 'mouse') setOn(false); } : undefined}
      onPointerUp={hasPreview ? e => { if (e.pointerType !== 'mouse') setOn(v => !v); } : undefined}
    >
      {p.image && <img src={p.image} alt={p.title} loading="lazy" style={{ imageRendering: rendering }} />}
      {hasPreview && on && (
        p.preview!.endsWith('.mp4')
          ? <video className="pack-preview" src={p.preview} autoPlay muted loop playsInline />
          : <img className="pack-preview" src={p.preview} alt="" style={{ imageRendering: rendering }} />
      )}
      {hasPreview && <span className="pack-hint" aria-hidden="true">▶ Preview</span>}
    </div>
  );
};

/** Pixel-art packs, shown like items on a shelf: the sprites big and crisp on black, what's inside, and the
 *  button that matters (get it on itch.io). Data: PROJECTS with category 'Assets'. */
const AssetPacks: React.FC = () => {
  const packs = PROJECTS.filter(p => p.category === 'Assets');
  return (
    <section id="assets">
      <SectionHead
        level={2}
        eyebrow="Pixel art & 3D"
        title="Asset packs"
        intro="Sprite and low-poly packs for game devs: cars, parts, guns, farms and characters, ready to drop into a game."
        action={<a href={PERSONAL_INFO.itch} target="_blank" rel="noopener noreferrer" className="cta-outline small">All packs on itch.io ↗</a>}
      />
      <div className="pack-grid">
        {packs.map(p => (
          <article key={p.id} className="reveal work-card pack-card">
            <PackShot p={p} />
            <div style={{ padding: '14px 16px 16px', display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
              <h3 style={{ fontFamily: 'var(--display)', fontSize: 17, fontWeight: 800, letterSpacing: '-0.02em' }}>{p.title}</h3>
              <p className="clamp-3" style={{ fontSize: 12, color: '#555', lineHeight: 1.6 }}>{p.description}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                {p.tags.slice(0, 3).map(t => <span key={t} className="pill static">{t}</span>)}
              </div>
              {p.link && (
                <a href={p.link} target="_blank" rel="noopener noreferrer" className="cta-primary small" style={{ marginTop: 'auto', alignSelf: 'flex-start' }}>
                  Get it on itch.io ↗
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default AssetPacks;
