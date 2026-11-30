import React, { useMemo } from 'react';
import { Droplets, Leaf, Package, Zap } from 'lucide-react';
import { FLAVORS, getInsideSteps, INGREDIENT_BITS } from '../data/products';

interface InsideSectionProps {
  activeFlavor: number;
  activeStep: number; // 0..3
  pinMode: 'before' | 'pinned' | 'after';
  stormQ: number; // 0..1
  onSelectStep: (stepIdx: number) => void;
  sectionRef: React.RefObject<HTMLElement | null>;
  barAnchorRef: React.RefObject<HTMLDivElement | null>;
}

interface StormParticle {
  id: number;
  angle: number;
  distance: number;
  size: number;
  spin: number;
  delay: number;
  src: string;
}

export const InsideSection: React.FC<InsideSectionProps> = ({
  activeFlavor,
  activeStep,
  pinMode,
  stormQ,
  onSelectStep,
  sectionRef,
  barAnchorRef,
}) => {
  const flavor = FLAVORS[activeFlavor];
  const steps = useMemo(() => getInsideSteps(flavor), [flavor]);
  const current = steps[Math.min(3, Math.max(0, activeStep))];

  // Deterministic 20-piece radial ingredient storm (70% active flavor + honey/oats)
  const particles: StormParticle[] = useMemo(() => {
    const out: StormParticle[] = [];
    for (let i = 0; i < 20; i++) {
      const angle = (i / 20) * Math.PI * 2 + (i % 3) * 0.19;
      const distance = 260 + ((i * 97) % 440);
      const size = 54 + ((i * 29) % 52);
      const spin = (i % 2 === 0 ? 1 : -1) * (120 + ((i * 43) % 240));
      const delay = (i % 5) * 0.045;
      const pick =
        i % 10 < 7
          ? flavor.ingredientImg
          : INGREDIENT_BITS[(i + 4) % INGREDIENT_BITS.length].src;
      out.push({ id: i, angle, distance, size, spin, delay, src: pick });
    }
    return out;
  }, [flavor.ingredientImg]);

  const renderIcon = (icon: 'leaf' | 'droplet' | 'box' | 'bolt') => {
    switch (icon) {
      case 'leaf':
        return <Leaf size={18} strokeWidth={1.8} />;
      case 'droplet':
        return <Droplets size={18} strokeWidth={1.8} />;
      case 'box':
        return <Package size={18} strokeWidth={1.8} />;
      case 'bolt':
        return <Zap size={18} strokeWidth={1.8} />;
    }
  };

  return (
    <section
      id="inside"
      ref={sectionRef}
      className="nb-inside"
      style={{ backgroundColor: flavor.hue }}
    >
      {/* Back layer (z: 1, behind the WebGL 3D bar): Giant hollow 01-04 & dark storm veil */}
      <div className={`nb-inside-stage nb-inside-back is-${pinMode}`}>
        <div
          className="nb-storm-veil"
          style={{ opacity: Math.min(0.44, stormQ * 0.44) }}
          aria-hidden="true"
        />
        <div className="nb-inside-bg-num" aria-hidden="true">
          <span key={current.num} className="nb-inside-num-text">
            {current.num}
          </span>
        </div>
        <div ref={barAnchorRef} className="nb-inside-bar-anchor" aria-hidden="true" />
      </div>

      {/* Front fixed layer (z: 3, in front of the WebGL 3D bar): Headline, step rail, caption & storm bits */}
      <div
        id="inFront"
        className={`nb-inside-stage nb-inside-front is-${pinMode}`}
        aria-hidden={pinMode !== 'pinned' && stormQ === 0 ? undefined : undefined}
      >
        <div className="nb-inside-grid">
          <div className="nb-inside-left">
            <h2
              key={`${activeFlavor}-${activeStep}`}
              className="nb-inside-headline"
              style={{ opacity: Math.max(0, 1 - stormQ * 2.2) }}
            >
              <span>{current.headline[0]}</span>
              <span>{current.headline[1]}</span>
            </h2>
          </div>

          <div
            className="nb-inside-right"
            style={{ opacity: Math.max(0, 1 - stormQ * 2.2) }}
          >
            <div className="nb-step-rail" role="tablist" aria-label="Etapas Por Dentro">
              {steps.map((s, idx) => (
                <button
                  key={s.num}
                  type="button"
                  role="tab"
                  aria-selected={activeStep === idx}
                  aria-label={`${s.num} — ${s.headline.join(' ')}`}
                  className={`nb-step-dot ${activeStep === idx ? 'is-active' : ''}`}
                  onClick={() => onSelectStep(idx)}
                >
                  {renderIcon(s.icon)}
                </button>
              ))}
            </div>

            <div key={`cap-${activeFlavor}-${activeStep}`} className="nb-inside-caption">
              <span>{current.caption[0]}</span>
              <span>{current.caption[1]}</span>
            </div>
          </div>
        </div>

        {/* 20-piece radial ingredient storm */}
        {stormQ > 0.005 && (
          <div className="nb-storm-layer" aria-hidden="true">
            {particles.map((pt) => {
              const localT = Math.max(
                0,
                Math.min(1, (stormQ - pt.delay) / (1 - pt.delay))
              );
              const easeOut = 1 - Math.pow(1 - localT, 2.2);
              const dx = Math.cos(pt.angle) * pt.distance * easeOut;
              const dy = Math.sin(pt.angle) * pt.distance * easeOut;
              const scale = 0.25 + easeOut * 1.05;
              const opacity =
                localT < 0.14
                  ? localT / 0.14
                  : localT > 0.78
                  ? Math.max(0, (1 - localT) / 0.22)
                  : 1;
              return (
                <img
                  key={pt.id}
                  src={pt.src}
                  alt=""
                  className="nb-storm-bit"
                  style={{
                    width: `${pt.size}px`,
                    opacity,
                    transform: `translate3d(${dx}px, ${dy}px, 0) scale(${scale}) rotate(${pt.spin * localT}deg)`,
                  }}
                />
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
