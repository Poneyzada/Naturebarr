import React, { useEffect, useState } from 'react';
import { INGREDIENT_BITS } from '../data/products';

interface IntroPreloaderProps {
  onComplete: () => void;
}

interface BurstPiece {
  id: number;
  src: string;
  angle: number;
  dist: number;
  size: number;
  rot: number;
  delay: number;
}

const BURST_PIECES: BurstPiece[] = Array.from({ length: 18 }, (_, i) => {
  const angle = (i / 18) * Math.PI * 2 + (i % 3) * 0.14;
  const dist = 210 + ((i * 89) % 340);
  const size = 68 + ((i * 23) % 58);
  const rot = (i % 2 === 0 ? 1 : -1) * (60 + ((i * 37) % 140));
  const delay = (i % 6) * 45;
  return {
    id: i,
    src: INGREDIENT_BITS[i % INGREDIENT_BITS.length].src,
    angle,
    dist,
    size,
    rot,
    delay,
  };
});

export const IntroPreloader: React.FC<IntroPreloaderProps> = ({ onComplete }) => {
  const [phase, setPhase] = useState<'burst' | 'stamp' | 'exit'>('burst');

  useEffect(() => {
    const t1 = window.setTimeout(() => setPhase('stamp'), 1350);
    const t2 = window.setTimeout(() => setPhase('exit'), 2350);
    const t3 = window.setTimeout(() => onComplete(), 2750);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [onComplete]);

  return (
    <div
      id="intro"
      className={`nb-intro is-${phase}`}
      role="dialog"
      aria-label="Abertura NatureBarr"
    >
      <button
        type="button"
        className="nb-intro-skip"
        onClick={onComplete}
      >
        PULAR INTRO
      </button>

      {/* Phase 1: Exploding real fruits, peanuts, honey, oats & dark chocolate */}
      <div className="nb-intro-burst" aria-hidden="true">
        <div className="nb-intro-flash" />
        {BURST_PIECES.map((p) => {
          const tx = Math.cos(p.angle) * p.dist;
          const ty = Math.sin(p.angle) * p.dist;
          return (
            <img
              key={p.id}
              src={p.src}
              alt=""
              className="nb-intro-piece"
              style={{
                width: `${p.size}px`,
                animationDelay: `${p.delay}ms`,
                ['--ix' as string]: `${tx}px`,
                ['--iy' as string]: `${ty}px`,
                ['--irot' as string]: `${p.rot}deg`,
              }}
            />
          );
        })}
        <p className="nb-intro-tagline">PROTEÍNA REAL · SEM LACTOSE · ADOÇADO COM MEL</p>
      </div>

      {/* Phase 2: Cream backdrop + official green NATUREBARR logo stamp pop */}
      <div className="nb-intro-stamp-stage">
        <img
          src="/assets/naturebarr/logo.png"
          alt="NATUREBARR"
          className="nb-intro-logo"
        />
        <span className="nb-intro-stamp-sub">YES PROTEIN BARR · 60G</span>
      </div>
    </div>
  );
};
