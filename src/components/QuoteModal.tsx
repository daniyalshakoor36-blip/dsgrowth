import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function QuoteModal() {
  const { quoteModalOpen, quoteMode, quoteSubject, closeQuoteModal, toast, user } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [serviceInterest, setServiceInterest] = useState('');
  const [budgetRange, setBudgetRange] = useState('$500 – $1,500');
  const [preferredDate, setPreferredDate] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
      setCompany(user.company || '');
    }
    setServiceInterest(quoteSubject || 'Business Website');
  }, [quoteModalOpen, quoteSubject, user]);

  if (!quoteModalOpen) return null;

  const headingMap = {
    quote: 'Request a Free Project Quote',
    custom_website: 'Get a Custom Website Proposal',
    consultation: 'Book a Strategy Consultation',
    custom_product: 'Request Custom Digital Work',
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: quoteMode,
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
        toast(data.error || 'Could not submit inquiry.', 'error');
      } else {
        toast(data.message || 'Inquiry submitted successfully.');
        setMessage('');
        closeQuoteModal();
      }
    } catch {
      toast('Network error while submitting request.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0A0F1E]/70 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quote-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2 id="quote-modal-title" className="font-display text-lg font-bold text-[#0F172A]">
              {headingMap[quoteMode]}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Receive a tailored scope, timeline, and fixed-price estimate within 4 business hours.
            </p>
          </div>
          <button
            type="button"
            onClick={closeQuoteModal}
            aria-label="Close quote modal"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#0F172A]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">Your Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name"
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
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">WhatsApp / Phone</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 / +44 / +92..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:border-[#6D28D9]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">Company / Brand</label>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Business name"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:border-[#6D28D9]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">Service Needed</label>
              <select
                value={serviceInterest}
                onChange={(e) => setServiceInterest(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:border-[#6D28D9]"
              >
                <option value="Business Website">Business Website</option>
                <option value="E-Commerce / Shopify Store">E-Commerce / Shopify Store</option>
                <option value="Custom Web Application">Custom Web Application</option>
                <option value="Logo & Brand Identity">Logo &amp; Brand Identity</option>
                <option value="UI/UX Design & Templates">UI/UX Design &amp; Templates</option>
                <option value="WordPress / Landing Page">WordPress / Landing Page</option>
                <option value="Digital Marketing & SEO">Digital Marketing &amp; SEO</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">Estimated Budget</label>
              <select
                value={budgetRange}
                onChange={(e) => setBudgetRange(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:border-[#6D28D9]"
              >
                <option value="Under $300">Under $300</option>
                <option value="$300 – $800">$300 – $800</option>
                <option value="$800 – $2,000">$800 – $2,000</option>
                <option value="$2,000 – $5,000">$2,000 – $5,000</option>
                <option value="$5,000+">$5,000+</option>
              </select>
            </div>
          </div>

          {quoteMode === 'consultation' && (
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">Preferred Call Date &amp; Time</label>
              <input
                type="datetime-local"
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:border-[#6D28D9]"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">Project Goals &amp; Details</label>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us about your website, target audience, reference links, or custom asset requirements..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:border-[#6D28D9]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={closeQuoteModal}
              className="px-4 py-2.5 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold transition-colors disabled:opacity-60"
            >
              {submitting ? 'Sending...' : 'Submit Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
