export interface Paginated<T> {
  rows: T[];
  total: number;
  page: number;
  limit: number;
}

export interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sortOrder: number;
}

export interface ProductCard {
  id: string;
  name: string;
  slug: string;
  sellingPrice: string;
  compareAtPrice: string | null;
  sku: string;
  stockQty: number;
  trackInventory: boolean;
  lowStockThreshold: number;
  isFeatured: boolean;
  category: { id: string; name: string; slug: string } | null;
  thumbnail: string | null;
}

export interface ProductDetail extends ProductCard {
  description: string | null;
  instagramUrl?: string | null;
  fabricType: string | null;
  collection: string | null;
  trackInventory: boolean;
  images: {
    id: string;
    url: string;
    isThumbnail: boolean;
    color?: string | null;
  }[];
  variants: {
    id: string;
    size: string | null;
    color: string | null;
    sku: string | null;
    stockQty: number;
    priceOverride: string | null;
  }[];
  tags: { id: string; tag: string }[];
}

export interface ProductReview {
  id: string;
  rating: number;
  body: string | null;
  /** Up to three photos the customer added. */
  photoUrls?: string[];
  createdAt: string;
  customerName: string;
}

export interface ShopBannerSlide {
  imageUrl: string;
  headline: string | null;
  subtext: string | null;
  linkUrl: string;
  linkLabel: string;
}

export interface ShopBanner {
  enabled: boolean;
  showOnShop: boolean;
  slides: ShopBannerSlide[];
}

export interface ShopSettings {
  storeName: string;
  currency: string;
  freeShippingAbove: number;
  shippingFee: number;
  /** COD charge per piece, added on top and paid online up front. */
  codAdvance?: number;
  /** Checkout offers cash on delivery only while this is true. */
  codEnabled?: boolean;
  /** Admin-set homepage photo; absent means use HERO_IMAGE. */
  heroImage?: string | null;
  /** CSS object-position keeping the first photo's subject in view. */
  heroFocus?: string | null;
  /** Up to four homepage photos, rotated, each with its focus point. */
  heroSlides?: { url: string; position: string }[];
  contactEmail: string | null;
  contactPhone: string | null;
  whatsapp: string | null;
  address: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  googleAnalyticsId: string | null;
  instagramUrl: string | null;
  facebookUrl: string | null;
  announcementEnabled: boolean;
  announcement: string | null;
  banner: ShopBanner;
  exchangePolicy: ExchangePolicy;
  faq: FaqSettings;
  privacyPolicy: PrivacyPolicy;
}

export interface CustomerProfile {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  status: string;
  emailVerified: boolean;
}

export interface AuthResponse {
  accessToken: string;
  expiresIn: string;
  customer: CustomerProfile;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  price: string;
  /** The struck-through price at the time it was added; older carts lack it. */
  compareAt?: string | null;
  qty: number;
  image: string | null;
  variantId?: string;
  size?: string | null;
  color?: string | null;
}

export interface Address {
  id: string;
  fullName: string | null;
  phone: string | null;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
  country: string;
  isDefault: boolean;
}

export interface CustomerOrder {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string | null;
  total: string;
  /** COD only: paid online to confirm the order; the rest is cash. */
  advanceAmount?: string;
  /** Cash on delivery charge included in total; 0 on older COD orders. */
  codFee?: string;
  advancePaidAt?: string | null;
  placedAt: string;
  items: { productName: string; qty: number; lineTotal: string }[];
}

export interface ExchangePolicy {
  windowDays: number;
  intro: string;
  covered: string;
  notCovered: string[];
  replacement: string;
  video: string;
  howTo: string[];
  keepIntact: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface FaqSettings {
  items: FaqItem[];
}

export interface PrivacyPolicy {
  intro: string;
  collect: string;
  use: string;
  sharing: string[];
  cookies: string;
  rights: string;
  retention: string;
  contact: string;
}

/** Every published review, for the homepage's headline rating. */
export interface ReviewSummary {
  count: number;
  average: number;
}

export interface ReviewHighlight {
  id: string;
  rating: number;
  body: string;
  createdAt: string;
  customerName: string;
  productName: string;
  productSlug: string;
}

export interface AppNotification {
  id: string;
  type: string;
  title: string;
  body: string | null;
  link: string | null;
  publishAt: string;
  read: boolean;
}

export interface OrderShipment {
  id: string;
  courierPartner: string | null;
  trackingId: string | null;
  trackingUrl: string | null;
  dispatchedAt: string | null;
}

export interface CustomerOrderDetail extends CustomerOrder {
  /** Always false now: no order can be cancelled by the customer. */
  canCancel?: boolean;
  /** YYYY-MM-DD the order is dispatched from at the earliest (India time). */
  shipsFrom?: string | null;
  /** YYYY-MM-DD the order should ship by (India time), until it ships. */
  shipsBy?: string | null;
  subtotal: string;
  shippingFee: string;
  taxAmount: string;
  shippingAddress: {
    fullName?: string;
    phone?: string;
    line1?: string;
    line2?: string | null;
    city?: string;
    state?: string;
    pincode?: string;
    country?: string;
  } | null;
  items: {
    id: string;
    productId: string | null;
    productSlug: string | null;
    productName: string;
    sku: string | null;
    size: string | null;
    qty: number;
    unitPrice: string;
    lineTotal: string;
  }[];
  payments: { id: string; method: string | null; status: string; amount: string }[];
  statusHistory: { status: string; note: string | null; createdAt: string }[];
  shipments: OrderShipment[];
}

export interface WishlistRow {
  id: string;
  productId: string;
  product: {
    id: string;
    name: string;
    slug: string;
    sellingPrice: string;
    compareAtPrice: string | null;
    thumbnail: string | null;
  } | null;
}
