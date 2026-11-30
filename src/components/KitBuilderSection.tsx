import React, { useEffect, useRef, useState } from 'react';
import { Check, X } from 'lucide-react';
import {
  formatBRL,
  KIT_DISCOUNT,
  SHOP_PRODUCTS,
  type FlavorData,
} from '../data/products';

interface KitBuilderSectionProps {
  activeFlavor: number;
  reducedMotion: boolean;
  onAddKit: (
    slots: FlavorData[],
    slotEls: (HTMLElement | null)[]
  ) => void;
  sectionRef: React.RefObject<HTMLElement | null>;
}

export const KitBuilderSection: React.FC<KitBuilderSectionProps> = ({
  activeFlavor,
  reducedMotion,
  onAddKit,
  sectionRef,
}) => {
  const [slots, setSlots] = useState<(FlavorData | null)[]>([null, null, null]);
  const [glowColor, setGlowColor] = useState<string>(SHOP_PRODUCTS[activeFlavor].hue);
  const [confirmed, setConfirmed] = useState(false);
  const autoFilledRef = useRef(false);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([null, null, null]);

  // Auto-fill 3 slots in staggered cascade (250ms, 410ms, 570ms) on first viewport entry (30%)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const triggerFill = () => {
      if (autoFilledRef.current) return;
      autoFilledRef.current = true;
      const first = SHOP_PRODUCTS[activeFlavor === 3 ? 4 : activeFlavor];
      const second = SHOP_PRODUCTS[3]; // Caixa Sortida
      const third = SHOP_PRODUCTS[4]; // Chocolate

      if (reducedMotion) {
        setSlots([first, second, third]);
        setGlowColor(first.hue);
        return;
      }

      setTimeout(() => {
        setSlots((prev) => [first, prev[1], prev[2]]);
        setGlowColor(first.hue);
      }, 250);
      setTimeout(() => {
        setSlots((prev) => [prev[0], second, prev[2]]);
        setGlowColor(second.hue);
      }, 410);
      setTimeout(() => {
        setSlots((prev) => [prev[0], prev[1], third]);
        setGlowColor(third.hue);
      }, 570);
    };

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          triggerFill();
          obs.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [activeFlavor, reducedMotion, sectionRef]);

  const filledItems = slots.filter((s): s is FlavorData => s !== null);
  const isFull = filledItems.length === 3;
  const rawTotal = filledItems.reduce((sum, item) => sum + item.boxPrice, 0);
  const discountAmount = isFull ? rawTotal * 0.2 : 0;
  const kitPrice = isFull ? Math.max(0, rawTotal - discountAmount) : rawTotal;

  const handlePickProduct = (product: FlavorData) => {
    const emptyIdx = slots.findIndex((s) => s === null);
    if (emptyIdx === -1) return;
    const next = [...slots];
    next[emptyIdx] = product;
    setSlots(next);
    setGlowColor(product.hue);
  };

  const handleRemoveSlot = (idx: number) => {
    const next = [...slots];
    next[idx] = null;
    setSlots(next);
  };

  const handleConfirmKit = () => {
    if (!isFull || confirmed) return;
    const picked = [...filledItems];
    onAddKit(picked, [slotRefs.current[0], slotRefs.current[1], slotRefs.current[2]]);
    setConfirmed(true);
    setTimeout(() => {
      setSlots([null, null, null]);
    }, 60);
    setTimeout(() => {
      setConfirmed(false);
    }, 1600);
  };

  return (
    <section id="range" ref={sectionRef} className="nb-builder">
      <div className="nb-builder-inner">
        <div className="nb-builder-left">
          <h2 className="nb-builder-headline">
            <span>MONTE SEU</span>
            <span className="nb-builder-line2">
              <span>KIT</span>
              <span className="nb-badge-three">3</span>
              <span>CAIXAS</span>
            </span>
            <span>+ BRINDE BLACK</span>
          </h2>

          <p className="nb-builder-sub">
            Cada escolha adiciona 1 caixa com 12 barras (60g). Combine 2 sabores
            ou a Caixa Sortida para <strong>Frete grátis</strong> — na 3ª caixa
            libera <strong>Brinde exclusivo</strong>.
          </p>

          <div className="nb-thumb-row">
            {SHOP_PRODUCTS.map((product) => {
              const count = slots.filter((s) => s?.id === product.id).length;
              return (
                <button
                  key={product.id}
                  type="button"
                  className={`nb-thumb-item ${count > 0 ? 'is-selected' : ''}`}
                  onClick={() => handlePickProduct(product)}
                >
                  <div
                    className="nb-thumb-box"
                    style={{ backgroundColor: product.cardHue }}
                  >
                    <img
                      src={product.bar3dImg}
                      alt={product.shortName}
                      className="nb-thumb-img is-bar"
                      draggable={false}
                    />
                  </div>
                  <span className="nb-thumb-label">
                    {product.isSortida
                      ? 'SORTIDA'
                      : product.id === 'frutas-vermelhas'
                      ? 'FRUTAS VERM.'
                      : product.id === 'torta-de-maca'
                      ? 'TORTA MAÇÃ'
                      : product.name}
                  </span>
                  <span className={`nb-thumb-check ${count > 0 ? 'is-on' : ''}`}>
                    {count > 1 ? (
                      <span className="nb-thumb-count">{count}</span>
                    ) : count === 1 ? (
                      <Check size={12} strokeWidth={3} />
                    ) : null}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className={`nb-builder-cta ${isFull ? 'is-ready' : ''} ${
              confirmed ? 'is-confirmed' : ''
            }`}
            disabled={!isFull && !confirmed}
            onClick={handleConfirmKit}
          >
            {confirmed ? (
              <>
                <Check size={16} strokeWidth={2.8} />
                <span>Adicionado ao carrinho</span>
              </>
            ) : (
              <>
                <span>Levar 3 caixas + Brinde</span>
                <span className="nb-builder-cta-price">
                  {isFull ? formatBRL(kitPrice) : `${filledItems.length}/3`}
                </span>
              </>
            )}
          </button>
        </div>

        <div className="nb-builder-right">
          <div
            className="nb-builder-glow"
            style={{
              background: `radial-gradient(circle at center, ${glowColor}78 0%, ${glowColor}24 44%, transparent 72%)`,
            }}
            aria-hidden="true"
          />

          <div className="nb-slots-triad">
            {slots.map((item, idx) => (
              <div
                key={idx}
                ref={(el) => {
                  slotRefs.current[idx] = el;
                }}
                className={`nb-slot nb-slot--${idx} ${item ? 'is-filled' : ''}`}
              >
                {item ? (
                  <div className="nb-slot-content">
                    <button
                      type="button"
                      className="nb-slot-remove"
                      onClick={() => handleRemoveSlot(idx)}
                      aria-label={`Remover ${item.shortName}`}
                    >
                      <X size={13} strokeWidth={2.5} />
                    </button>
                    <img
                      src={item.bar3dImg}
                      alt={item.name}
                      className="nb-slot-box-img is-bar"
                      draggable={false}
                    />
                    <span className="nb-slot-tag">{item.shortName}</span>
                  </div>
                ) : (
                  <span className="nb-slot-empty-dot" aria-hidden="true">
                    +
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
