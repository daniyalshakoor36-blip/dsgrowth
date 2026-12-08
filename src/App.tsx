/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React from 'react';
import { Analytics } from '@vercel/analytics/react';
import { AuthModal } from './components/AuthModal';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { QuoteModal } from './components/QuoteModal';
import { AppProvider, useApp } from './context/AppContext';
import { AdminDashboard } from './pages/AdminDashboard';
import { CheckoutPage } from './pages/CheckoutPage';
import { CustomerDashboard } from './pages/CustomerDashboard';
import { HomePage } from './pages/HomePage';
import { BlogPage, ContactPage, PortfolioPage } from './pages/PortfolioBlogContactPages';
import { ProductsPage } from './pages/ProductsPage';
import { ServicesPage } from './pages/ServicesPage';

function AppRouter() {
  const { route, loading } = useApp();

  const renderPage = () => {
    if (loading) {
      return (
        <div className="min-h-[60vh] flex items-center justify-center bg-white">
          <div className="text-center space-y-2">
            <div className="w-8 h-8 rounded-full border-2 border-[#6D28D9] border-t-transparent animate-spin mx-auto" />
            <p className="text-xs text-slate-500">Loading DS GROWTH...</p>
          </div>
        </div>
      );
    }

    if (route === '/' || route === '') return <HomePage />;
    if (route === '/services') return <ServicesPage />;
    if (route.startsWith('/services/')) {
      return <ServicesPage slug={route.replace('/services/', '')} />;
    }
    if (route === '/products') return <ProductsPage />;
    if (route.startsWith('/products/')) {
      return <ProductsPage slug={route.replace('/products/', '')} />;
    }
    if (route === '/portfolio') return <PortfolioPage />;
    if (route === '/blog') return <BlogPage />;
    if (route.startsWith('/blog/')) {
      return <BlogPage slug={route.replace('/blog/', '')} />;
    }
    if (route === '/contact') return <ContactPage />;
    if (route === '/checkout') return <CheckoutPage />;
    if (route === '/dashboard') return <CustomerDashboard />;
    if (route === '/admin') return <AdminDashboard />;

    return <HomePage />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0F172A]">
      <Navbar />
      <main className="flex-1">{renderPage()}</main>
      <Footer />
      <CartDrawer />
      <AuthModal />
      <QuoteModal />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
      <Analytics />
    </AppProvider>
  );
}
