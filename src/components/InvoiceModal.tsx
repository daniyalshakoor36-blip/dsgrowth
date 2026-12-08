import React from 'react';
import { Printer, X } from 'lucide-react';
import type { Order } from '../types/marketplace';
import { PaymentStatus } from '../types/marketplace';

export function InvoiceModal({ order, onClose }: { order: Order; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 bg-[#0A0F1E]/75 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Order Receipt and Invoice"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between no-print">
          <h2 className="font-display font-bold text-base text-[#0F172A]">Order Receipt &amp; Tax Invoice</h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0F172A] text-white text-xs font-semibold"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Receipt</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close invoice"
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-8 space-y-8 text-sm text-[#0F172A]">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-slate-200">
            <div>
              <p className="font-display text-xl font-bold text-[#0F172A]">DS GROWTH</p>
              <p className="text-xs text-slate-500 mt-1">Global Digital Marketplace &amp; Web Design Agency</p>
              <p className="text-xs text-slate-500">hello@dsgrowth.co</p>
            </div>
            <div className="sm:text-right">
              <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold">Invoice Number</p>
              <p className="font-mono text-base font-bold text-[#0F172A] tabular-nums">{order.order_number}</p>
              <p className="text-xs text-slate-500 mt-1 tabular-nums">
                Issued: {new Date(order.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Billed To</p>
              <p className="font-semibold mt-1">{order.customer_name}</p>
              <p className="text-xs text-slate-600">{order.customer_email}</p>
              <p className="text-xs text-slate-600">{order.customer_country}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Payment Details</p>
              <p className="font-semibold mt-1">{order.payment_method}</p>
              <p className="text-xs font-mono text-slate-600">Ref: {order.payment_reference || 'Verified'}</p>
              <p
                className={`text-xs font-semibold mt-1 ${
                  order.payment_status === PaymentStatus.PAID ? 'text-[#16A34A]' : 'text-[#D97706]'
                }`}
              >
                Status: {order.payment_status === PaymentStatus.PAID ? 'Paid & Verified' : 'Pending Verification'}
              </p>
            </div>
          </div>

          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-3 px-4 font-semibold">Item / Package</th>
                  <th className="py-3 px-4 font-semibold">Delivery</th>
                  <th className="py-3 px-4 font-semibold text-right">Qty</th>
                  <th className="py-3 px-4 font-semibold text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {order.items.map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#0F172A]">{item.title}</p>
                      <p className="text-slate-500">
                        {item.category}
                        {item.package_tier ? ` · ${item.package_tier} Package` : ''}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{item.delivery_time}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">{item.quantity}</td>
                    <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums">
                      ${(item.price * item.quantity).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end">
            <div className="w-full max-w-xs space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">${order.subtotal.toFixed(2)}</span>
              </div>
              {order.discount_amount > 0 && (
                <div className="flex justify-between text-[#16A34A]">
                  <span>Discount ({order.discount_code})</span>
                  <span className="font-mono tabular-nums">-${order.discount_amount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-slate-200 text-base font-bold text-[#0F172A]">
                <span>Total</span>
                <span className="font-mono tabular-nums">${order.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
