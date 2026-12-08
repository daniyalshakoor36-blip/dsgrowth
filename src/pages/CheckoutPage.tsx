import React, { useState } from 'react';
import { CheckCircle2, CreditCard, Lock, ShieldCheck, Tag } from 'lucide-react';
import { InvoiceModal } from '../components/InvoiceModal';
import { useApp } from '../context/AppContext';
import { PaymentMethod, PaymentStatus, type Order } from '../types/marketplace';

const PAYMENT_OPTIONS: Array<{
  method: PaymentMethod;
  subtitle: string;
  instructions: string;
  needsReference: boolean;
}> = [
  {
    method: PaymentMethod.STRIPE,
    subtitle: 'Visa, Mastercard, Amex & Apple Pay (Instant)',
    instructions: 'Card payment authorized securely. Instant receipt and digital download access.',
    needsReference: false,
  },
  {
    method: PaymentMethod.PAYPAL,
    subtitle: 'PayPal Balance or Global Cards (Instant)',
    instructions: 'Authorized immediately via PayPal Buyer Protection.',
    needsReference: false,
  },
  {
    method: PaymentMethod.BINANCE_PAY,
    subtitle: 'Binance Pay / USDT (TRC20)',
    instructions: 'Send exact USD/USDT amount to Binance Pay ID: 482910345 (DS GROWTH) or TRC20 Wallet: TV7xDSGROWTH99USDT88kL2 and enter your TXID below.',
    needsReference: true,
  },
  {
    method: PaymentMethod.BANK_TRANSFER,
    subtitle: 'International Wire / SWIFT / Local IBAN',
    instructions: 'Bank: Meezan / Wise Business · IBAN: PK36MEZN0002910104829104 · SWIFT: MEZNPKKA. Enter your transfer reference below.',
    needsReference: true,
  },
  {
    method: PaymentMethod.JAZZCASH,
    subtitle: 'Pakistan Mobile Wallet (PKR Equivalent)',
    instructions: 'Send PKR equivalent ($1 = 278 PKR) to JazzCash Merchant Account: 0326-4283295 (DS GROWTH) and enter your 11-digit TID below.',
    needsReference: true,
  },
  {
    method: PaymentMethod.EASYPAISA,
    subtitle: 'Pakistan Mobile Wallet (PKR Equivalent)',
    instructions: 'Send PKR equivalent ($1 = 278 PKR) to Easypaisa Account: 0326-4283295 (Daniyal Shakoor / DS GROWTH) and enter your TID below.',
    needsReference: true,
  },
];

export function CheckoutPage() {
  const { cart, clearCart, user, navigate, toast, openAuthModal } = useApp();
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerCountry, setCustomerCountry] = useState(user?.country || 'United States');
  const [requirementsText, setRequirementsText] = useState('');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountAmount: number } | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.STRIPE);
  const [paymentReference, setPaymentReference] = useState('');
  const [cardLast4, setCardLast4] = useState('4242');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [showInvoice, setShowInvoice] = useState(false);

  const subtotal = Number(cart.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2));
  const discountAmount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const total = Number(Math.max(0, subtotal - discountAmount).toFixed(2));

  const selectedRail = PAYMENT_OPTIONS.find((p) => p.method === paymentMethod)!;

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponInput, subtotal }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || 'Invalid coupon.', 'error');
        setAppliedCoupon(null);
      } else {
        setAppliedCoupon({ code: data.coupon.code, discountAmount: data.discountAmount });
        toast(`Coupon ${data.coupon.code} applied (-$${data.discountAmount.toFixed(2)}).`);
      }
    } catch {
      toast('Could not validate coupon.', 'error');
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    setSubmitting(true);
    try {
      const refValue = selectedRail.needsReference
        ? paymentReference.trim()
        : paymentMethod === PaymentMethod.STRIPE
          ? `CARD-****${cardLast4.slice(-4) || '4242'}`
          : `PAYPAL-${customerEmail}`;

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: customerName,
          customer_email: customerEmail,
          customer_country: customerCountry,
          items: cart,
          discount_code: appliedCoupon?.code || '',
          payment_method: paymentMethod,
          payment_reference: refValue,
          requirements_text: requirementsText,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || 'Checkout failed.', 'error');
      } else {
        setConfirmedOrder(data.order);
        clearCart();
        toast(`Order ${data.order.order_number} confirmed!`);
      }
    } catch {
      toast('Network error during checkout.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="bg-[#F8FAFC] min-h-screen py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-[#F0FDF4] border border-[#BBF7D0] flex items-center justify-center text-[#16A34A] shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#6D28D9]">
                  Order Confirmation
                </p>
                <h1 className="font-display text-2xl font-bold text-[#0F172A] mt-0.5">
                  Thank you, {confirmedOrder.customer_name}
                </h1>
                <p className="text-sm text-slate-600 mt-1">
                  Order <span className="font-mono font-semibold text-[#0F172A]">{confirmedOrder.order_number}</span>{' '}
                  has been recorded via {confirmedOrder.payment_method}.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
              <div>
                <p className="text-slate-500">Payment Status</p>
                <p
                  className={`font-semibold mt-1 ${
                    confirmedOrder.payment_status === PaymentStatus.PAID ? 'text-[#16A34A]' : 'text-[#D97706]'
                  }`}
                >
                  {confirmedOrder.payment_status === PaymentStatus.PAID
                    ? 'Paid & Verified'
                    : 'Pending Verification'}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Order Progress</p>
                <p className="font-semibold text-[#0F172A] mt-1 capitalize">
                  {confirmedOrder.order_status.replace('_', ' ')}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Total Charged</p>
                <p className="font-mono font-bold text-sm text-[#0F172A] mt-0.5 tabular-nums">
                  ${confirmedOrder.total.toFixed(2)}
                </p>
              </div>
            </div>

            {confirmedOrder.payment_status === PaymentStatus.PENDING_VERIFICATION && (
              <div className="p-4 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E]">
                Your manual payment reference (<span className="font-mono">{confirmedOrder.payment_reference}</span>)
                is queued for owner verification. Instant digital downloads unlock as soon as payment is approved.
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowInvoice(true)}
                className="px-5 py-2.5 rounded-lg bg-[#0F172A] text-white text-xs font-semibold"
              >
                View Automatic Order Receipt
              </button>
              {user ? (
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="px-5 py-2.5 rounded-lg bg-[#6D28D9] text-white text-xs font-semibold"
                >
                  Go to Customer Dashboard &amp; Downloads
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => openAuthModal('register')}
                  className="px-5 py-2.5 rounded-lg bg-[#6D28D9] text-white text-xs font-semibold"
                >
                  Create Account to Track &amp; Download
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate('/')}
                className="px-4 py-2.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700"
              >
                Return Home
              </button>
            </div>
          </div>
        </div>

        {showInvoice && <InvoiceModal order={confirmedOrder} onClose={() => setShowInvoice(false)} />}
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="bg-white min-h-screen py-20 px-4 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#0F172A]">Your checkout bag is empty</h1>
        <p className="text-sm text-slate-600">Select a website package or digital asset before checking out.</p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/services')}
            className="px-5 py-2.5 rounded-lg bg-[#0F172A] text-white text-xs font-semibold"
          >
            Browse Website Services
          </button>
          <button
            type="button"
            onClick={() => navigate('/products')}
            className="px-5 py-2.5 rounded-lg bg-[#6D28D9] text-white text-xs font-semibold"
          >
            Browse Digital Products
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F8FAFC] min-h-screen py-10 sm:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6D28D9]">Secure Checkout</p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] mt-0.5">
              Complete Your Order
            </h1>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-xs text-slate-600">
            <Lock className="w-4 h-4 text-[#16A34A]" />
            <span>Encrypted Order &amp; Automatic Receipt</span>
          </div>
        </div>

        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Billing & Payment Methods */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h2 className="font-display font-bold text-base text-[#0F172A]">01. Customer Information</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">Full Name</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:border-[#6D28D9]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">Email Address (For Receipt)</label>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:border-[#6D28D9]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">Country / Region</label>
                <input
                  type="text"
                  required
                  value={customerCountry}
                  onChange={(e) => setCustomerCountry(e.target.value)}
                  placeholder="United States, UK, Pakistan, UAE..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:border-[#6D28D9]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Project Requirements / Delivery Notes (Optional)
                </label>
                <textarea
                  rows={3}
                  value={requirementsText}
                  onChange={(e) => setRequirementsText(e.target.value)}
                  placeholder="Share domain name, brand guidelines, or special instructions (you can also upload reference files in your Dashboard after ordering)."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:border-[#6D28D9]"
                />
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-base text-[#0F172A]">02. Select Payment Method</h2>
                <CreditCard className="w-4 h-4 text-[#6D28D9]" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PAYMENT_OPTIONS.map((opt) => (
                  <button
                    key={opt.method}
                    type="button"
                    onClick={() => setPaymentMethod(opt.method)}
                    className={`p-3.5 rounded-xl border text-left transition-colors ${
                      paymentMethod === opt.method
                        ? 'border-[#6D28D9] bg-[#F5F3FF]'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <p className="text-xs font-bold text-[#0F172A]">{opt.method}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{opt.subtitle}</p>
                  </button>
                ))}
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <p className="text-xs text-slate-700 leading-relaxed">{selectedRail.instructions}</p>

                {paymentMethod === PaymentMethod.STRIPE && (
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#0F172A] mb-1">
                        Card Number (Demo Auth)
                      </label>
                      <input
                        type="text"
                        value={cardLast4}
                        onChange={(e) => setCardLast4(e.target.value)}
                        placeholder="4242 4242 4242 4242"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#0F172A] mb-1">Expiry / CVC</label>
                      <input
                        type="text"
                        defaultValue="08/29 · 842"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono bg-white"
                      />
                    </div>
                  </div>
                )}

                {selectedRail.needsReference && (
                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                      Transaction ID / Reference Number ({paymentMethod})
                    </label>
                    <input
                      type="text"
                      required
                      value={paymentReference}
                      onChange={(e) => setPaymentReference(e.target.value)}
                      placeholder="Enter your TXID / TID / Bank Reference"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs font-mono bg-white focus:border-[#6D28D9]"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Order Summary */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5 lg:sticky lg:top-24">
            <h2 className="font-display font-bold text-base text-[#0F172A]">Order Summary</h2>

            <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
              {cart.map((item) => (
                <div key={item.item_key} className="py-3 flex items-start justify-between gap-3 text-xs">
                  <div>
                    <p className="font-semibold text-[#0F172A]">{item.title}</p>
                    <p className="text-slate-500 mt-0.5">
                      {item.package_tier ? `${item.package_tier} · ` : ''}Qty {item.quantity} · {item.delivery_time}
                    </p>
                  </div>
                  <span className="font-mono font-semibold text-[#0F172A] tabular-nums shrink-0">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            {/* Discount Coupon */}
            <div className="pt-3 border-t border-slate-200 space-y-2">
              <label className="text-xs font-semibold text-[#0F172A] flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-[#6D28D9]" />
                <span>Discount Coupon</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Try WELCOME15 or LAUNCH50"
                  className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-xs uppercase font-mono focus:border-[#6D28D9]"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="px-4 py-2 rounded-lg bg-[#0F172A] text-white text-xs font-semibold whitespace-nowrap"
                >
                  Apply
                </button>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">${subtotal.toFixed(2)}</span>
              </div>
              {appliedCoupon && (
                <div className="flex justify-between text-[#16A34A] font-medium">
                  <span>Discount ({appliedCoupon.code})</span>
                  <span className="font-mono tabular-nums">-${appliedCoupon.discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-slate-200 text-base font-bold text-[#0F172A]">
                <span>Total Due</span>
                <span className="font-mono tabular-nums">${total.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold transition-colors disabled:opacity-60"
            >
              {submitting ? 'Processing Order...' : `Confirm & Pay $${total.toFixed(2)}`}
            </button>

            <div className="flex items-center justify-center gap-2 text-[11px] text-slate-500">
              <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
              <span>Automatic receipt &amp; invoice generated immediately</span>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
