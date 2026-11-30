import React from 'react';
import {
  CheckCircle2,
  Gift,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import {
  FLAVORS,
  formatBRL,
  SHOP_PRODUCTS,
  type FlavorData,
} from '../data/products';

export interface CartEntry {
  uid: string;
  product: FlavorData;
  qty: number;
}

interface CartDrawerProps {
  open: boolean;
  items: CartEntry[];
  orderConfirmed: string | null;
  onClose: () => void;
  onUpdateQty: (uid: string, delta: number) => void;
  onRemove: (uid: string) => void;
  onQuickAdd: (product: FlavorData) => void;
  onCheckout: () => void;
  onResetOrder: () => void;
}

/**
 * Stylized 3-mini-bar pack icon with flavor-colored "NATUREBARR / 12 UND" tray ribbon
 */
const MiniBoxThumb: React.FC<{ product: FlavorData; compact?: boolean }> = ({
  product,
  compact = false,
}) => {
  const barImgs = product.isSortida
    ? [FLAVORS[0].bar3dImg, FLAVORS[1].bar3dImg, FLAVORS[2].bar3dImg]
    : [product.bar3dImg, product.bar3dImg, product.bar3dImg];

  return (
    <div className={`nb-minibox ${compact ? 'is-compact' : ''}`}>
      <div className="nb-minibox-bars">
        {barImgs.map((src, i) => (
          <img key={i} src={src} alt="" className="nb-minibox-bar" draggable={false} />
        ))}
      </div>
      <div
        className="nb-minibox-tray"
        style={{ backgroundColor: product.trayColor }}
      >
        <span className="nb-minibox-brand">NATUREBARR</span>
        <span className="nb-minibox-count">12 UND</span>
      </div>
    </div>
  );
};

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  orderConfirmed,
  onClose,
  onUpdateQty,
  onRemove,
  onQuickAdd,
  onCheckout,
  onResetOrder,
}) => {
  const totalBoxes = items.reduce((s, it) => s + it.qty, 0);
  const subtotal = items.reduce(
    (s, it) => s + it.product.promoPrice * it.qty,
    0
  );
  const originalSubtotal = items.reduce(
    (s, it) => s + it.product.boxPrice * it.qty,
    0
  );
  const totalSavings = Math.max(0, originalSubtotal - subtotal);

  const freeShippingPct = Math.min(100, Math.round((totalBoxes / 2) * 100));
  const freeGiftPct = Math.min(100, Math.round((totalBoxes / 3) * 100));
  const hasFreeShipping = totalBoxes >= 2;
  const hasFreeGift = totalBoxes >= 3;

  // Pick up to 2 products not currently in the cart for "LEVE JUNTO!" upsell
  const inCartIds = new Set(items.map((it) => it.product.id));
  const upsellCandidates = SHOP_PRODUCTS.filter((p) => !inCartIds.has(p.id));
  const upsellItems = (
    upsellCandidates.length >= 2
      ? upsellCandidates
      : [...upsellCandidates, ...SHOP_PRODUCTS.filter((p) => inCartIds.has(p.id))]
  ).slice(0, 2);

  return (
    <>
      <div
        className={`nb-drawer-backdrop ${open ? 'is-open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={`nb-drawer ${open ? 'is-open' : ''}`}
        aria-label="Carrinho de compras"
        aria-hidden={!open}
      >
        <div className="nb-drawer-head">
          <div className="nb-drawer-title">
            <span>Carrinho</span>
            <span className="nb-drawer-count-pill">{totalBoxes}</span>
          </div>
          <button
            type="button"
            className="nb-drawer-close"
            onClick={onClose}
            aria-label="Fechar carrinho"
          >
            <X size={18} />
          </button>
        </div>

        {/* Frete grátis (2 caixas) + Brinde exclusivo BLACK (3 caixas) */}
        <div className="nb-drawer-perks">
          <div className="nb-perk-row">
            <div className="nb-perk-head">
              <span className="nb-perk-left">
                <span className={`nb-perk-icon ${hasFreeShipping ? 'is-unlocked' : ''}`}>
                  <Truck size={13} strokeWidth={2.2} />
                </span>
                <strong>Frete grátis</strong>
              </span>
              <span className="nb-perk-status">
                {hasFreeShipping
                  ? 'liberado'
                  : `faltam ${Math.max(0, 2 - totalBoxes)} caixa(s)`}
              </span>
            </div>
            <div className="nb-perk-track">
              <div
                className="nb-perk-fill"
                style={{ width: `${freeShippingPct}%` }}
              />
            </div>
          </div>

          <div className="nb-perk-row">
            <div className="nb-perk-head">
              <span className="nb-perk-left">
                <span className={`nb-perk-icon ${hasFreeGift ? 'is-unlocked' : ''}`}>
                  <Gift size={13} strokeWidth={2.2} />
                </span>
                <strong>Brinde exclusivo</strong>
                <span className="nb-perk-black-tag">BLACK</span>
              </span>
              <span className="nb-perk-status">
                {hasFreeGift
                  ? 'liberado'
                  : `faltam ${Math.max(0, 3 - totalBoxes)} caixa(s)`}
              </span>
            </div>
            <div className="nb-perk-track">
              <div
                className="nb-perk-fill"
                style={{ width: `${freeGiftPct}%` }}
              />
            </div>
          </div>
        </div>

        {orderConfirmed ? (
          <div className="nb-drawer-confirm">
            <CheckCircle2 size={48} color="#88b83a" strokeWidth={1.8} />
            <h3>PEDIDO CONFIRMADO</h3>
            <p className="nb-drawer-order-id">Protocolo #{orderConfirmed}</p>
            <p className="nb-drawer-order-copy">
              Suas caixas lacradas <strong>NatureBarr Yes Protein</strong> (12
              unidades de 60g cada) estão sendo preparadas.
            </p>
            <button
              type="button"
              className="nb-drawer-checkout-btn"
              onClick={onResetOrder}
            >
              Continuar explorando
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="nb-drawer-empty">
            <p>Seu carrinho está vazio.</p>
            <span>
              Adicione 2 caixas para liberar <strong>Frete grátis</strong> e 3
              caixas para ganhar <strong>Brinde exclusivo Black</strong>.
            </span>
          </div>
        ) : (
          <>
            <div className="nb-drawer-list">
              {items.map((item) => {
                const p = item.product;
                const title = p.isSortida
                  ? 'YES PROTEIN Sortida (12 und)'
                  : `YES PROTEIN ${p.shortName} (12 und)`;
                return (
                  <div key={item.uid} className="nb-drawer-item">
                    <MiniBoxThumb product={p} />
                    <div className="nb-drawer-info">
                      <div className="nb-drawer-item-top">
                        <h4>{title}</h4>
                        <span className="nb-drawer-price">
                          {formatBRL(p.promoPrice * item.qty)}
                        </span>
                      </div>
                      <p className="nb-drawer-sub">Black Friday</p>
                      <div className="nb-drawer-unit-prices">
                        <span>{formatBRL(p.promoPrice)}</span>
                        <del>{formatBRL(p.boxPrice)}</del>
                      </div>
                      <div className="nb-drawer-item-bottom">
                        <div className="nb-qty-ctrl">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.uid, -1)}
                            aria-label="Diminuir quantidade"
                          >
                            <Minus size={12} />
                          </button>
                          <span>{item.qty}</span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.uid, 1)}
                            aria-label="Aumentar quantidade"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                        <button
                          type="button"
                          className="nb-drawer-del"
                          onClick={() => onRemove(item.uid)}
                          aria-label="Remover item"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* LEVE JUNTO! upsell strip */}
              <div className="nb-upsell-wrap">
                <div className="nb-upsell-banner">LEVE JUNTO!</div>
                <div className="nb-upsell-grid">
                  {upsellItems.map((u) => {
                    const compactName =
                      u.id === 'frutas-vermelhas'
                        ? 'Frutas Verm.'
                        : u.id === 'torta-de-maca'
                        ? 'Torta Maçã'
                        : u.shortName;
                    return (
                      <div key={u.id} className="nb-upsell-card">
                        <MiniBoxThumb product={u} compact />
                        <div className="nb-upsell-meta">
                          <strong>{compactName}</strong>
                          <span>{formatBRL(u.promoPrice)}</span>
                        </div>
                        <button
                          type="button"
                          className="nb-upsell-add"
                          onClick={() => onQuickAdd(u)}
                          aria-label={`Adicionar ${u.shortName}`}
                        >
                          <ShoppingBag size={14} strokeWidth={2.1} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="nb-drawer-foot">
              {totalSavings > 0 && (
                <div className="nb-drawer-meta-row is-saving">
                  <span>Desconto Black Friday</span>
                  <span>−{formatBRL(totalSavings)}</span>
                </div>
              )}
              {hasFreeGift && (
                <div className="nb-drawer-meta-row is-saving">
                  <span>Brinde exclusivo Black</span>
                  <span>GRÁTIS</span>
                </div>
              )}
              <div className="nb-drawer-total-row">
                <span>Total estimado</span>
                <strong>{formatBRL(subtotal)} BRL</strong>
              </div>
              <p className="nb-drawer-foot-note">
                {hasFreeShipping ? 'Frete grátis liberado · ' : ''}Caixas
                lacradas com 12 unidades de 60g
              </p>
              <button
                type="button"
                className="nb-drawer-checkout-btn"
                onClick={onCheckout}
              >
                Finalizar a compra
              </button>
            </div>
          </>
        )}
      </aside>
    </>
  );
};
