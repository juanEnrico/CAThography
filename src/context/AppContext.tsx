import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  MerchItem,
  RescueCat,
  RescueStatus,
  Inquiry,
  InquiryType,
  Order,
  OrderItem,
  AuditLogEntry,
  SocialPost,
  UserSession,
  StaffRole,
  StaffRoleAssignment,
  RegisteredUserProfile,
  NotificationItem,
  InquiryStatus,
  OrderStatus,
  CurrencyCode,
  CurrencyConfig,
} from '../types.ts';
import {
  INITIAL_MERCH,
  INITIAL_RESCUE_CATS,
  INITIAL_INQUIRIES,
  INITIAL_ORDERS,
  INITIAL_AUDIT_LOGS,
  INITIAL_SOCIAL_POSTS,
  AVAILABLE_CURRENCIES,
} from '../data/initialData.ts';
import {
  auth,
  db,
  PRIMARY_ADMIN_EMAIL,
  signInWithGoogle,
  signOutUser,
  handleFirestoreError,
  OperationType,
} from '../firebase.ts';
import { onAuthStateChanged } from 'firebase/auth';
import {
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  getDocs,
  getDoc,
} from 'firebase/firestore';

export type MainView = 'merch' | 'cats' | 'social' | 'visit' | 'contact' | 'admin';

interface ToastMessage {
  id: string;
  title: string;
  message: string;
  type?: 'success' | 'info' | 'warning';
}

interface AppContextType {
  activeView: MainView;
  setActiveView: (view: MainView) => void;
  selectedMerchId: string | null;
  setSelectedMerchId: (id: string | null) => void;
  selectedCatId: string | null;
  setSelectedCatId: (id: string | null) => void;
  merch: MerchItem[];
  addMerch: (merchItem: Omit<MerchItem, 'id'>) => Promise<void>;
  updateMerch: (id: string, updates: Partial<MerchItem>) => Promise<void>;
  deleteMerch: (id: string) => Promise<void>;
  cats: RescueCat[];
  addCat: (cat: Omit<RescueCat, 'id'>) => Promise<void>;
  updateCat: (id: string, updates: Partial<RescueCat>) => Promise<void>;
  deleteCat: (id: string) => Promise<void>;
  inquiries: Inquiry[];
  submitInquiry: (inquiryData: Omit<Inquiry, 'id' | 'submittedAt' | 'internalNotes' | 'status'>) => Promise<void>;
  updateInquiryStatus: (id: string, status: InquiryStatus, note?: string) => Promise<void>;
  addInquiryNote: (id: string, note: string) => Promise<void>;
  orders: Order[];
  createOrder: (orderData: Omit<Order, 'id' | 'orderNumber' | 'createdAt' | 'status'>) => Promise<Order>;
  updateOrderStatus: (id: string, status: OrderStatus, tracking?: string) => Promise<void>;
  socialPosts: SocialPost[];
  addSocialPost: (post: Omit<SocialPost, 'id' | 'date' | 'likes' | 'commentsCount' | 'comments'>) => Promise<void>;
  deleteSocialPost: (id: string) => Promise<void>;
  likeSocialPost: (id: string) => Promise<void>;
  addSocialComment: (postId: string, text: string) => Promise<void>;
  auditLogs: AuditLogEntry[];
  addAuditLog: (actionType: string, targetEntity: string, targetId: string, description: string, changesSummary?: string) => Promise<void>;
  // Real Google Authentication & RBAC
  currentUser: UserSession | null;
  authLoading: boolean;
  isStaff: boolean;
  isAdmin: boolean;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  staffRoles: StaffRoleAssignment[];
  registeredUsers: RegisteredUserProfile[];
  assignStaffRole: (email: string, role: StaffRole, displayName?: string, title?: string) => Promise<void>;
  removeStaffRole: (email: string) => Promise<void>;
  // Cart & Notifications
  cart: OrderItem[];
  addToCart: (item: OrderItem) => void;
  removeFromCart: (itemId: string) => void;
  updateCartQuantity: (itemId: string, delta: number) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  notifications: NotificationItem[];
  unreadNotificationCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  toast: ToastMessage | null;
  showToast: (title: string, message: string, type?: 'success' | 'info' | 'warning') => void;
  dismissToast: () => void;
  isFirebaseConnected: boolean;
  currentCurrency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
  detectedLocationName: string;
  detectedCurrency: CurrencyCode;
  isCurrencyAutoDetected: boolean;
  detectAndApplyLocationCurrency: () => Promise<void>;
  availableCurrencies: CurrencyConfig[];
  convertPrice: (phpAmount: number) => number;
  formatCurrency: (phpAmount: number) => string;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY_PREFIX = 'cathography_firebase_v6_auth_';
const MANUAL_CURRENCY_STORAGE_KEY = 'cathography_manual_currency_v2_php';

const EMAIL_ID_REGEX = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;

const EUROZONE_COUNTRIES = new Set([
  'AT', 'BE', 'HR', 'CY', 'EE', 'FI', 'FR', 'DE', 'GR', 'IE',
  'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PT', 'SK', 'SI', 'ES',
]);

function stripUndefined<T extends Record<string, unknown>>(obj: T): T {
  const cleaned: Record<string, unknown> = {};
  Object.entries(obj).forEach(([k, v]) => {
    if (v !== undefined) {
      cleaned[k] = v;
    }
  });
  return cleaned as T;
}

function getDefaultTitleForRole(role: StaffRole): string {
  switch (role) {
    case 'admin':
      return 'Administrator';
    case 'volunteer':
      return 'Sanctuary Rescue Volunteer';
    case 'moderator':
      return 'Community Moderator';
  }
}

const VALID_RESCUE_STATUSES: ReadonlySet<string> = new Set([
  'Sanctuary Resident',
  'Medical Recovery',
  'Quarantine & Intake',
  'Special Needs Care',
]);

function normalizeRescueStatus(rawStatus: unknown): RescueStatus {
  if (typeof rawStatus === 'string' && VALID_RESCUE_STATUSES.has(rawStatus)) {
    return rawStatus as RescueStatus;
  }
  if (rawStatus === 'In Foster Care') {
    return 'Quarantine & Intake';
  }
  return 'Sanctuary Resident';
}

function normalizeCatRecord(raw: RescueCat): { normalized: RescueCat; changed: boolean } {
  let changed = false;
  const nextStatus = normalizeRescueStatus(raw.status);
  if (nextStatus !== raw.status) changed = true;

  let nextAfterCaption = raw.afterPhotoCaption;
  if (typeof nextAfterCaption === 'string' && /foster care/i.test(nextAfterCaption)) {
    nextAfterCaption = nextAfterCaption.replace(/in foster care/i, 'at the Cat Cabin');
    changed = true;
  }

  const nextMilestones = Array.isArray(raw.milestones)
    ? raw.milestones.map((m) => {
        let title = m.title;
        let description = m.description;
        let category = m.category as string;
        let mChanged = false;

        if (/forever adoption/i.test(title)) {
          title = 'Cleared for Cage-Free Cat Cabin';
          mChanged = true;
        }
        if (/foster mother/i.test(description)) {
          description = description.replace(/foster mother/i, 'sanctuary caretaker');
          mChanged = true;
        }
        if (category === 'graduation') {
          category = 'sanctuary';
          mChanged = true;
        } else if (category === 'foster') {
          category = 'wellness';
          mChanged = true;
        }

        if (mChanged) changed = true;
        return {
          ...m,
          title,
          description,
          category: category as RescueCat['milestones'][number]['category'],
        };
      })
    : [];

  return {
    changed,
    normalized: {
      ...raw,
      status: nextStatus,
      afterPhotoCaption: nextAfterCaption,
      milestones: nextMilestones,
    },
  };
}

function normalizeInquiryType(rawType: unknown): InquiryType {
  if (rawType === 'sponsorship_inquiry' || rawType === 'merch_inquiry' || rawType === 'general_contact') {
    return rawType;
  }
  if (rawType === 'foster_inquiry') {
    return 'sponsorship_inquiry';
  }
  return 'general_contact';
}

function mapCountryCodeToCurrency(countryCode?: string): CurrencyCode | null {
  if (!countryCode) return null;
  const code = countryCode.toUpperCase();
  if (code === 'PH') return 'PHP';
  if (code === 'JP') return 'JPY';
  if (code === 'GB' || code === 'UK') return 'GBP';
  if (code === 'CA') return 'CAD';
  if (code === 'AU' || code === 'NZ') return 'AUD';
  if (EUROZONE_COUNTRIES.has(code)) return 'EUR';
  if (code === 'US') return 'USD';
  return null;
}

function detectBrowserCurrencyAndLocation(): { currency: CurrencyCode; locationLabel: string } {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz === 'Asia/Manila') return { currency: 'PHP', locationLabel: 'Philippines' };
    if (tz === 'Asia/Tokyo') return { currency: 'JPY', locationLabel: 'Japan' };
    if (tz === 'Europe/London' || tz === 'Europe/Belfast') return { currency: 'GBP', locationLabel: 'United Kingdom' };
    if (tz.startsWith('Australia/') || tz === 'Pacific/Auckland') return { currency: 'AUD', locationLabel: 'Australia / NZ' };
    if (
      tz === 'America/Toronto' ||
      tz === 'America/Vancouver' ||
      tz === 'America/Edmonton' ||
      tz === 'America/Winnipeg' ||
      tz === 'America/Halifax' ||
      tz === 'America/Montreal'
    ) {
      return { currency: 'CAD', locationLabel: 'Canada' };
    }
    if (tz.startsWith('Europe/')) return { currency: 'EUR', locationLabel: 'Europe' };
    if (tz.startsWith('America/')) return { currency: 'USD', locationLabel: 'United States' };

    const locales = navigator.languages?.length ? navigator.languages : [navigator.language || 'en-PH'];
    for (const loc of locales) {
      const region = loc.split('-')[1]?.toUpperCase();
      const mapped = mapCountryCodeToCurrency(region);
      if (mapped) {
        return { currency: mapped, locationLabel: region || 'Local Region' };
      }
    }
  } catch {}
  return { currency: 'PHP', locationLabel: 'Philippines' };
}

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY_PREFIX + key);
    if (raw) return JSON.parse(raw) as T;
  } catch {}
  return fallback;
}

function saveToStorage<T>(key: string, value: T) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY_PREFIX + key, JSON.stringify(value));
  } catch {}
}

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [activeView, setActiveView] = useState<MainView>('merch');
  const [selectedMerchId, setSelectedMerchId] = useState<string | null>(null);
  const [selectedCatId, setSelectedCatId] = useState<string | null>(null);
  const [isFirebaseConnected, setIsFirebaseConnected] = useState<boolean>(false);

  // Location-based default currency detection
  const initialBrowserGeo = detectBrowserCurrencyAndLocation();
  const [detectedCurrency, setDetectedCurrency] = useState<CurrencyCode>(initialBrowserGeo.currency);
  const [detectedLocationName, setDetectedLocationName] = useState<string>(initialBrowserGeo.locationLabel);
  const [isCurrencyAutoDetected, setIsCurrencyAutoDetected] = useState<boolean>(() => {
    try {
      return !localStorage.getItem(MANUAL_CURRENCY_STORAGE_KEY);
    } catch {
      return true;
    }
  });
  const [currentCurrency, setCurrentCurrency] = useState<CurrencyCode>(() => {
    try {
      const manualSaved = localStorage.getItem(MANUAL_CURRENCY_STORAGE_KEY) as CurrencyCode | null;
      if (manualSaved && AVAILABLE_CURRENCIES.some((c) => c.code === manualSaved)) {
        return manualSaved;
      }
    } catch {}
    return initialBrowserGeo.currency;
  });

  // Public collections (cached locally for instant render, synced live with Firestore)
  const [merch, setMerch] = useState<MerchItem[]>(() => loadFromStorage('merch', INITIAL_MERCH));
  const [cats, setCats] = useState<RescueCat[]>(() => loadFromStorage('cats', INITIAL_RESCUE_CATS));
  const [socialPosts, setSocialPosts] = useState<SocialPost[]>(() =>
    loadFromStorage('socialPosts', INITIAL_SOCIAL_POSTS)
  );

  // Protected staff collections (never stored in public localStorage to protect PII)
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [staffRoles, setStaffRoles] = useState<StaffRoleAssignment[]>([]);
  const [registeredUsers, setRegisteredUsers] = useState<RegisteredUserProfile[]>([]);

  // Real Firebase Auth + RBAC state
  const [currentUser, setCurrentUser] = useState<UserSession | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);

  const isStaff =
    currentUser?.role === 'admin' ||
    currentUser?.role === 'volunteer' ||
    currentUser?.role === 'moderator';
  const isAdmin = currentUser?.role === 'admin';

  // Shopping Cart
  const [cart, setCart] = useState<OrderItem[]>(() => loadFromStorage('cart', []));
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);

  // In-App Notifications
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => loadFromStorage('notifications', []));
  const [toast, setToast] = useState<ToastMessage | null>(null);

  // Sync only public/cart state to localStorage
  useEffect(() => saveToStorage('merch', merch), [merch]);
  useEffect(() => saveToStorage('cats', cats), [cats]);
  useEffect(() => saveToStorage('socialPosts', socialPosts), [socialPosts]);
  useEffect(() => saveToStorage('cart', cart), [cart]);
  useEffect(() => saveToStorage('notifications', notifications), [notifications]);

  // Audio-visual chime for incoming real-time notifications
  const playChime = () => {
    try {
      const audioCtx = new (window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.4);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.45);
    } catch {}
  };

  const showToast = (title: string, message: string, type: 'success' | 'info' | 'warning' = 'success') => {
    setToast({
      id: 'toast-' + Date.now(),
      title,
      message,
      type,
    });
    playChime();
  };

  const dismissToast = () => setToast(null);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 6000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Refine location-based default currency using IP Geolocation + Browser Timezone
  const fetchGeoLocationCurrency = async (): Promise<{ currency: CurrencyCode; locationLabel: string }> => {
    const browserFallback = detectBrowserCurrencyAndLocation();
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3500);
      const res = await fetch('https://ipwho.is/', { signal: controller.signal });
      clearTimeout(timeoutId);
      if (res.ok) {
        const data = await res.json();
        if (data && data.success !== false && data.country_code) {
          const mapped = mapCountryCodeToCurrency(data.country_code) || browserFallback.currency;
          return {
            currency: mapped,
            locationLabel: data.country || data.country_code,
          };
        }
      }
    } catch {}

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3500);
      const res2 = await fetch('https://ipapi.co/json/', { signal: controller.signal });
      clearTimeout(timeoutId);
      if (res2.ok) {
        const data2 = await res2.json();
        if (data2 && data2.country_code) {
          const mapped = mapCountryCodeToCurrency(data2.country_code) || browserFallback.currency;
          return {
            currency: mapped,
            locationLabel: data2.country_name || data2.country_code,
          };
        }
      }
    } catch {}

    return browserFallback;
  };

  useEffect(() => {
    let mounted = true;
    fetchGeoLocationCurrency().then((result) => {
      if (!mounted) return;
      setDetectedCurrency(result.currency);
      setDetectedLocationName(result.locationLabel);
      try {
        const manualSaved = localStorage.getItem(MANUAL_CURRENCY_STORAGE_KEY);
        if (!manualSaved) {
          setCurrentCurrency(result.currency);
          setIsCurrencyAutoDetected(true);
        }
      } catch {
        setCurrentCurrency(result.currency);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const activeCurrencyConfig =
    AVAILABLE_CURRENCIES.find((c) => c.code === currentCurrency) || AVAILABLE_CURRENCIES[0];

  const convertPrice = (phpAmount: number): number => {
    return Math.round(phpAmount * activeCurrencyConfig.rate * 100) / 100;
  };

  const formatCurrency = (phpAmount: number): string => {
    const converted = convertPrice(phpAmount);
    if (activeCurrencyConfig.code === 'JPY') {
      return `${activeCurrencyConfig.symbol}${Math.round(converted).toLocaleString()}`;
    }
    return `${activeCurrencyConfig.symbol}${converted.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const setCurrency = (code: CurrencyCode) => {
    setCurrentCurrency(code);
    setIsCurrencyAutoDetected(false);
    try {
      localStorage.setItem(MANUAL_CURRENCY_STORAGE_KEY, code);
    } catch {}
    const target = AVAILABLE_CURRENCIES.find((c) => c.code === code);
    if (target) {
      showToast('Currency Changed', `Store prices converted to ${target.name} (${target.code})`, 'info');
    }
  };

  const detectAndApplyLocationCurrency = async () => {
    try {
      localStorage.removeItem(MANUAL_CURRENCY_STORAGE_KEY);
    } catch {}
    const result = await fetchGeoLocationCurrency();
    setDetectedCurrency(result.currency);
    setDetectedLocationName(result.locationLabel);
    setCurrentCurrency(result.currency);
    setIsCurrencyAutoDetected(true);
    const target = AVAILABLE_CURRENCIES.find((c) => c.code === result.currency);
    if (target) {
      showToast(
        'Location Currency Applied',
        `Detected ${result.locationLabel} · Defaulted to ${target.name} (${target.code})`,
        'info'
      );
    }
  };

  // =========================================================================
  // 1. REAL GOOGLE AUTHENTICATION & LIVE RBAC ROLE RESOLUTION
  // =========================================================================
  useEffect(() => {
    let unsubMyRole: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, async (fbUser) => {
      if (unsubMyRole) {
        unsubMyRole();
        unsubMyRole = null;
      }

      if (!fbUser || !fbUser.email) {
        setCurrentUser(null);
        setAuthLoading(false);
        return;
      }

      const normalizedEmail = fbUser.email.trim().toLowerCase();
      const displayName = (fbUser.displayName || normalizedEmail.split('@')[0]).slice(0, 120);
      const photoURL = (fbUser.photoURL || '').slice(0, 500);
      const isPrimaryOwner = normalizedEmail === PRIMARY_ADMIN_EMAIL.toLowerCase();

      // Upsert user directory profile so admin can see & assign signed-in users
      if (fbUser.emailVerified) {
        try {
          const userProfile: RegisteredUserProfile = {
            uid: fbUser.uid,
            email: normalizedEmail,
            displayName,
            photoURL,
            lastLoginAt: new Date().toISOString(),
          };
          await setDoc(doc(db, 'users', fbUser.uid), userProfile);
        } catch (err) {
          console.warn('User profile sync notice:', err);
        }
      }

      // If primary owner admin signs in, ensure their staffRoles document exists
      if (isPrimaryOwner && fbUser.emailVerified) {
        try {
          const ownerRoleRef = doc(db, 'staffRoles', normalizedEmail);
          const ownerSnap = await getDoc(ownerRoleRef);
          if (!ownerSnap.exists()) {
            const ownerAssignment: StaffRoleAssignment = {
              email: normalizedEmail,
              role: 'admin',
              displayName,
              title: 'Founder & Primary Administrator',
              assignedBy: normalizedEmail,
              assignedAt: new Date().toISOString(),
            };
            await setDoc(ownerRoleRef, ownerAssignment);
          }
        } catch (err) {
          console.warn('Primary admin bootstrap notice:', err);
        }
      }

      // Subscribe in real-time to the current user's staffRole document
      const myRoleRef = doc(db, 'staffRoles', normalizedEmail);
      unsubMyRole = onSnapshot(
        myRoleRef,
        (docSnap) => {
          if (isPrimaryOwner) {
            const data = docSnap.exists() ? (docSnap.data() as StaffRoleAssignment) : null;
            setCurrentUser({
              id: fbUser.uid,
              name: data?.displayName || displayName,
              email: normalizedEmail,
              role: 'admin',
              title: data?.title || 'Founder & Primary Administrator',
              avatarUrl: photoURL,
              isPrimaryAdmin: true,
            });
          } else if (docSnap.exists()) {
            const data = docSnap.data() as StaffRoleAssignment;
            setCurrentUser({
              id: fbUser.uid,
              name: displayName || data.displayName,
              email: normalizedEmail,
              role: data.role,
              title: data.title || getDefaultTitleForRole(data.role),
              avatarUrl: photoURL,
              isPrimaryAdmin: false,
            });
          } else {
            setCurrentUser({
              id: fbUser.uid,
              name: displayName,
              email: normalizedEmail,
              role: 'member',
              title: 'Community Supporter',
              avatarUrl: photoURL,
              isPrimaryAdmin: false,
            });
          }
          setAuthLoading(false);
        },
        (err) => {
          console.warn('Role snapshot notice:', err);
          setCurrentUser({
            id: fbUser.uid,
            name: displayName,
            email: normalizedEmail,
            role: isPrimaryOwner ? 'admin' : 'member',
            title: isPrimaryOwner ? 'Founder & Primary Administrator' : 'Community Supporter',
            avatarUrl: photoURL,
            isPrimaryAdmin: isPrimaryOwner,
          });
          setAuthLoading(false);
        }
      );
    });

    return () => {
      unsubAuth();
      if (unsubMyRole) unsubMyRole();
    };
  }, []);

  const loginWithGoogle = async () => {
    try {
      const result = await signInWithGoogle();
      const email = result.user.email?.toLowerCase() || '';
      const name = result.user.displayName || email;
      if (email === PRIMARY_ADMIN_EMAIL.toLowerCase()) {
        showToast('Signed In as Admin', `Welcome back, ${name}! Primary Admin access active.`, 'success');
      } else {
        showToast('Signed In with Google', `Welcome, ${name}!`, 'success');
      }
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return;
      }
      showToast('Sign-In Failed', 'Could not complete Google sign-in. Please allow popups and try again.', 'warning');
      console.error('Google Sign-In Error:', err);
    }
  };

  const logout = async () => {
    try {
      await signOutUser();
      setInquiries([]);
      setOrders([]);
      setAuditLogs([]);
      setStaffRoles([]);
      setRegisteredUsers([]);
      if (activeView === 'admin') {
        setActiveView('merch');
      }
      showToast('Signed Out', 'You have signed out of your Google account.', 'info');
    } catch (err) {
      console.error('Sign-Out Error:', err);
    }
  };

  // =========================================================================
  // 2. PUBLIC FIRESTORE LISTENERS (Merch, Rescue Cats, Social Photo Diary)
  // =========================================================================
  useEffect(() => {
    const unsubMerch = onSnapshot(
      collection(db, 'merch'),
      (snapshot) => {
        setIsFirebaseConnected(true);
        if (!snapshot.empty) {
          const list: MerchItem[] = [];
          snapshot.forEach((d) => list.push(d.data() as MerchItem));
          setMerch(list);
        }
      },
      (err) => {
        console.warn('Public merch listener notice:', err);
      }
    );

    const unsubCats = onSnapshot(
      collection(db, 'cats'),
      (snapshot) => {
        if (!snapshot.empty) {
          const list: RescueCat[] = [];
          snapshot.forEach((d) => {
            const raw = d.data() as RescueCat;
            list.push(normalizeCatRecord(raw).normalized);
          });
          setCats(list);
        }
      },
      (err) => {
        console.warn('Public cats listener notice:', err);
      }
    );

    const unsubSocial = onSnapshot(
      collection(db, 'socialPosts'),
      (snapshot) => {
        if (!snapshot.empty) {
          const list: SocialPost[] = [];
          snapshot.forEach((d) => list.push(d.data() as SocialPost));
          setSocialPosts(list);
        }
      },
      (err) => {
        console.warn('Public socialPosts listener notice:', err);
      }
    );

    return () => {
      unsubMerch();
      unsubCats();
      unsubSocial();
    };
  }, []);

  // =========================================================================
  // 3. ROLE-GATED PROTECTED FIRESTORE LISTENERS & ADMIN BOOTSTRAP SEEDING
  // =========================================================================
  const currentRole = currentUser?.role ?? null;

  useEffect(() => {
    if (!currentRole || currentRole === 'member') {
      setInquiries([]);
      setOrders([]);
      setAuditLogs([]);
      setStaffRoles([]);
      setRegisteredUsers([]);
      return;
    }

    const unsubs: (() => void)[] = [];

    // Admin bootstrap seeding (runs only when an Admin is signed in)
    if (currentRole === 'admin') {
      const seedIfEmpty = async () => {
        try {
          const merchSnap = await getDocs(collection(db, 'merch'));
          if (merchSnap.empty) {
            for (const item of INITIAL_MERCH) {
              await setDoc(doc(db, 'merch', item.id), stripUndefined(item as unknown as Record<string, unknown>));
            }
          }
          const catsSnap = await getDocs(collection(db, 'cats'));
          if (catsSnap.empty) {
            for (const cat of INITIAL_RESCUE_CATS) {
              await setDoc(doc(db, 'cats', cat.id), stripUndefined(cat as unknown as Record<string, unknown>));
            }
          } else {
            for (const catDoc of catsSnap.docs) {
              const raw = catDoc.data() as RescueCat;
              const { normalized, changed } = normalizeCatRecord(raw);
              if (changed) {
                await updateDoc(doc(db, 'cats', catDoc.id), {
                  status: normalized.status,
                  afterPhotoCaption: normalized.afterPhotoCaption,
                  milestones: normalized.milestones,
                });
              }
            }
          }
          const inqSnap = await getDocs(collection(db, 'inquiries'));
          if (inqSnap.empty) {
            for (const inq of INITIAL_INQUIRIES) {
              await setDoc(doc(db, 'inquiries', inq.id), stripUndefined(inq as unknown as Record<string, unknown>));
            }
          } else {
            for (const inqDoc of inqSnap.docs) {
              const raw = inqDoc.data() as Record<string, unknown>;
              if (raw.type === 'foster_inquiry') {
                await updateDoc(doc(db, 'inquiries', inqDoc.id), {
                  type: 'sponsorship_inquiry',
                });
              }
            }
          }
          const ordSnap = await getDocs(collection(db, 'orders'));
          if (ordSnap.empty) {
            for (const ord of INITIAL_ORDERS) {
              await setDoc(doc(db, 'orders', ord.id), stripUndefined(ord as unknown as Record<string, unknown>));
            }
          }
          const socialSnap = await getDocs(collection(db, 'socialPosts'));
          if (socialSnap.empty) {
            for (const post of INITIAL_SOCIAL_POSTS) {
              await setDoc(doc(db, 'socialPosts', post.id), stripUndefined(post as unknown as Record<string, unknown>));
            }
          }
          const auditSnap = await getDocs(collection(db, 'auditLogs'));
          if (auditSnap.empty) {
            for (const entry of INITIAL_AUDIT_LOGS) {
              await setDoc(doc(db, 'auditLogs', entry.id), stripUndefined(entry as unknown as Record<string, unknown>));
            }
          }
        } catch (err) {
          console.warn('Admin bootstrap seed notice:', err);
        }
      };
      seedIfEmpty();
    }

    // Inquiries & Orders (Admin + Volunteer)
    if (currentRole === 'admin' || currentRole === 'volunteer') {
      unsubs.push(
        onSnapshot(
          collection(db, 'inquiries'),
          (snapshot) => {
            const list: Inquiry[] = [];
            snapshot.forEach((d) => {
              const raw = d.data() as Record<string, unknown>;
              if (raw.type === 'adoption_application') return;
              list.push({
                ...(raw as unknown as Inquiry),
                type: normalizeInquiryType(raw.type),
              });
            });
            list.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
            setInquiries(list);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'inquiries')
        )
      );

      unsubs.push(
        onSnapshot(
          collection(db, 'orders'),
          (snapshot) => {
            const list: Order[] = [];
            snapshot.forEach((d) => list.push(d.data() as Order));
            list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
            setOrders(list);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'orders')
        )
      );
    } else {
      setInquiries([]);
      setOrders([]);
    }

    // Audit Logs (Admin + Volunteer + Moderator)
    unsubs.push(
      onSnapshot(
        collection(db, 'auditLogs'),
        (snapshot) => {
          const list: AuditLogEntry[] = [];
          snapshot.forEach((d) => list.push(d.data() as AuditLogEntry));
          list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
          setAuditLogs(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'auditLogs')
      )
    );

    // Staff Roles & Registered Users Directory (Admin Only)
    if (currentRole === 'admin') {
      unsubs.push(
        onSnapshot(
          collection(db, 'staffRoles'),
          (snapshot) => {
            const list: StaffRoleAssignment[] = [];
            snapshot.forEach((d) => list.push(d.data() as StaffRoleAssignment));
            list.sort((a, b) => {
              if (a.email === PRIMARY_ADMIN_EMAIL.toLowerCase()) return -1;
              if (b.email === PRIMARY_ADMIN_EMAIL.toLowerCase()) return 1;
              return a.role.localeCompare(b.role) || a.email.localeCompare(b.email);
            });
            setStaffRoles(list);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'staffRoles')
        )
      );

      unsubs.push(
        onSnapshot(
          collection(db, 'users'),
          (snapshot) => {
            const list: RegisteredUserProfile[] = [];
            snapshot.forEach((d) => list.push(d.data() as RegisteredUserProfile));
            list.sort((a, b) => new Date(b.lastLoginAt).getTime() - new Date(a.lastLoginAt).getTime());
            setRegisteredUsers(list);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'users')
        )
      );
    } else {
      setStaffRoles([]);
      setRegisteredUsers([]);
    }

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [currentRole]);

  // =========================================================================
  // 4. MUTATIONS & AUDIT LOGGING
  // =========================================================================
  const addAuditLog = async (
    actionType: string,
    targetEntity: string,
    targetId: string,
    description: string,
    changesSummary?: string
  ) => {
    if (
      !currentUser ||
      (currentUser.role !== 'admin' && currentUser.role !== 'volunteer' && currentUser.role !== 'moderator')
    ) {
      return;
    }

    const newEntry: AuditLogEntry = {
      id: 'audit-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      timestamp: new Date().toISOString(),
      userId: currentUser.id,
      userName: currentUser.name.slice(0, 120),
      userRole: currentUser.role,
      actionType: actionType.slice(0, 100),
      targetEntity: targetEntity.slice(0, 80),
      targetId: targetId.slice(0, 150),
      description: description.slice(0, 1000),
      ...(changesSummary ? { changesSummary: changesSummary.slice(0, 1000) } : {}),
    };

    try {
      await setDoc(doc(db, 'auditLogs', newEntry.id), stripUndefined(newEntry as unknown as Record<string, unknown>));
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `auditLogs/${newEntry.id}`);
    }
  };

  // Admin: Assign or update a volunteer / moderator / admin role by Google email
  const assignStaffRole = async (email: string, role: StaffRole, displayName?: string, title?: string) => {
    if (!currentUser || currentUser.role !== 'admin') {
      showToast('Admin Only', 'Only administrators can assign team roles.', 'warning');
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!EMAIL_ID_REGEX.test(normalizedEmail)) {
      showToast('Invalid Email', 'Please enter a valid Google email address.', 'warning');
      return;
    }

    if (normalizedEmail === PRIMARY_ADMIN_EMAIL.toLowerCase() && role !== 'admin') {
      showToast('Protected Account', 'The primary admin account cannot be demoted from Admin.', 'warning');
      return;
    }

    const existingUser = registeredUsers.find((u) => u.email.toLowerCase() === normalizedEmail);
    const resolvedName = (
      displayName?.trim() ||
      existingUser?.displayName ||
      normalizedEmail.split('@')[0]
    ).slice(0, 120);
    const resolvedTitle = (title?.trim() || getDefaultTitleForRole(role)).slice(0, 120);

    const assignment: StaffRoleAssignment = {
      email: normalizedEmail,
      role,
      displayName: resolvedName,
      title: resolvedTitle,
      assignedBy: currentUser.email.slice(0, 150),
      assignedAt: new Date().toISOString(),
    };

    try {
      await setDoc(doc(db, 'staffRoles', normalizedEmail), assignment);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `staffRoles/${normalizedEmail}`);
    }

    await addAuditLog(
      'ROLE_ASSIGNED',
      'StaffRole',
      normalizedEmail,
      `Assigned ${role} role to ${resolvedName} (${normalizedEmail}).`,
      `Role: ${role} · Title: ${resolvedTitle}`
    );
    showToast('Role Assigned', `${normalizedEmail} is now assigned as ${role}.`);
  };

  // Admin: Revoke staff access (revert user to regular community member)
  const removeStaffRole = async (email: string) => {
    if (!currentUser || currentUser.role !== 'admin') {
      showToast('Admin Only', 'Only administrators can revoke team roles.', 'warning');
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (normalizedEmail === PRIMARY_ADMIN_EMAIL.toLowerCase()) {
      showToast('Protected Account', 'The primary admin account cannot be removed.', 'warning');
      return;
    }

    try {
      await deleteDoc(doc(db, 'staffRoles', normalizedEmail));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `staffRoles/${normalizedEmail}`);
    }

    await addAuditLog(
      'ROLE_REVOKED',
      'StaffRole',
      normalizedEmail,
      `Revoked staff role for ${normalizedEmail}.`
    );
    showToast('Role Revoked', `${normalizedEmail} no longer has staff access.`, 'info');
  };

  const addMerch = async (merchData: Omit<MerchItem, 'id'>) => {
    const newMerch: MerchItem = {
      ...merchData,
      id: 'merch-' + Date.now(),
    };

    try {
      await setDoc(doc(db, 'merch', newMerch.id), stripUndefined(newMerch as unknown as Record<string, unknown>));
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `merch/${newMerch.id}`);
    }

    await addAuditLog(
      'MERCH_CREATE',
      'MerchItem',
      newMerch.id,
      `Created new sanctuary merch "${newMerch.title}" (₱${newMerch.price.toLocaleString()})`
    );
    showToast('Merchandise Added', `"${newMerch.title}" (₱${newMerch.price.toLocaleString()}) is now available in the store.`);
  };

  const updateMerch = async (id: string, updates: Partial<MerchItem>) => {
    const cleaned = stripUndefined(updates as Record<string, unknown>);
    try {
      await updateDoc(doc(db, 'merch', id), cleaned);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `merch/${id}`);
    }

    await addAuditLog('MERCH_UPDATE', 'MerchItem', id, `Updated merchandise details (PHP base)`, JSON.stringify(cleaned));
    showToast('Merch Updated', 'Changes were saved to Firestore in PHP (₱).');
  };

  const deleteMerch = async (id: string) => {
    const item = merch.find((m) => m.id === id);

    try {
      await deleteDoc(doc(db, 'merch', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `merch/${id}`);
    }

    if (item) {
      await addAuditLog('MERCH_DELETE', 'MerchItem', id, `Removed merch item "${item.title}".`);
      showToast('Item Removed', `"${item.title}" deleted.`);
    }
  };

  const addCat = async (catData: Omit<RescueCat, 'id'>) => {
    const newCat: RescueCat = {
      ...catData,
      id: 'cat-' + Date.now(),
    };

    try {
      await setDoc(doc(db, 'cats', newCat.id), stripUndefined(newCat as unknown as Record<string, unknown>));
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `cats/${newCat.id}`);
    }

    await addAuditLog('CAT_CREATE', 'RescueCat', newCat.id, `Created rescue profile for "${newCat.name}"`);
    showToast('Cat Profile Created', `${newCat.name}'s rescue journey is live on Firestore.`);
  };

  const updateCat = async (id: string, updates: Partial<RescueCat>) => {
    const existingCat = cats.find((c) => c.id === id);
    const normalizedPayload: Partial<RescueCat> = {
      ...updates,
      status: normalizeRescueStatus(updates.status ?? existingCat?.status),
    };
    const cleaned = stripUndefined(normalizedPayload as Record<string, unknown>);
    try {
      await updateDoc(doc(db, 'cats', id), cleaned);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `cats/${id}`);
    }

    await addAuditLog('CAT_UPDATE', 'RescueCat', id, `Updated rescue profile`);
    showToast('Cat Profile Updated', 'Rescue details updated successfully.');
  };

  const deleteCat = async (id: string) => {
    const cat = cats.find((c) => c.id === id);

    try {
      await deleteDoc(doc(db, 'cats', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `cats/${id}`);
    }

    if (cat) {
      await addAuditLog('CAT_DELETE', 'RescueCat', id, `Removed cat profile "${cat.name}".`);
      showToast('Profile Deleted', `${cat.name} removed.`);
    }
  };

  const submitInquiry = async (inquiryData: Omit<Inquiry, 'id' | 'submittedAt' | 'internalNotes' | 'status'>) => {
    const newInquiry: Inquiry = {
      ...inquiryData,
      id: 'inq-' + Date.now(),
      submittedAt: new Date().toISOString(),
      status: 'New',
      internalNotes: [],
    };

    try {
      await setDoc(doc(db, 'inquiries', newInquiry.id), stripUndefined(newInquiry as unknown as Record<string, unknown>));
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `inquiries/${newInquiry.id}`);
    }

    const notifTitle =
      inquiryData.type === 'sponsorship_inquiry'
        ? 'New Cat Sponsorship Inquiry'
        : 'New Merch & Sanctuary Inquiry';

    const notifMsg = `${inquiryData.applicantName} submitted: "${inquiryData.message.slice(0, 80)}..."`;

    setNotifications((prev) => [
      {
        id: 'notif-' + Date.now(),
        type: 'inquiry',
        title: notifTitle,
        message: notifMsg,
        timestamp: 'Just now',
        read: false,
        targetTab: 'inquiries',
      },
      ...prev,
    ]);

    if (isStaff) {
      await addAuditLog(
        'INQUIRY_RECEIVED',
        'Inquiry',
        newInquiry.id,
        `Received ${inquiryData.type} from ${inquiryData.applicantName} (${inquiryData.email})`
      );
    }

    showToast('Inquiry Submitted!', 'Thank you! Your inquiry has been saved to Firestore.');
  };

  const updateInquiryStatus = async (id: string, status: InquiryStatus, note?: string) => {
    if (!currentUser) return;
    const existingInq = inquiries.find((i) => i.id === id);
    if (!existingInq) return;

    const updatedNotes = note
      ? [...existingInq.internalNotes, `${currentUser.name} (${currentUser.role}): ${note}`]
      : existingInq.internalNotes;

    try {
      await updateDoc(doc(db, 'inquiries', id), {
        status,
        internalNotes: updatedNotes,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `inquiries/${id}`);
    }

    await addAuditLog('INQUIRY_STATUS_CHANGE', 'Inquiry', id, `Changed inquiry status to "${status}"`);
    showToast('Inquiry Updated', `Status changed to ${status}.`);
  };

  const addInquiryNote = async (id: string, noteText: string) => {
    if (!noteText.trim() || !currentUser) return;
    const existingInq = inquiries.find((i) => i.id === id);
    if (!existingInq) return;

    const nextNotes = [...existingInq.internalNotes, `${currentUser.name} (${currentUser.role}): ${noteText}`];

    try {
      await updateDoc(doc(db, 'inquiries', id), { internalNotes: nextNotes });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `inquiries/${id}`);
    }

    await addAuditLog('INQUIRY_NOTE_ADDED', 'Inquiry', id, `Added internal review note.`);
    showToast('Note Recorded', 'Internal note saved to Firestore.');
  };

  const createOrder = async (orderData: Omit<Order, 'id' | 'orderNumber' | 'createdAt' | 'status'>): Promise<Order> => {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const newOrder: Order = {
      ...orderData,
      id: 'ord-' + Date.now(),
      orderNumber: `CAT-2026-${randomSuffix}`,
      createdAt: new Date().toISOString(),
      status: 'Confirmed',
    };

    try {
      await setDoc(doc(db, 'orders', newOrder.id), stripUndefined(newOrder as unknown as Record<string, unknown>));
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `orders/${newOrder.id}`);
    }

    setNotifications((prev) => [
      {
        id: 'notif-' + Date.now(),
        type: 'order',
        title: `New Order #${newOrder.orderNumber}`,
        message: `${newOrder.customerName} ordered ${newOrder.items.length} merch item(s) with ₱${newOrder.donationAmount.toLocaleString()} donation.`,
        timestamp: 'Just now',
        read: false,
        targetTab: 'orders',
      },
      ...prev,
    ]);

    if (isStaff) {
      await addAuditLog(
        'ORDER_CREATED',
        'Order',
        newOrder.id,
        `New merch order #${newOrder.orderNumber} placed by ${newOrder.customerName} (₱${newOrder.total.toLocaleString()} total, ₱${newOrder.donationAmount.toLocaleString()} donated to ${newOrder.donationFundTarget}).`
      );
    }

    clearCart();
    showToast('Order Confirmed!', `Thank you for supporting our feline rescues. Order #${newOrder.orderNumber}`);
    return newOrder;
  };

  const updateOrderStatus = async (id: string, status: OrderStatus, tracking?: string) => {
    try {
      await updateDoc(doc(db, 'orders', id), {
        status,
        ...(tracking ? { trackingNumber: tracking } : {}),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${id}`);
    }

    await addAuditLog('ORDER_STATUS_UPDATE', 'Order', id, `Order status changed to ${status}`);
    showToast('Order Updated', `Order status set to ${status}.`);
  };

  const addSocialPost = async (postData: Omit<SocialPost, 'id' | 'date' | 'likes' | 'commentsCount' | 'comments'>) => {
    const newPost: SocialPost = {
      ...postData,
      id: 'post-' + Date.now(),
      date: 'Just now',
      likes: 1,
      likedByMe: true,
      commentsCount: 0,
      comments: [],
    };

    try {
      await setDoc(doc(db, 'socialPosts', newPost.id), stripUndefined(newPost as unknown as Record<string, unknown>));
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `socialPosts/${newPost.id}`);
    }

    await addAuditLog('SOCIAL_POST_CREATED', 'SocialPost', newPost.id, `Published dispatch: "${newPost.caption.slice(0, 50)}..."`);
    showToast('Dispatch Published', 'Saved to Firestore live feed.');
  };

  const deleteSocialPost = async (id: string) => {
    const target = socialPosts.find((p) => p.id === id);
    try {
      await deleteDoc(doc(db, 'socialPosts', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `socialPosts/${id}`);
    }
    if (target) {
      await addAuditLog('SOCIAL_POST_DELETED', 'SocialPost', id, `Removed dispatch by ${target.author}.`);
      showToast('Dispatch Removed', 'Post was removed from the live feed.', 'info');
    }
  };

  const likeSocialPost = async (id: string) => {
    if (!currentUser) {
      showToast('Sign In Required', 'Sign in with Google to like rescue photo updates.', 'info');
      return;
    }

    const target = socialPosts.find((p) => p.id === id);
    if (!target) return;

    const alreadyLiked = target.likedByMe;
    const nextLikes = Math.max(0, alreadyLiked ? target.likes - 1 : target.likes + 1);

    setSocialPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, likes: nextLikes, likedByMe: !alreadyLiked } : p))
    );

    try {
      await updateDoc(doc(db, 'socialPosts', id), { likes: nextLikes });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `socialPosts/${id}`);
    }
  };

  const addSocialComment = async (postId: string, text: string) => {
    if (!text.trim()) return;
    if (!currentUser) {
      showToast('Sign In Required', 'Sign in with Google to leave a comment.', 'info');
      return;
    }

    const target = socialPosts.find((p) => p.id === postId);
    if (!target) return;

    const newComment = {
      id: 'c-' + Date.now(),
      author: currentUser.name,
      text: text.trim().slice(0, 500),
      time: 'Just now',
    };
    const nextComments = [...target.comments, newComment];

    try {
      await updateDoc(doc(db, 'socialPosts', postId), {
        comments: nextComments,
        commentsCount: nextComments.length,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `socialPosts/${postId}`);
    }

    showToast('Comment Posted', 'Comment synchronized to Firestore.');
  };

  // Cart operations
  const addToCart = (item: OrderItem) => {
    setCart((prev) => {
      const existingIdx = prev.findIndex(
        (i) => i.merchId === item.merchId && i.size === item.size && i.color === item.color
      );
      if (existingIdx >= 0) {
        const next = [...prev];
        next[existingIdx].quantity += item.quantity;
        return next;
      }
      return [...prev, item];
    });
    setIsCartOpen(true);
    showToast('Added to Cart', `${item.quantity}× "${item.merchTitle}" (${item.size})`);
  };

  const removeFromCart = (itemId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== itemId));
  };

  const updateCartQuantity = (itemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id === itemId) {
            const nextQty = item.quantity + delta;
            return nextQty > 0 ? { ...item, quantity: nextQty } : null;
          }
          return item;
        })
        .filter(Boolean) as OrderItem[]
    );
  };

  const clearCart = () => setCart([]);

  const unreadNotificationCount = notifications.filter((n) => !n.read).length;

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return (
    <AppContext.Provider
      value={{
        activeView,
        setActiveView,
        selectedMerchId,
        setSelectedMerchId,
        selectedCatId,
        setSelectedCatId,
        merch,
        addMerch,
        updateMerch,
        deleteMerch,
        cats,
        addCat,
        updateCat,
        deleteCat,
        inquiries,
        submitInquiry,
        updateInquiryStatus,
        addInquiryNote,
        orders,
        createOrder,
        updateOrderStatus,
        socialPosts,
        addSocialPost,
        deleteSocialPost,
        likeSocialPost,
        addSocialComment,
        auditLogs,
        addAuditLog,
        currentUser,
        authLoading,
        isStaff,
        isAdmin,
        loginWithGoogle,
        logout,
        staffRoles,
        registeredUsers,
        assignStaffRole,
        removeStaffRole,
        cart,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        isCartOpen,
        setIsCartOpen,
        notifications,
        unreadNotificationCount,
        markNotificationRead,
        markAllNotificationsRead,
        toast,
        showToast,
        dismissToast,
        isFirebaseConnected,
        currentCurrency,
        setCurrency,
        detectedLocationName,
        detectedCurrency,
        isCurrencyAutoDetected,
        detectAndApplyLocationCurrency,
        availableCurrencies: AVAILABLE_CURRENCIES,
        convertPrice,
        formatCurrency,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
