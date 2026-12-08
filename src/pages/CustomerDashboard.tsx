import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileText,
  LifeBuoy,
  LogOut,
  Package,
  Star,
  Upload,
} from 'lucide-react';
import { InvoiceModal } from '../components/InvoiceModal';
import { useApp } from '../context/AppContext';
import { OrderStatus, PaymentStatus, type Order, type SupportTicket } from '../types/marketplace';

export function CustomerDashboard() {
  const { user, logout, openAuthModal, toast, refreshCatalog } = useApp();
  const [tab, setTab] = useState<'orders' | 'downloads' | 'reviews' | 'support'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);

  // Requirements editor state
  const [editingOrderId, setEditingOrderId] = useState<number | null>(null);
  const [reqDraft, setReqDraft] = useState('');
  const [uploadingId, setUploadingId] = useState<number | null>(null);

  // Review state
  const [reviewTarget, setReviewTarget] = useState('DS GROWTH Agency');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewOutcome, setReviewOutcome] = useState('');
  const [reviewComment, setReviewComment] = useState('');

  // Support ticket state
  const [ticketOrder, setTicketOrder] = useState('');
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');

  const loadData = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    try {
      const [ordRes, tktRes] = await Promise.all([
        fetch('/api/customer/orders'),
        fetch('/api/customer/tickets'),
      ]);
      if (ordRes.ok) {
        const d = await ordRes.json();
        setOrders(d.orders || []);
      }
      if (tktRes.ok) {
        const d = await tktRes.json();
        setTickets(d.tickets || []);
      }
    } catch {
      toast('Failed to load dashboard data.', 'error');
    } finally {
      setLoading(false);
    }
  }, [user, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (!user) {
    return (
      <div className="bg-[#F8FAFC] min-h-screen py-20 px-4">
        <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-xl p-8 text-center space-y-4">
          <h1 className="font-display text-2xl font-bold text-[#0F172A]">Customer Portal</h1>
          <p className="text-sm text-slate-600">
            Sign in or create an account to track your website orders, download digital products, upload project
            assets, and view invoices.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="px-5 py-2.5 rounded-lg bg-[#6D28D9] text-white text-xs font-semibold"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => openAuthModal('register')}
              className="px-5 py-2.5 rounded-lg border border-slate-300 text-[#0F172A] text-xs font-semibold"
            >
              Create Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSaveRequirements = async (orderId: number) => {
    const res = await fetch(`/api/customer/orders/${orderId}/requirements`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requirements_text: reqDraft }),
    });
    if (res.ok) {
      toast('Project requirements updated.');
      setEditingOrderId(null);
      loadData();
    } else {
      toast('Could not update requirements.', 'error');
    }
  };

  const handleReferenceUpload = async (orderId: number, file: File) => {
    setUploadingId(orderId);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const upRes = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename: file.name, dataUrl }),
      });
      const upData = await upRes.json();
      if (!upRes.ok) {
        toast(upData.error || 'Upload failed.', 'error');
        return;
      }
      const saveRes = await fetch(`/api/customer/orders/${orderId}/requirements`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reference_file: upData }),
      });
      if (saveRes.ok) {
        toast(`Uploaded "${file.name}" to your project brief.`);
        loadData();
      }
    } catch {
      toast('Failed to upload reference file.', 'error');
    } finally {
      setUploadingId(null);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/customer/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        target_title: reviewTarget,
        rating: reviewRating,
        outcome: reviewOutcome,
        comment: reviewComment,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error || 'Could not submit review.', 'error');
    } else {
      toast('Thank you! Your review has been published.');
      setReviewComment('');
      setReviewOutcome('');
      refreshCatalog();
    }
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/customer/tickets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        order_number: ticketOrder,
        subject: ticketSubject,
        message: ticketMessage,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error || 'Could not submit support ticket.', 'error');
    } else {
      toast('Support ticket created. Our team will respond shortly.');
      setTicketSubject('');
      setTicketMessage('');
      loadData();
    }
  };

  const downloadableItems = orders.flatMap((ord) =>
    ord.items
      .filter((item) => item.downloadable)
      .map((item) => ({
        orderId: ord.id,
        orderNumber: ord.order_number,
        paid: ord.payment_status === PaymentStatus.PAID,
        purchasedAt: ord.created_at,
        ...item,
      })),
  );

  const steps: OrderStatus[] = [
    OrderStatus.PENDING,
    OrderStatus.IN_PROGRESS,
    OrderStatus.REVIEW,
    OrderStatus.COMPLETED,
  ];

  return (
    <div className="bg-[#F8FAFC] min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        {/* Top Bar */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500">Customer Dashboard · {user.email}</p>
            <h1 className="font-display text-2xl font-bold text-[#0F172A] mt-0.5">
              Welcome, {user.name}
            </h1>
          </div>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 self-start sm:self-auto"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {[
            { id: 'orders', label: 'Orders & Tracking', icon: Package },
            { id: 'downloads', label: `Downloads (${downloadableItems.length})`, icon: Download },
            { id: 'reviews', label: 'Submit Review', icon: Star },
            { id: 'support', label: `Support (${tickets.length})`, icon: LifeBuoy },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as typeof tab)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  tab === t.id
                    ? 'bg-[#0F172A] text-white'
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
            Loading your workspace...
          </div>
        ) : (
          <>
            {/* ORDERS & TRACKING */}
            {tab === 'orders' && (
              <div className="space-y-6">
                {orders.length === 0 ? (
                  <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2">
                    <p className="font-display font-semibold text-lg text-[#0F172A]">No orders yet</p>
                    <p className="text-sm text-slate-500">
                      Orders placed with {user.email} will appear here with tracking, invoices, and file uploads.
                    </p>
                  </div>
                ) : (
                  orders.map((ord) => {
                    const currentStepIdx = steps.indexOf(ord.order_status);
                    return (
                      <div key={ord.id} className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="font-mono font-bold text-sm text-[#0F172A]">{ord.order_number}</span>
                              <span aria-hidden="true">·</span>
                              <span className="text-slate-500 tabular-nums">
                                {new Date(ord.created_at).toLocaleDateString()}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span
                                className={`font-semibold ${
                                  ord.payment_status === PaymentStatus.PAID ? 'text-[#16A34A]' : 'text-[#D97706]'
                                }`}
                              >
                                {ord.payment_status === PaymentStatus.PAID
                                  ? `Paid via ${ord.payment_method}`
                                  : `Pending Verification (${ord.payment_method})`}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="font-mono font-bold text-base text-[#0F172A] tabular-nums">
                              ${ord.total.toFixed(2)}
                            </span>
                            <button
                              type="button"
                              onClick={() => setInvoiceOrder(ord)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-[#0F172A] hover:bg-slate-50"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span>Invoice</span>
                            </button>
                          </div>
                        </div>

                        {/* Progress Stepper */}
                        {ord.order_status !== OrderStatus.CANCELLED && (
                          <div className="grid grid-cols-4 gap-2">
                            {steps.map((st, idx) => {
                              const reached = idx <= currentStepIdx;
                              return (
                                <div key={st} className="space-y-1.5">
                                  <div
                                    className={`h-1.5 rounded-full ${reached ? 'bg-[#6D28D9]' : 'bg-slate-200'}`}
                                  />
                                  <p
                                    className={`text-[11px] font-semibold capitalize ${
                                      reached ? 'text-[#0F172A]' : 'text-slate-400'
                                    }`}
                                  >
                                    {st.replace('_', ' ')}
                                  </p>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {/* Items */}
                        <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                          {ord.items.map((item, idx) => (
                            <div key={idx} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                              <div>
                                <p className="font-semibold text-[#0F172A]">
                                  {item.title} {item.package_tier ? `(${item.package_tier})` : ''}
                                </p>
                                <p className="text-slate-500">
                                  {item.category} · Delivery: {item.delivery_time}
                                </p>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                                  ${(item.price * item.quantity).toFixed(2)}
                                </span>
                                {item.downloadable && ord.payment_status === PaymentStatus.PAID && (
                                  <a
                                    href={`/api/downloads/${ord.id}/${item.item_id}`}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[#6D28D9] text-white font-semibold"
                                  >
                                    <Download className="w-3 h-3" />
                                    <span>Download</span>
                                  </a>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Requirements & Reference File Upload */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2">
                          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                            <div className="flex items-center justify-between">
                              <p className="text-xs font-semibold text-[#0F172A]">Project Requirements</p>
                              <button
                                type="button"
                                onClick={() => {
                                  if (editingOrderId === ord.id) {
                                    setEditingOrderId(null);
                                  } else {
                                    setEditingOrderId(ord.id);
                                    setReqDraft(ord.requirements_text);
                                  }
                                }}
                                className="text-xs font-semibold text-[#6D28D9]"
                              >
                                {editingOrderId === ord.id ? 'Cancel' : 'Edit Brief'}
                              </button>
                            </div>
                            {editingOrderId === ord.id ? (
                              <div className="space-y-2">
                                <textarea
                                  rows={3}
                                  value={reqDraft}
                                  onChange={(e) => setReqDraft(e.target.value)}
                                  className="w-full p-2.5 rounded-lg border border-slate-300 text-xs bg-white"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleSaveRequirements(ord.id)}
                                  className="px-3.5 py-1.5 rounded-lg bg-[#0F172A] text-white text-xs font-semibold"
                                >
                                  Save Brief
                                </button>
                              </div>
                            ) : (
                              <p className="text-xs text-slate-600">
                                {ord.requirements_text || 'No brief added yet. Click Edit Brief to submit details.'}
                              </p>
                            )}
                          </div>

                          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2.5">
                            <div className="flex items-center justify-between">
                              <p className="text-xs font-semibold text-[#0F172A]">Reference Files</p>
                              <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6D28D9] cursor-pointer">
                                <Upload className="w-3.5 h-3.5" />
                                <span>{uploadingId === ord.id ? 'Uploading...' : 'Upload File'}</span>
                                <input
                                  type="file"
                                  className="sr-only"
                                  disabled={uploadingId === ord.id}
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) handleReferenceUpload(ord.id, file);
                                  }}
                                />
                              </label>
                            </div>
                            {ord.reference_files.length === 0 ? (
                              <p className="text-xs text-slate-500">
                                Upload logos, brand PDFs, or reference assets (JPG, PNG, PDF, ZIP, max 5MB).
                              </p>
                            ) : (
                              <ul className="space-y-1">
                                {ord.reference_files.map((f, i) => (
                                  <li key={i} className="text-xs">
                                    <a
                                      href={f.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-[#6D28D9] hover:underline font-medium"
                                    >
                                      {f.original_name}
                                    </a>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* DOWNLOADS */}
            {tab === 'downloads' && (
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <h2 className="font-display font-bold text-lg text-[#0F172A]">Purchased Digital Downloads</h2>
                {downloadableItems.length === 0 ? (
                  <p className="text-sm text-slate-500 py-6">
                    You have not purchased any instant-download digital products yet.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-200">
                    {downloadableItems.map((item, idx) => (
                      <div key={idx} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <p className="text-xs text-slate-500">
                            {item.orderNumber} · {item.category}
                          </p>
                          <p className="font-display font-semibold text-base text-[#0F172A]">{item.title}</p>
                          <p className="text-xs font-mono text-slate-500 mt-0.5">{item.download_filename}</p>
                        </div>
                        {item.paid ? (
                          <a
                            href={`/api/downloads/${item.orderId}/${item.item_id}`}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold self-start sm:self-auto"
                          >
                            <Download className="w-4 h-4" />
                            <span>Download File</span>
                          </a>
                        ) : (
                          <span className="text-xs font-semibold text-[#D97706]">
                            Unlocks upon payment approval
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* REVIEWS */}
            {tab === 'reviews' && (
              <div className="bg-white border border-slate-200 rounded-xl p-6 max-w-2xl space-y-5">
                <div>
                  <h2 className="font-display font-bold text-lg text-[#0F172A]">Submit a Verified Review</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Share your experience with our websites, templates, or creative services.
                  </p>
                </div>
                <form onSubmit={handleSubmitReview} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">Service / Product</label>
                      <input
                        type="text"
                        required
                        value={reviewTarget}
                        onChange={(e) => setReviewTarget(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">Star Rating</label>
                      <select
                        value={reviewRating}
                        onChange={(e) => setReviewRating(Number(e.target.value))}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white"
                      >
                        <option value={5}>5 Stars — Exceptional</option>
                        <option value={4}>4 Stars — Very Good</option>
                        <option value={3}>3 Stars — Satisfactory</option>
                        <option value={2}>2 Stars — Needs Work</option>
                        <option value={1}>1 Star — Poor</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                      Measured Result / Outcome (Optional)
                    </label>
                    <input
                      type="text"
                      value={reviewOutcome}
                      onChange={(e) => setReviewOutcome(e.target.value)}
                      placeholder="e.g. Launched in 6 days, +45% conversion"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">Your Review</label>
                    <textarea
                      required
                      rows={4}
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="How was the quality, communication, and final delivery?"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold"
                  >
                    Publish Review
                  </button>
                </form>
              </div>
            )}

            {/* SUPPORT */}
            {tab === 'support' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <h2 className="font-display font-bold text-lg text-[#0F172A]">Contact Support</h2>
                  <form onSubmit={handleCreateTicket} className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-[#0F172A] mb-1">Order Number (Optional)</label>
                      <input
                        type="text"
                        value={ticketOrder}
                        onChange={(e) => setTicketOrder(e.target.value)}
                        placeholder="ORD-2026-..."
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0F172A] mb-1">Subject</label>
                      <input
                        type="text"
                        required
                        value={ticketSubject}
                        onChange={(e) => setTicketSubject(e.target.value)}
                        placeholder="Revision request, billing question, file help..."
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0F172A] mb-1">Message</label>
                      <textarea
                        required
                        rows={4}
                        value={ticketMessage}
                        onChange={(e) => setTicketMessage(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-lg bg-[#0F172A] text-white text-xs font-semibold"
                    >
                      Submit Ticket
                    </button>
                  </form>
                </div>

                <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <h2 className="font-display font-bold text-lg text-[#0F172A]">Your Support Tickets</h2>
                  {tickets.length === 0 ? (
                    <p className="text-sm text-slate-500">No support tickets submitted.</p>
                  ) : (
                    <div className="space-y-3">
                      {tickets.map((t) => (
                        <div key={t.id} className="p-4 rounded-xl border border-slate-200 space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-[#0F172A]">{t.subject}</span>
                            <span className="inline-flex items-center gap-1 font-semibold text-[#6D28D9] capitalize">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              {t.status}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600">{t.message}</p>
                          {t.admin_reply && (
                            <div className="mt-2 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-[#0F172A]">
                              <span className="font-semibold text-[#6D28D9]">Agency Reply: </span>
                              {t.admin_reply}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {invoiceOrder && <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />}
    </div>
  );
}
