import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, Clock, RefreshCw, Search, ShoppingBag } from 'lucide-react';
import { MediaFrame } from '../components/MediaFrame';
import { useApp } from '../context/AppContext';
import type { ServicePackage, WebsiteService } from '../types/marketplace';

const SERVICE_CATEGORIES = [
  'All',
  'Business Websites',
  'E-commerce Websites',
  'Portfolio Websites',
  'Restaurant Websites',
  'Real Estate Websites',
  'Educational Websites',
  'Landing Pages',
  'WordPress Websites',
  'Custom Web Applications',
  'Shopify Stores',
];

export function ServicesPage({ slug }: { slug?: string }) {
  const { services, navigate, addToCart, buyNow, openQuoteModal } = useApp();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const activeService: WebsiteService | undefined = slug
    ? services.find((s) => s.slug === slug)
    : undefined;

  if (slug && activeService) {
    return <ServiceDetailView service={activeService} />;
  }

  const filtered = services.filter((s) => {
    const matchesCat = selectedCategory === 'All' || s.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      s.title.toLowerCase().includes(q) ||
      s.category.toLowerCase().includes(q) ||
      s.tagline.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  return (
    <div className="bg-white min-h-screen">
      {/* Header */}
      <section className="bg-[#0A0F1E] text-white py-12 sm:py-16 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A78BFA]">
              Website Services Marketplace
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance">
              Turnkey Websites &amp; Custom Web Applications
            </h1>
            <p className="text-sm sm:text-base text-slate-300">
              Choose from transparent Basic, Standard, and Premium packages with guaranteed delivery timelines and
              custom project briefs.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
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
              Book Consultation
            </button>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search website services..."
              aria-label="Search website services"
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:border-[#6D28D9]"
            />
          </div>
          <p className="text-xs text-slate-500 tabular-nums">
            Showing {filtered.length} of {services.length} website services
          </p>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-2">
          {SERVICE_CATEGORIES.map((cat) => (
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

        {/* Service Grid */}
        {filtered.length === 0 ? (
          <div className="text-center py-16 border border-slate-200 rounded-xl space-y-3">
            <p className="font-display font-semibold text-lg text-[#0F172A]">No matching website services</p>
            <p className="text-sm text-slate-500">Reset filters or request a bespoke website quote.</p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="px-4 py-2 rounded-lg bg-[#0F172A] text-white text-xs font-semibold"
            >
              Show All Services
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((svc) => {
              const basic = svc.packages[0];
              const premium = svc.packages[svc.packages.length - 1];
              return (
                <article
                  key={svc.id}
                  className="group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col hover:shadow-md transition-all"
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
                        <span className="tabular-nums">{basic?.delivery_days ?? 5}–{premium?.delivery_days ?? 14} days</span>
                      </div>
                      <h2 className="font-display font-semibold text-lg text-[#0F172A] mt-1.5 leading-snug">
                        <button
                          type="button"
                          onClick={() => navigate(`/services/${svc.slug}`)}
                          className="text-left hover:text-[#6D28D9] transition-colors"
                        >
                          {svc.title}
                        </button>
                      </h2>
                      <p className="text-sm text-slate-600 mt-2 line-clamp-2">{svc.tagline}</p>

                      <ul className="mt-4 space-y-1.5">
                        {svc.features.slice(0, 3).map((feat, i) => (
                          <li key={i} className="flex items-start gap-2 text-xs text-slate-600">
                            <Check className="w-3.5 h-3.5 text-[#6D28D9] shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                      <div>
                        <span className="text-xs text-slate-500 block">Packages from</span>
                        <span className="font-mono text-lg font-bold text-[#0F172A] tabular-nums">
                          ${basic?.price ?? 290}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            addToCart({
                              item_key: `website_service:${svc.id}:${basic?.tier || 'Basic'}`,
                              item_type: 'website_service',
                              item_id: svc.id,
                              slug: svc.slug,
                              title: svc.title,
                              category: svc.category,
                              image_url: svc.image_url,
                              visual_key: svc.visual_key,
                              package_tier: basic?.tier || 'Basic',
                              delivery_time: `${basic?.delivery_days || 5} days`,
                              price: basic?.price || 290,
                            })
                          }
                          aria-label={`Add ${svc.title} Basic package to cart`}
                          className="p-2.5 rounded-lg border border-slate-200 text-[#0F172A] hover:bg-slate-50 transition-colors"
                        >
                          <ShoppingBag className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate(`/services/${svc.slug}`)}
                          className="px-4 py-2.5 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                        >
                          Order Now
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

function ServiceDetailView({ service }: { service: WebsiteService }) {
  const { navigate, addToCart, buyNow, openQuoteModal } = useApp();
  const [selectedTier, setSelectedTier] = useState<ServicePackage['tier']>('Standard');
  const [requirements, setRequirements] = useState('');
  const [brandName, setBrandName] = useState('');
  const [domainUrl, setDomainUrl] = useState('');

  useEffect(() => {
    const hasStandard = service.packages.some((p) => p.tier === 'Standard');
    setSelectedTier(hasStandard ? 'Standard' : service.packages[0]?.tier || 'Basic');
  }, [service]);

  const activePkg = service.packages.find((p) => p.tier === selectedTier) || service.packages[0];

  // Inject JSON-LD Product schema for SEO
  useEffect(() => {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'dynamic-service-ld';
    script.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: service.title,
      serviceType: service.category,
      description: service.description,
      provider: { '@type': 'Organization', name: 'DS GROWTH' },
      offers: {
        '@type': 'AggregateOffer',
        priceCurrency: 'USD',
        lowPrice: service.packages[0]?.price,
        highPrice: service.packages[service.packages.length - 1]?.price,
      },
    });
    document.head.appendChild(script);
    return () => {
      script.remove();
    };
  }, [service]);

  const buildCartPayload = () => {
    const compiledBrief = [
      brandName ? `Brand: ${brandName}` : '',
      domainUrl ? `Reference/Domain: ${domainUrl}` : '',
      requirements ? `Notes: ${requirements}` : '',
    ]
      .filter(Boolean)
      .join(' | ');

    return {
      item_key: `website_service:${service.id}:${activePkg.tier}`,
      item_type: 'website_service' as const,
      item_id: service.id,
      slug: service.slug,
      title: service.title,
      category: service.category,
      image_url: service.image_url,
      visual_key: service.visual_key,
      package_tier: activePkg.tier,
      delivery_time: `${activePkg.delivery_days} days`,
      price: activePkg.price,
      custom_requirements: compiledBrief,
    };
  };

  return (
    <div className="bg-white min-h-screen py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        <button
          type="button"
          onClick={() => navigate('/services')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-[#0F172A]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Website Services</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Showcase & Details */}
          <div className="lg:col-span-7 space-y-8">
            <div className="rounded-xl overflow-hidden border border-slate-200">
              <MediaFrame
                src={service.image_url}
                alt={service.title}
                visualKey={service.visual_key}
                category={service.category}
                aspectClass="aspect-[16/10]"
              />
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span>{service.category}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{service.sales_count}+ Completed Builds</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight text-balance">
                {service.title}
              </h1>
              <p className="text-base text-slate-600 leading-relaxed">{service.description}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-slate-200">
              <div className="space-y-3">
                <h2 className="font-display font-semibold text-base text-[#0F172A]">Included Capabilities</h2>
                <ul className="space-y-2.5">
                  {service.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-slate-600">
                      <Check className="w-4 h-4 text-[#6D28D9] shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="space-y-3">
                <h2 className="font-display font-semibold text-base text-[#0F172A]">Business Benefits</h2>
                <ul className="space-y-2.5">
                  {service.benefits.map((b, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-slate-600">
                      <Check className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Right Contiguous Purchase Module */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6D28D9]">
                Choose Service Tier
              </p>
              <div className="grid grid-cols-3 gap-2 mt-3">
                {service.packages.map((pkg) => (
                  <button
                    key={pkg.tier}
                    type="button"
                    onClick={() => setSelectedTier(pkg.tier)}
                    className={`py-2.5 px-3 rounded-lg border text-xs font-semibold transition-colors ${
                      selectedTier === pkg.tier
                        ? 'bg-[#0F172A] border-[#0F172A] text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    {pkg.tier}
                  </button>
                ))}
              </div>
            </div>

            {activePkg && (
              <div className="space-y-4 pt-2 border-t border-slate-100">
                <div className="flex items-baseline justify-between">
                  <span className="font-display font-bold text-3xl text-[#0F172A] font-mono tabular-nums">
                    ${activePkg.price}
                  </span>
                  <div className="flex items-center gap-4 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="w-3.5 h-3.5 text-[#6D28D9]" />
                      {activePkg.delivery_days} days delivery
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <RefreshCw className="w-3.5 h-3.5 text-[#6D28D9]" />
                      {activePkg.revisions}
                    </span>
                  </div>
                </div>
                <p className="text-sm text-slate-600">{activePkg.summary}</p>
                <ul className="space-y-2 bg-slate-50 border border-slate-200 rounded-lg p-4">
                  {activePkg.deliverables.map((d, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-[#0F172A] font-medium">
                      <Check className="w-3.5 h-3.5 text-[#6D28D9] shrink-0 mt-0.5" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Custom Requirements Form */}
            <div className="space-y-3 pt-4 border-t border-slate-200">
              <h3 className="font-display font-semibold text-sm text-[#0F172A]">
                Custom Project Requirements (Optional)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="Business / Brand Name"
                  className="px-3 py-2 rounded-lg border border-slate-300 text-xs focus:border-[#6D28D9]"
                />
                <input
                  type="text"
                  value={domainUrl}
                  onChange={(e) => setDomainUrl(e.target.value)}
                  placeholder="Existing Domain or Reference"
                  className="px-3 py-2 rounded-lg border border-slate-300 text-xs focus:border-[#6D28D9]"
                />
              </div>
              <textarea
                rows={3}
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                placeholder="Describe preferred pages, style preferences, or integrations..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:border-[#6D28D9]"
              />
            </div>

            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                onClick={() => buyNow(buildCartPayload())}
                className="w-full py-3 px-4 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold transition-colors"
              >
                Order Now — ${activePkg?.price}
              </button>
              <button
                type="button"
                onClick={() => addToCart(buildCartPayload())}
                className="w-full py-2.5 px-4 rounded-lg border border-slate-300 hover:bg-slate-50 text-[#0F172A] text-sm font-semibold transition-colors"
              >
                Add to Cart
              </button>
              <button
                type="button"
                onClick={() => openQuoteModal('custom_website', service.title)}
                className="w-full py-2 text-xs font-semibold text-[#6D28D9] hover:text-[#5B21B6]"
              >
                Need enterprise scope? Request a Custom Quote →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
