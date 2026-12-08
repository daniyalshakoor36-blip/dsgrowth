import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import {
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  UserRole,
  type BlogPost,
  type OrderItem,
  type ReferenceFile,
} from './src/types/marketplace.ts';
import {
  buildAuthMiddleware,
  clearSessionCookie,
  createSessionToken,
  hashPassword,
  setSessionCookie,
  verifyPassword,
  type AuthedRequest,
} from './server/auth.ts';
import {
  db,
  findUserById,
  generateDeliverableContent,
  getSessionSecret,
  getSiteSettings,
  mapCoupon,
  mapInquiry,
  mapOrder,
  mapPortfolio,
  mapProduct,
  mapReview,
  mapService,
  mapTicket,
  mapUser,
} from './server/db.ts';

const PORT = Number(process.env.PORT || 3000);
const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SLUG_RE = /^[a-z0-9-]+$/;

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 80);
}

function isValidEmail(email: string): boolean {
  return typeof email === 'string' && email.length <= 160 && EMAIL_RE.test(email.trim());
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '8mb' }));

  const { attachUser, requireAuth, requireAdmin } = buildAuthMiddleware(getSessionSecret, findUserById);
  app.use(attachUser);

  // Serve uploaded assets safely
  app.use('/uploads', express.static(UPLOADS_DIR));

  // SEO robots.txt & dynamic sitemap.xml
  app.get('/robots.txt', (_req, res) => {
    res.type('text/plain').send('User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /dashboard\nSitemap: /sitemap.xml\n');
  });

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    const services = db.prepare('SELECT slug FROM website_services').all() as Array<{ slug: string }>;
    const products = db.prepare('SELECT slug FROM digital_products').all() as Array<{ slug: string }>;
    const posts = db.prepare('SELECT slug FROM blog_posts').all() as Array<{ slug: string }>;
    const urls = [
      '/',
      '/services',
      '/products',
      '/portfolio',
      '/blog',
      '/contact',
      ...services.map((s) => `/services/${s.slug}`),
      ...products.map((p) => `/products/${p.slug}`),
      ...posts.map((b) => `/blog/${b.slug}`),
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map((u) => `  <url><loc>${baseUrl}${u}</loc></url>`)
      .join('\n')}\n</urlset>`;
    res.type('application/xml').send(xml);
  });

  // ---------------------------------------------------------------------------
  // Auth Routes
  // ---------------------------------------------------------------------------
  app.get('/api/auth/me', (req: AuthedRequest, res) => {
    res.json({ user: req.currentUser || null });
  });

  app.post('/api/auth/register', (req, res) => {
    const { name, email, password, company = '', country = 'International' } = req.body || {};
    if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 80) {
      res.status(400).json({ error: 'Please enter your full name (2–80 characters).' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (typeof password !== 'string' || password.length < 6 || password.length > 100) {
      res.status(400).json({ error: 'Password must be at least 6 characters.' });
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const now = new Date().toISOString();
    const info = db
      .prepare(
        'INSERT INTO users (name, email, password_hash, role, company, country, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      )
      .run(
        name.trim(),
        cleanEmail,
        hashPassword(password),
        UserRole.CUSTOMER,
        String(company || '').trim().slice(0, 100),
        String(country || 'International').trim().slice(0, 60),
        now,
      );

    const newUser = findUserById(Number(info.lastInsertRowid));
    if (!newUser) {
      res.status(500).json({ error: 'Failed to create user account.' });
      return;
    }
    const token = createSessionToken(newUser, getSessionSecret());
    setSessionCookie(res, token);
    res.status(201).json({ user: newUser });
  });

  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body || {};
    if (!isValidEmail(email) || typeof password !== 'string' || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }
    const cleanEmail = email.trim().toLowerCase();
    const row = db.prepare('SELECT * FROM users WHERE email = ?').get(cleanEmail) as
      | Record<string, unknown>
      | undefined;
    if (!row || !verifyPassword(password, String(row.password_hash))) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const user = mapUser(row);
    const token = createSessionToken(user, getSessionSecret());
    setSessionCookie(res, token);
    res.json({ user });
  });

  app.post('/api/auth/logout', (_req, res) => {
    clearSessionCookie(res);
    res.json({ ok: true });
  });

  // ---------------------------------------------------------------------------
  // Public Catalog & Content Routes
  // ---------------------------------------------------------------------------
  app.get('/api/bootstrap', (_req, res) => {
    const services = db
      .prepare('SELECT * FROM website_services ORDER BY featured DESC, sales_count DESC, id ASC')
      .all()
      .map(mapService);
    const products = db
      .prepare('SELECT * FROM digital_products ORDER BY featured DESC, sales_count DESC, id ASC')
      .all()
      .map(mapProduct);
    const portfolio = db.prepare('SELECT * FROM portfolio_items ORDER BY id ASC').all().map(mapPortfolio);
    const reviews = db
      .prepare('SELECT * FROM reviews WHERE approved = 1 ORDER BY id DESC')
      .all()
      .map(mapReview);
    const blog = db.prepare('SELECT * FROM blog_posts ORDER BY published_at DESC').all() as unknown as BlogPost[];
    const settings = getSiteSettings();
    res.json({ services, products, portfolio, reviews, blog, settings });
  });

  app.get('/api/services', (_req, res) => {
    const services = db
      .prepare('SELECT * FROM website_services ORDER BY featured DESC, id ASC')
      .all()
      .map(mapService);
    res.json({ services });
  });

  app.get('/api/products', (_req, res) => {
    const products = db
      .prepare('SELECT * FROM digital_products ORDER BY featured DESC, id ASC')
      .all()
      .map(mapProduct);
    res.json({ products });
  });

  // Coupon Validation
  app.post('/api/coupons/validate', (req, res) => {
    const { code, subtotal } = req.body || {};
    if (typeof code !== 'string' || !code.trim()) {
      res.status(400).json({ error: 'Enter a coupon code.' });
      return;
    }
    const cleanCode = code.trim().toUpperCase();
    const row = db.prepare('SELECT * FROM coupons WHERE code = ? AND active = 1').get(cleanCode);
    if (!row) {
      res.status(404).json({ error: 'Invalid or inactive coupon code.' });
      return;
    }
    const coupon = mapCoupon(row);
    const today = new Date().toISOString().slice(0, 10);
    if (coupon.expires_at && coupon.expires_at < today) {
      res.status(400).json({ error: 'This coupon has expired.' });
      return;
    }
    const orderSub = Number(subtotal || 0);
    if (orderSub < coupon.min_order) {
      res.status(400).json({
        error: `Minimum order of $${coupon.min_order.toFixed(2)} required for code ${coupon.code}.`,
      });
      return;
    }
    const discountAmount =
      coupon.discount_type === 'percent'
        ? Number(((orderSub * coupon.discount_value) / 100).toFixed(2))
        : Math.min(orderSub, coupon.discount_value);
    res.json({ coupon, discountAmount });
  });

  // File upload endpoint (authenticated users or admin, safe base64 validation)
  app.post('/api/upload', requireAuth, (req: AuthedRequest, res) => {
    const { filename, dataUrl } = req.body || {};
    if (typeof filename !== 'string' || typeof dataUrl !== 'string') {
      res.status(400).json({ error: 'Filename and file payload are required.' });
      return;
    }
    const match = /^data:([a-zA-Z0-9/+.-]+);base64,(.+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Invalid file format.' });
      return;
    }
    const mime = match[1];
    const allowedMimes = [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/svg+xml',
      'application/pdf',
      'text/plain',
      'application/zip',
      'application/json',
    ];
    if (!allowedMimes.includes(mime)) {
      res.status(400).json({ error: 'Unsupported file type. Allowed: JPG, PNG, WEBP, SVG, PDF, TXT, ZIP, JSON.' });
      return;
    }
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 5 * 1024 * 1024) {
      res.status(400).json({ error: 'File exceeds 5MB limit.' });
      return;
    }
    const ext = path.extname(filename).replace(/[^a-zA-Z0-9.]/g, '').slice(0, 10) || '.bin';
    const safeName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
    fs.writeFileSync(path.join(UPLOADS_DIR, safeName), buffer);
    res.status(201).json({
      filename: safeName,
      original_name: filename.slice(0, 120),
      url: `/uploads/${safeName}`,
      uploaded_at: new Date().toISOString(),
    });
  });

  // ---------------------------------------------------------------------------
  // Lead Generation & Public Forms
  // ---------------------------------------------------------------------------
  app.post('/api/inquiries', (req, res) => {
    const {
      type = 'contact',
      name,
      email,
      phone = '',
      company = '',
      service_interest = '',
      budget_range = '',
      preferred_date = '',
      message,
    } = req.body || {};

    const validTypes = ['contact', 'quote', 'custom_website', 'consultation', 'custom_product'];
    if (!validTypes.includes(type)) {
      res.status(400).json({ error: 'Invalid inquiry type.' });
      return;
    }
    if (typeof name !== 'string' || name.trim().length < 2) {
      res.status(400).json({ error: 'Please provide your name.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (typeof message !== 'string' || message.trim().length < 5) {
      res.status(400).json({ error: 'Please share a brief description of your project or inquiry.' });
      return;
    }

    const now = new Date().toISOString();
    const info = db
      .prepare(
        `INSERT INTO inquiries
        (type, name, email, phone, company, service_interest, budget_range, preferred_date, message, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?)`,
      )
      .run(
        type,
        name.trim().slice(0, 100),
        email.trim().toLowerCase(),
        String(phone || '').trim().slice(0, 40),
        String(company || '').trim().slice(0, 100),
        String(service_interest || '').trim().slice(0, 120),
        String(budget_range || '').trim().slice(0, 60),
        String(preferred_date || '').trim().slice(0, 60),
        message.trim().slice(0, 2500),
        now,
      );

    res.status(201).json({
      id: Number(info.lastInsertRowid),
      message: 'Your request has been received. Our team responds within 4 business hours.',
    });
  });

  app.post('/api/newsletter', (req, res) => {
    const { email } = req.body || {};
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    const clean = email.trim().toLowerCase();
    db.prepare('INSERT OR IGNORE INTO newsletter_subscribers (email, created_at) VALUES (?, ?)').run(
      clean,
      new Date().toISOString(),
    );
    res.status(201).json({ message: 'Subscribed to DS GROWTH dispatches and launch offers.' });
  });

  // ---------------------------------------------------------------------------
  // Checkout & Orders
  // ---------------------------------------------------------------------------
  app.post('/api/orders', (req: AuthedRequest, res) => {
    const {
      customer_name,
      customer_email,
      customer_country = 'International',
      items,
      discount_code = '',
      payment_method,
      payment_reference = '',
      requirements_text = '',
    } = req.body || {};

    if (typeof customer_name !== 'string' || customer_name.trim().length < 2) {
      res.status(400).json({ error: 'Customer full name is required.' });
      return;
    }
    if (!isValidEmail(customer_email)) {
      res.status(400).json({ error: 'Valid customer email is required.' });
      return;
    }
    if (!Array.isArray(items) || items.length === 0 || items.length > 30) {
      res.status(400).json({ error: 'Your cart must contain at least one valid item.' });
      return;
    }
    const allowedMethods = Object.values(PaymentMethod);
    if (!allowedMethods.includes(payment_method)) {
      res.status(400).json({ error: 'Please choose a supported payment method.' });
      return;
    }

    // Recompute authoritative prices server-side
    const verifiedItems: OrderItem[] = [];
    let subtotal = 0;

    for (const raw of items) {
      const qty = Math.max(1, Math.min(20, Number(raw.quantity || 1)));
      if (raw.item_type === 'website_service') {
        const svcRow = db.prepare('SELECT * FROM website_services WHERE id = ?').get(Number(raw.item_id));
        if (!svcRow) {
          res.status(400).json({ error: 'Selected website service is unavailable.' });
          return;
        }
        const svc = mapService(svcRow);
        const pkg = svc.packages.find((p) => p.tier === raw.package_tier) || svc.packages[0];
        if (!pkg) {
          res.status(400).json({ error: 'Invalid service package selected.' });
          return;
        }
        subtotal += pkg.price * qty;
        verifiedItems.push({
          item_key: `website_service:${svc.id}:${pkg.tier}`,
          item_type: 'website_service',
          item_id: svc.id,
          title: svc.title,
          category: svc.category,
          package_tier: pkg.tier,
          delivery_time: `${pkg.delivery_days} days`,
          price: pkg.price,
          quantity: qty,
          custom_requirements: String(raw.custom_requirements || '').slice(0, 1500),
          downloadable: false,
        });
      } else if (raw.item_type === 'digital_product') {
        const prodRow = db.prepare('SELECT * FROM digital_products WHERE id = ?').get(Number(raw.item_id));
        if (!prodRow) {
          res.status(400).json({ error: 'Selected digital product is unavailable.' });
          return;
        }
        const prod = mapProduct(prodRow);
        subtotal += prod.price * qty;
        verifiedItems.push({
          item_key: `digital_product:${prod.id}`,
          item_type: 'digital_product',
          item_id: prod.id,
          title: prod.title,
          category: prod.category,
          delivery_time: prod.delivery_time,
          price: prod.price,
          quantity: qty,
          custom_requirements: String(raw.custom_requirements || '').slice(0, 1500),
          downloadable: prod.product_type === 'ready_made',
          download_filename: prod.download_filename,
        });
      } else {
        res.status(400).json({ error: 'Invalid cart item type.' });
        return;
      }
    }

    subtotal = Number(subtotal.toFixed(2));
    let appliedCode: string | null = null;
    let discountAmount = 0;

    if (typeof discount_code === 'string' && discount_code.trim()) {
      const cleanCode = discount_code.trim().toUpperCase();
      const couponRow = db.prepare('SELECT * FROM coupons WHERE code = ? AND active = 1').get(cleanCode);
      if (couponRow) {
        const coupon = mapCoupon(couponRow);
        const today = new Date().toISOString().slice(0, 10);
        if ((!coupon.expires_at || coupon.expires_at >= today) && subtotal >= coupon.min_order) {
          appliedCode = coupon.code;
          discountAmount =
            coupon.discount_type === 'percent'
              ? Number(((subtotal * coupon.discount_value) / 100).toFixed(2))
              : Math.min(subtotal, coupon.discount_value);
          db.prepare('UPDATE coupons SET usage_count = usage_count + 1 WHERE id = ?').run(coupon.id);
        }
      }
    }

    const total = Number(Math.max(0, subtotal - discountAmount).toFixed(2));

    // Manual rails require transaction reference and admin verification; Stripe/PayPal instant authorize
    const manualRails: PaymentMethod[] = [
      PaymentMethod.BANK_TRANSFER,
      PaymentMethod.BINANCE_PAY,
      PaymentMethod.JAZZCASH,
      PaymentMethod.EASYPAISA,
    ];
    const isManual = manualRails.includes(payment_method);
    if (isManual && (!payment_reference || String(payment_reference).trim().length < 4)) {
      res.status(400).json({
        error: `Please provide your ${payment_method} Transaction ID / Reference Number so we can verify your payment.`,
      });
      return;
    }

    const paymentStatus = isManual ? PaymentStatus.PENDING_VERIFICATION : PaymentStatus.PAID;
    const hasOnlyInstantDownloads = verifiedItems.every((i) => i.downloadable);
    const orderStatus =
      paymentStatus === PaymentStatus.PAID && hasOnlyInstantDownloads
        ? OrderStatus.COMPLETED
        : paymentStatus === PaymentStatus.PAID
          ? OrderStatus.IN_PROGRESS
          : OrderStatus.PENDING;

    const cleanEmail = customer_email.trim().toLowerCase();
    const matchedUser =
      req.currentUser ||
      (() => {
        const u = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail) as
          | { id: number }
          | undefined;
        return u ? { id: u.id } : null;
      })();

    const now = new Date().toISOString();
    const orderNumber = `ORD-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 89999)}`;
    const resolvedRef =
      String(payment_reference || '').trim() ||
      `${payment_method === PaymentMethod.PAYPAL ? 'PP' : 'ST'}-${crypto.randomBytes(5).toString('hex').toUpperCase()}`;

    const info = db
      .prepare(`
        INSERT INTO orders
        (order_number, user_id, customer_name, customer_email, customer_country, items_json, subtotal, discount_code, discount_amount, total, payment_method, payment_reference, payment_status, order_status, requirements_text, reference_files_json, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '[]', ?, ?)
      `)
      .run(
        orderNumber,
        matchedUser ? matchedUser.id : null,
        customer_name.trim().slice(0, 100),
        cleanEmail,
        String(customer_country || 'International').trim().slice(0, 60),
        JSON.stringify(verifiedItems),
        subtotal,
        appliedCode,
        discountAmount,
        total,
        payment_method,
        resolvedRef.slice(0, 120),
        paymentStatus,
        orderStatus,
        String(requirements_text || '').trim().slice(0, 3000),
        now,
        now,
      );

    // Increment sales counts
    for (const item of verifiedItems) {
      if (item.item_type === 'website_service') {
        db.prepare('UPDATE website_services SET sales_count = sales_count + ? WHERE id = ?').run(
          item.quantity,
          item.item_id,
        );
      } else {
        db.prepare('UPDATE digital_products SET sales_count = sales_count + ? WHERE id = ?').run(
          item.quantity,
          item.item_id,
        );
      }
    }

    const orderRow = db.prepare('SELECT * FROM orders WHERE id = ?').get(Number(info.lastInsertRowid));
    res.status(201).json({ order: mapOrder(orderRow!) });
  });

  // ---------------------------------------------------------------------------
  // Customer Dashboard Routes (Authenticated)
  // ---------------------------------------------------------------------------
  app.get('/api/customer/orders', requireAuth, (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    const rows = db
      .prepare('SELECT * FROM orders WHERE user_id = ? OR LOWER(customer_email) = LOWER(?) ORDER BY id DESC')
      .all(user.id, user.email);
    res.json({ orders: rows.map(mapOrder) });
  });

  app.put('/api/customer/orders/:id/requirements', requireAuth, (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    const orderId = Number(req.params.id);
    const row = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    if (!row) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    const order = mapOrder(row);
    if (order.user_id !== user.id && order.customer_email.toLowerCase() !== user.email.toLowerCase()) {
      res.status(403).json({ error: 'Access denied.' });
      return;
    }
    const { requirements_text, reference_file } = req.body || {};
    const nextReq =
      typeof requirements_text === 'string' ? requirements_text.trim().slice(0, 3000) : order.requirements_text;
    const nextFiles: ReferenceFile[] = [...order.reference_files];
    if (reference_file && typeof reference_file.url === 'string' && typeof reference_file.original_name === 'string') {
      nextFiles.push({
        filename: String(reference_file.filename || ''),
        original_name: String(reference_file.original_name),
        url: String(reference_file.url),
        uploaded_at: new Date().toISOString(),
      });
    }
    const now = new Date().toISOString();
    db.prepare('UPDATE orders SET requirements_text = ?, reference_files_json = ?, updated_at = ? WHERE id = ?').run(
      nextReq,
      JSON.stringify(nextFiles),
      now,
      orderId,
    );
    const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    res.json({ order: mapOrder(updated!) });
  });

  // Download purchased digital asset (only when paid!)
  app.get('/api/downloads/:orderId/:itemId', requireAuth, (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    const orderId = Number(req.params.orderId);
    const itemId = Number(req.params.itemId);
    const row = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    if (!row) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    const order = mapOrder(row);
    const isOwnerOrAdmin =
      user.role === UserRole.ADMIN ||
      order.user_id === user.id ||
      order.customer_email.toLowerCase() === user.email.toLowerCase();
    if (!isOwnerOrAdmin) {
      res.status(403).json({ error: 'Access denied.' });
      return;
    }
    if (order.payment_status !== PaymentStatus.PAID) {
      res.status(403).json({ error: 'Download unlocks once payment is verified as paid.' });
      return;
    }
    const prodRow = db.prepare('SELECT * FROM digital_products WHERE id = ?').get(itemId) as
      | Record<string, unknown>
      | undefined;
    if (!prodRow) {
      res.status(404).json({ error: 'Digital product deliverable not found.' });
      return;
    }
    const filename = String(prodRow.download_filename || 'deliverable.txt');
    const content =
      String(prodRow.download_content || '') ||
      generateDeliverableContent(String(prodRow.title), String(prodRow.category), filename);
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.type('application/octet-stream').send(content);
  });

  // Customer Reviews
  app.post('/api/customer/reviews', requireAuth, (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    const {
      target_type = 'agency',
      target_id = null,
      target_title = 'DS GROWTH Services',
      rating,
      comment,
      outcome = '',
      author_role = 'Client',
    } = req.body || {};

    const numRating = Number(rating);
    if (!Number.isInteger(numRating) || numRating < 1 || numRating > 5) {
      res.status(400).json({ error: 'Rating must be between 1 and 5 stars.' });
      return;
    }
    if (typeof comment !== 'string' || comment.trim().length < 8) {
      res.status(400).json({ error: 'Please write a short review (at least 8 characters).' });
      return;
    }
    const now = new Date().toISOString();
    const info = db
      .prepare(
        `INSERT INTO reviews
        (user_id, author_name, author_role, author_company, target_type, target_id, target_title, rating, comment, outcome, approved, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
      )
      .run(
        user.id,
        user.name,
        String(author_role || 'Client').slice(0, 60),
        user.company || user.country || 'Verified Buyer',
        target_type,
        target_id ? Number(target_id) : null,
        String(target_title).slice(0, 120),
        numRating,
        comment.trim().slice(0, 1000),
        String(outcome || '').trim().slice(0, 120),
        now,
      );
    const created = db.prepare('SELECT * FROM reviews WHERE id = ?').get(Number(info.lastInsertRowid));
    res.status(201).json({ review: mapReview(created!) });
  });

  // Customer Support Tickets
  app.get('/api/customer/tickets', requireAuth, (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    const rows = db.prepare('SELECT * FROM support_tickets WHERE user_id = ? ORDER BY id DESC').all(user.id);
    res.json({ tickets: rows.map(mapTicket) });
  });

  app.post('/api/customer/tickets', requireAuth, (req: AuthedRequest, res) => {
    const user = req.currentUser!;
    const { order_number = '', subject, message } = req.body || {};
    if (typeof subject !== 'string' || subject.trim().length < 3) {
      res.status(400).json({ error: 'Support subject is required.' });
      return;
    }
    if (typeof message !== 'string' || message.trim().length < 8) {
      res.status(400).json({ error: 'Please describe how we can help.' });
      return;
    }
    const now = new Date().toISOString();
    const info = db
      .prepare(
        `INSERT INTO support_tickets (user_id, customer_name, customer_email, order_number, subject, message, admin_reply, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, '', 'open', ?)`,
      )
      .run(
        user.id,
        user.name,
        user.email,
        String(order_number || '').trim().slice(0, 40),
        subject.trim().slice(0, 120),
        message.trim().slice(0, 2000),
        now,
      );
    const created = db.prepare('SELECT * FROM support_tickets WHERE id = ?').get(Number(info.lastInsertRowid));
    res.status(201).json({ ticket: mapTicket(created!) });
  });

  // ---------------------------------------------------------------------------
  // Owner-Only Admin Dashboard Routes (Strict RBAC)
  // ---------------------------------------------------------------------------
  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    const orders = db.prepare('SELECT * FROM orders ORDER BY id DESC').all().map(mapOrder);
    const customers = db
      .prepare('SELECT id, name, email, role, company, country, created_at FROM users ORDER BY id DESC')
      .all()
      .map(mapUser);
    const coupons = db.prepare('SELECT * FROM coupons ORDER BY id DESC').all().map(mapCoupon);
    const reviews = db.prepare('SELECT * FROM reviews ORDER BY id DESC').all().map(mapReview);
    const inquiries = db.prepare('SELECT * FROM inquiries ORDER BY id DESC').all().map(mapInquiry);
    const tickets = db.prepare('SELECT * FROM support_tickets ORDER BY id DESC').all().map(mapTicket);
    const newsletters = db.prepare('SELECT * FROM newsletter_subscribers ORDER BY id DESC').all();

    const paidRevenue = orders
      .filter((o) => o.payment_status === PaymentStatus.PAID)
      .reduce((sum, o) => sum + o.total, 0);
    const pendingRevenue = orders
      .filter((o) => o.payment_status === PaymentStatus.PENDING_VERIFICATION)
      .reduce((sum, o) => sum + o.total, 0);

    res.json({
      analytics: {
        paidRevenue: Number(paidRevenue.toFixed(2)),
        pendingRevenue: Number(pendingRevenue.toFixed(2)),
        totalOrders: orders.length,
        pendingApprovals: orders.filter((o) => o.payment_status === PaymentStatus.PENDING_VERIFICATION).length,
        totalCustomers: customers.filter((c) => c.role === UserRole.CUSTOMER).length,
        openInquiries: inquiries.filter((i) => i.status === 'new').length,
        openTickets: tickets.filter((t) => t.status === 'open').length,
        newsletterCount: newsletters.length,
      },
      orders,
      customers,
      coupons,
      reviews,
      inquiries,
      tickets,
    });
  });

  // Admin: Manage Website Services
  app.post('/api/admin/services', requireAdmin, (req, res) => {
    const {
      title,
      category,
      tagline,
      description,
      image_url = '/src/assets/images/service_business_web_1796372698479.jpg',
      features = [],
      benefits = [],
      packages = [],
      featured = false,
    } = req.body || {};

    if (!title || !category || !description || !Array.isArray(packages) || packages.length === 0) {
      res.status(400).json({ error: 'Title, category, description, and at least one package are required.' });
      return;
    }
    const baseSlug = slugify(String(title));
    const slug = SLUG_RE.test(baseSlug) ? `${baseSlug}-${Date.now().toString().slice(-4)}` : `service-${Date.now()}`;
    const now = new Date().toISOString();
    const info = db
      .prepare(`
        INSERT INTO website_services
        (slug, title, category, tagline, description, image_url, visual_key, features_json, benefits_json, packages_json, featured, sales_count, created_at)
        VALUES (?, ?, ?, ?, ?, ?, 'custom', ?, ?, ?, ?, 0, ?)
      `)
      .run(
        slug,
        String(title).trim(),
        String(category).trim(),
        String(tagline || title).trim(),
        String(description).trim(),
        String(image_url),
        JSON.stringify(features),
        JSON.stringify(benefits),
        JSON.stringify(packages),
        featured ? 1 : 0,
        now,
      );
    const created = db.prepare('SELECT * FROM website_services WHERE id = ?').get(Number(info.lastInsertRowid));
    res.status(201).json({ service: mapService(created!) });
  });

  app.put('/api/admin/services/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const row = db.prepare('SELECT * FROM website_services WHERE id = ?').get(id);
    if (!row) {
      res.status(404).json({ error: 'Service not found.' });
      return;
    }
    const current = mapService(row);
    const {
      title = current.title,
      category = current.category,
      tagline = current.tagline,
      description = current.description,
      image_url = current.image_url,
      features = current.features,
      benefits = current.benefits,
      packages = current.packages,
      featured = current.featured,
    } = req.body || {};

    db.prepare(`
      UPDATE website_services
      SET title = ?, category = ?, tagline = ?, description = ?, image_url = ?, features_json = ?, benefits_json = ?, packages_json = ?, featured = ?
      WHERE id = ?
    `).run(
      String(title),
      String(category),
      String(tagline),
      String(description),
      String(image_url),
      JSON.stringify(features),
      JSON.stringify(benefits),
      JSON.stringify(packages),
      featured ? 1 : 0,
      id,
    );
    const updated = db.prepare('SELECT * FROM website_services WHERE id = ?').get(id);
    res.json({ service: mapService(updated!) });
  });

  app.delete('/api/admin/services/:id', requireAdmin, (req, res) => {
    db.prepare('DELETE FROM website_services WHERE id = ?').run(Number(req.params.id));
    res.json({ ok: true });
  });

  // Admin: Manage Digital Products
  app.post('/api/admin/products', requireAdmin, (req, res) => {
    const {
      title,
      category,
      product_type = 'ready_made',
      price,
      compare_price = null,
      delivery_time = 'Instant Download',
      description,
      features = [],
      image_url = '/src/assets/images/product_ui_templates_1796372698866.jpg',
      download_filename = 'ds-growth-asset.txt',
      download_content = '',
      featured = false,
    } = req.body || {};

    if (!title || !category || !description || Number(price) <= 0) {
      res.status(400).json({ error: 'Title, category, description, and positive price are required.' });
      return;
    }
    const slug = `${slugify(String(title))}-${Date.now().toString().slice(-4)}`;
    const now = new Date().toISOString();
    const finalContent =
      String(download_content || '').trim() ||
      generateDeliverableContent(String(title), String(category), String(download_filename));
    const info = db
      .prepare(`
        INSERT INTO digital_products
        (slug, title, category, product_type, price, compare_price, delivery_time, description, features_json, image_url, visual_key, download_filename, download_content, featured, sales_count, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'custom', ?, ?, ?, 0, ?)
      `)
      .run(
        slug,
        String(title).trim(),
        String(category).trim(),
        product_type === 'custom_service' ? 'custom_service' : 'ready_made',
        Number(price),
        compare_price ? Number(compare_price) : null,
        String(delivery_time),
        String(description).trim(),
        JSON.stringify(features),
        String(image_url),
        String(download_filename),
        finalContent,
        featured ? 1 : 0,
        now,
      );
    const created = db.prepare('SELECT * FROM digital_products WHERE id = ?').get(Number(info.lastInsertRowid));
    res.status(201).json({ product: mapProduct(created!) });
  });

  app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const row = db.prepare('SELECT * FROM digital_products WHERE id = ?').get(id);
    if (!row) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const current = mapProduct(row);
    const {
      title = current.title,
      category = current.category,
      product_type = current.product_type,
      price = current.price,
      compare_price = current.compare_price,
      delivery_time = current.delivery_time,
      description = current.description,
      features = current.features,
      image_url = current.image_url,
      download_filename = current.download_filename,
      download_content,
      featured = current.featured,
    } = req.body || {};

    db.prepare(`
      UPDATE digital_products
      SET title = ?, category = ?, product_type = ?, price = ?, compare_price = ?, delivery_time = ?, description = ?, features_json = ?, image_url = ?, download_filename = ?, featured = ?
      WHERE id = ?
    `).run(
      String(title),
      String(category),
      product_type === 'custom_service' ? 'custom_service' : 'ready_made',
      Number(price),
      compare_price ? Number(compare_price) : null,
      String(delivery_time),
      String(description),
      JSON.stringify(features),
      String(image_url),
      String(download_filename),
      featured ? 1 : 0,
      id,
    );
    if (typeof download_content === 'string' && download_content.length > 0) {
      db.prepare('UPDATE digital_products SET download_content = ? WHERE id = ?').run(download_content, id);
    }
    const updated = db.prepare('SELECT * FROM digital_products WHERE id = ?').get(id);
    res.json({ product: mapProduct(updated!) });
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    db.prepare('DELETE FROM digital_products WHERE id = ?').run(Number(req.params.id));
    res.json({ ok: true });
  });

  // Admin: Manage Orders & Approve Payments
  app.put('/api/admin/orders/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const row = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
    if (!row) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    const current = mapOrder(row);
    const { payment_status = current.payment_status, order_status = current.order_status } = req.body || {};
    if (!Object.values(PaymentStatus).includes(payment_status)) {
      res.status(400).json({ error: 'Invalid payment status.' });
      return;
    }
    if (!Object.values(OrderStatus).includes(order_status)) {
      res.status(400).json({ error: 'Invalid order status.' });
      return;
    }
    const now = new Date().toISOString();
    db.prepare('UPDATE orders SET payment_status = ?, order_status = ?, updated_at = ? WHERE id = ?').run(
      payment_status,
      order_status,
      now,
      id,
    );
    const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
    res.json({ order: mapOrder(updated!) });
  });

  // Admin: Coupons
  app.post('/api/admin/coupons', requireAdmin, (req, res) => {
    const { code, discount_type = 'percent', discount_value, min_order = 0, expires_at = '2027-12-31' } = req.body || {};
    if (typeof code !== 'string' || code.trim().length < 3 || Number(discount_value) <= 0) {
      res.status(400).json({ error: 'Valid coupon code and positive discount value are required.' });
      return;
    }
    const cleanCode = code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    const exists = db.prepare('SELECT id FROM coupons WHERE code = ?').get(cleanCode);
    if (exists) {
      res.status(409).json({ error: 'Coupon code already exists.' });
      return;
    }
    const info = db
      .prepare(
        'INSERT INTO coupons (code, discount_type, discount_value, min_order, active, usage_count, expires_at) VALUES (?, ?, ?, ?, 1, 0, ?)',
      )
      .run(
        cleanCode,
        discount_type === 'fixed' ? 'fixed' : 'percent',
        Number(discount_value),
        Number(min_order || 0),
        String(expires_at),
      );
    const created = db.prepare('SELECT * FROM coupons WHERE id = ?').get(Number(info.lastInsertRowid));
    res.status(201).json({ coupon: mapCoupon(created!) });
  });

  app.put('/api/admin/coupons/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const { active } = req.body || {};
    db.prepare('UPDATE coupons SET active = ? WHERE id = ?').run(active ? 1 : 0, id);
    const updated = db.prepare('SELECT * FROM coupons WHERE id = ?').get(id);
    res.json({ coupon: updated ? mapCoupon(updated) : null });
  });

  app.delete('/api/admin/coupons/:id', requireAdmin, (req, res) => {
    db.prepare('DELETE FROM coupons WHERE id = ?').run(Number(req.params.id));
    res.json({ ok: true });
  });

  // Admin: Reviews
  app.put('/api/admin/reviews/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const { approved } = req.body || {};
    db.prepare('UPDATE reviews SET approved = ? WHERE id = ?').run(approved ? 1 : 0, id);
    const updated = db.prepare('SELECT * FROM reviews WHERE id = ?').get(id);
    res.json({ review: updated ? mapReview(updated) : null });
  });

  app.delete('/api/admin/reviews/:id', requireAdmin, (req, res) => {
    db.prepare('DELETE FROM reviews WHERE id = ?').run(Number(req.params.id));
    res.json({ ok: true });
  });

  // Admin: Inquiries & Support Tickets
  app.put('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const { status } = req.body || {};
    if (!['new', 'replied', 'closed'].includes(status)) {
      res.status(400).json({ error: 'Invalid status.' });
      return;
    }
    db.prepare('UPDATE inquiries SET status = ? WHERE id = ?').run(status, id);
    const updated = db.prepare('SELECT * FROM inquiries WHERE id = ?').get(id);
    res.json({ inquiry: updated ? mapInquiry(updated) : null });
  });

  app.put('/api/admin/tickets/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const { admin_reply = '', status = 'answered' } = req.body || {};
    db.prepare('UPDATE support_tickets SET admin_reply = ?, status = ? WHERE id = ?').run(
      String(admin_reply).slice(0, 2000),
      status,
      id,
    );
    const updated = db.prepare('SELECT * FROM support_tickets WHERE id = ?').get(id);
    res.json({ ticket: updated ? mapTicket(updated) : null });
  });

  // Admin: Website Content & SEO Settings
  app.put('/api/admin/settings', requireAdmin, (req, res) => {
    const allowedKeys = [
      'hero_headline',
      'hero_subheading',
      'whatsapp_number',
      'contact_email',
      'ga_measurement_id',
      'promo_banner',
      'stats_projects',
      'stats_countries',
      'stats_ontime',
      'stats_rating',
    ];
    const upsert = db.prepare('INSERT OR REPLACE INTO site_settings (key, value) VALUES (?, ?)');
    for (const key of allowedKeys) {
      if (typeof req.body?.[key] === 'string') {
        upsert.run(key, req.body[key].slice(0, 500));
      }
    }
    res.json({ settings: getSiteSettings() });
  });

  // ---------------------------------------------------------------------------
  // Vite Middleware (Dev) or Static Assets (Prod)
  // ---------------------------------------------------------------------------
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DS GROWTH server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start DS GROWTH server:', err);
  process.exit(1);
});
