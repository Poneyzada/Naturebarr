import React from 'react';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { FLAVORS, INGREDIENT_BITS } from '../data/products';

interface HeroSectionProps {
  activeFlavor: number;
  prevFlavor: number;
  wipeKey: number;
  autoplay: boolean;
  entered: boolean;
  onToggleAutoplay: () => void;
  onNextFlavor: () => void;
  onPointerDown: (e: React.PointerEvent) => void;
  onPointerMove: (e: React.PointerEvent) => void;
  onPointerUp: (e: React.PointerEvent) => void;
  heroAnchorRef: React.RefObject<HTMLDivElement | null>;
}

const BIT_POSITIONS = [
  { top: '13%', left: '9%', size: 112, rot: -14, blur: 1.5, dur: 6.4, delay: 0 },
  { top: '11%', left: '63%', size: 78, rot: 16, blur: 0.6, dur: 5.8, delay: 0.8 },
  { top: '12%', right: '11%', size: 92, rot: 22, blur: 1.2, dur: 6.8, delay: 1.4 },
  { bottom: '20%', left: '4.5%', size: 84, rot: -22, blur: 1.8, dur: 6.1, delay: 0.4 },
  { bottom: '8%', left: '18%', size: 76, rot: 12, blur: 1.4, dur: 5.5, delay: 1.1 },
  { bottom: '27%', right: '5%', size: 86, rot: -10, blur: 1.2, dur: 6.6, delay: 1.8 },
];

export const HeroSection: React.FC<HeroSectionProps> = ({
  activeFlavor,
  prevFlavor,
  wipeKey,
  autoplay,
  entered,
  onToggleAutoplay,
  onNextFlavor,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  heroAnchorRef,
}) => {
  const flavor = FLAVORS[activeFlavor];
  const previous = FLAVORS[prevFlavor];
  const counterLabel = `0${activeFlavor + 1}`;
  const chars = flavor.name.split('');

  return (
    <section
      id="flavors"
      className={`nb-hero ${entered ? 'is-entered' : ''}`}
      style={{ backgroundColor: previous.hue }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      {/* Feathered radial wipe overlay matching ref frames #32-#40 */}
      <div
        key={wipeKey}
        className="nb-hero-wipe"
        style={{ backgroundColor: flavor.hue }}
        aria-hidden="true"
      />

      {/* Soft concentric radial rings behind the 7-bar arc */}
      <div className="nb-hero-rings" aria-hidden="true">
        <span className="nb-ring nb-ring--1" />
        <span className="nb-ring nb-ring--2" />
        <span className="nb-ring nb-ring--3" />
        <span className="nb-ring nb-ring--4" />
      </div>

      {/* Floating real ingredient cutouts */}
      <div className="nb-hero-bits" aria-hidden="true">
        {INGREDIENT_BITS.map((bit, i) => {
          const pos = BIT_POSITIONS[i];
          const isMatch = bit.flavorIdx === activeFlavor || bit.flavorIdx === -1;
          return (
            <img
              key={bit.id}
              src={bit.src}
              alt=""
              className={`nb-float-bit ${isMatch ? 'is-focused' : ''}`}
              style={{
                top: pos.top,
                left: pos.left,
                right: pos.right,
                bottom: pos.bottom,
                width: `${pos.size}px`,
                filter: `blur(${isMatch ? Math.max(0, pos.blur - 0.8) : pos.blur}px) drop-shadow(0 14px 18px rgba(20,14,18,0.16))`,
                ['--bit-rot' as string]: `${pos.rot}deg`,
                ['--bit-dur' as string]: `${pos.dur}s`,
                ['--bit-delay' as string]: `${pos.delay}s`,
              }}
              draggable={false}
            />
          );
        })}
      </div>

      {/* Invisible DOM anchor measured by Three.js BarScene */}
      <div ref={heroAnchorRef} className="nb-hero-anchor" aria-hidden="true" />

      {/* Giant hollow counter behind the 3D bars (z-index: 1) */}
      <div className="nb-hero-counter-wrap" aria-hidden="true">
        <span key={counterLabel} className="nb-hero-counter">
          {counterLabel}
        </span>
      </div>

      {/* Foreground interactive controls above WebGL (z-index: 60) */}
      <div className="nb-hero-controls">
        <button
          type="button"
          className="nb-hero-next"
          onClick={(e) => {
            e.stopPropagation();
            onNextFlavor();
          }}
          aria-label="Próximo sabor"
        >
          <ArrowRight size={20} strokeWidth={2.2} />
        </button>

        <button
          type="button"
          className="nb-autoplay-btn"
          onClick={(e) => {
            e.stopPropagation();
            onToggleAutoplay();
          }}
          aria-pressed={autoplay}
        >
          <span className="nb-autoplay-icon">
            {autoplay ? <Pause size={10} fill="currentColor" /> : <Play size={10} fill="currentColor" />}
          </span>
          <span>AUTOPLAY</span>
        </button>
      </div>

      {/* Letter-by-letter staggered flavor headline (z-index: 60) */}
      <div className="nb-hero-title-wrap">
        <h1
          key={`${flavor.id}-${wipeKey}`}
          className="nb-hero-title"
          aria-label={flavor.name}
        >
          {chars.map((ch, idx) => (
            <span key={idx} className="nb-char-mask" aria-hidden="true">
              <span
                className="nb-char"
                style={{ animationDelay: `${idx * 20}ms` }}
              >
                {ch === ' ' ? '\u00A0' : ch}
              </span>
            </span>
          ))}
        </h1>

        <p key={`sub-${flavor.id}`} className="nb-hero-sub">
          {flavor.subtitle} · Sem lactose · Sem glúten
        </p>
      </div>
    </section>
  );
};
