import React from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function CartDrawer() {
  const { cart, cartOpen, setCartOpen, updateCartQty, removeFromCart, navigate } = useApp();

  if (!cartOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className="fixed inset-0 z-50 flex justify-end no-print" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <div
        className="fixed inset-0 bg-[#0A0F1E]/60 backdrop-blur-xs"
        onClick={() => setCartOpen(false)}
      />
      <aside className="relative z-10 w-full max-w-md bg-white h-full flex flex-col border-l border-slate-200 shadow-2xl">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#6D28D9]" />
            <h2 className="font-display text-lg font-bold text-[#0F172A]">Your Cart</h2>
            <span className="text-xs text-slate-500 tabular-nums">({cart.reduce((s, i) => s + i.quantity, 0)})</span>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close cart"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#0F172A]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {cart.length === 0 ? (
            <div className="text-center py-16 space-y-4">
              <div className="w-12 h-12 rounded-full bg-slate-100 mx-auto flex items-center justify-center text-slate-400">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <div>
                <p className="font-display font-semibold text-[#0F172A]">Your cart is empty</p>
                <p className="text-sm text-slate-500 mt-1">
                  Explore website packages or instant digital products to get started.
                </p>
              </div>
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setCartOpen(false);
                    navigate('/services');
                  }}
                  className="px-4 py-2 rounded-lg bg-[#0F172A] text-white text-xs font-semibold"
                >
                  Browse Websites
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCartOpen(false);
                    navigate('/products');
                  }}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-[#0F172A] text-xs font-semibold"
                >
                  Digital Products
                </button>
              </div>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.item_key} className="border border-slate-200 rounded-xl p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">
                      {item.category}
                      {item.package_tier ? ` · ${item.package_tier} Package` : ''}
                    </p>
                    <h3 className="font-display font-semibold text-sm text-[#0F172A] mt-0.5 truncate">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">Delivery: {item.delivery_time}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.item_key)}
                    aria-label={`Remove ${item.title}`}
                    className="text-slate-400 hover:text-[#DC2626] p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {item.custom_requirements && (
                  <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-2.5 line-clamp-2">
                    Brief: {item.custom_requirements}
                  </p>
                )}

                <div className="flex items-center justify-between pt-1">
                  <div className="inline-flex items-center border border-slate-200 rounded-lg">
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.item_key, -1)}
                      aria-label="Decrease quantity"
                      className="p-1.5 text-slate-600 hover:text-[#0F172A]"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3 text-xs font-semibold tabular-nums text-[#0F172A]">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.item_key, 1)}
                      aria-label="Increase quantity"
                      className="p-1.5 text-slate-600 hover:text-[#0F172A]"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <span className="font-mono text-sm font-semibold text-[#0F172A] tabular-nums">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-6 border-t border-slate-200 bg-slate-50 space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Subtotal</span>
              <span className="font-mono text-base font-bold text-[#0F172A] tabular-nums">
                ${subtotal.toFixed(2)}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Apply discount codes (e.g. WELCOME15) and select your preferred global or local payment method at checkout.
            </p>
            <button
              type="button"
              onClick={() => {
                setCartOpen(false);
                navigate('/checkout');
              }}
              className="w-full py-3 px-4 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold transition-colors"
            >
              Proceed to Secure Checkout
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
