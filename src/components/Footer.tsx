import React, { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types/marketplace';

export function Footer() {
  const { navigate, settings, toast, openQuoteModal, user, openAuthModal } = useApp();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const rawDigits = settings.whatsapp_number.replace(/[^0-9]/g, '') || '923264283295';
  const cleanWa = rawDigits.startsWith('0') ? `92${rawDigits.slice(1)}` : rawDigits;
  const waUrl = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    'Hello DS GROWTH, I would like to discuss a website or digital product project.',
  )}`;

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || 'Could not subscribe.', 'error');
      } else {
        toast(data.message || 'Subscribed!');
        setNewsletterEmail('');
      }
    } catch {
      toast('Network error while subscribing.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <footer className="bg-[#0A0F1E] text-slate-300 border-t border-slate-800 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-slate-800">
            <div className="lg:col-span-4 space-y-4">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/');
                }}
                className="font-display text-xl font-bold text-white inline-block"
              >
                DS GROWTH
              </a>
              <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
                Global web engineering studio and digital product marketplace serving founders, retail brands, and
                enterprises across {settings.stats_countries} countries.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp Chat</span>
                </a>
                <button
                  type="button"
                  onClick={() => openQuoteModal('consultation')}
                  className="inline-flex items-center px-4 py-2 rounded-lg border border-slate-700 hover:border-slate-500 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  Book a Consultation
                </button>
              </div>
            </div>

            <div className="lg:col-span-2 space-y-3">
              <h3 className="font-display text-sm font-semibold text-white">Services</h3>
              <ul className="space-y-2 text-sm text-slate-400">
                <li>
                  <button type="button" onClick={() => navigate('/services')} className="hover:text-white transition-colors">
                    Business Websites
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/services/ecommerce-websites')} className="hover:text-white transition-colors">
                    E-Commerce Stores
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/services/shopify-stores')} className="hover:text-white transition-colors">
                    Shopify Development
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/services/custom-web-applications')} className="hover:text-white transition-colors">
                    Custom Web Apps
                  </button>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-2 space-y-3">
              <h3 className="font-display text-sm font-semibold text-white">Marketplace</h3>
              <ul className="space-y-2 text-sm text-slate-400">
                <li>
                  <button type="button" onClick={() => navigate('/products')} className="hover:text-white transition-colors">
                    All Digital Products
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/portfolio')} className="hover:text-white transition-colors">
                    Client Portfolio
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/blog')} className="hover:text-white transition-colors">
                    SEO &amp; Growth Blog
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => (user ? navigate(user.role === UserRole.ADMIN ? '/admin' : '/dashboard') : openAuthModal('login'))}
                    className="hover:text-white transition-colors"
                  >
                    {user ? 'My Account Portal' : 'Client Login'}
                  </button>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-4 space-y-3">
              <h3 className="font-display text-sm font-semibold text-white">Newsletter &amp; Launch Offers</h3>
              <p className="text-sm text-slate-400">
                Receive new template drops, web growth guides, and seasonal agency discounts.
              </p>
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="you@company.com"
                  aria-label="Email address for newsletter"
                  className="flex-1 min-w-0 px-3.5 py-2.5 rounded-lg bg-[#0F172A] border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:border-[#7C3AED]"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2.5 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
                >
                  {submitting ? 'Joining...' : 'Subscribe'}
                </button>
              </form>
              <p className="text-xs text-slate-500">
                Payments accepted: Stripe · PayPal · Bank Transfer · Binance Pay (USDT) · JazzCash · Easypaisa
              </p>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>© {new Date().getFullYear()} DS GROWTH. All rights reserved.</p>
            <div className="flex items-center gap-6">
              <span>{settings.contact_email}</span>
              <button type="button" onClick={() => navigate('/contact')} className="hover:text-slate-300">
                Contact Support
              </button>
              <button type="button" onClick={() => navigate('/admin')} className="hover:text-slate-300">
                Owner Console
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Compact Floating WhatsApp Button (Respects 15% mobile sticky cap) */}
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with DS GROWTH on WhatsApp"
        className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold shadow-lg transition-transform hover:-translate-y-0.5 no-print"
      >
        <MessageCircle className="w-4 h-4" />
        <span className="hidden sm:inline">WhatsApp Us</span>
      </a>
    </>
  );
}
