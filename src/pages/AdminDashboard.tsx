import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Check,
  DollarSign,
  LogOut,
  MessageSquare,
  Package,
  Plus,
  Settings,
  ShieldAlert,
  ShoppingCart,
  Star,
  Tag,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  OrderStatus,
  PaymentStatus,
  UserRole,
  type Coupon,
  type DigitalProduct,
  type Inquiry,
  type Order,
  type Review,
  type SiteSettings,
  type SupportTicket,
  type User,
  type WebsiteService,
} from '../types/marketplace';

type AdminTab = 'analytics' | 'orders' | 'catalog' | 'customers' | 'coupons' | 'reviews' | 'messages' | 'settings';

export function AdminDashboard() {
  const { user, setUser, logout, services, products, settings, refreshCatalog, toast } = useApp();
  const [tab, setTab] = useState<AdminTab>('analytics');
  const [loading, setLoading] = useState(true);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);

  const [analytics, setAnalytics] = useState({
    paidRevenue: 0,
    pendingRevenue: 0,
    totalOrders: 0,
    pendingApprovals: 0,
    totalCustomers: 0,
    openInquiries: 0,
    openTickets: 0,
    newsletterCount: 0,
  });
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<User[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);

  // New Product form
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProdId, setEditingProdId] = useState<number | null>(null);
  const [prodTitle, setProdTitle] = useState('');
  const [prodCategory, setProdCategory] = useState('Website Templates');
  const [prodType, setProdType] = useState<'ready_made' | 'custom_service'>('ready_made');
  const [prodPrice, setProdPrice] = useState('49');
  const [prodDelivery, setProdDelivery] = useState('Instant Download');
  const [prodDesc, setProdDesc] = useState('');
  const [prodImage, setProdImage] = useState('/src/assets/images/product_ui_templates_1796372698866.jpg');
  const [prodFilename, setProdFilename] = useState('ds-growth-deliverable.txt');
  const [prodContent, setProdContent] = useState('');

  // New Service form
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [svcTitle, setSvcTitle] = useState('');
  const [svcCategory, setSvcCategory] = useState('Business Websites');
  const [svcTagline, setSvcTagline] = useState('');
  const [svcDesc, setSvcDesc] = useState('');
  const [svcBasicPrice, setSvcBasicPrice] = useState('390');
  const [svcStdPrice, setSvcStdPrice] = useState('790');
  const [svcPremPrice, setSvcPremPrice] = useState('1490');

  // New Coupon form
  const [couponCode, setCouponCode] = useState('');
  const [couponType, setCouponType] = useState<'percent' | 'fixed'>('percent');
  const [couponVal, setCouponVal] = useState('20');
  const [couponMin, setCouponMin] = useState('0');

  // Ticket reply state
  const [replyDrafts, setReplyDrafts] = useState<Record<number, string>>({});

  // Site Settings state
  const [siteDraft, setSiteDraft] = useState<SiteSettings>(settings);

  useEffect(() => {
    setSiteDraft(settings);
  }, [settings]);

  const loadAdminOverview = useCallback(async () => {
    if (!user || user.role !== UserRole.ADMIN) {
      setLoading(false);
      return;
    }
    try {
      const res = await fetch('/api/admin/overview');
      if (res.ok) {
        const d = await res.json();
        setAnalytics(d.analytics);
        setOrders(d.orders || []);
        setCustomers(d.customers || []);
        setCoupons(d.coupons || []);
        setReviews(d.reviews || []);
        setInquiries(d.inquiries || []);
        setTickets(d.tickets || []);
      }
    } catch {
      toast('Could not load admin overview.', 'error');
    } finally {
      setLoading(false);
    }
  }, [user, toast]);

  useEffect(() => {
    loadAdminOverview();
  }, [loadAdminOverview]);

  const handleOwnerLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginBusy(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || 'Invalid credentials.');
      } else if (data.user?.role !== UserRole.ADMIN) {
        setLoginError('This account does not have owner administrator permissions.');
      } else {
        setUser(data.user);
        toast('Signed in to Owner Admin Console.');
      }
    } catch {
      setLoginError('Network error while signing in.');
    } finally {
      setLoginBusy(false);
    }
  };

  if (!user || user.role !== UserRole.ADMIN) {
    return (
      <div className="bg-[#F8FAFC] min-h-screen py-16 px-4">
        <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-xl p-8 space-y-5 shadow-sm">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-[#F5F3FF] border border-[#DDD6FE] mx-auto flex items-center justify-center text-[#6D28D9]">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h1 className="font-display text-2xl font-bold text-[#0F172A]">Owner Admin Panel</h1>
            <p className="text-xs text-slate-600">
              Sign in with your administrator email and password to manage products, orders, payments, and site
              settings.
            </p>
          </div>

          {loginError && (
            <div className="px-3.5 py-2.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#991B1B]">
              {loginError}
            </div>
          )}

          <form onSubmit={handleOwnerLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">Admin Email</label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="daniyalshakoor36@gmail.com"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:border-[#6D28D9]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">Password</label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:border-[#6D28D9]"
              />
            </div>
            <button
              type="submit"
              disabled={loginBusy}
              className="w-full py-2.5 px-4 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold transition-colors disabled:opacity-60"
            >
              {loginBusy ? 'Signing In...' : 'Sign In to Admin Panel'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const handleUploadImage = async (file: File, onUrl: (url: string) => void) => {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result));
      r.onerror = reject;
      r.readAsDataURL(file);
    });
    const res = await fetch('/api/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filename: file.name, dataUrl }),
    });
    const data = await res.json();
    if (res.ok) {
      onUrl(data.url);
      toast('Asset uploaded.');
    } else {
      toast(data.error || 'Upload failed.', 'error');
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingProdId ? `/api/admin/products/${editingProdId}` : '/api/admin/products';
    const method = editingProdId ? 'PUT' : 'POST';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: prodTitle,
        category: prodCategory,
        product_type: prodType,
        price: Number(prodPrice),
        delivery_time: prodDelivery,
        description: prodDesc,
        features: ['Commercial license included', 'Verified production quality', 'Dedicated support'],
        image_url: prodImage,
        download_filename: prodFilename,
        download_content: prodContent,
      }),
    });
    if (res.ok) {
      toast(editingProdId ? 'Product updated.' : 'Product created.');
      setShowProductForm(false);
      setEditingProdId(null);
      setProdTitle('');
      setProdDesc('');
      refreshCatalog();
    } else {
      const err = await res.json();
      toast(err.error || 'Failed to save product.', 'error');
    }
  };

  const handleEditProduct = (p: DigitalProduct) => {
    setEditingProdId(p.id);
    setProdTitle(p.title);
    setProdCategory(p.category);
    setProdType(p.product_type);
    setProdPrice(String(p.price));
    setProdDelivery(p.delivery_time);
    setProdDesc(p.description);
    setProdImage(p.image_url);
    setProdFilename(p.download_filename);
    setShowProductForm(true);
  };

  const handleDeleteProduct = async (id: number) => {
    const res = await fetch(`/api/admin/products/${id}`, { method: 'DELETE' });
    if (res.ok) {
      toast('Product deleted.');
      refreshCatalog();
    }
  };

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/services', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: svcTitle,
        category: svcCategory,
        tagline: svcTagline || svcTitle,
        description: svcDesc,
        features: ['Responsive Architecture', 'Technical SEO', 'Conversion Forms', 'Speed Optimized'],
        benefits: ['Higher conversions', 'Full ownership'],
        packages: [
          {
            tier: 'Basic',
            price: Number(svcBasicPrice),
            delivery_days: 5,
            revisions: '2 rounds',
            summary: 'Starter build package.',
            deliverables: ['Core pages', 'Mobile layout', 'Contact form'],
          },
          {
            tier: 'Standard',
            price: Number(svcStdPrice),
            delivery_days: 8,
            revisions: '4 rounds',
            summary: 'Growth business package.',
            deliverables: ['Up to 10 pages', 'CMS & SEO', 'Analytics setup'],
          },
          {
            tier: 'Premium',
            price: Number(svcPremPrice),
            delivery_days: 14,
            revisions: 'Unlimited during build',
            summary: 'Full enterprise package.',
            deliverables: ['Custom architecture', 'Integrations', 'Priority care'],
          },
        ],
      }),
    });
    if (res.ok) {
      toast('Website service package added.');
      setShowServiceForm(false);
      setSvcTitle('');
      setSvcTagline('');
      setSvcDesc('');
      refreshCatalog();
    } else {
      const err = await res.json();
      toast(err.error || 'Could not add service.', 'error');
    }
  };

  const handleQuickPriceService = async (svc: WebsiteService, newBasicPrice: number) => {
    if (!Number.isFinite(newBasicPrice) || newBasicPrice <= 0) return;
    const updatedPkgs = svc.packages.map((p, idx) => (idx === 0 ? { ...p, price: newBasicPrice } : p));
    const res = await fetch(`/api/admin/services/${svc.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ packages: updatedPkgs }),
    });
    if (res.ok) {
      toast(`Updated starting price for ${svc.category}.`);
      refreshCatalog();
    }
  };

  const handleDeleteService = async (id: number) => {
    const res = await fetch(`/api/admin/services/${id}`, { method: 'DELETE' });
    if (res.ok) {
      toast('Service removed.');
      refreshCatalog();
    }
  };

  const handleUpdateOrder = async (orderId: number, payment_status: PaymentStatus, order_status: OrderStatus) => {
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ payment_status, order_status }),
    });
    if (res.ok) {
      toast('Order status updated.');
      loadAdminOverview();
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/coupons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: couponCode,
        discount_type: couponType,
        discount_value: Number(couponVal),
        min_order: Number(couponMin || 0),
      }),
    });
    if (res.ok) {
      toast('Coupon created.');
      setCouponCode('');
      loadAdminOverview();
    } else {
      const d = await res.json();
      toast(d.error || 'Failed to create coupon.', 'error');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(siteDraft),
    });
    if (res.ok) {
      toast('Website content and SEO settings updated.');
      refreshCatalog();
    }
  };

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingCart },
    { id: 'catalog', label: 'Products & Services', icon: Package },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'coupons', label: 'Coupons', icon: Tag },
    { id: 'reviews', label: 'Reviews', icon: Star },
    { id: 'messages', label: `Messages (${inquiries.length + tickets.length})`, icon: MessageSquare },
    { id: 'settings', label: 'Site & SEO', icon: Settings },
  ];

  return (
    <div className="bg-[#F8FAFC] min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="bg-[#0A0F1E] text-white rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A78BFA]">
              Owner Management Console
            </p>
            <h1 className="font-display text-2xl font-bold mt-0.5">DS GROWTH Control Center</h1>
          </div>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-700 hover:border-slate-500 text-xs font-semibold self-start sm:self-auto"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Nav Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  tab === t.id
                    ? 'bg-[#6D28D9] text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-sm text-slate-500">
            Loading business metrics...
          </div>
        ) : (
          <>
            {/* ANALYTICS */}
            {tab === 'analytics' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white border border-slate-200 rounded-xl p-5">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>Verified Paid Revenue</span>
                      <DollarSign className="w-4 h-4 text-[#16A34A]" />
                    </div>
                    <p className="font-mono text-2xl font-bold text-[#0F172A] mt-2 tabular-nums">
                      ${analytics.paidRevenue.toFixed(2)}
                    </p>
                    <p className="text-xs text-slate-500 mt-1 tabular-nums">
                      +${analytics.pendingRevenue.toFixed(2)} pending verification
                    </p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-5">
                    <p className="text-xs text-slate-500">Total Orders</p>
                    <p className="font-mono text-2xl font-bold text-[#0F172A] mt-2 tabular-nums">
                      {analytics.totalOrders}
                    </p>
                    <p className="text-xs text-[#D97706] mt-1 font-semibold tabular-nums">
                      {analytics.pendingApprovals} awaiting payment approval
                    </p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-5">
                    <p className="text-xs text-slate-500">Registered Customers</p>
                    <p className="font-mono text-2xl font-bold text-[#0F172A] mt-2 tabular-nums">
                      {analytics.totalCustomers}
                    </p>
                    <p className="text-xs text-slate-500 mt-1 tabular-nums">
                      {analytics.newsletterCount} newsletter subscribers
                    </p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-5">
                    <p className="text-xs text-slate-500">Active Leads &amp; Support</p>
                    <p className="font-mono text-2xl font-bold text-[#0F172A] mt-2 tabular-nums">
                      {analytics.openInquiries + analytics.openTickets}
                    </p>
                    <p className="text-xs text-slate-500 mt-1 tabular-nums">
                      {analytics.openInquiries} new quotes · {analytics.openTickets} open tickets
                    </p>
                  </div>
                </div>

                {/* Payment Method Revenue Split */}
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <h2 className="font-display font-bold text-base text-[#0F172A]">Catalog &amp; Payment Breakdown</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                    <div className="space-y-2">
                      <p className="font-semibold text-slate-500">Catalog Inventory</p>
                      <div className="flex justify-between py-2 border-b border-slate-100">
                        <span>Website Service Categories</span>
                        <span className="font-mono font-bold tabular-nums">{services.length}</span>
                      </div>
                      <div className="flex justify-between py-2 border-b border-slate-100">
                        <span>Digital Products &amp; Templates</span>
                        <span className="font-mono font-bold tabular-nums">{products.length}</span>
                      </div>
                      <div className="flex justify-between py-2">
                        <span>Active Discount Coupons</span>
                        <span className="font-mono font-bold tabular-nums">
                          {coupons.filter((c) => c.active).length}
                        </span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <p className="font-semibold text-slate-500">Recent Orders</p>
                      {orders.slice(0, 4).map((o) => (
                        <div key={o.id} className="flex justify-between py-2 border-b border-slate-100">
                          <span>
                            <span className="font-mono font-semibold">{o.order_number}</span> · {o.customer_name}
                          </span>
                          <span className="font-mono font-semibold tabular-nums">${o.total.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ORDERS & PAYMENTS */}
            {tab === 'orders' && (
              <div className="space-y-4">
                {orders.map((ord) => (
                  <div key={ord.id} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-mono font-bold text-sm text-[#0F172A]">{ord.order_number}</span>
                          <span>·</span>
                          <span className="font-semibold text-[#0F172A]">{ord.customer_name}</span>
                          <span>({ord.customer_email})</span>
                          <span>·</span>
                          <span>{ord.customer_country}</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                          Method: <span className="font-semibold text-[#0F172A]">{ord.payment_method}</span> · Ref:{' '}
                          <span className="font-mono">{ord.payment_reference}</span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-bold text-base text-[#0F172A] mr-2 tabular-nums">
                          ${ord.total.toFixed(2)}
                        </span>
                        {ord.payment_status !== PaymentStatus.PAID && (
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateOrder(
                                ord.id,
                                PaymentStatus.PAID,
                                ord.order_status === OrderStatus.PENDING
                                  ? OrderStatus.IN_PROGRESS
                                  : ord.order_status,
                              )
                            }
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#16A34A] text-white text-xs font-semibold"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Approve Payment</span>
                          </button>
                        )}
                        <select
                          value={ord.payment_status}
                          onChange={(e) =>
                            handleUpdateOrder(ord.id, e.target.value as PaymentStatus, ord.order_status)
                          }
                          aria-label="Payment status"
                          className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                        >
                          <option value={PaymentStatus.PENDING_VERIFICATION}>Pending Verification</option>
                          <option value={PaymentStatus.PAID}>Paid</option>
                          <option value={PaymentStatus.REFUNDED}>Refunded</option>
                        </select>
                        <select
                          value={ord.order_status}
                          onChange={(e) =>
                            handleUpdateOrder(ord.id, ord.payment_status, e.target.value as OrderStatus)
                          }
                          aria-label="Order status"
                          className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                        >
                          <option value={OrderStatus.PENDING}>Pending</option>
                          <option value={OrderStatus.IN_PROGRESS}>In Progress</option>
                          <option value={OrderStatus.REVIEW}>In Review</option>
                          <option value={OrderStatus.COMPLETED}>Completed</option>
                          <option value={OrderStatus.CANCELLED}>Cancelled</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="space-y-1">
                        <p className="font-semibold text-slate-500">Items Purchased</p>
                        {ord.items.map((item, idx) => (
                          <p key={idx} className="text-[#0F172A]">
                            {item.quantity}x {item.title} {item.package_tier ? `(${item.package_tier})` : ''} — $
                            {(item.price * item.quantity).toFixed(2)}
                          </p>
                        ))}
                      </div>
                      <div className="space-y-1">
                        <p className="font-semibold text-slate-500">Customer Requirements &amp; Files</p>
                        <p className="text-slate-700">{ord.requirements_text || 'No notes provided.'}</p>
                        {ord.reference_files.map((f, i) => (
                          <a
                            key={i}
                            href={f.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block text-[#6D28D9] hover:underline"
                          >
                            Attachment: {f.original_name}
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* CATALOG MANAGER (PRODUCTS & SERVICES) */}
            {tab === 'catalog' && (
              <div className="space-y-8">
                {/* Digital Products Section */}
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display font-bold text-lg text-[#0F172A]">Digital Products Catalog</h2>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingProdId(null);
                        setProdTitle('');
                        setProdDesc('');
                        setShowProductForm((v) => !v);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#6D28D9] text-white text-xs font-semibold"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{showProductForm ? 'Close Form' : 'Add Digital Product'}</span>
                    </button>
                  </div>

                  {showProductForm && (
                    <form onSubmit={handleSaveProduct} className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <input
                          type="text"
                          required
                          value={prodTitle}
                          onChange={(e) => setProdTitle(e.target.value)}
                          placeholder="Product Title"
                          className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                        />
                        <select
                          value={prodCategory}
                          onChange={(e) => setProdCategory(e.target.value)}
                          className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                        >
                          <option>Logo Designs</option>
                          <option>Graphic Design Services</option>
                          <option>Social Media Post Designs</option>
                          <option>Website Templates</option>
                          <option>UI/UX Designs</option>
                          <option>Business Cards</option>
                          <option>CV and Resume Templates</option>
                          <option>Digital Marketing Services</option>
                          <option>E-books</option>
                          <option>Website Source Code</option>
                          <option>Digital Business Tools</option>
                        </select>
                        <select
                          value={prodType}
                          onChange={(e) => setProdType(e.target.value as typeof prodType)}
                          className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                        >
                          <option value="ready_made">Ready-Made (Instant Download)</option>
                          <option value="custom_service">Custom Work Service</option>
                        </select>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <input
                          type="number"
                          required
                          min="1"
                          value={prodPrice}
                          onChange={(e) => setProdPrice(e.target.value)}
                          placeholder="Price (USD)"
                          className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                        />
                        <input
                          type="text"
                          value={prodDelivery}
                          onChange={(e) => setProdDelivery(e.target.value)}
                          placeholder="Delivery Time (e.g. Instant Download)"
                          className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                        />
                        <input
                          type="text"
                          value={prodFilename}
                          onChange={(e) => setProdFilename(e.target.value)}
                          placeholder="Download Filename (e.g. kit.zip)"
                          className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white font-mono"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                        <input
                          type="text"
                          value={prodImage}
                          onChange={(e) => setProdImage(e.target.value)}
                          placeholder="Product Image URL"
                          className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                        />
                        <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#6D28D9] cursor-pointer">
                          <Upload className="w-4 h-4" />
                          <span>Upload Product Image</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="sr-only"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) handleUploadImage(f, setProdImage);
                            }}
                          />
                        </label>
                      </div>
                      <textarea
                        required
                        rows={2}
                        value={prodDesc}
                        onChange={(e) => setProdDesc(e.target.value)}
                        placeholder="Product description..."
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                      />
                      <textarea
                        rows={2}
                        value={prodContent}
                        onChange={(e) => setProdContent(e.target.value)}
                        placeholder="Downloadable deliverable file text / license / JSON content (optional)"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono bg-white"
                      />
                      <button
                        type="submit"
                        className="px-5 py-2 rounded-lg bg-[#0F172A] text-white text-xs font-semibold"
                      >
                        {editingProdId ? 'Update Product' : 'Save Product'}
                      </button>
                    </form>
                  )}

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-slate-200 text-slate-500">
                        <tr>
                          <th className="py-2.5 pr-4">Title</th>
                          <th className="py-2.5 pr-4">Category</th>
                          <th className="py-2.5 pr-4">Type</th>
                          <th className="py-2.5 pr-4 text-right">Price</th>
                          <th className="py-2.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {products.map((p) => (
                          <tr key={p.id}>
                            <td className="py-3 pr-4 font-semibold text-[#0F172A]">{p.title}</td>
                            <td className="py-3 pr-4 text-slate-600">{p.category}</td>
                            <td className="py-3 pr-4 text-slate-600">
                              {p.product_type === 'ready_made' ? 'Instant' : 'Custom'}
                            </td>
                            <td className="py-3 pr-4 text-right font-mono font-bold tabular-nums">${p.price}</td>
                            <td className="py-3 text-right space-x-2 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => handleEditProduct(p)}
                                className="text-[#6D28D9] font-semibold hover:underline"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(p.id)}
                                className="text-[#DC2626] font-semibold hover:underline"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Website Services Section */}
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display font-bold text-lg text-[#0F172A]">Website Service Packages</h2>
                    <button
                      type="button"
                      onClick={() => setShowServiceForm((v) => !v)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F172A] text-white text-xs font-semibold"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{showServiceForm ? 'Close Form' : 'Add Website Service'}</span>
                    </button>
                  </div>

                  {showServiceForm && (
                    <form onSubmit={handleCreateService} className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <input
                          type="text"
                          required
                          value={svcTitle}
                          onChange={(e) => setSvcTitle(e.target.value)}
                          placeholder="Service Title"
                          className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                        />
                        <input
                          type="text"
                          required
                          value={svcCategory}
                          onChange={(e) => setSvcCategory(e.target.value)}
                          placeholder="Category (e.g. SaaS Websites)"
                          className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                        />
                      </div>
                      <input
                        type="text"
                        value={svcTagline}
                        onChange={(e) => setSvcTagline(e.target.value)}
                        placeholder="Short tagline"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                      />
                      <textarea
                        required
                        rows={2}
                        value={svcDesc}
                        onChange={(e) => setSvcDesc(e.target.value)}
                        placeholder="Detailed service description"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                      />
                      <div className="grid grid-cols-3 gap-3">
                        <input
                          type="number"
                          value={svcBasicPrice}
                          onChange={(e) => setSvcBasicPrice(e.target.value)}
                          placeholder="Basic $"
                          className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                        />
                        <input
                          type="number"
                          value={svcStdPrice}
                          onChange={(e) => setSvcStdPrice(e.target.value)}
                          placeholder="Standard $"
                          className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                        />
                        <input
                          type="number"
                          value={svcPremPrice}
                          onChange={(e) => setSvcPremPrice(e.target.value)}
                          placeholder="Premium $"
                          className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                        />
                      </div>
                      <button
                        type="submit"
                        className="px-5 py-2 rounded-lg bg-[#6D28D9] text-white text-xs font-semibold"
                      >
                        Publish Service
                      </button>
                    </form>
                  )}

                  <div className="divide-y divide-slate-100 text-xs">
                    {services.map((s) => (
                      <div key={s.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <p className="font-semibold text-[#0F172A]">{s.title}</p>
                          <p className="text-slate-500">
                            {s.category} · Basic ${s.packages[0]?.price} / Standard ${s.packages[1]?.price} / Premium $
                            {s.packages[2]?.price}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            defaultValue={s.packages[0]?.price}
                            onBlur={(e) => {
                              const val = Number(e.target.value);
                              if (val !== s.packages[0]?.price) handleQuickPriceService(s, val);
                            }}
                            aria-label={`Basic price for ${s.title}`}
                            className="w-24 px-2.5 py-1.5 rounded-lg border border-slate-300 font-mono text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => handleDeleteService(s.id)}
                            className="p-1.5 text-slate-400 hover:text-[#DC2626]"
                            aria-label={`Delete ${s.title}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* CUSTOMERS */}
            {tab === 'customers' && (
              <div className="bg-white border border-slate-200 rounded-xl p-6 overflow-x-auto">
                <h2 className="font-display font-bold text-lg text-[#0F172A] mb-4">Registered Users &amp; Customers</h2>
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 text-slate-500">
                    <tr>
                      <th className="py-2.5 pr-4">Name</th>
                      <th className="py-2.5 pr-4">Email</th>
                      <th className="py-2.5 pr-4">Role</th>
                      <th className="py-2.5 pr-4">Company</th>
                      <th className="py-2.5">Country</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {customers.map((c) => (
                      <tr key={c.id}>
                        <td className="py-3 pr-4 font-semibold text-[#0F172A]">{c.name}</td>
                        <td className="py-3 pr-4 font-mono">{c.email}</td>
                        <td className="py-3 pr-4 capitalize">{c.role}</td>
                        <td className="py-3 pr-4 text-slate-600">{c.company || '—'}</td>
                        <td className="py-3 text-slate-600">{c.country}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* COUPONS */}
            {tab === 'coupons' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <h2 className="font-display font-bold text-base text-[#0F172A]">Create Discount Coupon</h2>
                  <form onSubmit={handleCreateCoupon} className="space-y-3">
                    <input
                      type="text"
                      required
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder="Code (e.g. AGENCY20)"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs uppercase font-mono"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={couponType}
                        onChange={(e) => setCouponType(e.target.value as 'percent' | 'fixed')}
                        className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                      >
                        <option value="percent">Percent (%)</option>
                        <option value="fixed">Fixed ($)</option>
                      </select>
                      <input
                        type="number"
                        required
                        min="1"
                        value={couponVal}
                        onChange={(e) => setCouponVal(e.target.value)}
                        placeholder="Value"
                        className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
                      />
                    </div>
                    <input
                      type="number"
                      min="0"
                      value={couponMin}
                      onChange={(e) => setCouponMin(e.target.value)}
                      placeholder="Min Order ($)"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
                    />
                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-lg bg-[#6D28D9] text-white text-xs font-semibold"
                    >
                      Create Coupon
                    </button>
                  </form>
                </div>

                <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-3">
                  <h2 className="font-display font-bold text-base text-[#0F172A]">Active &amp; Past Coupons</h2>
                  <div className="divide-y divide-slate-100 text-xs">
                    {coupons.map((c) => (
                      <div key={c.id} className="py-3 flex items-center justify-between gap-4">
                        <div>
                          <span className="font-mono font-bold text-sm text-[#0F172A]">{c.code}</span>
                          <p className="text-slate-500 mt-0.5 tabular-nums">
                            {c.discount_type === 'percent' ? `${c.discount_value}% off` : `$${c.discount_value} off`} ·
                            Min ${c.min_order} · Used {c.usage_count} times
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={async () => {
                              await fetch(`/api/admin/coupons/${c.id}`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ active: !c.active }),
                              });
                              loadAdminOverview();
                            }}
                            className={`px-3 py-1.5 rounded-lg font-semibold ${
                              c.active ? 'bg-[#F0FDF4] text-[#16A34A]' : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {c.active ? 'Active' : 'Paused'}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await fetch(`/api/admin/coupons/${c.id}`, { method: 'DELETE' });
                              loadAdminOverview();
                            }}
                            className="p-1.5 text-slate-400 hover:text-[#DC2626]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* REVIEWS */}
            {tab === 'reviews' && (
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <h2 className="font-display font-bold text-lg text-[#0F172A]">Manage Customer Reviews</h2>
                <div className="divide-y divide-slate-100 text-xs">
                  {reviews.map((r) => (
                    <div key={r.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <p className="font-semibold text-[#0F172A]">
                          {r.author_name} ({r.author_company}) — {r.rating}/5 Stars
                        </p>
                        <p className="text-slate-600">{r.comment}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch(`/api/admin/reviews/${r.id}`, {
                              method: 'PUT',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ approved: !r.approved }),
                            });
                            loadAdminOverview();
                            refreshCatalog();
                          }}
                          className={`px-3 py-1.5 rounded-lg font-semibold ${
                            r.approved ? 'bg-[#F0FDF4] text-[#16A34A]' : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {r.approved ? 'Published' : 'Hidden'}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch(`/api/admin/reviews/${r.id}`, { method: 'DELETE' });
                            loadAdminOverview();
                            refreshCatalog();
                          }}
                          className="p-1.5 text-slate-400 hover:text-[#DC2626]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* MESSAGES & SUPPORT TICKETS */}
            {tab === 'messages' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <h2 className="font-display font-bold text-base text-[#0F172A]">
                    Contact &amp; Quote Inquiries ({inquiries.length})
                  </h2>
                  {inquiries.length === 0 ? (
                    <p className="text-xs text-slate-500">No inquiries yet.</p>
                  ) : (
                    <div className="space-y-3 text-xs">
                      {inquiries.map((inq) => (
                        <div key={inq.id} className="p-4 rounded-xl border border-slate-200 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-[#0F172A]">
                              {inq.name} · {inq.type.replace('_', ' ')}
                            </span>
                            <select
                              value={inq.status}
                              onChange={async (e) => {
                                await fetch(`/api/admin/inquiries/${inq.id}`, {
                                  method: 'PUT',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({ status: e.target.value }),
                                });
                                loadAdminOverview();
                              }}
                              className="px-2 py-1 rounded border border-slate-300 bg-white"
                            >
                              <option value="new">New</option>
                              <option value="replied">Replied</option>
                              <option value="closed">Closed</option>
                            </select>
                          </div>
                          <p className="text-slate-500">
                            {inq.email} {inq.phone ? `· ${inq.phone}` : ''} · {inq.service_interest} ({inq.budget_range})
                          </p>
                          <p className="text-slate-700">{inq.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <h2 className="font-display font-bold text-base text-[#0F172A]">
                    Customer Support Tickets ({tickets.length})
                  </h2>
                  {tickets.length === 0 ? (
                    <p className="text-xs text-slate-500">No support tickets yet.</p>
                  ) : (
                    <div className="space-y-3 text-xs">
                      {tickets.map((t) => (
                        <div key={t.id} className="p-4 rounded-xl border border-slate-200 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-[#0F172A]">{t.subject}</span>
                            <span className="text-[#6D28D9] font-semibold capitalize">{t.status}</span>
                          </div>
                          <p className="text-slate-500">
                            {t.customer_name} ({t.customer_email}) {t.order_number ? `· ${t.order_number}` : ''}
                          </p>
                          <p className="text-slate-700">{t.message}</p>
                          <div className="flex gap-2 pt-1">
                            <input
                              type="text"
                              value={replyDrafts[t.id] ?? t.admin_reply}
                              onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [t.id]: e.target.value }))}
                              placeholder="Write official agency reply..."
                              className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300"
                            />
                            <button
                              type="button"
                              onClick={async () => {
                                await fetch(`/api/admin/tickets/${t.id}`, {
                                  method: 'PUT',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({
                                    admin_reply: replyDrafts[t.id] ?? t.admin_reply,
                                    status: 'answered',
                                  }),
                                });
                                toast('Reply sent.');
                                loadAdminOverview();
                              }}
                              className="px-3.5 py-1.5 rounded-lg bg-[#0F172A] text-white font-semibold"
                            >
                              Reply
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* SITE CONTENT & SEO SETTINGS */}
            {tab === 'settings' && (
              <form onSubmit={handleSaveSettings} className="bg-white border border-slate-200 rounded-xl p-6 max-w-3xl space-y-4">
                <h2 className="font-display font-bold text-lg text-[#0F172A]">Website Content &amp; Analytics Settings</h2>
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">Hero Headline</label>
                  <input
                    type="text"
                    value={siteDraft.hero_headline}
                    onChange={(e) => setSiteDraft({ ...siteDraft, hero_headline: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">Hero Subheading</label>
                  <textarea
                    rows={2}
                    value={siteDraft.hero_subheading}
                    onChange={(e) => setSiteDraft({ ...siteDraft, hero_subheading: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">Top Promo Announcement Bar</label>
                  <input
                    type="text"
                    value={siteDraft.promo_banner}
                    onChange={(e) => setSiteDraft({ ...siteDraft, promo_banner: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] mb-1">WhatsApp Number</label>
                    <input
                      type="text"
                      value={siteDraft.whatsapp_number}
                      onChange={(e) => setSiteDraft({ ...siteDraft, whatsapp_number: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] mb-1">Contact Email</label>
                    <input
                      type="email"
                      value={siteDraft.contact_email}
                      onChange={(e) => setSiteDraft({ ...siteDraft, contact_email: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] mb-1">Google Analytics ID</label>
                    <input
                      type="text"
                      value={siteDraft.ga_measurement_id}
                      onChange={(e) => setSiteDraft({ ...siteDraft, ga_measurement_id: e.target.value })}
                      placeholder="G-XXXXXXXXXX"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold"
                >
                  Save Website Settings
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}
