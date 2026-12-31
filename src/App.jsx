import React, { useState, useMemo, useEffect } from 'react';
import catalogData from './data/catalog.json';
import offersData from './data/offers.json';
import Header from './components/Header';
import HomeView from './components/HomeView';
import DepartmentView from './components/DepartmentView';
import ProductDetailView from './components/ProductDetailView';
import OffersView from './components/OffersView';
import Footer from './components/Footer';
import WelcomeOfferPopup from './components/WelcomeOfferPopup';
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

const CART_KEY = 'dressup_redesign_cart_v1';
const WISH_KEY = 'dressup_redesign_wish_v1';
const ORDERS_KEY = 'dressup_redesign_orders_v1';
const THEME_KEY = 'dressup_theme_v1';

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function routeToHash(r) {
  if (!r || r.view === 'home') return '#home';
  if (r.view === 'dept') {
    return `#dept/${encodeURIComponent(r.dept)}${r.sub && r.sub !== 'all' ? '/' + encodeURIComponent(r.sub) : ''}`;
  }
  if (r.view === 'product') return `#product/${encodeURIComponent(r.id)}`;
  if (r.view === 'offers') return `#offers${r.tab && r.tab !== 'all' ? '/' + encodeURIComponent(r.tab) : ''}`;
  if (r.view === 'search') return `#search/${encodeURIComponent(r.query || '')}`;
  return '#home';
}

function hashToRoute(hash) {
  const clean = (hash || '').replace(/^#\/?/, '');
  if (!clean || clean === 'home') return { view: 'home' };
  const parts = clean.split('/').map((s) => decodeURIComponent(s));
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

export default function App() {
  const [lang, setLang] = useState('en');
  const [darkMode, setDarkMode] = useState(() => readStorage(THEME_KEY, 'light') === 'dark');
  const [route, setRoute] = useState(() => hashToRoute(window.location.hash));

  useEffect(() => {
    const onHash = () => setRoute(hashToRoute(window.location.hash));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const catalogById = useMemo(
    () => Object.fromEntries(catalogData.map((p) => [p.id, p])),
    []
  );

  const [cart, setCart] = useState(() =>
    readStorage(CART_KEY, []).filter((l) => l && catalogById[l.id] && l.qty > 0)
  );
  const [wishlist, setWishlist] = useState(
    () => new Set(readStorage(WISH_KEY, []).filter((id) => catalogById[id]))
  );
  const [orders, setOrders] = useState(() => readStorage(ORDERS_KEY, []));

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
  const [toast, setToast] = useState(null);

  // Show Aarong-style Welcome Offer Popup once per visit after a gentle 650ms reveal
  useEffect(() => {
    try {
      if (sessionStorage.getItem('dressup_welcome_seen_v1')) return;
    } catch {}
    const t = setTimeout(() => {
      setWelcomeOpen(true);
    }, 650);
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

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2800);
  };

  const navigate = (nextRoute) => {
    const h = routeToHash(nextRoute);
    if (window.location.hash !== h) {
      window.location.hash = h;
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
        : `Added to bag: ${product.name}${option ? ` (${option})` : ''}`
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
        searchOpen={searchOpen}
        setSearchOpen={setSearchOpen}
      />

      <main
        key={`${route.view}-${route.dept || ''}-${route.id || ''}-${route.tab || ''}-${route.query || ''}`}
        className="flex-1 animate-page-in"
      >
        {route.view === 'home' && (
          <HomeView
            lang={lang}
            catalog={catalogData}
            offers={offersData}
            wishlist={wishlist}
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
            navigate={navigate}
            onToggleWish={toggleWish}
            onAddToCart={addToCart}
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
      </main>

      <Footer
        lang={lang}
        navigate={navigate}
        onOpenTrack={() => setTrackOpen(true)}
        onOpenShowroom={() => setShowroomOpen(true)}
        onOpenSizeGuide={() => setSizeGuideOpen(true)}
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
        catalogById={catalogById}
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
      />

      <CheckoutDrawer
        open={checkoutOpen}
        lang={lang}
        cart={cart}
        offers={offersData}
        catalogById={catalogById}
        onClose={() => setCheckoutOpen(false)}
        onOrderPlaced={(order) => {
          setOrders((prev) => [order, ...prev]);
          setCart([]);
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

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-6 left-1/2 z-50 px-5 py-3 rounded-full bg-[#1E1815] text-white text-xs sm:text-sm font-medium shadow-2xl border border-white/15 animate-toast"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
