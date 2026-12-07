import React from 'react';

export const HERO_DOC_CARDS = [
  { label: 'Patent', tag: '35 U.S.C. §101', pos: [2.15, 0.9, 0.45] },
  { label: 'Trademark', tag: 'Class 9 / 42', pos: [-2.25, 0.72, 0.55] },
  { label: 'Copyright', tag: 'AI & APIs', pos: [1.85, -1.08, 0.7] },
  { label: 'Design', tag: 'UI / Trade Dress', pos: [-1.95, -0.95, 0.35] },
  { label: 'Source Code', tag: 'OSS / SBOM', pos: [0.05, 1.85, -0.45] },
];

export function HeroSceneFallback() {
  return (
    <div className="hero-3d-fallback" aria-hidden="true">
      <div className="hero-3d-glow" />
      <div className="hero-fallback-ring" />
      <div className="hero-fallback-ring ring-inner" />
      <div className="hero-fallback-cards">
        {HERO_DOC_CARDS.map((card) => (
          <div key={card.label} className="hero-glass-pill">
            <span className="hero-glass-tag">{card.tag}</span>
            <span>{card.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
