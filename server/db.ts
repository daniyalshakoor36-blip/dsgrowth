import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import {
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  UserRole,
  type BlogPost,
  type Coupon,
  type DigitalProduct,
  type Inquiry,
  type Order,
  type PortfolioItem,
  type Review,
  type SiteSettings,
  type SupportTicket,
  type User,
  type WebsiteService,
} from '../src/types/marketplace.ts';
import { hashPassword } from './auth.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'marketplace.db');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'customer',
    company TEXT NOT NULL DEFAULT '',
    country TEXT NOT NULL DEFAULT 'United States',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS website_services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    tagline TEXT NOT NULL,
    description TEXT NOT NULL,
    image_url TEXT NOT NULL,
    visual_key TEXT NOT NULL DEFAULT 'web',
    features_json TEXT NOT NULL,
    benefits_json TEXT NOT NULL,
    packages_json TEXT NOT NULL,
    featured INTEGER NOT NULL DEFAULT 0,
    sales_count INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS digital_products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    product_type TEXT NOT NULL DEFAULT 'ready_made',
    price REAL NOT NULL,
    compare_price REAL,
    delivery_time TEXT NOT NULL,
    description TEXT NOT NULL,
    features_json TEXT NOT NULL,
    image_url TEXT NOT NULL,
    visual_key TEXT NOT NULL DEFAULT 'kit',
    download_filename TEXT NOT NULL,
    download_content TEXT NOT NULL DEFAULT '',
    featured INTEGER NOT NULL DEFAULT 0,
    sales_count INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS portfolio_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    client_name TEXT NOT NULL,
    year TEXT NOT NULL,
    summary TEXT NOT NULL,
    challenge TEXT NOT NULL,
    solution TEXT NOT NULL,
    outcome_metric TEXT NOT NULL,
    image_url TEXT NOT NULL,
    visual_key TEXT NOT NULL DEFAULT 'portfolio',
    is_before_after INTEGER NOT NULL DEFAULT 0,
    before_label TEXT NOT NULL DEFAULT '',
    after_label TEXT NOT NULL DEFAULT '',
    before_metrics TEXT NOT NULL DEFAULT '',
    after_metrics TEXT NOT NULL DEFAULT '',
    deliverables_json TEXT NOT NULL,
    live_url TEXT NOT NULL DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS blog_posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    excerpt TEXT NOT NULL,
    content TEXT NOT NULL,
    category TEXT NOT NULL,
    read_time TEXT NOT NULL,
    author TEXT NOT NULL,
    published_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS coupons (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE,
    discount_type TEXT NOT NULL,
    discount_value REAL NOT NULL,
    min_order REAL NOT NULL DEFAULT 0,
    active INTEGER NOT NULL DEFAULT 1,
    usage_count INTEGER NOT NULL DEFAULT 0,
    expires_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_number TEXT NOT NULL UNIQUE,
    user_id INTEGER,
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    customer_country TEXT NOT NULL DEFAULT 'International',
    items_json TEXT NOT NULL,
    subtotal REAL NOT NULL,
    discount_code TEXT,
    discount_amount REAL NOT NULL DEFAULT 0,
    total REAL NOT NULL,
    payment_method TEXT NOT NULL,
    payment_reference TEXT NOT NULL DEFAULT '',
    payment_status TEXT NOT NULL DEFAULT 'pending_verification',
    order_status TEXT NOT NULL DEFAULT 'pending',
    requirements_text TEXT NOT NULL DEFAULT '',
    reference_files_json TEXT NOT NULL DEFAULT '[]',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    author_name TEXT NOT NULL,
    author_role TEXT NOT NULL,
    author_company TEXT NOT NULL,
    target_type TEXT NOT NULL,
    target_id INTEGER,
    target_title TEXT NOT NULL,
    rating INTEGER NOT NULL,
    comment TEXT NOT NULL,
    outcome TEXT NOT NULL DEFAULT '',
    approved INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS inquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    company TEXT NOT NULL DEFAULT '',
    service_interest TEXT NOT NULL DEFAULT '',
    budget_range TEXT NOT NULL DEFAULT '',
    preferred_date TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS newsletter_subscribers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS support_tickets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    order_number TEXT NOT NULL DEFAULT '',
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    admin_reply TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'open',
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS site_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`);

export function getSessionSecret(): string {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16) {
    return process.env.SESSION_SECRET;
  }
  const row = db.prepare('SELECT value FROM site_settings WHERE key = ?').get('internal_session_secret') as
    | { value: string }
    | undefined;
  if (row?.value) return row.value;
  const generated = crypto.randomBytes(32).toString('hex');
  db.prepare('INSERT OR IGNORE INTO site_settings (key, value) VALUES (?, ?)').run(
    'internal_session_secret',
    generated,
  );
  return generated;
}

function seedIfEmpty(): void {
  const now = new Date().toISOString();

  // Settings
  const defaultSettings: Record<string, string> = {
    hero_headline: 'Your Ideas. Our Digital Solutions.',
    hero_subheading:
      'Websites, Branding, Digital Products and Creative Services — All in One Place.',
    whatsapp_number: '+923264283295',
    contact_email: 'hello@dsgrowth.co',
    ga_measurement_id: '',
    promo_banner: 'New Clients: Save 15% on any website package or digital asset with code WELCOME15',
    stats_projects: '1,420+',
    stats_countries: '48',
    stats_ontime: '98.6%',
    stats_rating: '4.9/5',
  };
  const insertSetting = db.prepare('INSERT OR IGNORE INTO site_settings (key, value) VALUES (?, ?)');
  for (const [k, v] of Object.entries(defaultSettings)) {
    insertSetting.run(k, v);
  }
  db.prepare('UPDATE site_settings SET value = ? WHERE key = ? AND value = ?').run(
    '+923264283295',
    'whatsapp_number',
    '+923001234567',
  );
  db.prepare('UPDATE site_settings SET value = ? WHERE key = ? AND value = ?').run(
    'hello@dsgrowth.co',
    'contact_email',
    'hello@meridiandigital.co',
  );

  // Users (Owner Admin + Demo Customer)
  const ownerEmail = 'daniyalshakoor36@gmail.com';
  const ownerPasswordHash = hashPassword('Pakistan@11');
  const existingOwner = db.prepare('SELECT id FROM users WHERE email = ?').get(ownerEmail) as
    | { id: number }
    | undefined;
  if (!existingOwner) {
    db.prepare('DELETE FROM users WHERE email = ? AND role = ?').run(
      'admin@meridiandigital.co',
      UserRole.ADMIN,
    );
    db.prepare(
      'INSERT INTO users (name, email, password_hash, role, company, country, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    ).run('Daniyal Shakoor', ownerEmail, ownerPasswordHash, UserRole.ADMIN, 'DS GROWTH', 'Pakistan', now);
  } else {
    db.prepare('UPDATE users SET password_hash = ?, role = ? WHERE id = ?').run(
      ownerPasswordHash,
      UserRole.ADMIN,
      existingOwner.id,
    );
  }

  const existingClient = db.prepare('SELECT id FROM users WHERE email = ?').get('client@example.com');
  if (!existingClient) {
    db.prepare(
      'INSERT INTO users (name, email, password_hash, role, company, country, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    ).run(
      'Sarah Jenkins',
      'client@example.com',
      hashPassword('Client@2026!'),
      UserRole.CUSTOMER,
      'Aurelia Home Goods',
      'United Kingdom',
      now,
    );
  }

  // Website Services (all 10 required categories)
  const serviceCount = (db.prepare('SELECT COUNT(*) as c FROM website_services').get() as { c: number }).c;
  if (serviceCount === 0) {
    const services = [
      {
        slug: 'business-websites',
        title: 'Enterprise & Corporate Business Websites',
        category: 'Business Websites',
        tagline: 'Conversion-engineered company websites built to win B2B and local trust.',
        description:
          'We design and engineer fast, mobile-first corporate websites tailored to turn visitors into qualified leads. Built with clean semantic architecture, SEO schema markup, CRM lead capture, and effortless content management.',
        image_url: '/src/assets/images/service_business_web_1796372698479.jpg',
        visual_key: 'business',
        features: [
          'Custom responsive UI architecture',
          'Technical SEO & JSON-LD structured data',
          'Integrated lead capture & WhatsApp routing',
          'Speed-optimized assets (< 1.2s LCP)',
        ],
        benefits: [
          'Higher organic search rankings',
          'Clear brand authority across desktop & mobile',
          'Zero ongoing developer lock-in',
        ],
        packages: [
          {
            tier: 'Basic',
            price: 390,
            delivery_days: 5,
            revisions: '2 rounds',
            summary: 'Ideal for startups & consultants needing a credible launch presence.',
            deliverables: ['Up to 5 custom pages', 'Mobile-responsive layout', 'Contact & WhatsApp forms', 'On-page SEO setup'],
          },
          {
            tier: 'Standard',
            price: 790,
            delivery_days: 8,
            revisions: '4 rounds',
            summary: 'Built for growing companies seeking lead generation and CMS control.',
            deliverables: ['Up to 10 custom pages', 'Blog / CMS publishing', 'Analytics & Search Console', 'Booking / Quote funnel'],
          },
          {
            tier: 'Premium',
            price: 1490,
            delivery_days: 14,
            revisions: 'Unlimited during build',
            summary: 'Full-scale corporate platform with custom integrations and multi-language readiness.',
            deliverables: ['Up to 20 pages + custom animations', 'CRM & email marketing sync', 'Multilingual architecture', '60 days priority support'],
          },
        ],
        featured: 1,
        sales_count: 142,
      },
      {
        slug: 'ecommerce-websites',
        title: 'High-Converting E-Commerce Storefronts',
        category: 'E-commerce Websites',
        tagline: 'Complete online stores with global checkout, inventory, and order tracking.',
        description:
          'Launch a scalable online store engineered for frictionless browsing and checkout. Supports multi-currency pricing, Stripe/PayPal/local gateways, automated order receipts, and customer account portals.',
        image_url: '/src/assets/images/service_ecommerce_store_1796372697898.jpg',
        visual_key: 'ecommerce',
        features: [
          'Faceted product filtering & variant swatches',
          'Cart drawer, coupon engine & multi-gateway checkout',
          'Automated order confirmations & PDF invoices',
          'Inventory & customer CRM dashboard',
        ],
        benefits: [
          'Minimized cart abandonment',
          'Ready for global & local payment providers',
          'Built-in SEO product schema for Google Shopping',
        ],
        packages: [
          {
            tier: 'Basic',
            price: 590,
            delivery_days: 7,
            revisions: '2 rounds',
            summary: 'Launch-ready boutique store for up to 25 products.',
            deliverables: ['Up to 25 products uploaded', 'Cart & secure checkout', '2 payment gateways', 'Mobile-first product pages'],
          },
          {
            tier: 'Standard',
            price: 1150,
            delivery_days: 12,
            revisions: '4 rounds',
            summary: 'Full retail storefront with discount coupons and customer order tracking.',
            deliverables: ['Up to 100 products + variants', 'Coupon & promo engine', 'Customer order portal', 'Speed & SEO optimization'],
          },
          {
            tier: 'Premium',
            price: 2190,
            delivery_days: 18,
            revisions: 'Unlimited during build',
            summary: 'Custom omnichannel commerce platform with multi-currency and ERP hooks.',
            deliverables: ['Unlimited products & collections', 'Multi-currency + local gateways', 'Abandoned cart automation', '90 days technical support'],
          },
        ],
        featured: 1,
        sales_count: 118,
      },
      {
        slug: 'shopify-stores',
        title: 'Custom Shopify Store Design & Setup',
        category: 'Shopify Stores',
        tagline: 'Branded Shopify themes, high-converting PDPs, and payment/shipping workflows.',
        description:
          'Turn browsers into repeat buyers with a custom-configured Shopify store. Includes tailored theme styling, conversion apps, upsell bundles, shipping rules, and clean product merchandising.',
        image_url: '/src/assets/images/service_ecommerce_store_1796372697898.jpg',
        visual_key: 'shopify',
        features: [
          'Bespoke Shopify OS 2.0 theme architecture',
          'High-converting Product Detail Pages (PDPs)',
          'Upsell bundles, reviews & pixel tracking',
          'International shipping & tax configuration',
        ],
        benefits: [
          'Fast store management with zero code',
          'Built for paid social & Meta/TikTok ads',
          'Trusted Shopify checkout reliability',
        ],
        packages: [
          {
            tier: 'Basic',
            price: 450,
            delivery_days: 5,
            revisions: '2 rounds',
            summary: 'Single-product or niche brand Shopify launch.',
            deliverables: ['Theme customization', 'Up to 15 products', 'Payment & shipping setup', 'Essential conversion apps'],
          },
          {
            tier: 'Standard',
            price: 890,
            delivery_days: 9,
            revisions: '4 rounds',
            summary: 'Full DTC brand store with custom sections and email flows.',
            deliverables: ['Custom Liquid sections', 'Up to 60 products', 'Klaviyo welcome & cart flows', 'Speed audit & optimization'],
          },
          {
            tier: 'Premium',
            price: 1690,
            delivery_days: 14,
            revisions: 'Unlimited during build',
            summary: 'Flagship Shopify Plus-ready brand experience with custom merchandising.',
            deliverables: ['Bespoke UI/UX design in Figma + Liquid', 'Bundle & subscription setup', 'Multi-market localization', '60 days launch care'],
          },
        ],
        featured: 1,
        sales_count: 96,
      },
      {
        slug: 'custom-web-applications',
        title: 'Custom Web Applications & SaaS Portals',
        category: 'Custom Web Applications',
        tagline: 'Full-stack React, TypeScript & API platforms engineered for complex workflows.',
        description:
          'When off-the-shelf templates fall short, we architect bespoke web applications, client dashboards, booking engines, and SaaS MVPs with secure authentication, role-based access, and scalable databases.',
        image_url: '/src/assets/images/service_business_web_1796372698479.jpg',
        visual_key: 'webapp',
        features: [
          'Modern React / TypeScript frontend architecture',
          'REST APIs, role-based auth & database modeling',
          'Stripe / PayPal / Webhook billing integration',
          'Admin & customer dashboards with real-time metrics',
        ],
        benefits: [
          '100% custom business logic and IP ownership',
          'Enterprise security & input validation',
          'Clean codebase ready for future team scaling',
        ],
        packages: [
          {
            tier: 'Basic',
            price: 1290,
            delivery_days: 14,
            revisions: '3 rounds',
            summary: 'Focused interactive web app or internal business portal.',
            deliverables: ['Auth & user roles', 'Core CRUD workflows', 'Responsive dashboard UI', 'Cloud deployment'],
          },
          {
            tier: 'Standard',
            price: 2490,
            delivery_days: 21,
            revisions: '5 rounds',
            summary: 'Production SaaS MVP with billing, analytics, and admin controls.',
            deliverables: ['Customer & Admin portals', 'Subscription/order payments', 'Automated email notifications', 'Full source code handover'],
          },
          {
            tier: 'Premium',
            price: 4500,
            delivery_days: 35,
            revisions: 'Milestone-based',
            summary: 'End-to-end scalable platform with third-party APIs and dedicated QA.',
            deliverables: ['Custom architecture & API suite', 'AI / third-party integrations', 'Automated test coverage', '90 days SLA support'],
          },
        ],
        featured: 0,
        sales_count: 54,
      },
      {
        slug: 'portfolio-websites',
        title: 'Executive & Creative Portfolio Websites',
        category: 'Portfolio Websites',
        tagline: 'Editorial showcases for agencies, architects, consultants, and photographers.',
        description:
          'Stand out with a refined portfolio website that frames your case studies, visual reels, and client testimonials with museum-grade typography and smooth interaction pacing.',
        image_url: '/src/assets/images/portfolio_before_after_1796372699831.jpg',
        visual_key: 'portfolio',
        features: [
          'Case study & lightbox gallery layouts',
          'Before & After comparison modules',
          'Direct inquiry & calendar booking integration',
          'Ultra-fast image optimization',
        ],
        benefits: [
          'Commands higher project fees from prospective clients',
          'Effortless case study publishing',
          'Distinctive editorial aesthetic',
        ],
        packages: [
          {
            tier: 'Basic',
            price: 290,
            delivery_days: 4,
            revisions: '2 rounds',
            summary: 'Clean single-page or 4-page personal showcase.',
            deliverables: ['Home + Bio + 6 Projects + Contact', 'Responsive grid', 'Social & CV links', 'Basic SEO'],
          },
          {
            tier: 'Standard',
            price: 550,
            delivery_days: 7,
            revisions: '4 rounds',
            summary: 'Multi-page studio portfolio with filterable case studies.',
            deliverables: ['Filterable portfolio gallery', 'Detailed case study templates', 'Lead quote form', 'Analytics setup'],
          },
          {
            tier: 'Premium',
            price: 990,
            delivery_days: 12,
            revisions: 'Unlimited during build',
            summary: 'Bespoke agency showcase with custom motion and CMS.',
            deliverables: ['Custom art direction', 'Before/after interactive showcases', 'Blog & press section', '30 days support'],
          },
        ],
        featured: 0,
        sales_count: 87,
      },
      {
        slug: 'restaurant-websites',
        title: 'Restaurant & Hospitality Websites',
        category: 'Restaurant Websites',
        tagline: 'Menu showcases, table reservations, and direct zero-commission food ordering.',
        description:
          'Bring diners straight to your tables with an appetizing hospitality website featuring digital menus, table reservation flows, branch locators, and WhatsApp/online ordering.',
        image_url: '/src/assets/images/portfolio_before_after_1796372699831.jpg',
        visual_key: 'restaurant',
        features: [
          'Categorized digital menus with dietary tags',
          'Table booking & private event inquiry forms',
          'Direct online takeaway / WhatsApp ordering',
          'Google Maps & local restaurant SEO schema',
        ],
        benefits: [
          'Saves 20–30% on third-party delivery commissions',
          'Increases weekend table bookings',
          'Instant menu price updates',
        ],
        packages: [
          {
            tier: 'Basic',
            price: 340,
            delivery_days: 5,
            revisions: '2 rounds',
            summary: 'Single-location cafe or bistro website.',
            deliverables: ['Digital menu page', 'Hours & location map', 'WhatsApp reservation button', 'Mobile-ready design'],
          },
          {
            tier: 'Standard',
            price: 690,
            delivery_days: 8,
            revisions: '3 rounds',
            summary: 'Full restaurant site with online table booking and gallery.',
            deliverables: ['Interactive table booking', 'Multi-category menu CMS', 'Catering & events form', 'Local Google SEO'],
          },
          {
            tier: 'Premium',
            price: 1250,
            delivery_days: 12,
            revisions: 'Unlimited during build',
            summary: 'Multi-branch dining brand with direct online food ordering.',
            deliverables: ['Direct ordering cart & checkout', 'Multi-branch selector', 'Gift voucher system', '45 days support'],
          },
        ],
        featured: 0,
        sales_count: 63,
      },
      {
        slug: 'real-estate-websites',
        title: 'Real Estate & Property Portal Websites',
        category: 'Real Estate Websites',
        tagline: 'Property listings, search filters, agent profiles, and mortgage calculators.',
        description:
          'Built for brokerages, developers, and property agencies. Showcase residential and commercial listings with high-res galleries, location filters, virtual tour embeds, and instant agent lead capture.',
        image_url: '/src/assets/images/service_business_web_1796372698479.jpg',
        visual_key: 'realestate',
        features: [
          'Advanced search by city, price, beds & property type',
          'Property detail sheets with floorplans & galleries',
          'Schedule viewing & WhatsApp agent routing',
          'Mortgage / installment estimator widget',
        ],
        benefits: [
          'Captures high-intent buyer & renter inquiries 24/7',
          'Professional developer showcase for off-plan launches',
          'Easy listing management dashboard',
        ],
        packages: [
          {
            tier: 'Basic',
            price: 490,
            delivery_days: 6,
            revisions: '2 rounds',
            summary: 'Boutique agency or single-project showcase site.',
            deliverables: ['Up to 15 property listings', 'Inquiry & viewing form', 'Agent bio section', 'SEO meta setup'],
          },
          {
            tier: 'Standard',
            price: 980,
            delivery_days: 10,
            revisions: '4 rounds',
            summary: 'Full brokerage website with live search filters and CMS.',
            deliverables: ['Filterable property directory', 'Mortgage calculator', 'Neighborhood guides', 'CRM lead webhook'],
          },
          {
            tier: 'Premium',
            price: 1890,
            delivery_days: 16,
            revisions: 'Unlimited during build',
            summary: 'Multi-agent real estate marketplace with member submissions.',
            deliverables: ['Multi-agent portals', 'Saved searches & comparisons', 'Interactive map integration', '60 days support'],
          },
        ],
        featured: 0,
        sales_count: 49,
      },
      {
        slug: 'educational-websites',
        title: 'Educational & Online Academy Websites',
        category: 'Educational Websites',
        tagline: 'Course catalogs, LMS student portals, admissions forms, and lesson delivery.',
        description:
          'Empower schools, coaching academies, and online instructors with a structured educational platform featuring course syllabi, student enrollment, video lesson portals, and downloadable study materials.',
        image_url: '/src/assets/images/product_ui_templates_1796372698866.jpg',
        visual_key: 'education',
        features: [
          'Structured course catalog & curriculum accordions',
          'Student enrollment & fee payment integration',
          'Faculty directory & academic calendar',
          'Downloadable certificates & resource library',
        ],
        benefits: [
          'Automates student admissions and course sales',
          'Builds institutional trust with parents & learners',
          'Supports live cohorts and self-paced courses',
        ],
        packages: [
          {
            tier: 'Basic',
            price: 420,
            delivery_days: 6,
            revisions: '2 rounds',
            summary: 'School or coaching center informational + admissions site.',
            deliverables: ['Programs & faculty pages', 'Online admission form', 'Events & notices section', 'Mobile responsive'],
          },
          {
            tier: 'Standard',
            price: 890,
            delivery_days: 10,
            revisions: '4 rounds',
            summary: 'Course selling website with student checkout and downloads.',
            deliverables: ['Up to 15 course pages', 'Online fee checkout', 'Student resource portal', 'Blog for SEO traffic'],
          },
          {
            tier: 'Premium',
            price: 1750,
            delivery_days: 16,
            revisions: 'Unlimited during build',
            summary: 'Full LMS academy with quizzes, progress tracking, and certificates.',
            deliverables: ['Complete LMS student dashboard', 'Drip lessons & quizzes', 'Automated PDF certificates', '60 days support'],
          },
        ],
        featured: 0,
        sales_count: 58,
      },
      {
        slug: 'landing-pages',
        title: 'High-Conversion Campaign Landing Pages',
        category: 'Landing Pages',
        tagline: 'Focused single-page funnels engineered for paid ads and product launches.',
        description:
          'Maximize your return on ad spend with a laser-focused landing page crafted around clear value propositions, social proof, objection handling, and high-visibility call-to-action flows.',
        image_url: '/src/assets/images/hero_agency_showcase_1796372697340.jpg',
        visual_key: 'landing',
        features: [
          'Persuasive conversion copywriting structure',
          'Sub-second page load speed for Quality Score',
          'A/B-ready CTA placement & lead capture',
          'Pixel & Google Analytics event tracking',
        ],
        benefits: [
          'Lower cost-per-lead on Google & Meta Ads',
          'Rapid turnaround for time-sensitive launches',
          'Crystal-clear visitor journey',
        ],
        packages: [
          {
            tier: 'Basic',
            price: 190,
            delivery_days: 3,
            revisions: '2 rounds',
            summary: 'Clean 4-section lead capture landing page.',
            deliverables: ['Hero + Benefits + Proof + Form', 'Responsive design', 'WhatsApp / email routing', 'Fast 3-day delivery'],
          },
          {
            tier: 'Standard',
            price: 360,
            delivery_days: 5,
            revisions: '4 rounds',
            summary: 'Long-form sales or SaaS launch page with pricing tiers.',
            deliverables: ['7+ custom conversion sections', 'Pricing & FAQ modules', 'Analytics & pixel events', 'Custom illustrations/icons'],
          },
          {
            tier: 'Premium',
            price: 650,
            delivery_days: 7,
            revisions: 'Unlimited during build',
            summary: 'Full funnel (Landing Page + Thank You + Lead Magnet delivery).',
            deliverables: ['2 funnel variations for A/B test', 'CRM / email autoresponder sync', 'Copy polish & speed tuning', '30 days optimization'],
          },
        ],
        featured: 0,
        sales_count: 175,
      },
      {
        slug: 'wordpress-websites',
        title: 'Custom WordPress & WooCommerce Builds',
        category: 'WordPress Websites',
        tagline: 'Clean, bloat-free WordPress themes engineered for easy team publishing.',
        description:
          'Get the flexibility of WordPress without slow page-builder bloat. We build secure, hardened WordPress websites with custom blocks, SEO plugins, caching, and intuitive editing.',
        image_url: '/src/assets/images/product_ui_templates_1796372698866.jpg',
        visual_key: 'wordpress',
        features: [
          'Clean Gutenberg / Elementor Pro custom architecture',
          'Security hardening, backups & SSL setup',
          'RankMath / Yoast SEO & schema setup',
          'Core Web Vitals speed tuning',
        ],
        benefits: [
          'Publish pages and blog posts in minutes',
          '90+ Google PageSpeed performance',
          'Full ownership of hosting and database',
        ],
        packages: [
          {
            tier: 'Basic',
            price: 320,
            delivery_days: 5,
            revisions: '2 rounds',
            summary: 'Essential 5-page WordPress business site.',
            deliverables: ['5 custom pages', 'Contact form & SEO plugin', 'Speed caching setup', 'Admin video walkthrough'],
          },
          {
            tier: 'Standard',
            price: 640,
            delivery_days: 8,
            revisions: '4 rounds',
            summary: 'Full content-driven WordPress site or blog magazine.',
            deliverables: ['Up to 12 pages + blog', 'Custom post types', 'Security firewall & backups', 'Newsletter integration'],
          },
          {
            tier: 'Premium',
            price: 1190,
            delivery_days: 12,
            revisions: 'Unlimited during build',
            summary: 'Custom WooCommerce or membership WordPress platform.',
            deliverables: ['WooCommerce / Membership setup', 'Multilingual WPML ready', 'Payment gateway setup', '60 days maintenance'],
          },
        ],
        featured: 0,
        sales_count: 109,
      },
    ];

    const insertSvc = db.prepare(`
      INSERT INTO website_services
      (slug, title, category, tagline, description, image_url, visual_key, features_json, benefits_json, packages_json, featured, sales_count, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const s of services) {
      insertSvc.run(
        s.slug,
        s.title,
        s.category,
        s.tagline,
        s.description,
        s.image_url,
        s.visual_key,
        JSON.stringify(s.features),
        JSON.stringify(s.benefits),
        JSON.stringify(s.packages),
        s.featured,
        s.sales_count,
        now,
      );
    }
  }

  // Digital Products (all 11 required categories)
  const productCount = (db.prepare('SELECT COUNT(*) as c FROM digital_products').get() as { c: number }).c;
  if (productCount === 0) {
    const products = [
      {
        slug: 'monolith-minimal-logo-system',
        title: 'Monolith Minimalist Logo & Brand Marks Pack',
        category: 'Logo Designs',
        product_type: 'ready_made',
        price: 49,
        compare_price: 79,
        delivery_time: 'Instant Download',
        description:
          '24 vector geometric logo marks with editable typography lockups in SVG, AI, EPS, and Figma formats. Ready for commercial client or startup branding.',
        features: ['24 scalable vector logo concepts', 'Figma, SVG, EPS & PDF included', 'Commercial license included', 'Monochrome & color brand grids'],
        image_url: '/src/assets/images/product_brand_kit_1796372698490.jpg',
        visual_key: 'logo',
        download_filename: 'monolith-logo-system-bundle.svg',
        featured: 1,
        sales_count: 230,
      },
      {
        slug: 'bespoke-brand-identity-suite',
        title: 'Custom Graphic Design & Brand Identity Package',
        category: 'Graphic Design Services',
        product_type: 'custom_service',
        price: 185,
        compare_price: 240,
        delivery_time: '4 Business Days',
        description:
          'Work directly with our lead brand designer for bespoke posters, packaging graphics, pitch deck visuals, or complete brand identity refreshes.',
        features: ['3 original design concepts', 'Print-ready CMYK & web RGB files', 'Typography & color palette guide', '3 revision rounds included'],
        image_url: '/src/assets/images/product_brand_kit_1796372698490.jpg',
        visual_key: 'graphic',
        download_filename: 'custom-brand-brief-checklist.txt',
        featured: 0,
        sales_count: 84,
      },
      {
        slug: 'social-growth-carousel-kit',
        title: '60+ Agency & SaaS Social Media Post Templates',
        category: 'Social Media Post Designs',
        product_type: 'ready_made',
        price: 34,
        compare_price: 55,
        delivery_time: 'Instant Download',
        description:
          'High-contrast Instagram carousels, LinkedIn authority slides, and launch promo banners built for agencies, coaches, and software brands.',
        features: ['60 editable Figma & Canva templates', '1080x1350 & 1080x1080 formats', 'Matching story & ad variants', 'Free Google Fonts linked'],
        image_url: '/src/assets/images/product_ui_templates_1796372698866.jpg',
        visual_key: 'social',
        download_filename: 'social-growth-carousel-templates.json',
        featured: 1,
        sales_count: 312,
      },
      {
        slug: 'northstar-agency-html-template',
        title: 'Northstar Modern Agency & SaaS Website Template',
        category: 'Website Templates',
        product_type: 'ready_made',
        price: 59,
        compare_price: 89,
        delivery_time: 'Instant Download',
        description:
          'Clean semantic HTML5, Tailwind CSS, and React component website template with 8 pre-built pages, dark navy hero variants, and 99 Lighthouse score.',
        features: ['8 complete responsive page layouts', 'Tailwind CSS v4 + clean HTML/React', 'SEO metadata & schema included', 'Lifetime updates'],
        image_url: '/src/assets/images/service_business_web_1796372698479.jpg',
        visual_key: 'template',
        download_filename: 'northstar-website-template.html',
        featured: 1,
        sales_count: 198,
      },
      {
        slug: 'ds-growth-fintech-ui-kit',
        title: 'DS GROWTH SaaS & Fintech UI/UX Design System',
        category: 'UI/UX Designs',
        product_type: 'ready_made',
        price: 69,
        compare_price: 99,
        delivery_time: 'Instant Download',
        description:
          'Over 140 auto-layout Figma screens, data tables, billing flows, and design tokens engineered for enterprise web applications and dashboards.',
        features: ['140+ responsive Figma screens', 'Auto-layout 5.0 & variables', 'Light & Dark navy token sets', 'Interactive prototype flows'],
        image_url: '/src/assets/images/product_ui_templates_1796372698866.jpg',
        visual_key: 'uiux',
        download_filename: 'ds-growth-uiux-design-tokens.json',
        featured: 1,
        sales_count: 164,
      },
      {
        slug: 'executive-foil-business-cards',
        title: 'Executive Luxury Business Card Print Templates',
        category: 'Business Cards',
        product_type: 'ready_made',
        price: 24,
        compare_price: 39,
        delivery_time: 'Instant Download',
        description:
          '12 minimalist front-and-back business card layouts with QR vCard guides, print bleed marks (300 DPI CMYK), and foil-stamp layering.',
        features: ['12 print-ready double-sided cards', '3.5 x 2 in + 3mm bleed', 'Editable Figma, AI & PDF', 'QR code placement guides'],
        image_url: '/src/assets/images/product_brand_kit_1796372698490.jpg',
        visual_key: 'cards',
        download_filename: 'executive-business-cards-spec.svg',
        featured: 0,
        sales_count: 145,
      },
      {
        slug: 'ats-pro-cv-resume-bundle',
        title: 'ATS-Friendly Executive CV & Resume Templates',
        category: 'CV and Resume Templates',
        product_type: 'ready_made',
        price: 19,
        compare_price: 29,
        delivery_time: 'Instant Download',
        description:
          '10 recruiter-tested, ATS-parsable resume and matching cover letter templates for software engineers, designers, and executives.',
        features: ['10 CV + Cover Letter sets', 'Word (.docx), Google Docs & Figma', 'ATS-verified single & 2-col grids', 'Portfolio case study sheet'],
        image_url: '/src/assets/images/product_brand_kit_1796372698490.jpg',
        visual_key: 'cv',
        download_filename: 'ats-executive-cv-template.html',
        featured: 0,
        sales_count: 289,
      },
      {
        slug: 'global-seo-growth-sprint',
        title: 'Technical SEO & Google Ads Growth Audit Service',
        category: 'Digital Marketing Services',
        product_type: 'custom_service',
        price: 149,
        compare_price: 199,
        delivery_time: '3 Business Days',
        description:
          'Comprehensive 30-point technical SEO audit, keyword gap roadmap, Meta/Google Ads funnel review, and actionable 90-day growth execution plan.',
        features: ['Full Core Web Vitals & indexing audit', 'Competitor keyword opportunity sheet', 'Ad creative & landing page critique', '30-min strategy walkthrough'],
        image_url: '/src/assets/images/service_business_web_1796372698479.jpg',
        visual_key: 'marketing',
        download_filename: 'seo-growth-audit-framework.txt',
        featured: 0,
        sales_count: 72,
      },
      {
        slug: 'digital-agency-playbook-ebook',
        title: 'The Global Digital Agency & Freelance Playbook (E-Book)',
        category: 'E-books',
        product_type: 'ready_made',
        price: 29,
        compare_price: 45,
        delivery_time: 'Instant Download',
        description:
          '140-page tactical manual covering client acquisition, high-ticket proposal pricing, international payment rails, and scalable service delivery.',
        features: ['140-page illustrated guide (PDF/EPUB)', 'Includes 5 proposal & contract templates', 'Pricing calculator spreadsheet', 'Real international case studies'],
        image_url: '/src/assets/images/hero_agency_showcase_1796372697340.jpg',
        visual_key: 'ebook',
        download_filename: 'global-digital-agency-playbook-excerpt.txt',
        featured: 0,
        sales_count: 190,
      },
      {
        slug: 'fullstack-ecommerce-source-code',
        title: 'Full-Stack React + Node E-Commerce Source Code',
        category: 'Website Source Code',
        product_type: 'ready_made',
        price: 129,
        compare_price: 179,
        delivery_time: 'Instant Download',
        description:
          'Production-ready TypeScript + React + Express + SQLite storefront codebase with cart, coupons, user auth, customer portal, and admin panel.',
        features: ['100% clean TypeScript source code', 'Role-based Customer & Admin portals', 'Database schema & REST API included', 'Deployment guide for Cloud/VPS'],
        image_url: '/src/assets/images/service_ecommerce_store_1796372697898.jpg',
        visual_key: 'code',
        download_filename: 'ds-growth-ecommerce-starter-kit.json',
        featured: 1,
        sales_count: 134,
      },
      {
        slug: 'agency-pricing-invoice-toolkit',
        title: 'Agency Proposal, Scope & Profit Calculator Toolkit',
        category: 'Digital Business Tools',
        product_type: 'ready_made',
        price: 39,
        compare_price: 59,
        delivery_time: 'Instant Download',
        description:
          'Interactive spreadsheets and client onboarding SOPs to price website projects accurately, track margins, and automate client handoff.',
        features: ['Project margin & quote calculator', 'Client onboarding questionnaire', 'Automated invoice tracker', 'Scope creep change-order form'],
        image_url: '/src/assets/images/product_ui_templates_1796372698866.jpg',
        visual_key: 'tools',
        download_filename: 'agency-profit-calculator-toolkit.json',
        featured: 0,
        sales_count: 156,
      },
    ];

    const insertProd = db.prepare(`
      INSERT INTO digital_products
      (slug, title, category, product_type, price, compare_price, delivery_time, description, features_json, image_url, visual_key, download_filename, download_content, featured, sales_count, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const p of products) {
      const sampleContent = generateDeliverableContent(p.title, p.category, p.download_filename);
      insertProd.run(
        p.slug,
        p.title,
        p.category,
        p.product_type,
        p.price,
        p.compare_price,
        p.delivery_time,
        p.description,
        JSON.stringify(p.features),
        p.image_url,
        p.visual_key,
        p.download_filename,
        sampleContent,
        p.featured,
        p.sales_count,
        now,
      );
    }
  }

  // Portfolio Items
  const portCount = (db.prepare('SELECT COUNT(*) as c FROM portfolio_items').get() as { c: number }).c;
  if (portCount === 0) {
    const portfolio: Omit<PortfolioItem, 'id'>[] = [
      {
        title: 'Aurora Borealis Lodge — Hospitality Redesign',
        category: 'Before & After',
        client_name: 'Aurora Borealis Hospitality Group',
        year: '2026',
        summary: 'Transformed a dated brochure site into a direct-booking digital flagship with culinary menu showcases.',
        challenge: '68% mobile bounce rate and heavy reliance on third-party OTA booking commissions.',
        solution: 'Engineered a mobile-first dark navy & warm editorial booking funnel with instant suite availability.',
        outcome_metric: '+148% Direct Bookings in 90 Days',
        image_url: '/src/assets/images/portfolio_before_after_1796372699831.jpg',
        visual_key: 'before_after_lodge',
        is_before_after: true,
        before_label: 'Legacy 2019 Layout (6.4s load, 1.1% booking rate)',
        after_label: 'DS GROWTH 2026 Flagship (0.9s load, 3.8% booking rate)',
        before_metrics: '1.1% Conversion · 6.4s Load · 68% Bounce',
        after_metrics: '3.8% Conversion · 0.9s Load · 29% Bounce',
        deliverables: ['UI/UX Architecture', 'Custom Booking Engine', 'Menu CMS', 'Local SEO Schema'],
        live_url: '#portfolio',
      },
      {
        title: 'Luna & Co. — Luxury Jewelry E-Commerce Store',
        category: 'Websites',
        client_name: 'Luna & Co. Fine Jewelry',
        year: '2026',
        summary: 'Minimalist high-margin Shopify & custom checkout storefront built for international jewelry buyers.',
        challenge: 'Low product page trust and slow checkout across mobile shoppers in the UK and UAE.',
        solution: 'Designed tactile product cards, sticky purchase controls, and multi-currency Stripe + Apple Pay flow.',
        outcome_metric: '+92% Checkout Completion Rate',
        image_url: '/src/assets/images/service_ecommerce_store_1796372697898.jpg',
        visual_key: 'luna_store',
        is_before_after: false,
        before_label: '',
        after_label: '',
        before_metrics: '',
        after_metrics: '',
        deliverables: ['Shopify Custom Theme', 'Multi-Currency Checkout', 'Lookbook Galleries', 'Email Flows'],
        live_url: '#portfolio',
      },
      {
        title: 'Aurelia Studio — Geometric Brand Identity & Stationery',
        category: 'Logos',
        client_name: 'Aurelia Architectural Interiors',
        year: '2025',
        summary: 'Precision geometric monogram, embossed navy & gold stationery suite, and comprehensive brand guidelines.',
        challenge: 'Needed an unmistakable architectural mark that scales seamlessly from favicon to brass signage.',
        solution: 'Constructed an isometric grid-locked monogram paired with refined serif/sans typographic rules.',
        outcome_metric: '3x Enterprise Retainer Inquiries',
        image_url: '/src/assets/images/product_brand_kit_1796372698490.jpg',
        visual_key: 'aurelia_brand',
        is_before_after: false,
        before_label: '',
        after_label: '',
        before_metrics: '',
        after_metrics: '',
        deliverables: ['Logo Grid System', 'Embossed Business Cards', 'Brand Guidelines PDF', 'Social Kit'],
        live_url: '#portfolio',
      },
      {
        title: 'Nexus Corp — Enterprise B2B Analytics Portal',
        category: 'Client Projects',
        client_name: 'Nexus Logistics Technologies',
        year: '2026',
        summary: 'Corporate marketing website seamlessly integrated with a real-time customer shipment & KPI portal.',
        challenge: 'Disconnected marketing site and legacy client dashboard caused confusion during enterprise demos.',
        solution: 'Unified design language across public pages and authenticated React analytics workspace.',
        outcome_metric: '$1.8M New Enterprise Pipeline',
        image_url: '/src/assets/images/service_business_web_1796372698479.jpg',
        visual_key: 'nexus_corp',
        is_before_after: false,
        before_label: '',
        after_label: '',
        before_metrics: '',
        after_metrics: '',
        deliverables: ['Corporate Website', 'React Client Portal', 'Design System', 'Technical SEO'],
        live_url: '#portfolio',
      },
      {
        title: 'Kova Design System — Modular UI/UX Kit',
        category: 'Graphic Design',
        client_name: 'Kova SaaS Platform',
        year: '2025',
        summary: 'Complete modular wireframe, typography, and social campaign design language for a European SaaS launch.',
        challenge: 'Product, marketing, and sales teams were producing inconsistent visuals.',
        solution: 'Built a single-source Figma component kit, pitch deck masters, and 40+ social ad templates.',
        outcome_metric: '65% Faster Campaign Launch Cycle',
        image_url: '/src/assets/images/product_ui_templates_1796372698866.jpg',
        visual_key: 'kova_ui',
        is_before_after: false,
        before_label: '',
        after_label: '',
        before_metrics: '',
        after_metrics: '',
        deliverables: ['Figma Component Library', 'Pitch Deck Graphics', 'Social Media System', 'Iconography'],
        live_url: '#portfolio',
      },
    ];

    const insertPort = db.prepare(`
      INSERT INTO portfolio_items
      (title, category, client_name, year, summary, challenge, solution, outcome_metric, image_url, visual_key, is_before_after, before_label, after_label, before_metrics, after_metrics, deliverables_json, live_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const item of portfolio) {
      insertPort.run(
        item.title,
        item.category,
        item.client_name,
        item.year,
        item.summary,
        item.challenge,
        item.solution,
        item.outcome_metric,
        item.image_url,
        item.visual_key,
        item.is_before_after ? 1 : 0,
        item.before_label,
        item.after_label,
        item.before_metrics,
        item.after_metrics,
        JSON.stringify(item.deliverables),
        item.live_url,
      );
    }
  }

  // Blog Posts for SEO & Organic Traffic
  const blogCount = (db.prepare('SELECT COUNT(*) as c FROM blog_posts').get() as { c: number }).c;
  if (blogCount === 0) {
    const posts: Omit<BlogPost, 'id'>[] = [
      {
        slug: 'ecommerce-checkout-architecture-conversion-guide',
        title: 'How High-Converting E-Commerce Architecture Lifts Checkout Revenue by 38%',
        excerpt:
          'Discover the exact page speed, payment rail, and product card patterns global brands use to convert mobile shoppers.',
        content:
          'Most online stores lose buyers not at the ad click, but in the three seconds between viewing a product and selecting a payment method. Modern e-commerce architecture solves this by pairing sub-second image delivery with transparent pricing, instant cart feedback, and localized payment options such as Stripe, PayPal, Binance Pay, and regional mobile wallets.\n\nKey pillars we implement on every DS GROWTH storefront:\n1. Zero-clutter product detail modules with clear delivery timelines.\n2. Single-click coupon validation and transparent subtotal updates.\n3. Structured JSON-LD Product schema so Google surfaces live prices directly in organic search results.\n\nWhether you run a boutique Shopify brand or a custom multi-vendor catalog, optimizing checkout friction remains the highest-ROI investment in digital commerce.',
        category: 'E-Commerce',
        read_time: '5 min read',
        author: 'Daniyal Shakoor',
        published_at: '2026-11-18',
      },
      {
        slug: 'shopify-vs-wordpress-vs-custom-web-apps',
        title: 'Shopify vs. WordPress vs. Custom Web Apps: Choosing the Right Stack in 2026',
        excerpt:
          'A practical decision matrix comparing total cost of ownership, SEO flexibility, and scalability for growing businesses.',
        content:
          'Choosing your technical foundation determines how quickly your team can launch campaigns and scale features. Here is how we advise clients across 48 countries:\n\nChoose Shopify when physical or digital retail inventory, rapid merchandising, and built-in shipping apps are your primary focus.\n\nChoose WordPress when editorial publishing, content marketing, and rapid landing page creation by non-technical staff drive your pipeline.\n\nChoose a Custom React & Node Web Application when your business model relies on proprietary workflows, client portals, SaaS billing, or custom marketplace logic.',
        category: 'Web Engineering',
        read_time: '6 min read',
        author: 'DS GROWTH Engineering Team',
        published_at: '2026-11-26',
      },
      {
        slug: 'brand-identity-systems-for-global-trust',
        title: 'Why Cohesive Brand Identity & UI Templates Accelerate B2B Deal Velocity',
        excerpt:
          'How unified typography, geometric logo grids, and crisp digital stationery elevate perceived enterprise value.',
        content:
          'Before a prospect reads a single paragraph of your proposal, they evaluate your visual discipline. Consistent typography, calibrated contrast ratios, and cohesive stationery or pitch deck templates signal operational reliability.\n\nOur ready-made UI/UX kits and bespoke brand identity packages give founders and agencies an immediate structural advantage without months of agency overhead.',
        category: 'Branding & UI/UX',
        read_time: '4 min read',
        author: 'Amina Tariq',
        published_at: '2026-12-01',
      },
    ];
    const insertPost = db.prepare(
      'INSERT INTO blog_posts (slug, title, excerpt, content, category, read_time, author, published_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    );
    for (const post of posts) {
      insertPost.run(
        post.slug,
        post.title,
        post.excerpt,
        post.content,
        post.category,
        post.read_time,
        post.author,
        post.published_at,
      );
    }
  }

  // Discount Coupons
  const couponCount = (db.prepare('SELECT COUNT(*) as c FROM coupons').get() as { c: number }).c;
  if (couponCount === 0) {
    db.prepare(
      'INSERT INTO coupons (code, discount_type, discount_value, min_order, active, usage_count, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    ).run('WELCOME15', 'percent', 15, 25, 1, 14, '2027-12-31');
    db.prepare(
      'INSERT INTO coupons (code, discount_type, discount_value, min_order, active, usage_count, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    ).run('LAUNCH50', 'fixed', 50, 300, 1, 8, '2027-12-31');
  }

  // Reviews
  const reviewCount = (db.prepare('SELECT COUNT(*) as c FROM reviews').get() as { c: number }).c;
  if (reviewCount === 0) {
    const reviews: Omit<Review, 'id' | 'user_id'>[] = [
      {
        author_name: 'Marcus Vance',
        author_role: 'Managing Director',
        author_company: 'Vance Architectural Group, UK',
        target_type: 'website_service',
        target_id: 1,
        target_title: 'Enterprise & Corporate Business Websites',
        rating: 5,
        comment:
          'DS GROWTH rebuilt our outdated corporate portal in eight days. Every page loads instantaneously and our inbound commercial RFPs doubled in the first quarter.',
        outcome: '+112% Qualified Inbound Inquiries in 90 Days',
        approved: true,
        created_at: '2026-10-14T10:00:00.000Z',
      },
      {
        author_name: 'Ayesha Siddiqui',
        author_role: 'Founder',
        author_company: 'Zayra Botanicals, UAE & Pakistan',
        target_type: 'website_service',
        target_id: 2,
        target_title: 'High-Converting E-Commerce Storefronts',
        rating: 5,
        comment:
          'Supporting both Stripe for international orders and JazzCash/Bank Transfer locally transformed our conversion rate. The admin dashboard makes order verification effortless.',
        outcome: '+64% Completed Checkout Orders',
        approved: true,
        created_at: '2026-11-03T14:20:00.000Z',
      },
      {
        author_name: 'Henrik Lindqvist',
        author_role: 'Head of Product',
        author_company: 'NordicFlow SaaS, Sweden',
        target_type: 'digital_product',
        target_id: 5,
        target_title: 'DS GROWTH SaaS & Fintech UI/UX Design System',
        rating: 5,
        comment:
          'The Figma UI/UX kit saved our engineering team three weeks of layout setup. Clean auto-layout tokens and sharp tabular tables right out of the box.',
        outcome: 'Saved 120+ Design & Engineering Hours',
        approved: true,
        created_at: '2026-11-21T09:15:00.000Z',
      },
    ];
    const insertRev = db.prepare(
      'INSERT INTO reviews (user_id, author_name, author_role, author_company, target_type, target_id, target_title, rating, comment, outcome, approved, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    );
    for (const r of reviews) {
      insertRev.run(
        null,
        r.author_name,
        r.author_role,
        r.author_company,
        r.target_type,
        r.target_id,
        r.target_title,
        r.rating,
        r.comment,
        r.outcome,
        r.approved ? 1 : 0,
        r.created_at,
      );
    }
  }

  // Sample Order for demo customer so Customer Dashboard & Admin Dashboard start populated
  const orderCount = (db.prepare('SELECT COUNT(*) as c FROM orders').get() as { c: number }).c;
  if (orderCount === 0) {
    const clientRow = db.prepare('SELECT id FROM users WHERE email = ?').get('client@example.com') as
      | { id: number }
      | undefined;
    if (clientRow) {
      db.prepare(`
        INSERT INTO orders
        (order_number, user_id, customer_name, customer_email, customer_country, items_json, subtotal, discount_code, discount_amount, total, payment_method, payment_reference, payment_status, order_status, requirements_text, reference_files_json, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        'ORD-2026-1042',
        clientRow.id,
        'Sarah Jenkins',
        'client@example.com',
        'United Kingdom',
        JSON.stringify([
          {
            item_key: 'digital_product:1',
            item_type: 'digital_product',
            item_id: 1,
            title: 'Monolith Minimalist Logo & Brand Marks Pack',
            category: 'Logo Designs',
            delivery_time: 'Instant Download',
            price: 49,
            quantity: 1,
            downloadable: true,
            download_filename: 'monolith-logo-system-bundle.svg',
          },
          {
            item_key: 'website_service:1:Standard',
            item_type: 'website_service',
            item_id: 1,
            title: 'Enterprise & Corporate Business Websites',
            category: 'Business Websites',
            package_tier: 'Standard',
            delivery_time: '8 days',
            price: 790,
            quantity: 1,
            custom_requirements: 'Deep navy & white color scheme for Aurelia Home Goods UK.',
          },
        ]),
        839,
        'WELCOME15',
        125.85,
        713.15,
        PaymentMethod.STRIPE,
        'pi_3Q8xMeridianVerified',
        PaymentStatus.PAID,
        OrderStatus.IN_PROGRESS,
        'Deep navy & crisp white aesthetic, UK shipping info page, and booking form.',
        '[]',
        '2026-11-28T11:30:00.000Z',
        '2026-12-01T15:00:00.000Z',
      );
    }
  }
  // Migrate any previously seeded Meridian labels in existing SQLite DB to DS GROWTH
  db.prepare('UPDATE users SET company = ? WHERE company = ?').run('DS GROWTH', 'Meridian Digital');
  db.prepare('UPDATE digital_products SET title = ?, slug = ?, download_filename = ? WHERE slug = ?').run(
    'DS GROWTH SaaS & Fintech UI/UX Design System',
    'ds-growth-fintech-ui-kit',
    'ds-growth-uiux-design-tokens.json',
    'meridian-fintech-ui-kit',
  );
  db.prepare('UPDATE digital_products SET download_filename = ? WHERE download_filename = ?').run(
    'ds-growth-ecommerce-starter-kit.json',
    'meridian-ecommerce-starter-kit.json',
  );
  db.prepare('UPDATE portfolio_items SET after_label = ? WHERE after_label LIKE ?').run(
    'DS GROWTH 2026 Flagship (0.9s load, 3.8% booking rate)',
    'Meridian 2026 Flagship%',
  );
  db.prepare('UPDATE blog_posts SET author = ? WHERE author = ?').run(
    'DS GROWTH Engineering Team',
    'Meridian Engineering Team',
  );
  db.prepare(
    "UPDATE blog_posts SET content = REPLACE(content, 'Meridian Digital', 'DS GROWTH') WHERE content LIKE '%Meridian Digital%'",
  ).run();
  db.prepare('UPDATE reviews SET target_title = ? WHERE target_title = ?').run(
    'DS GROWTH SaaS & Fintech UI/UX Design System',
    'Meridian SaaS & Fintech UI/UX Design System',
  );
  db.prepare(
    "UPDATE reviews SET comment = REPLACE(comment, 'Meridian rebuilt', 'DS GROWTH rebuilt') WHERE comment LIKE '%Meridian rebuilt%'",
  ).run();
}

export function generateDeliverableContent(title: string, category: string, filename: string): string {
  if (filename.endsWith('.svg')) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400" width="800" height="400">
  <rect width="800" height="400" fill="#0F172A"/>
  <rect x="40" y="40" width="720" height="320" rx="16" fill="#1E293B" stroke="#7C3AED" stroke-width="2"/>
  <polygon points="150,120 210,250 90,250" fill="none" stroke="#F8FAFC" stroke-width="6"/>
  <line x1="120" y1="200" x2="180" y2="200" stroke="#7C3AED" stroke-width="6"/>
  <text x="260" y="175" fill="#F8FAFC" font-family="sans-serif" font-size="28" font-weight="bold">${title.replace(/&/g, '&amp;')}</text>
  <text x="260" y="215" fill="#94A3B8" font-family="sans-serif" font-size="16">DS GROWTH Official Licensed Deliverable — ${category}</text>
  <text x="260" y="255" fill="#A78BFA" font-family="monospace" font-size="14">Commercial Vector Asset Pack · SVG Master File</text>
</svg>`;
  }
  if (filename.endsWith('.html')) {
    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <title>${title} – DS GROWTH Deliverable</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 0; padding: 48px; background: #0F172A; color: #F8FAFC; }
    .card { max-width: 780px; margin: 0 auto; background: #FFFFFF; color: #0F172A; padding: 40px; border-radius: 16px; }
    .tag { color: #6D28D9; font-weight: 600; font-size: 13px; text-transform: uppercase; letter-spacing: 0.08em; }
    h1 { margin: 12px 0; font-size: 32px; }
    p { line-height: 1.65; color: #334155; }
  </style>
</head>
<body>
  <div class="card">
    <div class="tag">DS GROWTH · ${category}</div>
    <h1>${title}</h1>
    <p>Thank you for purchasing from DS GROWTH. This package includes your production-ready layout template, CSS tokens, and commercial license.</p>
  </div>
</body>
</html>`;
  }
  if (filename.endsWith('.json')) {
    return JSON.stringify(
      {
        provider: 'DS GROWTH Marketplace',
        asset: title,
        category,
        license: 'Standard Commercial Single-Entity License',
        tokens: {
          navy: '#0A0F1E',
          slate: '#0F172A',
          violet: '#6D28D9',
          surface: '#FFFFFF',
        },
        components: ['HeroSplit', 'PricingMatrix', 'CheckoutDrawer', 'OrderReceipt'],
      },
      null,
      2,
    );
  }
  return `DS GROWTH — LICENSED DELIVERABLE\nTitle: ${title}\nCategory: ${category}\nLicense: Full Commercial License Included\nSupport: hello@dsgrowth.co\n`;
}

seedIfEmpty();

// Row mapper helpers
export function mapUser(row: Record<string, unknown>): User {
  return {
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    role: row.role as UserRole,
    company: String(row.company || ''),
    country: String(row.country || ''),
    created_at: String(row.created_at),
  };
}

export function findUserById(id: number): User | null {
  const row = db.prepare('SELECT id, name, email, role, company, country, created_at FROM users WHERE id = ?').get(id);
  return row ? mapUser(row) : null;
}

export function mapService(row: Record<string, unknown>): WebsiteService {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    title: String(row.title),
    category: String(row.category),
    tagline: String(row.tagline),
    description: String(row.description),
    image_url: String(row.image_url),
    visual_key: String(row.visual_key),
    features: JSON.parse(String(row.features_json || '[]')),
    benefits: JSON.parse(String(row.benefits_json || '[]')),
    packages: JSON.parse(String(row.packages_json || '[]')),
    featured: Boolean(row.featured),
    sales_count: Number(row.sales_count || 0),
    created_at: String(row.created_at),
  };
}

export function mapProduct(row: Record<string, unknown>): DigitalProduct {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    title: String(row.title),
    category: String(row.category),
    product_type: row.product_type === 'custom_service' ? 'custom_service' : 'ready_made',
    price: Number(row.price),
    compare_price: row.compare_price !== null && row.compare_price !== undefined ? Number(row.compare_price) : null,
    delivery_time: String(row.delivery_time),
    description: String(row.description),
    features: JSON.parse(String(row.features_json || '[]')),
    image_url: String(row.image_url),
    visual_key: String(row.visual_key),
    download_filename: String(row.download_filename),
    featured: Boolean(row.featured),
    sales_count: Number(row.sales_count || 0),
    created_at: String(row.created_at),
  };
}

export function mapPortfolio(row: Record<string, unknown>): PortfolioItem {
  return {
    id: Number(row.id),
    title: String(row.title),
    category: row.category as PortfolioItem['category'],
    client_name: String(row.client_name),
    year: String(row.year),
    summary: String(row.summary),
    challenge: String(row.challenge),
    solution: String(row.solution),
    outcome_metric: String(row.outcome_metric),
    image_url: String(row.image_url),
    visual_key: String(row.visual_key),
    is_before_after: Boolean(row.is_before_after),
    before_label: String(row.before_label || ''),
    after_label: String(row.after_label || ''),
    before_metrics: String(row.before_metrics || ''),
    after_metrics: String(row.after_metrics || ''),
    deliverables: JSON.parse(String(row.deliverables_json || '[]')),
    live_url: String(row.live_url || ''),
  };
}

export function mapOrder(row: Record<string, unknown>): Order {
  return {
    id: Number(row.id),
    order_number: String(row.order_number),
    user_id: row.user_id !== null && row.user_id !== undefined ? Number(row.user_id) : null,
    customer_name: String(row.customer_name),
    customer_email: String(row.customer_email),
    customer_country: String(row.customer_country || ''),
    items: JSON.parse(String(row.items_json || '[]')),
    subtotal: Number(row.subtotal),
    discount_code: row.discount_code ? String(row.discount_code) : null,
    discount_amount: Number(row.discount_amount || 0),
    total: Number(row.total),
    payment_method: row.payment_method as PaymentMethod,
    payment_reference: String(row.payment_reference || ''),
    payment_status: row.payment_status as PaymentStatus,
    order_status: row.order_status as OrderStatus,
    requirements_text: String(row.requirements_text || ''),
    reference_files: JSON.parse(String(row.reference_files_json || '[]')),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

export function mapCoupon(row: Record<string, unknown>): Coupon {
  return {
    id: Number(row.id),
    code: String(row.code),
    discount_type: row.discount_type === 'fixed' ? 'fixed' : 'percent',
    discount_value: Number(row.discount_value),
    min_order: Number(row.min_order || 0),
    active: Boolean(row.active),
    usage_count: Number(row.usage_count || 0),
    expires_at: String(row.expires_at),
  };
}

export function mapReview(row: Record<string, unknown>): Review {
  return {
    id: Number(row.id),
    user_id: row.user_id !== null && row.user_id !== undefined ? Number(row.user_id) : null,
    author_name: String(row.author_name),
    author_role: String(row.author_role),
    author_company: String(row.author_company),
    target_type: row.target_type as Review['target_type'],
    target_id: row.target_id !== null && row.target_id !== undefined ? Number(row.target_id) : null,
    target_title: String(row.target_title),
    rating: Number(row.rating),
    comment: String(row.comment),
    outcome: String(row.outcome || ''),
    approved: Boolean(row.approved),
    created_at: String(row.created_at),
  };
}

export function mapInquiry(row: Record<string, unknown>): Inquiry {
  return {
    id: Number(row.id),
    type: row.type as Inquiry['type'],
    name: String(row.name),
    email: String(row.email),
    phone: String(row.phone || ''),
    company: String(row.company || ''),
    service_interest: String(row.service_interest || ''),
    budget_range: String(row.budget_range || ''),
    preferred_date: String(row.preferred_date || ''),
    message: String(row.message),
    status: row.status as Inquiry['status'],
    created_at: String(row.created_at),
  };
}

export function mapTicket(row: Record<string, unknown>): SupportTicket {
  return {
    id: Number(row.id),
    user_id: Number(row.user_id),
    customer_name: String(row.customer_name),
    customer_email: String(row.customer_email),
    order_number: String(row.order_number || ''),
    subject: String(row.subject),
    message: String(row.message),
    admin_reply: String(row.admin_reply || ''),
    status: row.status as SupportTicket['status'],
    created_at: String(row.created_at),
  };
}

export function getSiteSettings(): SiteSettings {
  const rows = db.prepare('SELECT key, value FROM site_settings').all() as Array<{ key: string; value: string }>;
  const map: Record<string, string> = {};
  for (const r of rows) {
    if (r.key !== 'internal_session_secret') {
      map[r.key] = r.value;
    }
  }
  return {
    hero_headline: map.hero_headline || 'Your Ideas. Our Digital Solutions.',
    hero_subheading:
      map.hero_subheading || 'Websites, Branding, Digital Products and Creative Services — All in One Place.',
    whatsapp_number: map.whatsapp_number || '+923264283295',
    contact_email: map.contact_email || 'hello@dsgrowth.co',
    ga_measurement_id: map.ga_measurement_id || '',
    promo_banner: map.promo_banner || '',
    stats_projects: map.stats_projects || '1,420+',
    stats_countries: map.stats_countries || '48',
    stats_ontime: map.stats_ontime || '98.6%',
    stats_rating: map.stats_rating || '4.9/5',
  };
}
