import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  FLAVORS,
  getInsideSteps,
  type FlavorData,
} from './data/products';
import { BarScene } from './engine/BarScene';
import { Navbar, type NavSectionId, type NavTheme } from './components/Navbar';
import { IntroPreloader } from './components/IntroPreloader';
import { HeroSection } from './components/HeroSection';
import { InsideSection } from './components/InsideSection';
import { ShopSection } from './components/ShopSection';
import { KitBuilderSection } from './components/KitBuilderSection';
import { CartDrawer, type CartEntry } from './components/CartDrawer';

interface FlyingItem {
  id: number;
  src: string;
  startX: number;
  startY: number;
  dx: number;
  dy: number;
  delay: number;
}

// Smooth cubic-bezier(.25, .75, .2, 1) approximation for JS tweens
function easeGlide(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - x, 3.1);
}

function easeSineInOut(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return -(Math.cos(Math.PI * x) - 1) / 2;
}

export default function App() {
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const skipIntroInitial =
    reducedMotion ||
    (typeof window !== 'undefined' &&
      window.location.search.includes('capture=1'));

  const [showIntro, setShowIntro] = useState<boolean>(!skipIntroInitial);
  const [activeFlavor, setActiveFlavor] = useState<number>(1); // Default 02: Frutas Vermelhas
  const [prevFlavor, setPrevFlavor] = useState<number>(1);
  const [wipeKey, setWipeKey] = useState<number>(1);
  const [autoplay, setAutoplay] = useState<boolean>(!reducedMotion);
  const [entered, setEntered] = useState<boolean>(false);

  const [activeSection, setActiveSection] = useState<NavSectionId>('flavors');
  const [navTheme, setNavTheme] = useState<NavTheme>('default');
  const [insideStep, setInsideStep] = useState<number>(0);
  const [pinMode, setPinMode] = useState<'before' | 'pinned' | 'after'>('before');
  const [stormQ, setStormQ] = useState<number>(0);

  const [cartItems, setCartItems] = useState<CartEntry[]>([]);
  const [cartOpen, setCartOpen] = useState<boolean>(false);
  const [cartPulse, setCartPulse] = useState<boolean>(false);
  const [orderConfirmed, setOrderConfirmed] = useState<string | null>(null);
  const [flyers, setFlyers] = useState<FlyingItem[]>([]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sceneRef = useRef<BarScene | null>(null);
  const heroAnchorRef = useRef<HTMLDivElement | null>(null);
  const insideSectionRef = useRef<HTMLElement | null>(null);
  const insideBarAnchorRef = useRef<HTMLDivElement | null>(null);
  const shopSectionRef = useRef<HTMLElement | null>(null);
  const activeCardBarSlotRef = useRef<HTMLDivElement | null>(null);
  const builderSectionRef = useRef<HTMLElement | null>(null);
  const cartButtonRef = useRef<HTMLButtonElement | null>(null);

  // Mutable 60fps animation state (zero GC in loop)
  const animRef = useRef({
    heroPos: reducedMotion ? 1 : -1.6,
    targetPos: 1,
    tweenFrom: reducedMotion ? 1 : -1.6,
    tweenTo: 1,
    tweenStart: 0,
    tweenDur: reducedMotion ? 0 : 760,
    tweenWipeFired: true,
    activeFlavor: 1,

    flipRotY: 0,
    flipFrom: 0,
    flipTo: 0,
    flipStart: 0,
    flipDur: 680,
    insideStep: 0,

    dragging: false,
    dragStartX: 0,
    dragStartPos: 1,
    dragLastX: 0,
    dragVel: 0,
    dragMoved: false,

    cardTiltX: 0,
    cardTiltY: 0,
    pokeX: 1,
    pokeY: 1,
    pokeStart: -10,
  });

  const glideToPos = useCallback(
    (newTarget: number, duration = 420) => {
      const a = animRef.current;
      const now = performance.now();
      a.tweenFrom = a.heroPos;
      a.tweenTo = newTarget;
      a.targetPos = newTarget;
      a.tweenStart = now;
      a.tweenDur = reducedMotion ? 0 : duration;
      a.tweenWipeFired = false;

      if (reducedMotion) {
        a.heroPos = newTarget;
        const idx = ((Math.round(newTarget) % FLAVORS.length) + FLAVORS.length) % FLAVORS.length;
        setPrevFlavor(a.activeFlavor);
        a.activeFlavor = idx;
        setActiveFlavor(idx);
        setWipeKey((k) => k + 1);
        a.tweenWipeFired = true;
      }
    },
    [reducedMotion]
  );

  const handleNextFlavor = useCallback(() => {
    glideToPos(Math.round(animRef.current.targetPos) + 1, 420);
  }, [glideToPos]);

  const handlePrevFlavor = useCallback(() => {
    glideToPos(Math.round(animRef.current.targetPos) - 1, 420);
  }, [glideToPos]);

  const handleSelectFlavorIndex = useCallback(
    (flavorIdx: number) => {
      const cur = Math.round(animRef.current.targetPos);
      const curMod = ((cur % FLAVORS.length) + FLAVORS.length) % FLAVORS.length;
      let diff = flavorIdx - curMod;
      if (diff > 2) diff -= FLAVORS.length;
      if (diff < -2) diff += FLAVORS.length;
      if (diff !== 0) {
        glideToPos(cur + diff, 420);
      }
    },
    [glideToPos]
  );

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
    const a = animRef.current;
    a.heroPos = reducedMotion ? 1 : -1.6;
    a.tweenFrom = a.heroPos;
    a.tweenTo = 1;
    a.targetPos = 1;
    a.tweenStart = performance.now();
    a.tweenDur = reducedMotion ? 0 : 900;
    a.tweenWipeFired = true;
    setEntered(true);
  }, [reducedMotion]);

  // Trigger initial hero sweep when intro is skipped
  useEffect(() => {
    if (showIntro) return;
    const startNow = performance.now();
    animRef.current.tweenStart = startNow;
    animRef.current.tweenFrom = reducedMotion ? 1 : -1.6;
    animRef.current.tweenTo = 1;
    animRef.current.targetPos = 1;
    animRef.current.tweenDur = reducedMotion ? 0 : 760;
    animRef.current.tweenWipeFired = true;

    const raf = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion, showIntro]);

  // Autoplay interval (3.2s) when viewing Hero
  useEffect(() => {
    if (!autoplay || reducedMotion) return;
    const isCapture = window.location.search.includes('capture=1');
    if (isCapture) return;

    const id = window.setInterval(() => {
      if (window.scrollY < window.innerHeight * 0.4 && !animRef.current.dragging) {
        handleNextFlavor();
      }
    }, 3200);
    return () => window.clearInterval(id);
  }, [autoplay, reducedMotion, handleNextFlavor]);

  // Keyboard arrow controls
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (cartOpen && e.key === 'Escape') {
        setCartOpen(false);
        return;
      }
      if (window.scrollY < window.innerHeight * 0.65) {
        if (e.key === 'ArrowRight') handleNextFlavor();
        if (e.key === 'ArrowLeft') handlePrevFlavor();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cartOpen, handleNextFlavor, handlePrevFlavor]);

  // Expose deterministic capture controls for /reanimate verification
  useEffect(() => {
    (window as unknown as Record<string, unknown>).__NB = {
      nextFlavor: () => handleNextFlavor(),
      selectFlavor: (idx: number) => handleSelectFlavorIndex(idx),
      scrollToProgress: (y: number) => window.scrollTo(0, y),
      restartHeroSweep: () => {
        const a = animRef.current;
        a.heroPos = -1.6;
        a.tweenFrom = -1.6;
        a.tweenTo = 1;
        a.targetPos = 1;
        a.tweenStart = performance.now();
        a.tweenDur = 720;
        a.tweenWipeFired = true;
      },
      getSectionRects: () => ({
        insideTop: insideSectionRef.current?.offsetTop ?? 0,
        insideHeight: insideSectionRef.current?.offsetHeight ?? 0,
        shopTop: shopSectionRef.current?.offsetTop ?? 0,
        builderTop: builderSectionRef.current?.offsetTop ?? 0,
      }),
    };
  }, [handleNextFlavor, handleSelectFlavorIndex]);

  // Main WebGL + Scroll Synchronization Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const scene = new BarScene(canvas);
    sceneRef.current = scene;

    const onResize = () => scene.resize();
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let lastSection: NavSectionId = 'flavors';
    let lastTheme: NavTheme = 'default';
    let lastPin: 'before' | 'pinned' | 'after' = 'before';
    let lastStep = 0;
    let lastStormBucket = -1;

    const tick = (nowMs: number) => {
      rafId = requestAnimationFrame(tick);
      const a = animRef.current;
      const timeSec = nowMs * 0.001;
      const vh = window.innerHeight;

      // 1. Hero carousel glide tween
      if (!a.dragging && a.tweenDur > 0) {
        const elapsed = nowMs - a.tweenStart;
        const p = Math.min(1, elapsed / a.tweenDur);
        const eased = easeGlide(p);
        a.heroPos = a.tweenFrom + (a.tweenTo - a.tweenFrom) * eased;

        // At 12% progress, fire radial background wipe + headline + counter update
        if (!a.tweenWipeFired && p >= 0.12) {
          a.tweenWipeFired = true;
          const nextIdx =
            ((Math.round(a.tweenTo) % FLAVORS.length) + FLAVORS.length) %
            FLAVORS.length;
          if (nextIdx !== a.activeFlavor) {
            setPrevFlavor(a.activeFlavor);
            a.activeFlavor = nextIdx;
            setActiveFlavor(nextIdx);
            setWipeKey((k) => k + 1);
          }
        }
        if (p >= 1) {
          a.heroPos = a.tweenTo;
          a.tweenDur = 0;
        }
      }

      // 2. Measure scroll progress across the 4 sections
      const insideEl = insideSectionRef.current;
      const shopEl = shopSectionRef.current;
      const builderEl = builderSectionRef.current;

      let insideProgress = 0;
      let shopDockProgress = 0;
      let shopVisible = 1;
      let currentStormQ = 0;
      let currentPin: 'before' | 'pinned' | 'after' = 'before';
      let currentStep = a.insideStep;

      if (insideEl) {
        const iRect = insideEl.getBoundingClientRect();
        const totalScrollable = Math.max(1, iRect.height - vh);
        // Transition Hero -> Inside while top of #inside enters viewport
        insideProgress = Math.max(0, Math.min(1, 1 - iRect.top / vh));

        if (iRect.top > 0) {
          currentPin = 'before';
          currentStep = 0;
          currentStormQ = 0;
        } else if (iRect.bottom > vh) {
          currentPin = 'pinned';
          const pinFrac = Math.max(0, Math.min(1, -iRect.top / totalScrollable));

          // 0..0.76 -> 4 steps; 0.76..1.0 -> ingredient storm
          if (pinFrac < 0.19) currentStep = 0;
          else if (pinFrac < 0.39) currentStep = 1;
          else if (pinFrac < 0.59) currentStep = 2;
          else currentStep = 3;

          if (pinFrac > 0.72) {
            currentStormQ = Math.max(0, Math.min(1, (pinFrac - 0.72) / 0.28));
          } else {
            currentStormQ = 0;
          }
        } else {
          currentPin = 'after';
          currentStep = 3;
          currentStormQ = Math.max(0, Math.min(1, iRect.bottom / vh));
          // Transition Inside -> Shop docking while #inside bottom leaves viewport
          shopDockProgress = Math.max(0, Math.min(1, 1 - iRect.bottom / vh));
        }
      }

      // Fade out 3D bar smoothly once Shop cards scroll past viewport into Kit Builder
      if (shopEl) {
        const sRect = shopEl.getBoundingClientRect();
        if (sRect.bottom < vh * 0.45) {
          shopVisible = Math.max(0, sRect.bottom / (vh * 0.45));
        }
      }

      // Trigger smooth 180-deg flip tween whenever inside step changes
      if (currentStep !== a.insideStep) {
        const steps = getInsideSteps(FLAVORS[a.activeFlavor]);
        const targetRot = steps[currentStep].targetRotY;
        a.flipFrom = a.flipRotY;
        a.flipTo = targetRot;
        a.flipStart = nowMs;
        a.flipDur = reducedMotion ? 0 : 680;
        a.insideStep = currentStep;
      }

      if (a.flipDur > 0) {
        const fp = Math.min(1, (nowMs - a.flipStart) / a.flipDur);
        a.flipRotY = a.flipFrom + (a.flipTo - a.flipFrom) * easeSineInOut(fp);
        if (fp >= 1) {
          a.flipRotY = a.flipTo;
          a.flipDur = 0;
        }
      } else {
        a.flipRotY = a.flipTo;
      }

      // Elastic squash poke decay (500ms)
      const pokeElapsed = (nowMs - a.pokeStart) * 0.001;
      if (pokeElapsed >= 0 && pokeElapsed < 0.52) {
        const decay = Math.exp(-pokeElapsed * 7.5);
        const wave = Math.sin(pokeElapsed * 28) * decay * 0.14;
        a.pokeX = 1 + wave;
        a.pokeY = 1 - wave * 0.85;
      } else {
        a.pokeX = 1;
        a.pokeY = 1;
      }

      // Update React UI state only on actual changes (no 60fps re-renders)
      if (currentPin !== lastPin) {
        lastPin = currentPin;
        setPinMode(currentPin);
      }
      if (currentStep !== lastStep) {
        lastStep = currentStep;
        setInsideStep(currentStep);
      }
      const stormBucket = Math.round(currentStormQ * 60);
      if (stormBucket !== lastStormBucket) {
        lastStormBucket = stormBucket;
        setStormQ(currentStormQ);
      }

      // Active navbar pill & theme
      let nextSection: NavSectionId = 'flavors';
      let nextTheme: NavTheme = 'default';
      if (builderEl && builderEl.getBoundingClientRect().top <= vh * 0.45) {
        nextSection = 'range';
        nextTheme = 'dark';
      } else if (shopEl && shopEl.getBoundingClientRect().top <= vh * 0.45) {
        nextSection = 'shop';
        nextTheme = 'light';
      } else if (insideEl && insideEl.getBoundingClientRect().top <= vh * 0.45) {
        nextSection = 'inside';
        nextTheme = 'default';
      }
      if (nextSection !== lastSection) {
        lastSection = nextSection;
        setActiveSection(nextSection);
      }
      if (nextTheme !== lastTheme) {
        lastTheme = nextTheme;
        setNavTheme(nextTheme);
      }

      // 3. Render WebGL 3D scene synced to DOM anchor rects
      scene.render(
        timeSec,
        {
          activeFlavor: a.activeFlavor,
          heroPos: a.heroPos,
          insideProgress,
          shopDockProgress,
          shopVisible,
          flipRotY: a.flipRotY,
          stormQ: currentStormQ,
          cardTiltX: a.cardTiltX,
          cardTiltY: a.cardTiltY,
          pokeX: a.pokeX,
          pokeY: a.pokeY,
          reducedMotion,
        },
        {
          heroRect: heroAnchorRef.current?.getBoundingClientRect() ?? null,
          insideRect: insideBarAnchorRef.current?.getBoundingClientRect() ?? null,
          shopCardRect: activeCardBarSlotRef.current?.getBoundingClientRect() ?? null,
        }
      );
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      scene.dispose();
    };
  }, [reducedMotion]);

  // Hero drag + 3D bar raycast click
  const handleHeroPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    const a = animRef.current;
    a.dragging = true;
    a.dragStartX = e.clientX;
    a.dragLastX = e.clientX;
    a.dragStartPos = a.heroPos;
    a.dragVel = 0;
    a.dragMoved = false;
    a.tweenDur = 0;
  };

  const handleHeroPointerMove = (e: React.PointerEvent) => {
    const a = animRef.current;
    if (!a.dragging) return;
    const dx = e.clientX - a.dragStartX;
    if (Math.abs(dx) > 6) a.dragMoved = true;
    const stepDx = e.clientX - a.dragLastX;
    a.dragVel = a.dragVel * 0.6 + stepDx * 0.4;
    a.dragLastX = e.clientX;
    a.heroPos = a.dragStartPos - dx / Math.max(160, window.innerWidth * 0.17);
  };

  const handleHeroPointerUp = (e: React.PointerEvent) => {
    const a = animRef.current;
    if (!a.dragging) return;
    a.dragging = false;

    if (!a.dragMoved) {
      // Raycast click on any visible 3D bar
      const hitOffset = sceneRef.current?.hitTestHero(e.clientX, e.clientY);
      if (hitOffset !== null && hitOffset !== undefined && hitOffset !== 0) {
        glideToPos(Math.round(a.heroPos) + hitOffset, 420);
      }
      return;
    }

    // Flick inertia (up to ±2 slots)
    const flick = Math.max(-2, Math.min(2, Math.round(-a.dragVel / 18)));
    const snap = Math.round(a.heroPos) + flick;
    glideToPos(snap, 460);
  };

  const handleNavigate = (id: NavSectionId) => {
    const target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const handleSelectInsideStep = (stepIdx: number) => {
    const el = insideSectionRef.current;
    if (!el) return;
    const top = el.offsetTop;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const fracs = [0.06, 0.28, 0.48, 0.66];
    window.scrollTo({
      top: top + scrollable * fracs[stepIdx],
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };

  const triggerCartPulse = useCallback(() => {
    setCartPulse(true);
    setTimeout(() => setCartPulse(false), 380);
  }, []);

  const launchFlyToCart = useCallback(
    (itemsToFly: { src: string; el: HTMLElement | null; delay: number }[]) => {
      if (reducedMotion || !cartButtonRef.current) {
        triggerCartPulse();
        return;
      }
      const cartRect = cartButtonRef.current.getBoundingClientRect();
      const targetX = cartRect.left + cartRect.width / 2;
      const targetY = cartRect.top + cartRect.height / 2;

      const created: FlyingItem[] = itemsToFly.map((item, idx) => {
        const rect = item.el?.getBoundingClientRect();
        const sx = rect ? rect.left + rect.width / 2 : window.innerWidth * 0.65;
        const sy = rect ? rect.top + rect.height / 2 : window.innerHeight * 0.55;
        return {
          id: Date.now() + idx + Math.random(),
          src: item.src,
          startX: sx,
          startY: sy,
          dx: targetX - sx,
          dy: targetY - sy,
          delay: item.delay,
        };
      });

      setFlyers((prev) => [...prev, ...created]);
      created.forEach((f) => {
        setTimeout(() => triggerCartPulse(), f.delay + 560);
        setTimeout(() => {
          setFlyers((prev) => prev.filter((x) => x.id !== f.id));
        }, f.delay + 820);
      });
    },
    [reducedMotion, triggerCartPulse]
  );

  const addProductsToCart = useCallback((products: FlavorData[]) => {
    setCartItems((prev) => {
      const next = [...prev];
      for (const product of products) {
        const uid = `box-${product.id}`;
        const existingIdx = next.findIndex((i) => i.uid === uid);
        if (existingIdx >= 0) {
          next[existingIdx] = {
            ...next[existingIdx],
            qty: next[existingIdx].qty + 1,
          };
        } else {
          next.push({ uid, product, qty: 1 });
        }
      }
      return next;
    });
  }, []);

  const handleAddBox = (product: FlavorData, sourceEl: HTMLElement | null) => {
    addProductsToCart([product]);
    launchFlyToCart([{ src: product.bar3dImg, el: sourceEl, delay: 0 }]);
  };

  const handleAddKit = (
    slots: FlavorData[],
    slotEls: (HTMLElement | null)[]
  ) => {
    addProductsToCart(slots);
    launchFlyToCart(
      slots.map((s, i) => ({
        src: s.bar3dImg,
        el: slotEls[i],
        delay: i * 120,
      }))
    );
  };

  const handleUpdateQty = (uid: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((it) => (it.uid === uid ? { ...it, qty: it.qty + delta } : it))
        .filter((it) => it.qty > 0)
    );
  };

  const handleRemoveCartItem = (uid: string) => {
    setCartItems((prev) => prev.filter((it) => it.uid !== uid));
  };

  const handleCheckout = () => {
    const code = `NB-${Math.floor(100000 + Math.random() * 900000)}`;
    setOrderConfirmed(code);
    setCartItems([]);
  };

  const totalCartUnits = cartItems.reduce((sum, i) => sum + i.qty, 0);

  return (
    <div className="nb-app">
      {showIntro && <IntroPreloader onComplete={handleIntroComplete} />}

      {/* Single Fixed WebGL Canvas synced to DOM anchors A -> B -> C (z-index: 2) */}
      <canvas id="gl" ref={canvasRef} className="nb-gl-canvas" />

      <Navbar
        activeSection={activeSection}
        theme={navTheme}
        cartCount={totalCartUnits}
        cartPulse={cartPulse}
        onNavigate={handleNavigate}
        onOpenCart={() => setCartOpen(true)}
        cartButtonRef={cartButtonRef}
      />

      <main>
        <HeroSection
          activeFlavor={activeFlavor}
          prevFlavor={prevFlavor}
          wipeKey={wipeKey}
          autoplay={autoplay}
          entered={entered}
          onToggleAutoplay={() => setAutoplay((v) => !v)}
          onNextFlavor={handleNextFlavor}
          onPointerDown={handleHeroPointerDown}
          onPointerMove={handleHeroPointerMove}
          onPointerUp={handleHeroPointerUp}
          heroAnchorRef={heroAnchorRef}
        />

        <InsideSection
          activeFlavor={activeFlavor}
          activeStep={insideStep}
          pinMode={pinMode}
          stormQ={stormQ}
          onSelectStep={handleSelectInsideStep}
          sectionRef={insideSectionRef}
          barAnchorRef={insideBarAnchorRef}
        />

        <ShopSection
          activeFlavor={activeFlavor}
          onAddBox={handleAddBox}
          onCardHoverTilt={(tx, ty) => {
            animRef.current.cardTiltX = tx;
            animRef.current.cardTiltY = ty;
          }}
          onPokeActiveBar={() => {
            animRef.current.pokeStart = performance.now();
          }}
          onSelectFlavor={handleSelectFlavorIndex}
          activeCardBarSlotRef={activeCardBarSlotRef}
          sectionRef={shopSectionRef}
        />

        <KitBuilderSection
          activeFlavor={activeFlavor}
          reducedMotion={reducedMotion}
          onAddKit={handleAddKit}
          sectionRef={builderSectionRef}
        />
      </main>

      {/* Parabolic Fly-to-Cart Layer (z-index: 70) */}
      <div className="nb-fly-layer" aria-hidden="true">
        {flyers.map((f) => (
          <img
            key={f.id}
            src={f.src}
            alt=""
            className="nb-fly-item"
            style={{
              left: `${f.startX}px`,
              top: `${f.startY}px`,
              animationDelay: `${f.delay}ms`,
              ['--fly-dx' as string]: `${f.dx}px`,
              ['--fly-dy' as string]: `${f.dy}px`,
            }}
          />
        ))}
      </div>

      <CartDrawer
        open={cartOpen}
        items={cartItems}
        orderConfirmed={orderConfirmed}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveCartItem}
        onQuickAdd={(p) => {
          addProductsToCart([p]);
          triggerCartPulse();
        }}
        onCheckout={handleCheckout}
        onResetOrder={() => {
          setOrderConfirmed(null);
          setCartOpen(false);
        }}
      />
    </div>
  );
}
