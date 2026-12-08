import React, { useState } from 'react';
import { ArrowRight, Check, MessageCircle, ShoppingBag, Star } from 'lucide-react';
import { BeforeAfterShowcase, MediaFrame } from '../components/MediaFrame';
import { useApp } from '../context/AppContext';

export function HomePage() {
  const { services, products, portfolio, reviews, settings, navigate, addToCart, openQuoteModal } = useApp();
  const [featuredTab, setFeaturedTab] = useState<'services' | 'products'>('services');

  const featuredServices = services.slice(0, 3);
  const featuredProducts = products.slice(0, 3);
  const beforeAfterItem = portfolio.find((p) => p.is_before_after) || portfolio[0];
  const showcaseProjects = portfolio.filter((p) => !p.is_before_after).slice(0, 3);

  const rawDigits = settings.whatsapp_number.replace(/[^0-9]/g, '') || '923264283295';
  const cleanWa = rawDigits.startsWith('0') ? `92${rawDigits.slice(1)}` : rawDigits;
  const waUrl = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    'Hello DS GROWTH, I would like to start a new digital project.',
  )}`;

  const whyUs = [
    {
      num: '01.',
      title: 'Global & Pakistani Payment Support',
      desc: 'Accepting Stripe, PayPal, Bank Transfer, Binance Pay (USDT), JazzCash, and Easypaisa with instant receipts.',
    },
    {
      num: '02.',
      title: 'Ready-Made & Bespoke Engineering',
      desc: 'Download production-grade UI kits and templates instantly or commission custom full-stack web builds.',
    },
    {
      num: '03.',
      title: 'Dedicated Client & Order Portal',
      desc: 'Submit project briefs, upload reference files, track milestones, download files, and print invoices in one portal.',
    },
    {
      num: '04.',
      title: 'Built for Search & Conversion Speed',
      desc: 'Clean semantic HTML, structured Schema.org metadata, sub-second asset delivery, and conversion-tested layouts.',
    },
  ];

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="bg-[#0A0F1E] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-10 lg:pt-16 lg:pb-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A78BFA]">
                Global Digital Marketplace &amp; Web Engineering Agency
              </p>
              <h1
                className="font-display font-bold text-white tracking-tight leading-[1.08] text-balance"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.65rem)' }}
              >
                {settings.hero_headline}
              </h1>
              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                {settings.hero_subheading}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => openQuoteModal('custom_website')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/services')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-slate-700 hover:border-slate-500 bg-[#0F172A] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  Explore Services
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-5 pt-2 text-xs text-slate-400">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-slate-200 hover:text-white transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[#22C55E]" />
                  <span>Chat on WhatsApp</span>
                </a>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => navigate('/contact')}
                  className="hover:text-white transition-colors"
                >
                  Contact Sales Team
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => openQuoteModal('consultation')}
                  className="hover:text-white transition-colors"
                >
                  Book a Consultation
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[260px] lg:min-h-[420px] rounded-xl overflow-hidden border border-slate-800 bg-[#0F172A]">
                <img
                  src="/src/assets/images/hero_agency_showcase_1796372697340.jpg"
                  alt="DS GROWTH studio workstation showcasing a modern web design interface"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 4-column KPI strip placed in full-width row below hero split */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-12 pt-8 border-t border-slate-800">
            <div>
              <p className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums">
                {settings.stats_projects}
              </p>
              <p className="text-xs text-slate-400 mt-1">Websites &amp; Digital Assets Delivered</p>
            </div>
            <div>
              <p className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums">
                {settings.stats_countries}
              </p>
              <p className="text-xs text-slate-400 mt-1">Countries Served Worldwide</p>
            </div>
            <div>
              <p className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums">
                {settings.stats_ontime}
              </p>
              <p className="text-xs text-slate-400 mt-1">On-Time Milestone Delivery</p>
            </div>
            <div>
              <p className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums">
                {settings.stats_rating}
              </p>
              <p className="text-xs text-slate-400 mt-1">Verified Client Satisfaction</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FEATURED SERVICES & BEST-SELLING DIGITAL PRODUCTS */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6D28D9]">
                Curated Marketplace
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight mt-1 text-balance">
                Featured Website Services &amp; Best-Selling Products
              </h2>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <div className="inline-flex p-1 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => setFeaturedTab('services')}
                  className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    featuredTab === 'services'
                      ? 'bg-white text-[#0F172A] shadow-xs'
                      : 'text-slate-600 hover:text-[#0F172A]'
                  }`}
                >
                  Website Services
                </button>
                <button
                  type="button"
                  onClick={() => setFeaturedTab('products')}
                  className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    featuredTab === 'products'
                      ? 'bg-white text-[#0F172A] shadow-xs'
                      : 'text-slate-600 hover:text-[#0F172A]'
                  }`}
                >
                  Digital Products
                </button>
              </div>
              <button
                type="button"
                onClick={() => navigate(featuredTab === 'services' ? '/services' : '/products')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6D28D9] hover:text-[#5B21B6] whitespace-nowrap"
              >
                <span>View Full Catalog</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {featuredTab === 'services' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredServices.map((svc) => {
                const startPrice = svc.packages[0]?.price ?? 390;
                const fastDelivery = svc.packages[0]?.delivery_days ?? 5;
                return (
                  <article
                    key={svc.id}
                    className="group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div
                      onClick={() => navigate(`/services/${svc.slug}`)}
                      className="cursor-pointer"
                    >
                      <MediaFrame
                        src={svc.image_url}
                        alt={svc.title}
                        visualKey={svc.visual_key}
                        category={svc.category}
                      />
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                      <div>
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span>{svc.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">From {fastDelivery} days</span>
                        </div>
                        <h3 className="font-display font-semibold text-lg text-[#0F172A] mt-1.5 leading-snug">
                          <button
                            type="button"
                            onClick={() => navigate(`/services/${svc.slug}`)}
                            className="text-left hover:text-[#6D28D9] transition-colors"
                          >
                            {svc.title}
                          </button>
                        </h3>
                        <p className="text-sm text-slate-600 mt-2 line-clamp-2">{svc.tagline}</p>
                      </div>

                      <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                        <div>
                          <span className="text-xs text-slate-500 block">Starting at</span>
                          <span className="font-mono text-lg font-bold text-[#0F172A] tabular-nums">
                            ${startPrice}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => navigate(`/services/${svc.slug}`)}
                          className="px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                        >
                          Select Package
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredProducts.map((prod) => (
                <article
                  key={prod.id}
                  className="group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div
                    onClick={() => navigate(`/products/${prod.slug}`)}
                    className="cursor-pointer"
                  >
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
                      <h3 className="font-display font-semibold text-lg text-[#0F172A] mt-1.5 leading-snug">
                        <button
                          type="button"
                          onClick={() => navigate(`/products/${prod.slug}`)}
                          className="text-left hover:text-[#6D28D9] transition-colors"
                        >
                          {prod.title}
                        </button>
                      </h3>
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
                      <button
                        type="button"
                        onClick={() =>
                          addToCart({
                            item_key: `digital_product:${prod.id}`,
                            item_type: 'digital_product',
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
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Add to Cart</span>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 3. PORTFOLIO & BEFORE/AFTER SHOWCASE */}
      <section className="py-16 sm:py-20 bg-[#F8FAFC] border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6D28D9]">
                Selected Client Work
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight mt-1 text-balance">
                Measurable Redesigns &amp; Creative Launches
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/portfolio')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6D28D9] hover:text-[#5B21B6] whitespace-nowrap"
            >
              <span>Explore Full Portfolio</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {beforeAfterItem && (
            <BeforeAfterShowcase
              title={beforeAfterItem.title}
              beforeLabel={beforeAfterItem.before_label}
              afterLabel={beforeAfterItem.after_label}
              beforeMetrics={beforeAfterItem.before_metrics}
              afterMetrics={beforeAfterItem.after_metrics}
              afterImage={beforeAfterItem.image_url}
            />
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {showcaseProjects.map((proj) => (
              <article
                key={proj.id}
                onClick={() => navigate('/portfolio')}
                className="group cursor-pointer bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col hover:shadow-md transition-all"
              >
                <MediaFrame
                  src={proj.image_url}
                  alt={proj.title}
                  visualKey={proj.visual_key}
                  category={proj.category}
                />
                <div className="p-5 space-y-2 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span>{proj.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{proj.year}</span>
                    </div>
                    <h3 className="font-display font-semibold text-base text-[#0F172A] mt-1 group-hover:text-[#6D28D9] transition-colors">
                      {proj.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1.5 line-clamp-2">{proj.summary}</p>
                  </div>
                  <p className="text-xs font-semibold text-[#6D28D9] pt-2 tabular-nums">
                    {proj.outcome_metric}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. WHY CHOOSE US & CLIENT REVIEWS */}
      <section className="py-16 sm:py-20 bg-[#0F172A] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#A78BFA]">
                Why DS GROWTH
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-balance">
                One Studio for Custom Builds, Branding, and Instant Digital Tools
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Whether you are launching your first online store in Lahore, scaling a SaaS brand in London, or
                upgrading a corporate portal in New York, our workflow eliminates agency delays.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => openQuoteModal('custom_website')}
                  className="px-5 py-2.5 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  Get a Custom Website
                </button>
                <button
                  type="button"
                  onClick={() => openQuoteModal('consultation')}
                  className="px-5 py-2.5 rounded-lg border border-slate-700 hover:border-slate-500 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  Book a Consultation
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {whyUs.map((item) => (
                <div
                  key={item.num}
                  className="p-6 rounded-xl bg-[#131C33] border border-slate-800 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-[#A78BFA]">{item.num}</span>
                    <Check className="w-4 h-4 text-[#A78BFA]" aria-hidden="true" />
                  </div>
                  <h3 className="font-display font-semibold text-base text-white">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Client Reviews & Outcomes */}
          <div className="pt-12 border-t border-slate-800 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#A78BFA]">
                  Verified Client Reviews
                </p>
                <h2 className="font-display text-2xl font-bold text-white mt-1">
                  Trusted by Global Founders &amp; Operations Teams
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/services')}
                className="text-xs font-semibold text-[#A78BFA] hover:text-white transition-colors whitespace-nowrap"
              >
                Compare Service Packages →
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {reviews.slice(0, 3).map((rev) => (
                <blockquote
                  key={rev.id}
                  className="bg-white text-[#0F172A] rounded-xl p-6 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-1 text-[#F59E0B]" aria-label={`${rev.rating} out of 5 stars`}>
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">&ldquo;{rev.comment}&rdquo;</p>
                  </div>
                  <div className="pt-4 border-t border-slate-100">
                    {rev.outcome && (
                      <p className="text-xs font-semibold text-[#6D28D9] mb-2 tabular-nums">{rev.outcome}</p>
                    )}
                    <p className="font-display font-semibold text-sm text-[#0F172A]">{rev.author_name}</p>
                    <p className="text-xs text-slate-500">
                      {rev.author_role} · {rev.author_company}
                    </p>
                  </div>
                </blockquote>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
