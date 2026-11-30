import React from 'react';
import { ShoppingBasket } from 'lucide-react';

export type NavSectionId = 'flavors' | 'inside' | 'shop' | 'range';
export type NavTheme = 'default' | 'light' | 'dark';

interface NavbarProps {
  activeSection: NavSectionId;
  theme: NavTheme;
  cartCount: number;
  cartPulse: boolean;
  onNavigate: (id: NavSectionId) => void;
  onOpenCart: () => void;
  cartButtonRef: React.RefObject<HTMLButtonElement | null>;
}

const NAV_ITEMS: { id: NavSectionId; label: string }[] = [
  { id: 'flavors', label: 'Sabores' },
  { id: 'inside', label: 'Por Dentro' },
  { id: 'shop', label: 'Caixas' },
  { id: 'range', label: 'Monte seu Kit' },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  theme,
  cartCount,
  cartPulse,
  onNavigate,
  onOpenCart,
  cartButtonRef,
}) => {
  const activeIdx = Math.max(
    0,
    NAV_ITEMS.findIndex((item) => item.id === activeSection)
  );

  return (
    <header className={`nb-nav nb-nav--${theme}`}>
      <a
        href="#flavors"
        className="nb-brand"
        onClick={(e) => {
          e.preventDefault();
          onNavigate('flavors');
        }}
        aria-label="NatureBarr Início"
      >
        <span className="nb-brand-mark" aria-hidden="true">
          <svg viewBox="0 0 28 28" width="16" height="16" fill="none">
            <rect x="2" y="2" width="10" height="10" rx="2" stroke="currentColor" strokeWidth="2.4" />
            <rect x="16" y="2" width="10" height="10" rx="2" stroke="currentColor" strokeWidth="2.4" />
            <rect x="16" y="16" width="10" height="10" rx="2" stroke="currentColor" strokeWidth="2.4" />
            <path d="M5 17L11 23M11 17L5 23" stroke="#88b83a" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        </span>
        <span className="nb-brand-name">NATUREBARR</span>
      </a>

      <nav className="nb-pill-nav" aria-label="Navegação principal">
        <div
          className="nb-pill-indicator"
          style={{
            width: `calc((100% - 8px) / ${NAV_ITEMS.length})`,
            transform: `translateX(${activeIdx * 100}%)`,
          }}
        />
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`nb-pill-btn ${activeSection === item.id ? 'is-active' : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <div className="nb-nav-actions">
        <button
          type="button"
          className="nb-chip-btn nb-off-chip"
          onClick={() => onNavigate('range')}
        >
          % OFF
        </button>

        <button
          ref={cartButtonRef}
          type="button"
          className={`nb-cart-btn ${cartPulse ? 'is-pulsing' : ''}`}
          onClick={onOpenCart}
          aria-label={`Abrir carrinho (${cartCount} itens)`}
        >
          <ShoppingBasket size={17} strokeWidth={2} />
          {cartCount > 0 && <span className="nb-cart-badge">{cartCount}</span>}
        </button>

        <button
          type="button"
          className="nb-cta-btn"
          onClick={() => onNavigate('shop')}
        >
          Garantir
        </button>
      </div>
    </header>
  );
};
