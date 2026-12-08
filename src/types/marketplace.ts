export enum UserRole {
  CUSTOMER = 'customer',
  ADMIN = 'admin',
}

export enum PaymentMethod {
  PAYPAL = 'PayPal',
  STRIPE = 'Stripe',
  BANK_TRANSFER = 'Bank Transfer',
  BINANCE_PAY = 'Binance Pay / USDT',
  JAZZCASH = 'JazzCash',
  EASYPAISA = 'Easypaisa',
}

export enum PaymentStatus {
  PENDING_VERIFICATION = 'pending_verification',
  PAID = 'paid',
  REFUNDED = 'refunded',
}

export enum OrderStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  REVIEW = 'review',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  company: string;
  country: string;
  created_at: string;
}

export interface ServicePackage {
  tier: 'Basic' | 'Standard' | 'Premium';
  price: number;
  delivery_days: number;
  revisions: string;
  summary: string;
  deliverables: string[];
}

export interface WebsiteService {
  id: number;
  slug: string;
  title: string;
  category: string;
  tagline: string;
  description: string;
  image_url: string;
  visual_key: string;
  features: string[];
  benefits: string[];
  packages: ServicePackage[];
  featured: boolean;
  sales_count: number;
  created_at: string;
}

export interface DigitalProduct {
  id: number;
  slug: string;
  title: string;
  category: string;
  product_type: 'ready_made' | 'custom_service';
  price: number;
  compare_price: number | null;
  delivery_time: string;
  description: string;
  features: string[];
  image_url: string;
  visual_key: string;
  download_filename: string;
  featured: boolean;
  sales_count: number;
  created_at: string;
}

export interface PortfolioItem {
  id: number;
  title: string;
  category: 'Websites' | 'Logos' | 'Graphic Design' | 'Client Projects' | 'Before & After';
  client_name: string;
  year: string;
  summary: string;
  challenge: string;
  solution: string;
  outcome_metric: string;
  image_url: string;
  visual_key: string;
  is_before_after: boolean;
  before_label: string;
  after_label: string;
  before_metrics: string;
  after_metrics: string;
  deliverables: string[];
  live_url: string;
}

export interface BlogPost {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  read_time: string;
  author: string;
  published_at: string;
}

export interface Coupon {
  id: number;
  code: string;
  discount_type: 'percent' | 'fixed';
  discount_value: number;
  min_order: number;
  active: boolean;
  usage_count: number;
  expires_at: string;
}

export interface OrderItem {
  item_key: string;
  item_type: 'website_service' | 'digital_product';
  item_id: number;
  title: string;
  category: string;
  package_tier?: 'Basic' | 'Standard' | 'Premium';
  delivery_time: string;
  price: number;
  quantity: number;
  custom_requirements?: string;
  downloadable?: boolean;
  download_filename?: string;
}

export interface ReferenceFile {
  filename: string;
  original_name: string;
  url: string;
  uploaded_at: string;
}

export interface Order {
  id: number;
  order_number: string;
  user_id: number | null;
  customer_name: string;
  customer_email: string;
  customer_country: string;
  items: OrderItem[];
  subtotal: number;
  discount_code: string | null;
  discount_amount: number;
  total: number;
  payment_method: PaymentMethod;
  payment_reference: string;
  payment_status: PaymentStatus;
  order_status: OrderStatus;
  requirements_text: string;
  reference_files: ReferenceFile[];
  created_at: string;
  updated_at: string;
}

export interface Review {
  id: number;
  user_id: number | null;
  author_name: string;
  author_role: string;
  author_company: string;
  target_type: 'website_service' | 'digital_product' | 'agency';
  target_id: number | null;
  target_title: string;
  rating: number;
  comment: string;
  outcome: string;
  approved: boolean;
  created_at: string;
}

export interface Inquiry {
  id: number;
  type: 'contact' | 'quote' | 'custom_website' | 'consultation' | 'custom_product';
  name: string;
  email: string;
  phone: string;
  company: string;
  service_interest: string;
  budget_range: string;
  preferred_date: string;
  message: string;
  status: 'new' | 'replied' | 'closed';
  created_at: string;
}

export interface SupportTicket {
  id: number;
  user_id: number;
  customer_name: string;
  customer_email: string;
  order_number: string;
  subject: string;
  message: string;
  admin_reply: string;
  status: 'open' | 'answered' | 'closed';
  created_at: string;
}

export interface SiteSettings {
  hero_headline: string;
  hero_subheading: string;
  whatsapp_number: string;
  contact_email: string;
  ga_measurement_id: string;
  promo_banner: string;
  stats_projects: string;
  stats_countries: string;
  stats_ontime: string;
  stats_rating: string;
}

export interface CartItem {
  item_key: string;
  item_type: 'website_service' | 'digital_product';
  item_id: number;
  slug: string;
  title: string;
  category: string;
  image_url: string;
  visual_key: string;
  package_tier?: 'Basic' | 'Standard' | 'Premium';
  delivery_time: string;
  price: number;
  quantity: number;
  custom_requirements?: string;
  downloadable?: boolean;
  download_filename?: string;
}
