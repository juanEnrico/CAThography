export type StaffRole = 'admin' | 'volunteer' | 'moderator';
export type UserRole = StaffRole | 'member';

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'CAD' | 'AUD' | 'JPY' | 'PHP';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  name: string;
  rate: number;
  flag: string;
}

export interface UserSession {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  title: string;
  avatarUrl: string;
  isPrimaryAdmin?: boolean;
}

export interface StaffRoleAssignment {
  email: string;
  role: StaffRole;
  displayName: string;
  title: string;
  assignedBy: string;
  assignedAt: string;
}

export interface RegisteredUserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  lastLoginAt: string;
}

export type MerchCategory =
  | 'Apparel & Hoodies'
  | 'Ceramics & Homeware'
  | 'Totes & Bags'
  | 'Enamel Pins & Badges'
  | 'Stationery & Journals';

export interface MerchColor {
  name: string;
  hex: string;
}

export interface MerchItem {
  id: string;
  title: string;
  category: MerchCategory;
  price: number;
  description: string;
  material: string;
  rescueImpact: string;
  imageUrl: string;
  inStock: boolean;
  sizes: string[];
  colors: MerchColor[];
  featuredCatId?: string;
  badge?: string;
}

export type RescueStatus = 'Sanctuary Resident' | 'Medical Recovery' | 'Quarantine & Intake' | 'Special Needs Care';

export interface CatMilestone {
  id: string;
  date: string;
  title: string;
  description: string;
  category: 'intake' | 'medical' | 'wellness' | 'sanctuary' | 'milestone';
}

export interface RescueCat {
  id: string;
  name: string;
  estimatedAge: string;
  gender: 'Female' | 'Male';
  breed: string;
  status: RescueStatus;
  intakeDate: string;
  rescueLocation: string;
  story: string;
  medicalNotes: string;
  personalityTags: string[];
  beforePhotoUrl: string;
  beforePhotoCaption: string;
  afterPhotoUrl: string;
  afterPhotoCaption: string;
  milestones: CatMilestone[];
  sponsoredAmount: number;
  featuredMerchId?: string;
}

export type InquiryType = 'sponsorship_inquiry' | 'merch_inquiry' | 'general_contact';
export type InquiryStatus = 'New' | 'Under Review' | 'Approved' | 'Contacted' | 'Archived';

export interface Inquiry {
  id: string;
  type: InquiryType;
  targetCatId?: string;
  targetCatName?: string;
  applicantName: string;
  email: string;
  phone: string;
  addressOrCity: string;
  message: string;
  status: InquiryStatus;
  submittedAt: string;
  internalNotes: string[];
  assignedTo?: string;
}

export interface OrderItem {
  id: string;
  merchId: string;
  merchTitle: string;
  imageUrl: string;
  size: string;
  color: string;
  unitPrice: number;
  quantity: number;
}

export type OrderStatus = 'Confirmed' | 'Processing' | 'Shipped' | 'Delivered';

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  shippingAddress: {
    street: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  items: OrderItem[];
  donationAmount: number;
  donationFundTarget: string;
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
  trackingNumber?: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: StaffRole;
  actionType: string;
  targetEntity: string;
  targetId: string;
  description: string;
  changesSummary?: string;
}

export interface SocialPost {
  id: string;
  author: string;
  handle: string;
  date: string;
  caption: string;
  imageUrl: string;
  likes: number;
  likedByMe?: boolean;
  commentsCount: number;
  comments: {
    id: string;
    author: string;
    text: string;
    time: string;
  }[];
  tags: string[];
  relatedCatId?: string;
}

export interface NotificationItem {
  id: string;
  type: 'inquiry' | 'order' | 'cat_update' | 'system';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  targetTab?: 'inquiries' | 'orders' | 'cats' | 'merch' | 'audit' | 'team';
}
