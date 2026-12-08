import React, { useState } from 'react';
import { Menu, ShoppingBag, User as UserIcon, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types/marketplace';

export function Navbar() {
  const { route, navigate, user, cart, setCartOpen, openAuthModal, openQuoteModal, settings } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const navLinks = [
    { label: 'Websites', path: '/services' },
    { label: 'Products', path: '/products' },
    { label: 'Portfolio', path: '/portfolio' },
    { label: 'Insights', path: '/blog' },
    { label: 'Contact', path: '/contact' },
  ];

  const handleNav = (path: string) => {
    setMobileMenuOpen(false);
    navigate(path);
  };

  return (
    <div className="sticky top-0 z-40 no-print">
      {settings.promo_banner && !bannerDismissed && (
        <div className="bg-[#0A0F1E] text-slate-200 border-b border-slate-800 px-4 h-9 flex items-center justify-between text-xs">
          <span className="w-5 hidden sm:block" />
          <p className="truncate text-center font-medium">{settings.promo_banner}</p>
          <button
            type="button"
            onClick={() => setBannerDismissed(true)}
            aria-label="Dismiss announcement"
            className="text-slate-400 hover:text-white p-1 shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <header className="bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleNav('/');
            }}
            className="font-display text-lg font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0"
          >
            DS GROWTH
          </a>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600" aria-label="Main navigation">
            {navLinks.map((item) => {
              const active = route === item.path || (item.path !== '/' && route.startsWith(item.path));
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(item.path);
                  }}
                  className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                    active
                      ? 'text-[#0F172A] border-[#6D28D9]'
                      : 'border-transparent hover:text-[#0F172A] hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Right actions */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Open shopping cart with ${cartCount} items`}
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 text-[#0F172A] hover:bg-slate-50 transition-colors shrink-0"
            >
              <ShoppingBag className="w-4 h-4" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#6D28D9] text-white text-[11px] font-semibold flex items-center justify-center tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>

            {user ? (
              <button
                type="button"
                onClick={() => handleNav(user.role === UserRole.ADMIN ? '/admin' : '/dashboard')}
                className="hidden sm:inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              >
                <UserIcon className="w-3.5 h-3.5 text-[#6D28D9]" />
                <span>{user.role === UserRole.ADMIN ? 'Admin Panel' : 'Dashboard'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              >
                Sign In
              </button>
            )}

            <button
              type="button"
              onClick={() => openQuoteModal('quote')}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              Free Quote
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 text-[#0F172A]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
            {navLinks.map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(item.path);
                }}
                className="block py-2.5 px-3 rounded-lg text-sm font-medium text-[#0F172A] hover:bg-slate-50"
              >
                {item.label}
              </a>
            ))}
            <div className="pt-2 border-t border-slate-200 flex flex-col gap-2">
              {user ? (
                <button
                  type="button"
                  onClick={() => handleNav(user.role === UserRole.ADMIN ? '/admin' : '/dashboard')}
                  className="w-full py-2.5 px-4 rounded-lg border border-slate-200 text-sm font-semibold text-[#0F172A] text-left"
                >
                  {user.role === UserRole.ADMIN ? 'Owner Admin Panel' : 'Customer Dashboard'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAuthModal('login');
                  }}
                  className="w-full py-2.5 px-4 rounded-lg border border-slate-200 text-sm font-semibold text-[#0F172A]"
                >
                  Sign In / Create Account
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openQuoteModal('quote');
                }}
                className="w-full py-2.5 px-4 rounded-lg bg-[#6D28D9] text-white text-sm font-semibold"
              >
                Request a Free Quote
              </button>
            </div>
          </div>
        )}
      </header>
    </div>
  );
}
