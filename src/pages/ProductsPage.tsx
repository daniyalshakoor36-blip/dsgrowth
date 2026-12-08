import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, Download, Search, ShoppingBag } from 'lucide-react';
import { MediaFrame } from '../components/MediaFrame';
import { useApp } from '../context/AppContext';
import type { DigitalProduct } from '../types/marketplace';

const PRODUCT_CATEGORIES = [
  'All',
  'Logo Designs',
  'Graphic Design Services',
  'Social Media Post Designs',
  'Website Templates',
  'UI/UX Designs',
  'Business Cards',
  'CV and Resume Templates',
  'Digital Marketing Services',
  'E-books',
  'Website Source Code',
  'Digital Business Tools',
];

export function ProductsPage({ slug }: { slug?: string }) {
  const { products, navigate, addToCart, buyNow, openQuoteModal } = useApp();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [typeFilter, setTypeFilter] = useState<'all' | 'ready_made' | 'custom_service'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const activeProduct = slug ? products.find((p) => p.slug === slug) : undefined;
  if (slug && activeProduct) {
    return <ProductDetailView product={activeProduct} />;
  }

  const filtered = products.filter((p) => {
    const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesType = typeFilter === 'all' || p.product_type === typeFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q);
    return matchesCat && matchesType && matchesQuery;
  });

  const handleAdd = (prod: DigitalProduct, instantCheckout = false) => {
    const item = {
      item_key: `digital_product:${prod.id}`,
      item_type: 'digital_product' as const,
      item_id: prod.id,
      slug: prod.slug,
      title: prod.title,
      category: prod.category,
      image_url: prod.image_url,
      visual_key: prod.visual_key,
      delivery_time: prod.delivery_time,
      price: prod.price,
      downloadable: prod.product_type === 'ready_made',
      download_filename: prod.download_filename,
    };
    if (instantCheckout) buyNow(item);
    else addToCart(item);
  };

  return (
    <div className="bg-white min-h-screen">
      <section className="bg-[#0A0F1E] text-white py-12 sm:py-16 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A78BFA]">
              Digital Products &amp; Creative Assets
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance">
              Ready-Made Templates, Source Code &amp; Design Services
            </h1>
            <p className="text-sm sm:text-base text-slate-300">
              Download commercial-ready brand kits, UI/UX systems, CV templates, e-books, and full-stack source code,
              or commission tailored creative work.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openQuoteModal('custom_product', 'Custom Creative / Digital Asset')}
            className="px-5 py-2.5 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold transition-colors whitespace-nowrap self-start lg:self-auto"
          >
            Request Custom Creative Work
          </button>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search templates, logos, source code..."
              aria-label="Search digital products"
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:border-[#6D28D9]"
            />
          </div>

          <div className="inline-flex p-1 bg-slate-100 rounded-lg self-start">
            {[
              { id: 'all', label: 'All Assets' },
              { id: 'ready_made', label: 'Instant Downloads' },
              { id: 'custom_service', label: 'Custom Services' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTypeFilter(t.id as typeof typeFilter)}
                className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  typeFilter === t.id ? 'bg-white text-[#0F172A] shadow-xs' : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2">
          {PRODUCT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === cat
                  ? 'bg-[#0F172A] text-white'
                  : 'bg-slate-100 text-slate-600 hover:text-[#0F172A] hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-16 border border-slate-200 rounded-xl space-y-3">
            <p className="font-display font-semibold text-lg text-[#0F172A]">No matching digital products</p>
            <p className="text-sm text-slate-500">Try clearing your filters or request custom design work.</p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setTypeFilter('all');
                setSearchQuery('');
              }}
              className="px-4 py-2 rounded-lg bg-[#0F172A] text-white text-xs font-semibold"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((prod) => (
              <article
                key={prod.id}
                className="group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col hover:shadow-md transition-all"
              >
                <div onClick={() => navigate(`/products/${prod.slug}`)} className="cursor-pointer">
                  <MediaFrame
                    src={prod.image_url}
                    alt={prod.title}
                    visualKey={prod.visual_key}
                    category={prod.category}
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span>{prod.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{prod.delivery_time}</span>
                    </div>
                    <h2 className="font-display font-semibold text-lg text-[#0F172A] mt-1.5 leading-snug">
                      <button
                        type="button"
                        onClick={() => navigate(`/products/${prod.slug}`)}
                        className="text-left hover:text-[#6D28D9] transition-colors"
                      >
                        {prod.title}
                      </button>
                    </h2>
                    <p className="text-sm text-slate-600 mt-2 line-clamp-2">{prod.description}</p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <div className="flex items-baseline gap-2">
                      <span className="font-mono text-lg font-bold text-[#0F172A] tabular-nums">
                        ${prod.price}
                      </span>
                      {prod.compare_price && (
                        <span className="font-mono text-xs text-slate-400 line-through tabular-nums">
                          ${prod.compare_price}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleAdd(prod, false)}
                        aria-label={`Add ${prod.title} to cart`}
                        className="p-2.5 rounded-lg border border-slate-200 text-[#0F172A] hover:bg-slate-50 transition-colors"
                      >
                        <ShoppingBag className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAdd(prod, true)}
                        className="px-4 py-2.5 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                      >
                        Buy Now
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function ProductDetailView({ product }: { product: DigitalProduct }) {
  const { navigate, addToCart, buyNow, openQuoteModal } = useApp();
  const [customNotes, setCustomNotes] = useState('');

  useEffect(() => {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'dynamic-product-ld';
    script.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.title,
      category: product.category,
      description: product.description,
      offers: {
        '@type': 'Offer',
        priceCurrency: 'USD',
        price: product.price,
        availability: 'https://schema.org/InStock',
      },
    });
    document.head.appendChild(script);
    return () => {
      script.remove();
    };
  }, [product]);

  const buildItem = () => ({
    item_key: `digital_product:${product.id}`,
    item_type: 'digital_product' as const,
    item_id: product.id,
    slug: product.slug,
    title: product.title,
    category: product.category,
    image_url: product.image_url,
    visual_key: product.visual_key,
    delivery_time: product.delivery_time,
    price: product.price,
    custom_requirements: customNotes,
    downloadable: product.product_type === 'ready_made',
    download_filename: product.download_filename,
  });

  return (
    <div className="bg-white min-h-screen py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <button
          type="button"
          onClick={() => navigate('/products')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-[#0F172A]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Digital Products</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 rounded-xl overflow-hidden border border-slate-200">
            <MediaFrame
              src={product.image_url}
              alt={product.title}
              visualKey={product.visual_key}
              category={product.category}
              aspectClass="aspect-[16/10]"
            />
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span>{product.category}</span>
                <span aria-hidden="true">·</span>
                <span>{product.delivery_time}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{product.sales_count} sold</span>
              </div>
              <h1 className="font-display text-2xl font-bold text-[#0F172A] mt-2 leading-snug">
                {product.title}
              </h1>
              <div className="flex items-baseline gap-3 mt-4">
                <span className="font-mono text-3xl font-bold text-[#0F172A] tabular-nums">
                  ${product.price}
                </span>
                {product.compare_price && (
                  <span className="font-mono text-sm text-slate-400 line-through tabular-nums">
                    ${product.compare_price}
                  </span>
                )}
              </div>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">{product.description}</p>

            <ul className="space-y-2 pt-2 border-t border-slate-100">
              {product.features.map((f, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-[#0F172A] font-medium">
                  <Check className="w-4 h-4 text-[#6D28D9] shrink-0" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>

            {product.product_type === 'ready_made' ? (
              <div className="flex items-center gap-2 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-3">
                <Download className="w-4 h-4 text-[#6D28D9] shrink-0" />
                <span>Instant file download ({product.download_filename}) unlocked after payment.</span>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Brief / Brand Instructions
                </label>
                <textarea
                  rows={3}
                  value={customNotes}
                  onChange={(e) => setCustomNotes(e.target.value)}
                  placeholder="Share brand name, colors, target links, or campaign goals..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:border-[#6D28D9]"
                />
              </div>
            )}

            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                onClick={() => buyNow(buildItem())}
                className="w-full py-3 px-4 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold transition-colors"
              >
                Buy Now — ${product.price}
              </button>
              <button
                type="button"
                onClick={() => addToCart(buildItem())}
                className="w-full py-2.5 px-4 rounded-lg border border-slate-300 hover:bg-slate-50 text-[#0F172A] text-sm font-semibold transition-colors"
              >
                Add to Cart
              </button>
              <button
                type="button"
                onClick={() => openQuoteModal('custom_product', product.title)}
                className="w-full py-2 text-xs font-semibold text-[#6D28D9] hover:text-[#5B21B6]"
              >
                Request custom adaptation of this product →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
