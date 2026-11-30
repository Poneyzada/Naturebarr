import React from 'react';
import {
  CheckCircle2,
  Gift,
  Minus,
  Plus,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { formatBRL, type FlavorData } from '../data/products';

export interface CartEntry {
  uid: string;
  type: 'box' | 'kit3';
  title: string;
  subtitle: string;
  image: string;
  originalPrice: number;
  unitPrice: number;
  savings: number;
  boxesPerQty: number;
  qty: number;
  kitFlavors?: string[];
}

interface CartDrawerProps {
  open: boolean;
  items: CartEntry[];
  orderConfirmed: string | null;
  onClose: () => void;
  onUpdateQty: (uid: string, delta: number) => void;
  onRemove: (uid: string) => void;
  onCheckout: () => void;
  onResetOrder: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  orderConfirmed,
  onClose,
  onUpdateQty,
  onRemove,
  onCheckout,
  onResetOrder,
}) => {
  const totalBoxes = items.reduce((s, it) => s + it.boxesPerQty * it.qty, 0);
  const subtotal = items.reduce((s, it) => s + it.unitPrice * it.qty, 0);
  const totalSavings = items.reduce((s, it) => s + it.savings * it.qty, 0);

  const freeShippingPct = Math.min(100, Math.round((totalBoxes / 2) * 100));
  const freeGiftPct = Math.min(100, Math.round((totalBoxes / 3) * 100));
  const hasFreeShipping = totalBoxes >= 2;
  const hasFreeGift = totalBoxes >= 3;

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

        {/* Frete grátis (2 caixas) + Brinde exclusivo BLACK (3 caixas) progress bars */}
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
              {items.map((item) => (
                <div key={item.uid} className="nb-drawer-item">
                  <div className="nb-drawer-thumb">
                    <img src={item.image} alt={item.title} />
                    <span className="nb-drawer-box-tag">12 UND</span>
                  </div>
                  <div className="nb-drawer-info">
                    <div className="nb-drawer-item-top">
                      <h4>{item.title}</h4>
                      <span className="nb-drawer-price">
                        {formatBRL(item.unitPrice * item.qty)}
                      </span>
                    </div>
                    <p className="nb-drawer-sub">{item.subtitle}</p>
                    <div className="nb-drawer-unit-prices">
                      <span>{formatBRL(item.unitPrice)}</span>
                      {item.originalPrice > item.unitPrice && (
                        <del>{formatBRL(item.originalPrice)}</del>
                      )}
                    </div>
                    {item.kitFlavors && (
                      <div className="nb-drawer-tags">
                        {item.kitFlavors.map((f, i) => (
                          <span key={i} className="nb-drawer-tag">
                            {f}
                          </span>
                        ))}
                      </div>
                    )}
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
              ))}
            </div>

            <div className="nb-drawer-foot">
              {totalSavings > 0 && (
                <div className="nb-drawer-meta-row is-saving">
                  <span>Desconto Black (20% OFF)</span>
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

export function createBoxCartEntry(product: FlavorData): CartEntry {
  const promo = Number((product.boxPrice * 0.8).toFixed(2));
  const saved = Number((product.boxPrice - promo).toFixed(2));
  return {
    uid: `box-${product.id}`,
    type: 'box',
    title: product.isSortida
      ? 'YES PROTEIN Sortida (12 und)'
      : `YES PROTEIN ${product.shortName} (12 und)`,
    subtitle: 'Black Nature · 20% OFF',
    image: product.boxImg,
    originalPrice: product.boxPrice,
    unitPrice: promo,
    savings: saved,
    boxesPerQty: 1,
    qty: 1,
  };
}

export function createKitCartEntry(slots: FlavorData[]): CartEntry {
  const names = slots.map((s) => s.shortName);
  const uid = `kit-${slots.map((s) => s.id).sort().join('+')}`;
  const raw = slots.reduce((s, x) => s + x.boxPrice, 0);
  const promo = Number((raw * 0.8).toFixed(2));
  const discount = Number((raw - promo).toFixed(2));
  return {
    uid,
    type: 'kit3',
    title: 'Kit 3 Caixas Yes Protein (36 und)',
    subtitle: 'Black Nature · 20% OFF + Brinde',
    image: slots[0].boxImg,
    originalPrice: Number(raw.toFixed(2)),
    unitPrice: promo,
    savings: discount,
    boxesPerQty: 3,
    qty: 1,
    kitFlavors: names,
  };
}
