import React from 'react';
import { Plus } from 'lucide-react';
import { formatBRL, SHOP_PRODUCTS, type FlavorData } from '../data/products';

interface ShopSectionProps {
  activeFlavor: number;
  onAddBox: (product: FlavorData, sourceEl: HTMLElement | null) => void;
  onCardHoverTilt: (tiltX: number, tiltY: number) => void;
  onPokeActiveBar: () => void;
  onSelectFlavor: (flavorIdx: number) => void;
  activeCardBarSlotRef: React.RefObject<HTMLDivElement | null>;
  sectionRef: React.RefObject<HTMLElement | null>;
}

export const ShopSection: React.FC<ShopSectionProps> = ({
  activeFlavor,
  onAddBox,
  onCardHoverTilt,
  onPokeActiveBar,
  onSelectFlavor,
  activeCardBarSlotRef,
  sectionRef,
}) => {
  const handleMouseMove = (
    e: React.MouseEvent<HTMLElement>,
    isLive: boolean
  ) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.setProperty('--rx', `${(-ny * 8).toFixed(2)}deg`);
    card.style.setProperty('--ry', `${(nx * 10).toFixed(2)}deg`);
    if (isLive) {
      onCardHoverTilt(-ny * 0.24, nx * 0.34);
    }
  };

  const handleMouseLeave = (
    e: React.MouseEvent<HTMLElement>,
    isLive: boolean
  ) => {
    const card = e.currentTarget;
    card.style.setProperty('--rx', '0deg');
    card.style.setProperty('--ry', '0deg');
    if (isLive) {
      onCardHoverTilt(0, 0);
    }
  };

  return (
    <section id="shop" ref={sectionRef} className="nb-shop">
      <div className="nb-shop-header">
        <h2 className="nb-shop-headline">
          <span>GARANTA</span>
          <span>SUA CAIXA</span>
        </h2>
        <div className="nb-shop-blurb">
          <p>
            4 sabores únicos + Caixa Sortida. Cada display vem com{' '}
            <strong>12 barras de 60g</strong> — Whey Isolado, sem lactose, sem
            glúten e adoçadas com mel.
          </p>
        </div>
      </div>

      <div className="nb-shop-grid">
        {SHOP_PRODUCTS.map((product) => {
          const isLive = !product.isSortida && product.index === activeFlavor;
          const promoPrice = Number((product.boxPrice * 0.8).toFixed(2));

          return (
            <article
              key={product.id}
              className={`nb-shop-card ${isLive ? 'is-live' : ''} ${
                product.isSortida ? 'is-sortida' : ''
              }`}
              style={{ backgroundColor: product.cardHue }}
              onMouseMove={(e) => handleMouseMove(e, isLive)}
              onMouseLeave={(e) => handleMouseLeave(e, isLive)}
              onClick={() => {
                if (isLive) {
                  onPokeActiveBar();
                } else if (!product.isSortida) {
                  onSelectFlavor(product.index);
                }
              }}
            >
              <div className="nb-card-top">
                <h3 className="nb-card-title">
                  <span>{product.twoLine[0]}</span>
                  <span>{product.twoLine[1]}</span>
                </h3>
                <span className="nb-card-meta">
                  CAIXA 12 UND · {formatBRL(promoPrice)}
                </span>
              </div>

              <div className="nb-card-stage">
                <div className="nb-card-clean-bar">
                  {/* Single centered vertical bar on ALL 5 cards (including Sortida!) */}
                  <div
                    ref={isLive ? activeCardBarSlotRef : undefined}
                    className={`pk nb-card-bar-slot ${isLive ? 'is-3d-dock' : ''}`}
                  >
                    <img
                      src={product.bar3dImg}
                      alt={`Barra ${product.shortName}`}
                      className="nb-card-bar-img"
                      draggable={false}
                    />
                  </div>
                </div>
              </div>

              <div className="nb-card-footer">
                <div className="nb-card-price-block">
                  <span className="nb-card-price">{formatBRL(promoPrice)}</span>
                  <span className="nb-card-unit-note">
                    {product.isSortida ? '3× de cada sabor · 60g' : `${product.protein} prot · 12 barras`}
                  </span>
                </div>

                <button
                  type="button"
                  className="nb-card-add"
                  aria-label={`Adicionar ${product.name} ao carrinho`}
                  onClick={(e) => {
                    e.stopPropagation();
                    const cardVisual = e.currentTarget
                      .closest('.nb-shop-card')
                      ?.querySelector('.nb-card-stage') as HTMLElement | null;
                    onAddBox(product, cardVisual);
                  }}
                >
                  <Plus size={20} strokeWidth={2.4} />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
