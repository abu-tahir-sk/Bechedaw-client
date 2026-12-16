/* Shared domain types mirroring the Express API responses. */

export type Role = "admin" | "user" | "seller";
export type SellerStatus = "pending" | "approved" | "rejected";

export type Category = {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  icon: string;
  isActive: boolean;
  order: number;
  listingCount?: number;
  createdAt?: string;
  updatedAt?: string;
};

export type Listing = {
  _id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  categoryId: string | Category;
  condition: "new" | "like-new" | "used" | "refurbished";
  location: string;
  sellerId: string;
  status: "pending" | "approved" | "rejected" | "sold" | "active";
  isFeatured: boolean;
  views: number;
  rejectReason?: string;
  createdAt: string;
  updatedAt: string;
  seller?: {
    id: string;
    name: string;
    image: string;
    location?: string;
    rating?: number | null;
    reviewCount?: number;
  } | null;
};

export type ListingDetail = Listing & {
  seller: {
    id: string;
    name: string;
    image: string;
    location?: string;
    businessName?: string;
    memberSince?: string;
    rating?: number | null;
    reviewCount?: number;
  } | null;
  reviews: Review[];
  moreFromSeller: Listing[];
};

export type ListingPage = {
  items: Listing[];
  total: number;
  page: number;
  pages: number;
  limit?: number;
};

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";
export type PaymentStatus = "unpaid" | "paid" | "failed" | "refunded";

export type ShippingAddress = {
  fullName: string;
  phone: string;
  line1: string;
  city: string;
  postalCode?: string;
  note?: string;
};

export type Order = {
  _id: string;
  buyerId: string;
  sellerId: string;
  listingId: string;
  listing?: Listing | null;
  amount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  shippingAddress: ShippingAddress;
  timeline: { status: string; at: string; note?: string }[];
  cancelReason?: string;
  createdAt: string;
  updatedAt: string;
  seller?: { name: string; image?: string; businessName?: string } | null;
  buyer?: { name: string; email: string; image?: string; phone?: string } | null;
  payment?: Payment | null;
  review?: Review | null;
  canReview?: boolean;
  canMarkDelivered?: boolean;
};

export type Payment = {
  _id: string;
  orderId: string;
  transactionId: string;
  amount: number;
  currency: string;
  method: "stripe" | "mock" | "sslcommerz";
  status: "pending" | "paid" | "failed" | "refunded";
  paidAt?: string;
  createdAt: string;
  buyer?: { name: string; email: string } | null;
  seller?: { name: string; businessName?: string } | null;
};

export type Review = {
  _id: string;
  orderId: string;
  reviewerId: string | { _id: string; name: string; image?: string };
  sellerId: string;
  listingId: string | { _id: string; title?: string; images?: string[] };
  rating: number;
  comment: string;
  isHidden?: boolean;
  createdAt: string;
  seller?: { name: string; businessName?: string } | null;
};

export type SellerApplication = {
  _id: string;
  userId: string;
  businessName: string;
  businessDescription: string;
  phone: string;
  address: string;
  nidOrDocument: string;
  status: SellerStatus;
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  reviewNote?: string;
  createdAt: string;
  user?: { name: string; email: string; image?: string; phone?: string } | null;
};

export type Notification = {
  _id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  link: string;
  isRead: boolean;
  createdAt: string;
};

export type Paginated<T> = {
  items: T[];
  total: number;
  page: number;
  pages: number;
};
