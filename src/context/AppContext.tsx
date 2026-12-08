import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  BlogPost,
  CartItem,
  DigitalProduct,
  PortfolioItem,
  Review,
  SiteSettings,
  User,
  WebsiteService,
} from '../types/marketplace';

export type InquiryMode = 'quote' | 'custom_website' | 'consultation' | 'custom_product';

interface ToastMessage {
  id: number;
  type: 'success' | 'error';
  text: string;
}

interface AppContextValue {
  route: string;
  navigate: (path: string) => void;
  user: User | null;
  setUser: (u: User | null) => void;
  logout: () => Promise<void>;
  services: WebsiteService[];
  products: DigitalProduct[];
  portfolio: PortfolioItem[];
  reviews: Review[];
  blog: BlogPost[];
  settings: SiteSettings;
  loading: boolean;
  refreshCatalog: () => Promise<void>;
  cart: CartItem[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (item: Omit<CartItem, 'quantity'>, openDrawer?: boolean) => void;
  buyNow: (item: Omit<CartItem, 'quantity'>) => void;
  updateCartQty: (itemKey: string, delta: number) => void;
  removeFromCart: (itemKey: string) => void;
  clearCart: () => void;
  authModalOpen: boolean;
  authInitialTab: 'login' | 'register';
  openAuthModal: (tab?: 'login' | 'register') => void;
  closeAuthModal: () => void;
  quoteModalOpen: boolean;
  quoteMode: InquiryMode;
  quoteSubject: string;
  openQuoteModal: (mode?: InquiryMode, subject?: string) => void;
  closeQuoteModal: () => void;
  toast: (text: string, type?: 'success' | 'error') => void;
}

const DEFAULT_SETTINGS: SiteSettings = {
  hero_headline: 'Your Ideas. Our Digital Solutions.',
  hero_subheading: 'Websites, Branding, Digital Products and Creative Services — All in One Place.',
  whatsapp_number: '+923264283295',
  contact_email: 'hello@dsgrowth.co',
  ga_measurement_id: '',
  promo_banner: 'New Clients: Save 15% on any website package or digital asset with code WELCOME15',
  stats_projects: '1,420+',
  stats_countries: '48',
  stats_ontime: '98.6%',
  stats_rating: '4.9/5',
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<string>(() => window.location.pathname || '/');
  const [user, setUser] = useState<User | null>(null);
  const [services, setServices] = useState<WebsiteService[]>([]);
  const [products, setProducts] = useState<DigitalProduct[]>([]);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [blog, setBlog] = useState<BlogPost[]>([]);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem('meridian_cart');
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInitialTab, setAuthInitialTab] = useState<'login' | 'register'>('login');
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [quoteMode, setQuoteMode] = useState<InquiryMode>('quote');
  const [quoteSubject, setQuoteSubject] = useState('');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const toast = useCallback((text: string, type: 'success' | 'error' = 'success') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const refreshCatalog = useCallback(async () => {
    try {
      const [bootRes, authRes] = await Promise.all([fetch('/api/bootstrap'), fetch('/api/auth/me')]);
      if (bootRes.ok) {
        const data = await bootRes.json();
        setServices(data.services || []);
        setProducts(data.products || []);
        setPortfolio(data.portfolio || []);
        setReviews(data.reviews || []);
        setBlog(data.blog || []);
        if (data.settings) setSettings(data.settings);
      }
      if (authRes.ok) {
        const authData = await authRes.json();
        setUser(authData.user || null);
      }
    } catch (err) {
      console.error('Failed to load marketplace data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCatalog();
  }, [refreshCatalog]);

  useEffect(() => {
    try {
      localStorage.setItem('meridian_cart', JSON.stringify(cart));
    } catch {
      // ignore storage failure
    }
  }, [cart]);

  // Listen to browser navigation
  useEffect(() => {
    const handlePop = () => {
      setRoute(window.location.pathname || '/');
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  // Update SEO Meta & Structured Data per route
  useEffect(() => {
    let title = 'DS GROWTH – Digital Marketplace & Web Design Agency';
    let desc =
      'Websites, branding, UI/UX templates, and digital products built for global businesses.';

    if (route === '/services') {
      title = 'Website Development Services – DS GROWTH';
      desc =
        'Order business, e-commerce, Shopify, WordPress, real estate, restaurant, and custom web application packages.';
    } else if (route.startsWith('/services/')) {
      const slug = route.replace('/services/', '');
      const svc = services.find((s) => s.slug === slug);
      if (svc) {
        title = `${svc.title} – DS GROWTH`;
        desc = svc.tagline;
      }
    } else if (route === '/products') {
      title = 'Digital Products & Creative Assets – DS GROWTH';
      desc =
        'Download logo packs, UI/UX kits, website templates, source code, resume templates, and business tools.';
    } else if (route.startsWith('/products/')) {
      const slug = route.replace('/products/', '');
      const prod = products.find((p) => p.slug === slug);
      if (prod) {
        title = `${prod.title} – DS GROWTH`;
        desc = prod.description.slice(0, 155);
      }
    } else if (route === '/portfolio') {
      title = 'Client Portfolio & Before/After Case Studies – DS GROWTH';
      desc = 'Explore websites, brand identities, UI/UX systems, and redesign transformations.';
    } else if (route.startsWith('/blog')) {
      title = 'Digital Growth Insights & Agency Journal – DS GROWTH';
      desc = 'Guides on e-commerce architecture, technical SEO, branding, and scalable web engineering.';
    } else if (route === '/contact') {
      title = 'Contact & Request a Free Quote – DS GROWTH';
      desc = 'Book a consultation, request a custom website quote, or message our team via WhatsApp.';
    } else if (route === '/checkout') {
      title = 'Secure Checkout – DS GROWTH';
    } else if (route === '/dashboard') {
      title = 'Customer Portal – DS GROWTH';
    } else if (route === '/admin') {
      title = 'Owner Admin Console – DS GROWTH';
    }

    document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', desc);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', title);
  }, [route, services, products]);

  // Inject Google Analytics dynamically if configured by Owner Admin
  useEffect(() => {
    const gaId = settings.ga_measurement_id?.trim();
    if (!gaId || !/^G-[A-Z0-9]+$/i.test(gaId)) return;
    if (document.getElementById('meridian-ga-script')) return;
    const script = document.createElement('script');
    script.id = 'meridian-ga-script';
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`;
    document.head.appendChild(script);
  }, [settings.ga_measurement_id]);

  const navigate = useCallback((path: string) => {
    if (path !== window.location.pathname) {
      window.history.pushState({}, '', path);
      setRoute(path);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const logout = useCallback(async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    toast('Signed out successfully.');
    if (route === '/admin' || route === '/dashboard') {
      navigate('/');
    }
  }, [navigate, route, toast]);

  const addToCart = useCallback(
    (item: Omit<CartItem, 'quantity'>, openDrawer = true) => {
      setCart((prev) => {
        const existing = prev.find((c) => c.item_key === item.item_key);
        if (existing) {
          return prev.map((c) =>
            c.item_key === item.item_key
              ? {
                  ...c,
                  quantity: c.quantity + 1,
                  custom_requirements: item.custom_requirements || c.custom_requirements,
                }
              : c,
          );
        }
        return [...prev, { ...item, quantity: 1 }];
      });
      toast(`Added "${item.title}" to your cart.`);
      if (openDrawer) setCartOpen(true);
    },
    [toast],
  );

  const buyNow = useCallback(
    (item: Omit<CartItem, 'quantity'>) => {
      addToCart(item, false);
      setCartOpen(false);
      navigate('/checkout');
    },
    [addToCart, navigate],
  );

  const updateCartQty = useCallback((itemKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.item_key === itemKey ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0),
    );
  }, []);

  const removeFromCart = useCallback((itemKey: string) => {
    setCart((prev) => prev.filter((c) => c.item_key !== itemKey));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const openAuthModal = useCallback((tab: 'login' | 'register' = 'login') => {
    setAuthInitialTab(tab);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => setAuthModalOpen(false), []);

  const openQuoteModal = useCallback((mode: InquiryMode = 'quote', subject = '') => {
    setQuoteMode(mode);
    setQuoteSubject(subject);
    setQuoteModalOpen(true);
  }, []);

  const closeQuoteModal = useCallback(() => setQuoteModalOpen(false), []);

  return (
    <AppContext.Provider
      value={{
        route,
        navigate,
        user,
        setUser,
        logout,
        services,
        products,
        portfolio,
        reviews,
        blog,
        settings,
        loading,
        refreshCatalog,
        cart,
        cartOpen,
        setCartOpen,
        addToCart,
        buyNow,
        updateCartQty,
        removeFromCart,
        clearCart,
        authModalOpen,
        authInitialTab,
        openAuthModal,
        closeAuthModal,
        quoteModalOpen,
        quoteMode,
        quoteSubject,
        openQuoteModal,
        closeQuoteModal,
        toast,
      }}
    >
      {children}
      {/* Toast Notifications */}
      <div
        aria-live="polite"
        className="fixed bottom-20 right-4 z-50 flex flex-col gap-2 max-w-sm pointer-events-none no-print"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto px-4 py-3 rounded-lg border text-sm font-medium shadow-lg transition-all ${
              t.type === 'error'
                ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                : 'bg-[#0F172A] border-[#334155] text-white'
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
