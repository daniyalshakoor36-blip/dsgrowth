import React, { useEffect, useState } from 'react';
import { ArrowLeft, Calendar, Check, Mail, MessageCircle, X } from 'lucide-react';
import { BeforeAfterShowcase, MediaFrame } from '../components/MediaFrame';
import { useApp } from '../context/AppContext';
import type { PortfolioItem } from '../types/marketplace';

const PORTFOLIO_CATEGORIES = [
  'All',
  'Websites',
  'Logos',
  'Graphic Design',
  'Client Projects',
  'Before & After',
] as const;

export function PortfolioPage() {
  const { portfolio, openQuoteModal } = useApp();
  const [category, setCategory] = useState<(typeof PORTFOLIO_CATEGORIES)[number]>('All');
  const [selected, setSelected] = useState<PortfolioItem | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const beforeAfterProjects = portfolio.filter((p) => p.is_before_after);
  const filtered = portfolio.filter((p) => category === 'All' || p.category === category);

  return (
    <div className="bg-white min-h-screen">
      <section className="bg-[#0A0F1E] text-white py-12 sm:py-16 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A78BFA]">
              Agency Portfolio
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance">
              Websites, Brand Systems &amp; Client Transformations
            </h1>
            <p className="text-sm sm:text-base text-slate-300">
              Inspect live deliverables, brand identity grids, and before-and-after redesign metrics across industries.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openQuoteModal('custom_website')}
            className="px-5 py-2.5 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold transition-colors whitespace-nowrap self-start lg:self-auto"
          >
            Start a Similar Project
          </button>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2">
          {PORTFOLIO_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                category === cat
                  ? 'bg-[#0F172A] text-white'
                  : 'bg-slate-100 text-slate-600 hover:text-[#0F172A] hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {(category === 'All' || category === 'Before & After') &&
          beforeAfterProjects.map((item) => (
            <BeforeAfterShowcase
              key={item.id}
              title={item.title}
              beforeLabel={item.before_label}
              afterLabel={item.after_label}
              beforeMetrics={item.before_metrics}
              afterMetrics={item.after_metrics}
              afterImage={item.image_url}
            />
          ))}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => (
            <article
              key={item.id}
              onClick={() => setSelected(item)}
              className="group cursor-pointer bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col hover:shadow-md transition-all"
            >
              <MediaFrame
                src={item.image_url}
                alt={item.title}
                visualKey={item.visual_key}
                category={item.category}
              />
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.client_name}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{item.year}</span>
                  </div>
                  <h2 className="font-display font-semibold text-lg text-[#0F172A] mt-1.5 group-hover:text-[#6D28D9] transition-colors">
                    {item.title}
                  </h2>
                  <p className="text-sm text-slate-600 mt-2 line-clamp-2">{item.summary}</p>
                </div>
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#6D28D9] tabular-nums">{item.outcome_metric}</span>
                  <span className="font-semibold text-[#0F172A]">View Case Study →</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Lightbox Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-[#0A0F1E]/80 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500">
                  {selected.category} · {selected.client_name} · {selected.year}
                </p>
                <h2 className="font-display font-bold text-lg text-[#0F172A]">{selected.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close project details"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#0F172A]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="rounded-xl overflow-hidden border border-slate-200">
                <MediaFrame
                  src={selected.image_url}
                  alt={selected.title}
                  aspectClass="aspect-[16/9]"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 border border-slate-200 rounded-xl p-4">
                <div>
                  <p className="text-xs font-semibold text-slate-500">Challenge</p>
                  <p className="text-xs text-[#0F172A] mt-1 leading-relaxed">{selected.challenge}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500">Solution</p>
                  <p className="text-xs text-[#0F172A] mt-1 leading-relaxed">{selected.solution}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500">Measured Outcome</p>
                  <p className="text-sm font-bold text-[#6D28D9] mt-1 tabular-nums">{selected.outcome_metric}</p>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#0F172A] mb-2">Deliverables Shipped</p>
                <div className="flex flex-wrap gap-4 text-xs text-slate-600">
                  {selected.deliverables.map((d, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-[#6D28D9]" />
                      {d}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const title = selected.title;
                    setSelected(null);
                    openQuoteModal('custom_website', `Inspired by ${title}`);
                  }}
                  className="px-5 py-2 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold"
                >
                  Request Similar Build
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function BlogPage({ slug }: { slug?: string }) {
  const { blog, navigate, openQuoteModal } = useApp();
  const activePost = slug ? blog.find((b) => b.slug === slug) : undefined;

  if (slug && activePost) {
    return (
      <div className="bg-white min-h-screen py-12">
        <article className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
          <button
            type="button"
            onClick={() => navigate('/blog')}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-[#0F172A]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Insights</span>
          </button>

          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span>{activePost.category}</span>
              <span aria-hidden="true">·</span>
              <span>{activePost.published_at}</span>
              <span aria-hidden="true">·</span>
              <span>{activePost.read_time}</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A] tracking-tight text-balance">
              {activePost.title}
            </h1>
            <p className="text-sm text-slate-500">By {activePost.author}</p>
          </div>

          <div className="pt-4 border-t border-slate-200 space-y-4 text-base text-slate-700 leading-relaxed whitespace-pre-line">
            {activePost.content}
          </div>

          <div className="mt-10 p-6 rounded-xl bg-[#0F172A] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display font-semibold text-lg">Ready to apply this to your business?</h2>
              <p className="text-xs text-slate-300 mt-1">
                Book a free strategy consultation or browse turnkey website packages.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openQuoteModal('quote', activePost.category)}
              className="px-5 py-2.5 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold whitespace-nowrap shrink-0"
            >
              Request Free Quote
            </button>
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen">
      <section className="bg-[#0A0F1E] text-white py-12 sm:py-16 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#A78BFA]">
            Insights &amp; SEO Guides
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance">
            Playbooks for High-Converting Web Architecture &amp; Digital Growth
          </h1>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {blog.map((post) => (
            <article
              key={post.id}
              onClick={() => navigate(`/blog/${post.slug}`)}
              className="cursor-pointer bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-4 hover:shadow-md transition-all"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span>{post.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{post.read_time}</span>
                </div>
                <h2 className="font-display font-semibold text-xl text-[#0F172A] leading-snug">
                  {post.title}
                </h2>
                <p className="text-sm text-slate-600 line-clamp-3">{post.excerpt}</p>
              </div>
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">{post.published_at}</span>
                <span className="font-semibold text-[#6D28D9]">Read Article →</span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

export function ContactPage() {
  const { settings, toast, user } = useApp();
  const [formType, setFormType] = useState<'contact' | 'quote' | 'custom_website' | 'consultation'>('contact');
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState(user?.company || '');
  const [serviceInterest, setServiceInterest] = useState('Business Websites');
  const [budgetRange, setBudgetRange] = useState('$500 – $1,500');
  const [preferredDate, setPreferredDate] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const rawDigits = settings.whatsapp_number.replace(/[^0-9]/g, '') || '923264283295';
  const cleanWa = rawDigits.startsWith('0') ? `92${rawDigits.slice(1)}` : rawDigits;
  const waUrl = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    'Hello DS GROWTH, I would like to discuss a custom project.',
  )}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: formType,
          name,
          email,
          phone,
          company,
          service_interest: serviceInterest,
          budget_range: budgetRange,
          preferred_date: preferredDate,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || 'Could not send inquiry.', 'error');
      } else {
        setSubmitted(true);
        setMessage('');
        toast(data.message || 'Message received!');
      }
    } catch {
      toast('Network error while sending message.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white min-h-screen">
      <section className="bg-[#0A0F1E] text-white py-12 sm:py-16 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#A78BFA]">
            Contact &amp; Project Inquiries
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance">
            Start Your Website, Brand, or Digital Product Project
          </h1>
          <p className="text-sm sm:text-base text-slate-300">
            Reach us directly for free quotes, custom website scoping, or live WhatsApp consultation.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-6">
            <div className="border border-slate-200 rounded-xl p-6 space-y-4">
              <h2 className="font-display font-bold text-lg text-[#0F172A]">Direct Agency Channels</h2>
              <p className="text-sm text-slate-600">
                Working with global clients across North America, Europe, the Middle East, and South Asia.
              </p>
              <div className="space-y-3 pt-2">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-4 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] text-[#166534] hover:bg-[#DCFCE7] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <MessageCircle className="w-5 h-5" />
                    <div>
                      <p className="text-sm font-semibold">WhatsApp Business Chat</p>
                      <p className="text-xs opacity-80">{settings.whatsapp_number}</p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold">Message →</span>
                </a>
                <div className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <Mail className="w-5 h-5 text-[#6D28D9]" />
                  <div>
                    <p className="text-sm font-semibold text-[#0F172A]">Email Inquiries</p>
                    <p className="text-xs text-slate-600">{settings.contact_email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <Calendar className="w-5 h-5 text-[#6D28D9]" />
                  <div>
                    <p className="text-sm font-semibold text-[#0F172A]">Average Response Time</p>
                    <p className="text-xs text-slate-600">Under 4 business hours worldwide</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-slate-100 rounded-lg">
              {[
                { id: 'contact', label: 'Contact Us' },
                { id: 'quote', label: 'Free Quote' },
                { id: 'custom_website', label: 'Custom Website' },
                { id: 'consultation', label: 'Consultation' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setFormType(m.id as typeof formType);
                    setSubmitted(false);
                  }}
                  className={`py-2 px-3 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    formType === m.id ? 'bg-white text-[#0F172A] shadow-xs' : 'text-slate-600 hover:text-[#0F172A]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {submitted ? (
              <div className="p-6 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] text-[#166534] space-y-2">
                <p className="font-display font-bold text-lg">Thank you — request received.</p>
                <p className="text-sm">
                  We have logged your inquiry and our lead strategist will respond to {email} shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-2 px-4 py-2 rounded-lg bg-[#166534] text-white text-xs font-semibold"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">Full Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:border-[#6D28D9]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">Email Address</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:border-[#6D28D9]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">Phone / WhatsApp</label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+92 / +1 / +44"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:border-[#6D28D9]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">Company / Organization</label>
                    <input
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Optional"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:border-[#6D28D9]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">Service Interest</label>
                    <select
                      value={serviceInterest}
                      onChange={(e) => setServiceInterest(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:border-[#6D28D9]"
                    >
                      <option>Business Websites</option>
                      <option>E-commerce Websites</option>
                      <option>Shopify Stores</option>
                      <option>Custom Web Applications</option>
                      <option>Logo &amp; Brand Identity</option>
                      <option>Digital Products &amp; Templates</option>
                      <option>Digital Marketing &amp; SEO</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">Budget Range</label>
                    <select
                      value={budgetRange}
                      onChange={(e) => setBudgetRange(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:border-[#6D28D9]"
                    >
                      <option>Under $300</option>
                      <option>$300 – $800</option>
                      <option>$500 – $1,500</option>
                      <option>$1,500 – $4,000</option>
                      <option>$4,000+</option>
                    </select>
                  </div>
                </div>

                {formType === 'consultation' && (
                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                      Preferred Consultation Date &amp; Time
                    </label>
                    <input
                      type="datetime-local"
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:border-[#6D28D9]"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">Project Brief / Message</label>
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your goals, timeline, and any inspiration websites..."
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:border-[#6D28D9]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold transition-colors disabled:opacity-60"
                >
                  {submitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
