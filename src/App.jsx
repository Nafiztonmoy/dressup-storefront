import React, { useState, useMemo, useEffect, Suspense, lazy } from 'react';
import { CheckCircle2 } from 'lucide-react';
import offersData from './data/offers.json';
import { DEPARTMENTS } from './data/storeConfig';
import { loadCatalog } from './utils/storeHelpers';
import Header from './components/Header';
import HomeView from './components/HomeView';
import Footer from './components/Footer';
import WelcomeOfferPopup from './components/WelcomeOfferPopup';
import BrandLoader from './components/BrandLoader';
import MobileInstallPrompt from './components/MobileInstallPrompt';
import {
  CartDrawer,
  CheckoutDrawer,
  ConciergeChat,
  QuickViewModal,
  ShowroomModal,
  SizeGuideModal,
  TrackOrderModal,
  WishlistDrawer,
} from './components/DrawersAndModals';

// Code-split secondary views for super-fast mobile 4G initial load (#13)
const DepartmentView = lazy(() => import('./components/DepartmentView'));
const ProductDetailView = lazy(() => import('./components/ProductDetailView'));
const OffersView = lazy(() => import('./components/OffersView'));

const CART_KEY = 'dressup_redesign_cart_v1';
const WISH_KEY = 'dressup_redesign_wish_v1';
const ORDERS_KEY = 'dressup_redesign_orders_v1';
const THEME_KEY = 'dressup_theme_v1';
const RECENT_KEY = 'dressup_recent_v1';

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

// Clean SEO History API paths (#15) with seamless legacy #hash fallback
function routeToPath(r) {
  if (!r || r.view === 'home') return '/';
  if (r.view === 'dept') {
    return `/dept/${encodeURIComponent(r.dept)}${
      r.sub && r.sub !== 'all' ? '/' + encodeURIComponent(r.sub) : ''
    }`;
  }
  if (r.view === 'product') return `/product/${encodeURIComponent(r.id)}`;
  if (r.view === 'offers') {
    return `/offers${r.tab && r.tab !== 'all' ? '/' + encodeURIComponent(r.tab) : ''}`;
  }
  if (r.view === 'search') return `/search/${encodeURIComponent(r.query || '')}`;
  return '/';
}

function parseRouteSegments(rawPath) {
  const clean = String(rawPath || '').replace(/^[#/]+/, '').replace(/\/+$/, '');
  if (!clean || clean === 'home') return { view: 'home' };
  const parts = clean.split('/').map((s) => {
    try {
      return decodeURIComponent(s);
    } catch {
      return s;
    }
  });
  if (parts[0] === 'dept' && parts[1]) {
    return { view: 'dept', dept: parts[1], sub: parts[2] || 'all' };
  }
  if (parts[0] === 'product' && parts[1]) {
    return { view: 'product', id: parts[1] };
  }
  if (parts[0] === 'offers') {
    return { view: 'offers', tab: parts[1] || 'all' };
  }
  if (parts[0] === 'search') {
    return { view: 'search', query: parts.slice(1).join('/') };
  }
  return { view: 'home' };
}

function readLocationRoute() {
  if (window.location.hash && window.location.hash.length > 1) {
    const parsed = parseRouteSegments(window.location.hash);
    const cleanUrl = routeToPath(parsed);
    try {
      window.history.replaceState(null, '', cleanUrl);
    } catch {}
    return parsed;
  }
  return parseRouteSegments(window.location.pathname);
}

function ViewSkeleton() {
  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="h-44 rounded-2xl skeleton-shimmer" />
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="space-y-2.5">
            <div className="aspect-[4/4.7] rounded-xl skeleton-shimmer" />
            <div className="h-3.5 w-3/4 rounded skeleton-shimmer" />
            <div className="h-3 w-1/3 rounded skeleton-shimmer" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [lang, setLang] = useState('en');
  const [darkMode, setDarkMode] = useState(() => readStorage(THEME_KEY, 'light') === 'dark');
  const [route, setRoute] = useState(() => readLocationRoute());
  const [catalogData, setCatalogData] = useState([]);
  const [catalogReady, setCatalogReady] = useState(false);
  const [showBootLoader, setShowBootLoader] = useState(true);
  const [bootFading, setBootFading] = useState(false);

  // Lazy-fetch /data/catalog.json with smooth centered Jama/Cosmetics BrandLoader (#13)
  useEffect(() => {
    let mounted = true;
    const minTimer = new Promise((r) => setTimeout(r, 1100));
    Promise.all([loadCatalog(), minTimer]).then(([items]) => {
      if (!mounted) return;
      setCatalogData(items);
      setCatalogReady(true);
      setBootFading(true);
      setTimeout(() => {
        if (mounted) setShowBootLoader(false);
      }, 340);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Listen to browser Back/Forward (popstate) and any legacy hashchange (#15)
  useEffect(() => {
    const sync = () => setRoute(readLocationRoute());
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
    };
  }, []);

  const catalogById = useMemo(
    () => Object.fromEntries(catalogData.map((p) => [p.id, p])),
    [catalogData]
  );

  const [cart, setCart] = useState(() => readStorage(CART_KEY, []));
  const [wishlist, setWishlist] = useState(() => new Set(readStorage(WISH_KEY, [])));
  const [orders, setOrders] = useState(() => readStorage(ORDERS_KEY, []));
  const [recentlyViewedIds, setRecentlyViewedIds] = useState(() => readStorage(RECENT_KEY, []));
  const [promoCode, setPromoCode] = useState('');
  const [giftCard, setGiftCard] = useState({
    enabled: false,
    format: 'digital', // 'digital' (FREE) | 'physical' (+৳ 100)
    theme: 'eid',
    to: '',
    from: '',
    note: '',
  });
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(
    () =>
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(display-mode: standalone)').matches ||
        window.navigator?.standalone === true)
  );

  // Capture PWA beforeinstallprompt event (#6a)
  useEffect(() => {
    const onPrompt = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const handleInstallApp = async () => {
    if (installPrompt) {
      installPrompt.prompt();
      const choice = await installPrompt.userChoice.catch(() => null);
      if (choice?.outcome === 'accepted') {
        setIsInstalled(true);
        showToast(lang === 'bn' ? 'ড্রেস আপ অ্যাপ ইনস্টল হয়েছে!' : 'Dress Up App installed!');
      }
      setInstallPrompt(null);
    } else {
      showToast(
        lang === 'bn'
          ? 'ব্রাউজার মেনু থেকে "Add to Home Screen / Install App" ট্যাপ করুন।'
          : 'Tap your browser menu → "Add to Home Screen" or "Install App" to install Dress Up.'
      );
    }
  };

  // Auto-import shared wishlist link (?wish=wc-175587,wc-374095) (#6b)
  useEffect(() => {
    if (!catalogReady || !catalogData.length) return;
    const params = new URLSearchParams(window.location.search);
    const shared = params.get('wish');
    if (!shared) return;
    const validIds = shared
      .split(',')
      .map((s) => s.trim())
      .filter((id) => Boolean(catalogById[id]));
    if (validIds.length > 0) {
      setWishlist((prev) => new Set([...prev, ...validIds]));
      setWishOpen(true);
      showToast(
        lang === 'bn'
          ? `শেয়ার করা ${validIds.length}টি পণ্য আপনার পছন্দের তালিকায় যুক্ত হয়েছে!`
          : `Loaded ${validIds.length} shared ${validIds.length === 1 ? 'piece' : 'pieces'} into your shortlist!`
      );
    }
    try {
      params.delete('wish');
      const nextSearch = params.toString();
      window.history.replaceState(
        null,
        '',
        window.location.pathname + (nextSearch ? `?${nextSearch}` : '')
      );
    } catch {}
  }, [catalogReady, catalogData.length, catalogById]);

  // Prune any stale IDs once catalog finishes loading
  useEffect(() => {
    if (!catalogReady || !catalogData.length) return;
    setCart((prev) => prev.filter((l) => l && catalogById[l.id] && l.qty > 0));
    setWishlist((prev) => new Set([...prev].filter((id) => catalogById[id])));
  }, [catalogReady, catalogData.length, catalogById]);

  // Track Recently Viewed products automatically (#8)
  useEffect(() => {
    if (route.view !== 'product' || !route.id) return;
    setRecentlyViewedIds((prev) => {
      const next = [route.id, ...prev.filter((id) => id !== route.id)].slice(0, 10);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, [route.view, route.id]);

  // Dynamic SEO <title> per route/product (#15)
  useEffect(() => {
    let title = 'Dress Up — Handcrafted Fashion, Beauty, Pantry & Living | Bangladesh';
    if (route.view === 'dept') {
      const d = DEPARTMENTS.find((x) => x.id === route.dept);
      if (d) title = `${d.nameEn} (${d.subBrand}) | Dress Up Bangladesh`;
    } else if (route.view === 'product') {
      const p = catalogById[route.id];
      if (p) title = `${p.name} | Dress Up Bangladesh`;
    } else if (route.view === 'offers') {
      title = 'Deals, Buy 1 Get 1 & Curated Combos | Dress Up Bangladesh';
    } else if (route.view === 'search' && route.query) {
      title = `Search “${route.query}” | Dress Up Bangladesh`;
    }
    document.title = title;
  }, [route, catalogById]);

  // Overlays & modals
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishOpen, setWishOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [trackOpen, setTrackOpen] = useState(false);
  const [showroomOpen, setShowroomOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [conciergeOpen, setConciergeOpen] = useState(false);
  const [welcomeOpen, setWelcomeOpen] = useState(false);
  const [toast, setToast] = useState(null); // { msg, showBagAction }

  // Show Aarong-style Welcome Offer Popup once per visit after a gentle 650ms reveal
  useEffect(() => {
    try {
      if (sessionStorage.getItem('dressup_welcome_seen_v1')) return;
    } catch {}
    const t = setTimeout(() => {
      setWelcomeOpen(true);
    }, 1750);
    return () => clearTimeout(t);
  }, []);

  const closeWelcome = () => {
    setWelcomeOpen(false);
    try {
      sessionStorage.setItem('dressup_welcome_seen_v1', '1');
    } catch {}
  };

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {}
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISH_KEY, JSON.stringify([...wishlist]));
    } catch {}
  }, [wishlist]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    } catch {}
  }, [orders]);

  useEffect(() => {
    document.documentElement.classList.toggle('lang-bn', lang === 'bn');
  }, [lang]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('theme-switching');
    root.classList.toggle('dark', darkMode);
    void root.offsetHeight;
    requestAnimationFrame(() => root.classList.remove('theme-switching'));
    try {
      localStorage.setItem(THEME_KEY, JSON.stringify(darkMode ? 'dark' : 'light'));
    } catch {}
  }, [darkMode]);

  // Keyboard shortcut: Escape closes overlays
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setCartOpen(false);
        setWishOpen(false);
        setCheckoutOpen(false);
        setTrackOpen(false);
        setShowroomOpen(false);
        setSizeGuideOpen(false);
        setQuickViewProduct(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const showToast = (msg, showBagAction = false) => {
    const next = { msg, showBagAction, id: Date.now() };
    setToast(next);
    setTimeout(() => {
      setToast((curr) => (curr?.id === next.id ? null : curr));
    }, 2600);
  };

  const navigate = (nextRoute) => {
    const nextPath = routeToPath(nextRoute);
    if (window.location.pathname !== nextPath) {
      try {
        window.history.pushState(null, '', nextPath);
      } catch {}
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addToCart = (product, option = '', price = product.price, qty = 1) => {
    setCart((prev) => {
      const idx = prev.findIndex((x) => x.id === product.id && x.option === option);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: Math.min(20, next[idx].qty + qty) };
        return next;
      }
      return [...prev, { id: product.id, option, price: price || product.price, qty }];
    });
    showToast(
      lang === 'bn'
        ? `ব্যাগে যোগ হয়েছে: ${product.name}`
        : `Added: ${product.name}${option ? ` (${option})` : ''}`,
      true
    );
  };

  const addMultipleToCart = (productsList, message) => {
    setCart((prev) => {
      const next = [...prev];
      productsList.forEach((p) => {
        const idx = next.findIndex((x) => x.id === p.id && x.option === '');
        if (idx >= 0) {
          next[idx] = { ...next[idx], qty: Math.min(20, next[idx].qty + 1) };
        } else {
          next.push({ id: p.id, option: '', price: p.price, qty: 1 });
        }
      });
      return next;
    });
    showToast(message);
    setCartOpen(true);
  };

  const updateCartQty = (idx, delta) => {
    setCart((prev) => {
      const next = [...prev];
      const target = next[idx];
      if (!target) return prev;
      const newQty = target.qty + delta;
      if (newQty <= 0) {
        next.splice(idx, 1);
      } else {
        next[idx] = { ...target, qty: Math.min(20, newQty) };
      }
      return next;
    });
  };

  const removeFromCart = (idx) => {
    setCart((prev) => prev.filter((_, i) => i !== idx));
  };

  const toggleWish = (product) => {
    setWishlist((prev) => {
      const next = new Set(prev);
      const added = !next.has(product.id);
      if (added) next.add(product.id);
      else next.delete(product.id);
      showToast(
        added
          ? lang === 'bn'
            ? 'পছন্দের তালিকায় সংরক্ষিত'
            : 'Saved to your shortlist'
          : lang === 'bn'
          ? 'পছন্দের তালিকা থেকে সরানো হয়েছে'
          : 'Removed from shortlist'
      );
      return next;
    });
  };

  const cartCount = cart.reduce((s, l) => s + l.qty, 0);
  const currentProduct =
    route.view === 'product' ? catalogById[route.id] || catalogData[0] : null;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#1E1815]">
      <Header
        lang={lang}
        setLang={setLang}
        darkMode={darkMode}
        onToggleDark={() => setDarkMode((d) => !d)}
        route={route}
        navigate={navigate}
        catalog={catalogData}
        catalogById={catalogById}
        cartCount={cartCount}
        wishCount={wishlist.size}
        onOpenCart={() => setCartOpen(true)}
        onOpenWish={() => setWishOpen(true)}
        onOpenTrack={() => setTrackOpen(true)}
        onOpenShowroom={() => setShowroomOpen(true)}
        onOpenConcierge={() => setConciergeOpen(true)}
        onInstallApp={handleInstallApp}
        isInstalled={isInstalled}
        searchOpen={searchOpen}
        setSearchOpen={setSearchOpen}
      />

      <main
        key={`${route.view}-${route.dept || ''}-${route.id || ''}-${route.tab || ''}-${route.query || ''}`}
        className="flex-1 animate-page-in"
      >
        {!catalogReady ? (
          <BrandLoader lang={lang} />
        ) : (
          <Suspense fallback={<BrandLoader lang={lang} />}>
            {route.view === 'home' && (
              <HomeView
                lang={lang}
                catalog={catalogData}
                offers={offersData}
                wishlist={wishlist}
                recentlyViewedIds={recentlyViewedIds}
                navigate={navigate}
                onToggleWish={toggleWish}
                onQuickAdd={(p, opt, price) => addToCart(p, opt, price, 1)}
                onOpenQuickView={(p) => setQuickViewProduct(p)}
                onOpenProduct={(p) => navigate({ view: 'product', id: p.id })}
                onOpenShowroom={() => setShowroomOpen(true)}
                onNotifyToast={showToast}
              />
            )}

            {(route.view === 'dept' || route.view === 'search') && (
              <DepartmentView
                lang={lang}
                route={route}
                catalog={catalogData}
                offers={offersData}
                wishlist={wishlist}
                navigate={navigate}
                onToggleWish={toggleWish}
                onQuickAdd={(p, opt, price) => addToCart(p, opt, price, 1)}
                onOpenQuickView={(p) => setQuickViewProduct(p)}
                onOpenProduct={(p) => navigate({ view: 'product', id: p.id })}
                onAddMultipleToCart={addMultipleToCart}
              />
            )}

            {route.view === 'product' && currentProduct && (
              <ProductDetailView
                product={currentProduct}
                catalog={catalogData}
                offers={offersData}
                lang={lang}
                wishlist={wishlist}
                recentlyViewedIds={recentlyViewedIds}
                navigate={navigate}
                onToggleWish={toggleWish}
                onAddToCart={addToCart}
                onAddMultipleToCart={addMultipleToCart}
                onOpenQuickView={(p) => setQuickViewProduct(p)}
                onOpenProduct={(p) => navigate({ view: 'product', id: p.id })}
                onOpenSizeGuide={() => setSizeGuideOpen(true)}
                onNotifyToast={showToast}
              />
            )}

            {route.view === 'offers' && (
              <OffersView
                lang={lang}
                route={route}
                navigate={navigate}
                catalogById={catalogById}
                offers={offersData}
                wishlist={wishlist}
                onToggleWish={toggleWish}
                onQuickAdd={(p, opt, price) => addToCart(p, opt, price, 1)}
                onOpenQuickView={(p) => setQuickViewProduct(p)}
                onOpenProduct={(p) => navigate({ view: 'product', id: p.id })}
                onAddMultipleToCart={addMultipleToCart}
              />
            )}
          </Suspense>
        )}
      </main>

      <Footer
        lang={lang}
        navigate={navigate}
        onOpenTrack={() => setTrackOpen(true)}
        onOpenShowroom={() => setShowroomOpen(true)}
        onOpenSizeGuide={() => setSizeGuideOpen(true)}
        onInstallApp={handleInstallApp}
        isInstalled={isInstalled}
      />

      {/* Interactive Modals & Drawers */}
      <QuickViewModal
        product={quickViewProduct}
        offers={offersData}
        lang={lang}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={addToCart}
        onOpenProduct={(p) => navigate({ view: 'product', id: p.id })}
        onOpenSizeGuide={() => setSizeGuideOpen(true)}
      />

      <CartDrawer
        open={cartOpen}
        lang={lang}
        cart={cart}
        offers={offersData}
        catalog={catalogData}
        catalogById={catalogById}
        promoCode={promoCode}
        onApplyPromo={(code) => {
          setPromoCode(code);
          if (code) showToast(lang === 'bn' ? `প্রোমো কোড ${code} প্রয়োগ হয়েছে` : `Promo ${code} applied!`);
        }}
        giftCard={giftCard}
        onChangeGiftCard={setGiftCard}
        onQuickAdd={(p, opt, price) => addToCart(p, opt, price, 1)}
        onClose={() => setCartOpen(false)}
        onUpdateQty={updateCartQty}
        onRemove={removeFromCart}
        onCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
        onOpenProduct={(p) => navigate({ view: 'product', id: p.id })}
      />

      <WishlistDrawer
        open={wishOpen}
        lang={lang}
        wishlist={wishlist}
        catalogById={catalogById}
        offers={offersData}
        onClose={() => setWishOpen(false)}
        onToggleWish={toggleWish}
        onQuickAdd={(p, opt, price) => addToCart(p, opt, price, 1)}
        onOpenQuickView={(p) => setQuickViewProduct(p)}
        onOpenProduct={(p) => navigate({ view: 'product', id: p.id })}
        onNotifyToast={showToast}
      />

      <CheckoutDrawer
        open={checkoutOpen}
        lang={lang}
        cart={cart}
        offers={offersData}
        catalogById={catalogById}
        promoCode={promoCode}
        onApplyPromo={(code) => {
          setPromoCode(code);
          if (code) showToast(lang === 'bn' ? `প্রোমো কোড ${code} প্রয়োগ হয়েছে` : `Promo ${code} applied!`);
        }}
        giftCard={giftCard}
        onChangeGiftCard={setGiftCard}
        onClose={() => setCheckoutOpen(false)}
        onOrderPlaced={(order) => {
          setOrders((prev) => [order, ...prev]);
          setCart([]);
          setPromoCode('');
          setGiftCard({ enabled: false, format: 'digital', theme: 'eid', to: '', from: '', note: '' });
        }}
      />

      <TrackOrderModal
        open={trackOpen}
        lang={lang}
        orders={orders}
        onClose={() => setTrackOpen(false)}
      />

      <ShowroomModal
        open={showroomOpen}
        lang={lang}
        onClose={() => setShowroomOpen(false)}
      />

      <SizeGuideModal
        open={sizeGuideOpen}
        lang={lang}
        onClose={() => setSizeGuideOpen(false)}
      />

      <ConciergeChat lang={lang} open={conciergeOpen} setOpen={setConciergeOpen} />

      <WelcomeOfferPopup
        open={welcomeOpen}
        lang={lang}
        onClose={closeWelcome}
        onNavigate={navigate}
      />

      {/* Mobile Browser App Install Notification Popup (hidden when already installed or modals open) */}
      <MobileInstallPrompt
        lang={lang}
        isInstalled={isInstalled}
        canNativePrompt={Boolean(installPrompt)}
        blocked={
          showBootLoader ||
          welcomeOpen ||
          cartOpen ||
          checkoutOpen ||
          wishOpen ||
          searchOpen ||
          trackOpen ||
          showroomOpen ||
          sizeGuideOpen ||
          conciergeOpen ||
          Boolean(quickViewProduct)
        }
        onInstall={handleInstallApp}
      />

      {/* Centered Branded Loading Screen (cycles Jama -> Cosmetics -> Saree -> Pantry -> Herbal) */}
      {showBootLoader && (
        <BrandLoader lang={lang} fullScreen fadingOut={bootFading} />
      )}

      {/* Sleek Single-Line Toast Pill anchored cleanly at bottom above Mobile Nav */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-[calc(68px+env(safe-area-inset-bottom))] lg:bottom-6 left-1/2 z-[65] max-w-[calc(100vw-24px)] sm:max-w-md w-max px-3.5 py-2.5 rounded-full bg-white/95 backdrop-blur-md text-[#1E1815] text-xs sm:text-[13px] font-medium shadow-xl shadow-[#1E1815]/12 border border-[#E5DDD2] flex items-center gap-2 animate-toast"
        >
          <CheckCircle2 className="w-4 h-4 text-[#2E6B47] shrink-0" />
          <span className="truncate">{toast.msg}</span>
          {toast.showBagAction && (
            <button
              type="button"
              onClick={() => {
                setToast(null);
                setCartOpen(true);
              }}
              className="ml-1 px-2.5 py-0.5 rounded-full bg-[#8B223C] text-white text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              {lang === 'bn' ? 'ব্যাগ' : 'View Bag'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
