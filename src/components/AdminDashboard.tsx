import React, { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import {
  InquiryStatus,
  StaffRole,
  RescueStatus,
  OrderStatus,
  RescueCat,
  MerchItem,
  MerchCategory,
} from '../types.ts';
import { PRIMARY_ADMIN_EMAIL } from '../firebase.ts';
import {
  ShieldCheck,
  Users,
  Heart,
  Shirt,
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Edit,
  Search,
  Filter,
  Eye,
  Check,
  X,
  Sparkles,
  ArrowRight,
  Lock,
  ChevronRight,
  MessageSquare,
  DollarSign,
  TrendingUp,
  Database,
  LogIn,
  LogOut,
  UserPlus,
  UserCheck,
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const {
    currentUser,
    authLoading,
    isStaff,
    isAdmin,
    loginWithGoogle,
    logout,
    setActiveView,
    staffRoles,
    registeredUsers,
    assignStaffRole,
    removeStaffRole,
    inquiries,
    updateInquiryStatus,
    addInquiryNote,
    cats,
    addCat,
    updateCat,
    deleteCat,
    merch,
    addMerch,
    updateMerch,
    deleteMerch,
    orders,
    updateOrderStatus,
    auditLogs,
    addAuditLog,
    socialPosts,
    addSocialPost,
    deleteSocialPost,
    formatCurrency,
    currentCurrency,
  } = useApp();

  type AdminTab = 'overview' | 'inquiries' | 'cats' | 'merch' | 'social' | 'team' | 'audit';
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  // Team & Role Assignment Form State (Admin Only)
  const [assignEmail, setAssignEmail] = useState('');
  const [assignRole, setAssignRole] = useState<StaffRole>('volunteer');
  const [assignDisplayName, setAssignDisplayName] = useState('');
  const [assignTitle, setAssignTitle] = useState('');
  const [isAssigningRole, setIsAssigningRole] = useState(false);

  // Inquiries Filter & Selection
  const [inquiryStatusFilter, setInquiryStatusFilter] = useState<string>('All');
  const [selectedInquiryId, setSelectedInquiryId] = useState<string | null>(null);
  const [newNoteText, setNewNoteText] = useState<string>('');

  // Add Cat Modal State
  const [showAddCatModal, setShowAddCatModal] = useState<boolean>(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatBreed, setNewCatBreed] = useState('');
  const [newCatAge, setNewCatAge] = useState('');
  const [newCatGender, setNewCatGender] = useState<'Female' | 'Male'>('Female');
  const [newCatStatus, setNewCatStatus] = useState<RescueStatus>('Sanctuary Resident');
  const [newCatLocation, setNewCatLocation] = useState('');
  const [newCatStory, setNewCatStory] = useState('');
  const [newCatMedical, setNewCatMedical] = useState('');
  const [newCatTags, setNewCatTags] = useState('Gentle, Lap Cat, Sunbather');
  const [newCatBeforeUrl, setNewCatBeforeUrl] = useState('');
  const [newCatAfterUrl, setNewCatAfterUrl] = useState('');
  const [newCatSponsoredAmount, setNewCatSponsoredAmount] = useState('15000');
  const [inlineCatFundEdits, setInlineCatFundEdits] = useState<Record<string, string>>({});

  // Add Milestone to Cat Modal
  const [milestoneCatId, setMilestoneCatId] = useState<string | null>(null);
  const [milestoneTitle, setMilestoneTitle] = useState('');
  const [milestoneDesc, setMilestoneDesc] = useState('');
  const [milestoneCategory, setMilestoneCategory] = useState<'intake' | 'medical' | 'wellness' | 'sanctuary' | 'milestone'>('medical');

  // Merch Catalog Maintenance State (List Mode, Search, Filters, Edit/Add Modal, Inline Price in PHP)
  const [merchSearch, setMerchSearch] = useState<string>('');
  const [merchCategoryFilter, setMerchCategoryFilter] = useState<string>('All');
  const [merchStockFilter, setMerchStockFilter] = useState<'All' | 'in_stock' | 'out_of_stock'>('All');
  const [showAddMerchModal, setShowAddMerchModal] = useState<boolean>(false);
  const [editingMerchId, setEditingMerchId] = useState<string | null>(null);
  const [inlinePriceEdits, setInlinePriceEdits] = useState<Record<string, string>>({});
  const [confirmDeleteMerchId, setConfirmDeleteMerchId] = useState<string | null>(null);

  const [newMerchTitle, setNewMerchTitle] = useState('');
  const [newMerchCategory, setNewMerchCategory] = useState<MerchCategory>('Apparel & Hoodies');
  const [newMerchPrice, setNewMerchPrice] = useState('1450');
  const [newMerchDescription, setNewMerchDescription] = useState('');
  const [newMerchMaterial, setNewMerchMaterial] = useState('100% GOTS Organic Cotton');
  const [newMerchImpact, setNewMerchImpact] = useState('₱450 funds vaccinations and microchips');
  const [newMerchImageUrl, setNewMerchImageUrl] = useState('');
  const [newMerchSizes, setNewMerchSizes] = useState('S, M, L, XL');
  const [newMerchColors, setNewMerchColors] = useState('Natural Ecru, Washed Charcoal');
  const [newMerchBadge, setNewMerchBadge] = useState('');
  const [newMerchFeaturedCatId, setNewMerchFeaturedCatId] = useState('');
  const [newMerchInStock, setNewMerchInStock] = useState<boolean>(true);

  // Audit filter
  const [auditSearch, setAuditSearch] = useState('');
  const [auditRoleFilter, setAuditRoleFilter] = useState<string>('All');

  // Real Role-Based Permissions (backed by Google Auth + Firestore Rules)
  const canManageMerch = currentUser?.role === 'admin';
  const canManageTeam = currentUser?.role === 'admin';
  const canManageCats = currentUser?.role === 'admin' || currentUser?.role === 'volunteer';
  const canManageInquiries = currentUser?.role === 'admin' || currentUser?.role === 'volunteer';
  const canManageSocial = isStaff;

  const handleAssignRoleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignEmail.trim()) return;
    setIsAssigningRole(true);
    try {
      await assignStaffRole(assignEmail, assignRole, assignDisplayName, assignTitle);
      setAssignEmail('');
      setAssignDisplayName('');
      setAssignTitle('');
      setAssignRole('volunteer');
    } finally {
      setIsAssigningRole(false);
    }
  };

  const selectedInquiry = inquiries.find((i) => i.id === selectedInquiryId);

  // Overview stats
  const pendingInquiriesCount = inquiries.filter(
    (i) => i.status === 'New' || i.status === 'Under Review'
  ).length;
  const totalDonationsRaised = orders.reduce((acc, o) => acc + o.donationAmount, 0) + 142500;
  const totalRevenue = orders.reduce((acc, o) => acc + o.total, 0);

  const handleCreateCat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    await addCat({
      name: newCatName,
      breed: newCatBreed || 'Domestic Shorthair',
      estimatedAge: newCatAge || '2 Years',
      gender: newCatGender,
      status: newCatStatus,
      intakeDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      rescueLocation: newCatLocation || 'Laoag City, Ilocos Norte rescue',
      story: newCatStory || 'Rescued and currently recovering peacefully in sanctuary.',
      medicalNotes: newCatMedical || 'Examined, microchipped, vaccines up to date.',
      personalityTags: newCatTags.split(',').map((t) => t.trim()).filter(Boolean),
      beforePhotoUrl:
        newCatBeforeUrl.trim() ||
        'https://images.unsplash.com/photo-1574158622682-e40e69881006?auto=format&fit=crop&w=800&q=80',
      beforePhotoCaption: 'Intake Day: Initial medical assessment.',
      afterPhotoUrl:
        newCatAfterUrl.trim() ||
        'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=800&q=80',
      afterPhotoCaption: 'Recovery: Fully healed and flourishing.',
      sponsoredAmount: Math.max(0, parseFloat(newCatSponsoredAmount) || 0),
      milestones: [
        {
          id: 'm-' + Date.now(),
          date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          title: 'Rescue Intake Complete',
          description: 'Initial intake and wellness quarantine established.',
          category: 'intake',
        },
      ],
    });

    setNewCatName('');
    setNewCatBreed('');
    setNewCatAge('');
    setNewCatLocation('');
    setNewCatStory('');
    setNewCatMedical('');
    setNewCatBeforeUrl('');
    setNewCatAfterUrl('');
    setNewCatSponsoredAmount('15000');
    setShowAddCatModal(false);
  };

  const handleAddMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!milestoneCatId || !milestoneTitle.trim()) return;

    const cat = cats.find((c) => c.id === milestoneCatId);
    if (!cat) return;

    const newMilestone = {
      id: 'm-' + Date.now(),
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      title: milestoneTitle,
      description: milestoneDesc || 'Milestone achieved and recorded in Firestore.',
      category: milestoneCategory,
    };

    await updateCat(cat.id, {
      milestones: [...cat.milestones, newMilestone],
    });

    setMilestoneCatId(null);
    setMilestoneTitle('');
    setMilestoneDesc('');
  };

  const openCreateMerchModal = () => {
    setEditingMerchId(null);
    setNewMerchTitle('');
    setNewMerchCategory('Apparel & Hoodies');
    setNewMerchPrice('1450');
    setNewMerchDescription('');
    setNewMerchMaterial('100% GOTS Organic Cotton');
    setNewMerchImpact('₱450 funds vaccinations and microchips');
    setNewMerchImageUrl('');
    setNewMerchSizes('S, M, L, XL');
    setNewMerchColors('Natural Ecru, Washed Charcoal');
    setNewMerchBadge('');
    setNewMerchFeaturedCatId('');
    setNewMerchInStock(true);
    setShowAddMerchModal(true);
  };

  const openEditMerchModal = (item: MerchItem) => {
    setEditingMerchId(item.id);
    setNewMerchTitle(item.title);
    setNewMerchCategory(item.category);
    setNewMerchPrice(String(item.price));
    setNewMerchDescription(item.description);
    setNewMerchMaterial(item.material);
    setNewMerchImpact(item.rescueImpact);
    setNewMerchImageUrl(item.imageUrl);
    setNewMerchSizes(item.sizes.join(', '));
    setNewMerchColors(item.colors.map((c) => c.name).join(', '));
    setNewMerchBadge(item.badge || '');
    setNewMerchFeaturedCatId(item.featuredCatId || '');
    setNewMerchInStock(item.inStock);
    setShowAddMerchModal(true);
  };

  const handleCreateMerch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMerchTitle.trim()) return;

    const existingItem = editingMerchId ? merch.find((m) => m.id === editingMerchId) : undefined;

    const parsedColors = newMerchColors
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean)
      .map((name, idx) => {
        const matchedExisting = existingItem?.colors.find(
          (ec) => ec.name.toLowerCase() === name.toLowerCase()
        );
        const palette = ['#2A1B14', '#C45A2C', '#5C6B57', '#D97706', '#8C7A6B'];
        return { name, hex: matchedExisting?.hex || palette[idx % palette.length] };
      });

    const payload: Omit<MerchItem, 'id'> = {
      title: newMerchTitle.trim(),
      category: newMerchCategory,
      price: parseFloat(newMerchPrice) || 1450,
      description: newMerchDescription.trim() || 'Sanctuary merchandise crafted with ethical materials.',
      material: newMerchMaterial.trim() || '100% GOTS Organic Cotton',
      rescueImpact: newMerchImpact.trim() || '₱450 directly funds medical care for rescue cats.',
      imageUrl:
        newMerchImageUrl.trim() ||
        'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=800&q=80',
      inStock: newMerchInStock,
      sizes: newMerchSizes
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      colors: parsedColors.length > 0 ? parsedColors : [{ name: 'Standard', hex: '#FAF7F2' }],
      ...(newMerchBadge.trim() ? { badge: newMerchBadge.trim() } : { badge: '' }),
      ...(newMerchFeaturedCatId ? { featuredCatId: newMerchFeaturedCatId } : { featuredCatId: '' }),
    };

    if (editingMerchId) {
      await updateMerch(editingMerchId, payload);
    } else {
      await addMerch(payload);
    }

    setEditingMerchId(null);
    setShowAddMerchModal(false);
  };

  const handleInlinePriceSave = async (item: MerchItem) => {
    const rawVal = inlinePriceEdits[item.id];
    if (rawVal === undefined) return;
    const parsed = parseFloat(rawVal);
    if (!isNaN(parsed) && parsed > 0 && parsed !== item.price) {
      await updateMerch(item.id, { price: parsed });
    }
    setInlinePriceEdits((prev) => {
      const next = { ...prev };
      delete next[item.id];
      return next;
    });
  };

  const handleDuplicateMerch = async (item: MerchItem) => {
    const { id: _unusedId, ...rest } = item;
    await addMerch({
      ...rest,
      title: `${item.title} (Copy)`,
    });
  };

  const filteredMerch = merch.filter((item) => {
    const matchCategory = merchCategoryFilter === 'All' || item.category === merchCategoryFilter;
    const matchStock =
      merchStockFilter === 'All' ||
      (merchStockFilter === 'in_stock' && item.inStock) ||
      (merchStockFilter === 'out_of_stock' && !item.inStock);
    const q = merchSearch.trim().toLowerCase();
    const matchSearch =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.id.toLowerCase().includes(q) ||
      item.material.toLowerCase().includes(q) ||
      item.rescueImpact.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    return matchCategory && matchStock && matchSearch;
  });

  const filteredInquiries = inquiries.filter((inq) => {
    if (inquiryStatusFilter === 'All') return true;
    return inq.status === inquiryStatusFilter;
  });

  const filteredAuditLogs = auditLogs.filter((log) => {
    const matchRole = auditRoleFilter === 'All' || log.userRole === auditRoleFilter;
    const matchSearch =
      log.description.toLowerCase().includes(auditSearch.toLowerCase()) ||
      log.userName.toLowerCase().includes(auditSearch.toLowerCase()) ||
      log.actionType.toLowerCase().includes(auditSearch.toLowerCase()) ||
      log.targetEntity.toLowerCase().includes(auditSearch.toLowerCase());
    return matchRole && matchSearch;
  });

  // Auth & RBAC Access Gate (No simulation — real Google Auth required)
  if (authLoading) {
    return (
      <div className="py-24 bg-[#FAF7F2] min-h-screen flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-[#E0D5CB] border-t-[#C45A2C] rounded-full animate-spin mx-auto" />
          <p className="text-sm font-medium text-[#5C4D43]">Verifying your Google account & role permissions...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="py-20 bg-[#FAF7F2] min-h-screen flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-[#FFFDFB] rounded-2xl border border-[#E0D5CB] p-8 shadow-sm text-center space-y-6">
          <div className="w-14 h-14 rounded-2xl bg-[#2A1B14] text-[#F59E0B] flex items-center justify-center mx-auto">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h2 className="font-serif-brand text-2xl font-bold text-[#281B15]">
              Staff Management Console
            </h2>
            <p className="text-xs text-[#6B5C52] leading-relaxed">
              Sign in with your Google account to access CAThography operations. Access is strictly verified against Firestore role assignments (Administrator, Volunteer, and Moderator).
            </p>
          </div>
          <button
            onClick={loginWithGoogle}
            className="w-full py-3 px-4 bg-[#2A1B14] hover:bg-[#C45A2C] text-white text-sm font-semibold rounded-xl transition-colors flex items-center justify-center gap-2.5 shadow-sm"
          >
            <LogIn className="w-4 h-4 text-[#F59E0B]" />
            <span>Sign in with Google</span>
          </button>
          <button
            onClick={() => setActiveView('merch')}
            className="text-xs font-semibold text-[#7A6B62] hover:text-[#281B15] transition-colors"
          >
            ← Return to Sanctuary Merch Store
          </button>
        </div>
      </div>
    );
  }

  if (!isStaff) {
    return (
      <div className="py-20 bg-[#FAF7F2] min-h-screen flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-[#FFFDFB] rounded-2xl border border-[#E0D5CB] p-8 shadow-sm text-center space-y-6">
          <div className="w-14 h-14 rounded-2xl bg-[#FAF0E6] text-[#C45A2C] border border-[#EED7C5] flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h2 className="font-serif-brand text-2xl font-bold text-[#281B15]">
              Staff Role Required
            </h2>
            <p className="text-xs text-[#6B5C52] leading-relaxed">
              You are signed in as <strong className="text-[#281B15]">{currentUser.email}</strong> with community supporter access. Please ask the sanctuary administrator to assign your account a <strong>Volunteer</strong> or <strong>Moderator</strong> role.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              onClick={() => setActiveView('merch')}
              className="flex-1 py-2.5 px-4 bg-[#C45A2C] hover:bg-[#A9481E] text-white text-xs font-semibold rounded-lg transition-colors"
            >
              Back to Storefront
            </button>
            <button
              onClick={logout}
              className="flex-1 py-2.5 px-4 bg-[#F3ECE4] hover:bg-[#EAE1D7] text-[#281B15] text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const unassignedUsers = registeredUsers.filter(
    (u) =>
      u.email.toLowerCase() !== PRIMARY_ADMIN_EMAIL.toLowerCase() &&
      !staffRoles.some((sr) => sr.email.toLowerCase() === u.email.toLowerCase())
  );

  return (
    <div className="py-8 bg-[#FAF7F2] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Authenticated Google Account Identity Bar (Real RBAC — No Simulation) */}
        <div className="bg-[#FFFDFB] rounded-2xl border border-[#E0D5CB] p-5 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              {currentUser.avatarUrl ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  className="w-12 h-12 rounded-xl object-cover border border-[#E0D5CB]"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-12 h-12 rounded-xl bg-[#2A1B14] text-[#FAF7F2] flex items-center justify-center font-bold text-lg font-serif-brand">
                  {currentUser.name[0]}
                </div>
              )}
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-serif-brand text-xl font-bold text-[#281B15]">
                    {currentUser.name}
                  </h2>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                      currentUser.role === 'admin'
                        ? 'bg-[#2A1B14] text-white'
                        : currentUser.role === 'volunteer'
                        ? 'bg-[#D97706] text-white'
                        : 'bg-[#059669] text-white'
                    }`}
                  >
                    {currentUser.role}
                  </span>
                  {currentUser.isPrimaryAdmin && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-[#FAF0E6] text-[#C45A2C] border border-[#EED7C5]">
                      Primary Google Admin
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#7A6B62]">
                  {currentUser.title} · {currentUser.email}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {canManageTeam && (
                <button
                  onClick={() => setActiveTab('team')}
                  className="px-3.5 py-2 bg-[#FAF0E6] hover:bg-[#F4E1CE] text-[#C45A2C] border border-[#EED7C5] text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Manage Volunteers & Moderators</span>
                </button>
              )}
              <button
                onClick={logout}
                className="px-3.5 py-2 bg-[#F3ECE4] hover:bg-[#EAE1D7] text-[#4A3B32] text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>

          {/* Role Permission Scope Note & Firebase Sync Indicator */}
          <div className="p-3 bg-[#FAF7F2] rounded-xl border border-[#E8DFD8] text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[#5C4D43]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#C45A2C] shrink-0" />
              <span>
                <strong>Verified Permissions:</strong>{' '}
                {currentUser.role === 'admin' && 'Full Administrative Control (Assign Volunteers & Moderators, Merchandise Catalog, Pricing, Inquiries, Cat Milestones, Full Audit Log)'}
                {currentUser.role === 'volunteer' && 'Volunteer Coordinator Control (Update Cat Profiles, Milestones, Review Inquiries & Orders, Post Dispatches)'}
                {currentUser.role === 'moderator' && 'Community Moderator Control (Publish & Moderate Rescue Photo Dispatches, View Audit Log)'}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] font-mono font-medium text-[#059669] shrink-0">
              <Database className="w-3.5 h-3.5" />
              <span>Google Auth · Firestore Live</span>
            </div>
          </div>
        </div>

        {/* Dashboard Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-[#E8DFD8] scrollbar-none">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2.5 text-xs font-bold rounded-lg whitespace-nowrap transition-all flex items-center gap-2 ${
              activeTab === 'overview'
                ? 'bg-[#2A1B14] text-[#FAF7F2]'
                : 'bg-[#FFFDFB] text-[#5C4D43] hover:bg-[#F3ECE4]'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Overview & KPIs</span>
          </button>

          <button
            onClick={() => setActiveTab('inquiries')}
            className={`px-4 py-2.5 text-xs font-bold rounded-lg whitespace-nowrap transition-all flex items-center gap-2 ${
              activeTab === 'inquiries'
                ? 'bg-[#2A1B14] text-[#FAF7F2]'
                : 'bg-[#FFFDFB] text-[#5C4D43] hover:bg-[#F3ECE4]'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Merch & Sanctuary Inquiries</span>
            {canManageInquiries && pendingInquiriesCount > 0 && (
              <span className="bg-[#C45A2C] text-white text-[10px] px-1.5 py-0.2 rounded-full">
                {pendingInquiriesCount}
              </span>
            )}
            {!canManageInquiries && <Lock className="w-3 h-3 text-[#9C8E84]" />}
          </button>

          <button
            onClick={() => setActiveTab('cats')}
            className={`px-4 py-2.5 text-xs font-bold rounded-lg whitespace-nowrap transition-all flex items-center gap-2 ${
              activeTab === 'cats'
                ? 'bg-[#2A1B14] text-[#FAF7F2]'
                : 'bg-[#FFFDFB] text-[#5C4D43] hover:bg-[#F3ECE4]'
            }`}
          >
            <Heart className="w-3.5 h-3.5 text-[#C45A2C]" />
            <span>Rescue Cats & Timelines ({cats.length})</span>
            {!canManageCats && <Lock className="w-3 h-3 text-[#9C8E84]" />}
          </button>

          <button
            onClick={() => setActiveTab('merch')}
            className={`px-4 py-2.5 text-xs font-bold rounded-lg whitespace-nowrap transition-all flex items-center gap-2 ${
              activeTab === 'merch'
                ? 'bg-[#2A1B14] text-[#FAF7F2]'
                : 'bg-[#FFFDFB] text-[#5C4D43] hover:bg-[#F3ECE4]'
            }`}
          >
            <Shirt className="w-3.5 h-3.5" />
            <span>Merch Catalog ({merch.length})</span>
            {!canManageMerch && <Lock className="w-3 h-3 text-[#9C8E84]" />}
          </button>

          <button
            onClick={() => setActiveTab('social')}
            className={`px-4 py-2.5 text-xs font-bold rounded-lg whitespace-nowrap transition-all flex items-center gap-2 ${
              activeTab === 'social'
                ? 'bg-[#2A1B14] text-[#FAF7F2]'
                : 'bg-[#FFFDFB] text-[#5C4D43] hover:bg-[#F3ECE4]'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Dispatches & Feed</span>
          </button>

          {canManageTeam && (
            <button
              onClick={() => setActiveTab('team')}
              className={`px-4 py-2.5 text-xs font-bold rounded-lg whitespace-nowrap transition-all flex items-center gap-2 ${
                activeTab === 'team'
                  ? 'bg-[#2A1B14] text-[#FAF7F2]'
                  : 'bg-[#FFFDFB] text-[#5C4D43] hover:bg-[#F3ECE4]'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5 text-[#C45A2C]" />
              <span>Team & Roles ({staffRoles.length})</span>
            </button>
          )}

          <button
            onClick={() => setActiveTab('audit')}
            className={`px-4 py-2.5 text-xs font-bold rounded-lg whitespace-nowrap transition-all flex items-center gap-2 ${
              activeTab === 'audit'
                ? 'bg-[#2A1B14] text-[#FAF7F2]'
                : 'bg-[#FFFDFB] text-[#5C4D43] hover:bg-[#F3ECE4]'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#F59E0B]" />
            <span>Security Audit Log ({auditLogs.length})</span>
          </button>
        </div>

        {/* TAB 1: OVERVIEW & KPIS */}
        {activeTab === 'overview' && (
          <div className="space-y-8 animate-in fade-in">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="p-5 bg-[#FFFDFB] rounded-2xl border border-[#E0D5CB] shadow-xs space-y-2">
                <div className="flex items-center justify-between text-xs text-[#7A6B62]">
                  <span>Pending Inquiries</span>
                  <Users className="w-4 h-4 text-[#C45A2C]" />
                </div>
                <p className="font-serif-brand text-3xl font-bold text-[#281B15] tabular-nums">
                  {pendingInquiriesCount}
                </p>
                <p className="text-[11px] text-[#059669] font-medium">Require volunteer review</p>
              </div>

              <div className="p-5 bg-[#FFFDFB] rounded-2xl border border-[#E0D5CB] shadow-xs space-y-2">
                <div className="flex items-center justify-between text-xs text-[#7A6B62]">
                  <span>Sanctuary Medical Funds (PHP)</span>
                  <Heart className="w-4 h-4 text-[#C45A2C]" />
                </div>
                <p className="font-serif-brand text-3xl font-bold text-[#C45A2C] tabular-nums">
                  ₱{totalDonationsRaised.toLocaleString()}
                </p>
                <p className="text-[11px] text-[#7A6B62]">Direct from merch purchases (₱ PHP)</p>
              </div>

              <div className="p-5 bg-[#FFFDFB] rounded-2xl border border-[#E0D5CB] shadow-xs space-y-2">
                <div className="flex items-center justify-between text-xs text-[#7A6B62]">
                  <span>Rescue Cats in Care</span>
                  <Heart className="w-4 h-4 text-[#D97706]" />
                </div>
                <p className="font-serif-brand text-3xl font-bold text-[#281B15] tabular-nums">
                  {cats.length}
                </p>
                <p className="text-[11px] text-[#7A6B62]">Documented recovery timelines</p>
              </div>

              <div className="p-5 bg-[#FFFDFB] rounded-2xl border border-[#E0D5CB] shadow-xs space-y-2">
                <div className="flex items-center justify-between text-xs text-[#7A6B62]">
                  <span>Sanctuary Merchandise</span>
                  <Shirt className="w-4 h-4 text-[#281B15]" />
                </div>
                <p className="font-serif-brand text-3xl font-bold text-[#281B15] tabular-nums">
                  {merch.length}
                </p>
                <p className="text-[11px] text-[#7A6B62]">In store catalog</p>
              </div>
            </div>

            {/* Quick Actions & Recent Activity Split */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5 p-6 bg-[#FFFDFB] rounded-2xl border border-[#E0D5CB] space-y-4">
                <h3 className="font-serif-brand text-lg font-bold text-[#281B15]">
                  Staff Fast Actions
                </h3>
                <div className="space-y-2">
                  {canManageInquiries && (
                    <button
                      onClick={() => setActiveTab('inquiries')}
                      className="w-full p-3 bg-[#FAF7F2] hover:bg-[#F3ECE4] rounded-xl border border-[#E8DFD8] text-left text-xs font-semibold text-[#281B15] flex items-center justify-between transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-[#C45A2C]" />
                        <span>Review Pending Inquiries ({pendingInquiriesCount})</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#9C8E84]" />
                    </button>
                  )}

                  {canManageCats && (
                    <button
                      onClick={() => {
                        setActiveTab('cats');
                        setShowAddCatModal(true);
                      }}
                      className="w-full p-3 bg-[#FAF7F2] hover:bg-[#F3ECE4] rounded-xl border border-[#E8DFD8] text-left text-xs font-semibold text-[#281B15] flex items-center justify-between transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <Plus className="w-4 h-4 text-[#C45A2C]" />
                        <span>Create New Rescue Cat Profile</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#9C8E84]" />
                    </button>
                  )}

                  {canManageMerch && (
                    <button
                      onClick={() => {
                        setActiveTab('merch');
                        setShowAddMerchModal(true);
                      }}
                      className="w-full p-3 bg-[#FAF7F2] hover:bg-[#F3ECE4] rounded-xl border border-[#E8DFD8] text-left text-xs font-semibold text-[#281B15] flex items-center justify-between transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <Shirt className="w-4 h-4 text-[#281B15]" />
                        <span>Add New Sanctuary Merch Item</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#9C8E84]" />
                    </button>
                  )}

                  {canManageTeam && (
                    <button
                      onClick={() => setActiveTab('team')}
                      className="w-full p-3 bg-[#FAF7F2] hover:bg-[#F3ECE4] rounded-xl border border-[#E8DFD8] text-left text-xs font-semibold text-[#281B15] flex items-center justify-between transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <UserPlus className="w-4 h-4 text-[#C45A2C]" />
                        <span>Assign Volunteers & Moderators ({staffRoles.length})</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#9C8E84]" />
                    </button>
                  )}

                  {canManageSocial && (
                    <button
                      onClick={() => setActiveTab('social')}
                      className="w-full p-3 bg-[#FAF7F2] hover:bg-[#F3ECE4] rounded-xl border border-[#E8DFD8] text-left text-xs font-semibold text-[#281B15] flex items-center justify-between transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <MessageSquare className="w-4 h-4 text-[#059669]" />
                        <span>Moderate Rescue Photo Dispatches ({socialPosts.length})</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#9C8E84]" />
                    </button>
                  )}
                </div>
              </div>

              {/* Activity Stream */}
              <div className="lg:col-span-7 p-6 bg-[#FFFDFB] rounded-2xl border border-[#E0D5CB] space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif-brand text-lg font-bold text-[#281B15]">
                    Recent Firestore Audit Stream
                  </h3>
                  <button
                    onClick={() => setActiveTab('audit')}
                    className="text-xs font-semibold text-[#C45A2C] hover:underline"
                  >
                    View Full Audit Log →
                  </button>
                </div>

                <div className="space-y-3">
                  {auditLogs.slice(0, 5).map((log) => (
                    <div
                      key={log.id}
                      className="p-3 bg-[#FAF7F2] rounded-xl border border-[#E8DFD8] text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#281B15]">{log.userName}</span>
                        <span className="text-[10px] font-mono text-[#8C7D73]">
                          {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-[#5C4D43]">{log.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: MERCH & SANCTUARY INQUIRIES */}
        {activeTab === 'inquiries' && (
          <div className="space-y-6 animate-in fade-in">
            {!canManageInquiries ? (
              <div className="p-8 bg-[#FFFDFB] rounded-2xl border border-dashed border-[#D8CCC0] text-center space-y-4">
                <Lock className="w-8 h-8 text-[#A8988C] mx-auto" />
                <div className="space-y-1.5">
                  <h4 className="font-serif-brand text-lg font-bold text-[#281B15]">
                    Administrator or Volunteer Permissions Required
                  </h4>
                  <p className="text-xs text-[#7A6B62] max-w-md mx-auto">
                    Merch and sanctuary inquiries contain private supporter contact details and are restricted to Administrators and Volunteers.
                  </p>
                </div>
              </div>
            ) : (
              <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E8DFD8]">
              <div className="flex items-center gap-2 overflow-x-auto">
                {['All', 'New', 'Under Review', 'Approved', 'Contacted', 'Archived'].map((status) => (
                  <button
                    key={status}
                    onClick={() => setInquiryStatusFilter(status)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                      inquiryStatusFilter === status
                        ? 'bg-[#2A1B14] text-white'
                        : 'bg-[#FFFDFB] text-[#5C4D43] hover:bg-[#F3ECE4]'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>

              <span className="text-xs text-[#7A6B62]">
                Showing {filteredInquiries.length} inquiries
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredInquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="bg-[#FFFDFB] rounded-2xl border border-[#E0D5CB] p-5 shadow-xs flex flex-col justify-between space-y-4 hover:border-[#C45A2C] transition-all"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono text-[#7A6B62]">
                        {new Date(inq.submittedAt).toLocaleDateString()}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          inq.status === 'New'
                            ? 'bg-amber-100 text-amber-800'
                            : inq.status === 'Under Review'
                            ? 'bg-blue-100 text-blue-800'
                            : inq.status === 'Approved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-stone-100 text-stone-700'
                        }`}
                      >
                        {inq.status}
                      </span>
                    </div>

                    <h4 className="font-serif-brand text-lg font-bold text-[#281B15]">
                      {inq.applicantName}
                    </h4>

                    {inq.targetCatName && (
                      <p className="text-xs font-semibold text-[#C45A2C] flex items-center gap-1">
                        <Heart className="w-3.5 h-3.5 fill-[#C45A2C]" />
                        <span>Sponsored Cat: {inq.targetCatName}</span>
                      </p>
                    )}

                    <p className="text-xs text-[#7A6B62]">{inq.email} · {inq.phone || inq.addressOrCity}</p>

                    <p className="text-xs text-[#4A3B32] line-clamp-3 bg-[#FAF7F2] p-2.5 rounded-lg border border-[#E8DFD8]">
                      “{inq.message}”
                    </p>

                    {inq.internalNotes.length > 0 && (
                      <p className="text-[10px] text-[#059669] font-medium">
                        ✓ {inq.internalNotes.length} volunteer review note(s)
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-[#F0E8E0] flex items-center justify-between gap-2">
                    <button
                      onClick={() => setSelectedInquiryId(inq.id)}
                      className="flex-1 py-2 bg-[#FAF7F2] hover:bg-[#F3ECE4] text-[#281B15] text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#C45A2C]" />
                      <span>Review Details</span>
                    </button>

                    <select
                      value={inq.status}
                      onChange={(e) => updateInquiryStatus(inq.id, e.target.value as InquiryStatus)}
                      className="text-xs p-2 bg-[#FFFDFB] border border-[#E0D5CB] rounded-lg font-medium text-[#281B15] focus:outline-none"
                    >
                      <option value="New">New</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Approved">Approved</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Archived">Archived</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>

            {/* Modal: Full Inquiry Review */}
            {selectedInquiry && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
                <div className="bg-[#FAF7F2] rounded-2xl shadow-2xl border border-[#E0D5CB] w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6">
                  <div className="flex items-center justify-between border-b border-[#E8DFD8] pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-serif-brand text-2xl font-bold text-[#281B15]">
                          {selectedInquiry.applicantName}
                        </h3>
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#FAF0E6] text-[#C45A2C] font-semibold">
                          {selectedInquiry.status}
                        </span>
                      </div>
                      <p className="text-xs text-[#7A6B62]">
                        Submitted on {new Date(selectedInquiry.submittedAt).toLocaleString()}
                      </p>
                    </div>
                    <button
                      onClick={() => setSelectedInquiryId(null)}
                      className="p-1.5 text-[#7A6B62] hover:text-[#281B15] rounded-full"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div className="p-3 bg-[#FFFDFB] rounded-xl border border-[#E0D5CB] space-y-1.5">
                      <p className="font-bold text-[#281B15]">Contact & Location:</p>
                      <p className="text-[#5C4D43]">Email: {selectedInquiry.email}</p>
                      <p className="text-[#5C4D43]">Phone: {selectedInquiry.phone || 'Not provided'}</p>
                      <p className="text-[#5C4D43]">Location: {selectedInquiry.addressOrCity || 'Not provided'}</p>
                    </div>

                    {selectedInquiry.targetCatName && (
                      <div className="p-3 bg-[#FAF0E6] rounded-xl border border-[#EED7C5] space-y-1">
                        <p className="font-bold text-[#C45A2C]">Sanctuary Cat Sponsorship:</p>
                        <p className="text-[#281B15]">
                          Supporting resident cat <strong>{selectedInquiry.targetCatName}</strong>
                        </p>
                      </div>
                    )}

                    <div className="p-3 bg-[#FFFDFB] rounded-xl border border-[#E0D5CB] space-y-1">
                      <p className="font-bold text-[#281B15]">Supporter Message:</p>
                      <p className="text-[#4A3B32] leading-relaxed whitespace-pre-line">
                        {selectedInquiry.message}
                      </p>
                    </div>

                    {/* Internal Notes */}
                    <div className="p-4 bg-[#F5EFEB] rounded-xl border border-[#E0D5CB] space-y-3">
                      <p className="font-bold text-[#281B15]">Internal Volunteer Review Notes:</p>
                      {selectedInquiry.internalNotes.length === 0 ? (
                        <p className="text-stone-500 italic">No notes added yet.</p>
                      ) : (
                        <div className="space-y-1.5">
                          {selectedInquiry.internalNotes.map((note, idx) => (
                            <div key={idx} className="p-2 bg-[#FFFDFB] rounded border border-[#E8DFD8]">
                              {note}
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="flex gap-2 pt-1">
                        <input
                          type="text"
                          placeholder="Add internal volunteer note..."
                          value={newNoteText}
                          onChange={(e) => setNewNoteText(e.target.value)}
                          className="flex-1 px-3 py-1.5 text-xs bg-[#FFFDFB] border border-[#E0D5CB] rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (newNoteText.trim()) {
                              addInquiryNote(selectedInquiry.id, newNoteText);
                              setNewNoteText('');
                            }
                          }}
                          className="px-3 py-1.5 bg-[#C45A2C] text-white text-xs font-semibold rounded-lg"
                        >
                          Add Note
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#E8DFD8] flex flex-wrap gap-2">
                    <button
                      onClick={() => {
                        updateInquiryStatus(selectedInquiry.id, 'Under Review');
                        setSelectedInquiryId(null);
                      }}
                      className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg"
                    >
                      Mark Under Review
                    </button>
                    <button
                      onClick={() => {
                        updateInquiryStatus(selectedInquiry.id, 'Approved');
                        setSelectedInquiryId(null);
                      }}
                      className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg"
                    >
                      Approve Inquiry
                    </button>
                    <button
                      onClick={() => {
                        updateInquiryStatus(selectedInquiry.id, 'Contacted');
                        setSelectedInquiryId(null);
                      }}
                      className="px-3 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg"
                    >
                      Mark Contacted
                    </button>
                    <button
                      onClick={() => {
                        updateInquiryStatus(selectedInquiry.id, 'Archived');
                        setSelectedInquiryId(null);
                      }}
                      className="px-3 py-2 bg-stone-600 hover:bg-stone-700 text-white text-xs font-semibold rounded-lg"
                    >
                      Archive
                    </button>
                  </div>
                </div>
              </div>
            )}
              </>
            )}
          </div>
        )}

        {/* TAB 3: RESCUE CATS & TIMELINES */}
        {activeTab === 'cats' && (
          <div className="space-y-6 animate-in fade-in">
            {!canManageCats ? (
              <div className="p-8 bg-[#FFFDFB] rounded-2xl border border-dashed border-[#D8CCC0] text-center space-y-4">
                <Lock className="w-8 h-8 text-[#A8988C] mx-auto" />
                <div className="space-y-1.5">
                  <h4 className="font-serif-brand text-lg font-bold text-[#281B15]">
                    Administrator or Volunteer Permissions Required
                  </h4>
                  <p className="text-xs text-[#7A6B62] max-w-md mx-auto">
                    Only Administrators and Volunteers can create or update rescue cat medical profiles and recovery milestones in Firestore.
                  </p>
                </div>
              </div>
            ) : (
              <>
            <div className="flex items-center justify-between pb-4 border-b border-[#E8DFD8]">
              <div>
                <h3 className="font-serif-brand text-2xl font-bold text-[#281B15]">
                  Feline Companion & Sanctuary Profiles
                </h3>
                <p className="text-xs text-[#7A6B62]">
                  Manage medical transformations, milestones, and sanctuary care statuses synchronized with Firestore.
                </p>
              </div>

              <button
                onClick={() => setShowAddCatModal(true)}
                className="px-4 py-2.5 bg-[#C45A2C] hover:bg-[#A9481E] text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Add Rescue Cat Profile</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {cats.map((cat) => (
                <div
                  key={cat.id}
                  className="bg-[#FFFDFB] rounded-2xl border border-[#E0D5CB] p-6 shadow-xs space-y-4"
                >
                  <div className="flex gap-4">
                    <img
                      src={cat.afterPhotoUrl}
                      alt={cat.name}
                      className="w-24 h-24 object-cover rounded-xl bg-[#241913] shrink-0"
                      referrerPolicy="no-referrer"
                    />

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center justify-between">
                        <h4 className="font-serif-brand text-xl font-bold text-[#281B15]">
                          {cat.name}
                        </h4>
                        {isAdmin && (
                          <button
                            onClick={() => deleteCat(cat.id)}
                            className="text-[#9C8E84] hover:text-red-600 transition-colors p-1"
                            title="Delete profile (Admin only)"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <p className="text-xs text-[#7A6B62]">{cat.breed} · {cat.estimatedAge}</p>

                      <div className="pt-1 flex flex-wrap items-center gap-2">
                        <select
                          value={cat.status}
                          onChange={(e) => updateCat(cat.id, { status: e.target.value as RescueStatus })}
                          className="text-xs px-2.5 py-1 bg-[#FAF7F2] border border-[#E0D5CB] rounded-md font-semibold text-[#281B15]"
                        >
                          <option value="Sanctuary Resident">Sanctuary Resident</option>
                          <option value="Medical Recovery">Medical Recovery</option>
                          <option value="Quarantine & Intake">Quarantine & Intake</option>
                          <option value="Special Needs Care">Special Needs Care</option>
                        </select>

                        {inlineCatFundEdits[cat.id] !== undefined ? (
                          <div className="flex items-center gap-1">
                            <span className="text-[11px] font-mono font-bold text-[#C45A2C]">₱</span>
                            <input
                              type="number"
                              min="0"
                              step="50"
                              value={inlineCatFundEdits[cat.id]}
                              onChange={(e) =>
                                setInlineCatFundEdits((prev) => ({
                                  ...prev,
                                  [cat.id]: e.target.value,
                                }))
                              }
                              onKeyDown={async (e) => {
                                if (e.key === 'Enter') {
                                  const parsed = parseFloat(inlineCatFundEdits[cat.id]);
                                  if (!isNaN(parsed) && parsed >= 0) {
                                    await updateCat(cat.id, { sponsoredAmount: parsed });
                                  }
                                  setInlineCatFundEdits((prev) => {
                                    const next = { ...prev };
                                    delete next[cat.id];
                                    return next;
                                  });
                                }
                              }}
                              className="w-24 px-1.5 py-0.5 text-xs font-mono font-bold bg-[#FFFDFB] border border-[#C45A2C] rounded"
                              autoFocus
                            />
                            <button
                              type="button"
                              onClick={async () => {
                                const parsed = parseFloat(inlineCatFundEdits[cat.id]);
                                if (!isNaN(parsed) && parsed >= 0) {
                                  await updateCat(cat.id, { sponsoredAmount: parsed });
                                }
                                setInlineCatFundEdits((prev) => {
                                  const next = { ...prev };
                                  delete next[cat.id];
                                  return next;
                                });
                              }}
                              className="p-1 bg-emerald-700 text-white rounded hover:bg-emerald-800"
                              title="Save PHP Sponsored Amount"
                            >
                              <Check className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              setInlineCatFundEdits((prev) => ({
                                ...prev,
                                [cat.id]: String(cat.sponsoredAmount),
                              }))
                            }
                            className="text-xs font-mono font-semibold text-[#C45A2C] bg-[#FAF0E6] hover:bg-[#F3E2D2] px-2 py-1 rounded-md inline-flex items-center gap-1 transition-colors"
                            title="Click to edit sponsored medical fund in Philippine Peso (₱)"
                          >
                            <span>₱{cat.sponsoredAmount.toLocaleString()} funded</span>
                            <Edit className="w-2.5 h-2.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-[#5C4D43] leading-relaxed line-clamp-2">
                    {cat.story}
                  </p>

                  <div className="pt-3 border-t border-[#F0E8E0] space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#281B15]">
                        Documented Milestones ({cat.milestones.length})
                      </span>
                      <button
                        onClick={() => setMilestoneCatId(cat.id)}
                        className="text-xs font-semibold text-[#C45A2C] hover:underline flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Milestone</span>
                      </button>
                    </div>

                    <div className="space-y-1 max-h-32 overflow-y-auto">
                      {cat.milestones.map((m) => (
                        <div key={m.id} className="text-[11px] p-2 bg-[#FAF7F2] rounded border border-[#E8DFD8] flex justify-between">
                          <span className="font-medium text-[#281B15]">{m.title}</span>
                          <span className="font-mono text-[#7A6B62]">{m.date}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Modal: Add Cat Profile */}
            {showAddCatModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
                <div className="bg-[#FAF7F2] rounded-2xl shadow-2xl border border-[#E0D5CB] w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-[#E8DFD8] pb-3">
                    <h3 className="font-serif-brand text-xl font-bold text-[#281B15]">
                      Create Rescue Cat Companion Profile
                    </h3>
                    <button onClick={() => setShowAddCatModal(false)}>
                      <X className="w-5 h-5 text-[#7A6B62]" />
                    </button>
                  </div>

                  <form onSubmit={handleCreateCat} className="space-y-3 text-xs">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="font-semibold">Cat Name *</label>
                        <input
                          type="text"
                          required
                          value={newCatName}
                          onChange={(e) => setNewCatName(e.target.value)}
                          placeholder="e.g. Penelope"
                          className="w-full p-2 bg-[#FFFDFB] border border-[#E0D5CB] rounded"
                        />
                      </div>
                      <div>
                        <label className="font-semibold">Breed</label>
                        <input
                          type="text"
                          value={newCatBreed}
                          onChange={(e) => setNewCatBreed(e.target.value)}
                          placeholder="e.g. Calico / Tabby"
                          className="w-full p-2 bg-[#FFFDFB] border border-[#E0D5CB] rounded"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="font-semibold">Estimated Age</label>
                        <input
                          type="text"
                          value={newCatAge}
                          onChange={(e) => setNewCatAge(e.target.value)}
                          placeholder="e.g. 1 Year"
                          className="w-full p-2 bg-[#FFFDFB] border border-[#E0D5CB] rounded"
                        />
                      </div>
                      <div>
                        <label className="font-semibold">Gender</label>
                        <select
                          value={newCatGender}
                          onChange={(e) => setNewCatGender(e.target.value as 'Female' | 'Male')}
                          className="w-full p-2 bg-[#FFFDFB] border border-[#E0D5CB] rounded"
                        >
                          <option value="Female">Female</option>
                          <option value="Male">Male</option>
                        </select>
                      </div>
                      <div>
                        <label className="font-semibold">Status</label>
                        <select
                          value={newCatStatus}
                          onChange={(e) => setNewCatStatus(e.target.value as RescueStatus)}
                          className="w-full p-2 bg-[#FFFDFB] border border-[#E0D5CB] rounded"
                        >
                          <option value="Sanctuary Resident">Sanctuary Resident</option>
                          <option value="Medical Recovery">Medical Recovery</option>
                          <option value="Quarantine & Intake">Quarantine & Intake</option>
                          <option value="Special Needs Care">Special Needs Care</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="font-semibold">Rescue Circumstances & Location</label>
                      <input
                        type="text"
                        value={newCatLocation}
                        onChange={(e) => setNewCatLocation(e.target.value)}
                        placeholder="e.g. Rescued from city stormwater drain"
                        className="w-full p-2 bg-[#FFFDFB] border border-[#E0D5CB] rounded"
                      />
                    </div>

                    <div>
                      <label className="font-semibold">Rescue & Recovery Story</label>
                      <textarea
                        rows={3}
                        value={newCatStory}
                        onChange={(e) => setNewCatStory(e.target.value)}
                        placeholder="Describe the cat's background and behavioral personality..."
                        className="w-full p-2 bg-[#FFFDFB] border border-[#E0D5CB] rounded"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="font-semibold">Veterinary / Health Notes</label>
                        <input
                          type="text"
                          value={newCatMedical}
                          onChange={(e) => setNewCatMedical(e.target.value)}
                          placeholder="e.g. Spayed, vaccinated, negative blood panel"
                          className="w-full p-2 bg-[#FFFDFB] border border-[#E0D5CB] rounded"
                        />
                      </div>
                      <div>
                        <label className="font-semibold">Sponsored Medical Fund (PHP ₱)</label>
                        <div className="relative">
                          <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-mono font-bold text-[#7A6B62]">
                            ₱
                          </span>
                          <input
                            type="number"
                            min="0"
                            step="50"
                            value={newCatSponsoredAmount}
                            onChange={(e) => setNewCatSponsoredAmount(e.target.value)}
                            placeholder="15000"
                            className="w-full pl-6 pr-2 py-2 bg-[#FFFDFB] border border-[#E0D5CB] rounded font-mono"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="font-semibold">Before Photo URL (Intake)</label>
                        <input
                          type="url"
                          value={newCatBeforeUrl}
                          onChange={(e) => setNewCatBeforeUrl(e.target.value)}
                          placeholder="https://..."
                          className="w-full p-2 bg-[#FFFDFB] border border-[#E0D5CB] rounded"
                        />
                      </div>
                      <div>
                        <label className="font-semibold">After Photo URL (Healed)</label>
                        <input
                          type="url"
                          value={newCatAfterUrl}
                          onChange={(e) => setNewCatAfterUrl(e.target.value)}
                          placeholder="https://..."
                          className="w-full p-2 bg-[#FFFDFB] border border-[#E0D5CB] rounded"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 bg-[#C45A2C] text-white font-semibold rounded-lg mt-2"
                    >
                      Save Rescue Profile to Firestore
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* Modal: Add Milestone */}
            {milestoneCatId && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
                <div className="bg-[#FAF7F2] rounded-2xl shadow-2xl border border-[#E0D5CB] w-full max-w-md p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-[#E8DFD8] pb-3">
                    <h3 className="font-serif-brand text-lg font-bold text-[#281B15]">
                      Add Milestone Event
                    </h3>
                    <button onClick={() => setMilestoneCatId(null)}>
                      <X className="w-5 h-5 text-[#7A6B62]" />
                    </button>
                  </div>

                  <form onSubmit={handleAddMilestone} className="space-y-3 text-xs">
                    <div>
                      <label className="font-semibold">Milestone Title *</label>
                      <input
                        type="text"
                        required
                        value={milestoneTitle}
                        onChange={(e) => setMilestoneTitle(e.target.value)}
                        placeholder="e.g. Dental Surgery Complete"
                        className="w-full p-2 bg-[#FFFDFB] border border-[#E0D5CB] rounded"
                      />
                    </div>

                    <div>
                      <label className="font-semibold">Category</label>
                      <select
                        value={milestoneCategory}
                        onChange={(e) => setMilestoneCategory(e.target.value as any)}
                        className="w-full p-2 bg-[#FFFDFB] border border-[#E0D5CB] rounded"
                      >
                        <option value="medical">Medical / Surgery</option>
                        <option value="wellness">Sanctuary Wellness & Socialization</option>
                        <option value="milestone">Sanctuary Photo Update</option>
                        <option value="sanctuary">Cage-Free Cabin Graduation</option>
                      </select>
                    </div>

                    <div>
                      <label className="font-semibold">Description / Veterinary Notes</label>
                      <textarea
                        rows={3}
                        value={milestoneDesc}
                        onChange={(e) => setMilestoneDesc(e.target.value)}
                        placeholder="Details of the progress made..."
                        className="w-full p-2 bg-[#FFFDFB] border border-[#E0D5CB] rounded"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 bg-[#C45A2C] text-white font-semibold rounded-lg"
                    >
                      Record Milestone to Firestore
                    </button>
                  </form>
                </div>
              </div>
            )}
              </>
            )}
          </div>
        )}

        {/* TAB 4: MERCH CATALOG MAINTENANCE (LIST MODE - ADMIN ONLY) */}
        {activeTab === 'merch' && (
          <div className="space-y-5 animate-in fade-in">
            {!canManageMerch ? (
              <div className="p-8 bg-[#FFFDFB] rounded-2xl border border-dashed border-[#D8CCC0] text-center space-y-4">
                <Lock className="w-8 h-8 text-[#A8988C] mx-auto" />
                <div className="space-y-1.5">
                  <h4 className="font-serif-brand text-lg font-bold text-[#281B15]">
                    Administrator Permissions Required
                  </h4>
                  <p className="text-xs text-[#7A6B62] max-w-md mx-auto">
                    Only accounts assigned the Administrator role have permission to create, edit, and adjust sanctuary merchandise catalog pricing and stock in Firestore.
                  </p>
                </div>
              </div>
            ) : (
              <>
                {/* Header & Quick Inventory Metrics */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#E8DFD8]">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h3 className="font-serif-brand text-2xl font-bold text-[#281B15]">
                        Merchandise Catalog Maintenance
                      </h3>
                      <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-[#EFE9E1] text-[#5C4D43] tabular-nums">
                        {merch.length} SKUs · Base: PHP (₱)
                      </span>
                    </div>
                    <p className="text-xs text-[#7A6B62] mt-0.5">
                      High-density inventory list for rapid price updates, stock toggling, and SKU maintenance. All prices are inputted and maintained in Philippine Peso (₱ PHP).
                    </p>
                  </div>

                  {/* Compact Inventory Telemetry Strip + Add CTA */}
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-4 bg-[#FFFDFB] border border-[#E0D5CB] rounded-lg px-3.5 py-2 text-xs">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-600" />
                        <span className="text-[#7A6B62]">In Stock:</span>
                        <span className="font-mono font-bold text-[#281B15] tabular-nums">
                          {merch.filter((m) => m.inStock).length}
                        </span>
                      </div>
                      <div className="w-px h-3.5 bg-[#E8DFD8]" />
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-amber-600" />
                        <span className="text-[#7A6B62]">Out of Stock:</span>
                        <span className="font-mono font-bold text-[#281B15] tabular-nums">
                          {merch.filter((m) => !m.inStock).length}
                        </span>
                      </div>
                      <div className="w-px h-3.5 bg-[#E8DFD8] hidden sm:block" />
                      <div className="hidden sm:flex items-center gap-1.5">
                        <span className="text-[#7A6B62]">Avg Base (PHP):</span>
                        <span className="font-mono font-bold text-[#281B15] tabular-nums">
                          ₱
                          {merch.length > 0
                            ? Math.round(merch.reduce((acc, m) => acc + m.price, 0) / merch.length).toLocaleString()
                            : 0}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={openCreateMerchModal}
                      className="px-4 py-2.5 bg-[#C45A2C] hover:bg-[#A9481E] text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Merchandise SKU</span>
                    </button>
                  </div>
                </div>

                {/* Maintenance Filter & Search Control Bar */}
                <div className="bg-[#FFFDFB] p-3.5 rounded-xl border border-[#E0D5CB] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                  {/* Search Input */}
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-[#8C7D73] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={merchSearch}
                      onChange={(e) => setMerchSearch(e.target.value)}
                      placeholder="Filter by SKU, product title, material, or rescue impact..."
                      className="w-full pl-9 pr-8 py-2 bg-[#FAF7F2] border border-[#E0D5CB] rounded-lg text-xs text-[#281B15] placeholder-[#8C7D73] focus:outline-none focus:border-[#C45A2C]"
                    />
                    {merchSearch && (
                      <button
                        onClick={() => setMerchSearch('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8C7D73] hover:text-[#281B15]"
                        title="Clear search"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Category Dropdown & Stock Filter */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="flex items-center gap-1.5">
                      <Filter className="w-3.5 h-3.5 text-[#7A6B62]" />
                      <select
                        value={merchCategoryFilter}
                        onChange={(e) => setMerchCategoryFilter(e.target.value)}
                        className="py-2 px-3 bg-[#FAF7F2] border border-[#E0D5CB] rounded-lg text-xs font-medium text-[#281B15] focus:outline-none focus:border-[#C45A2C]"
                      >
                        <option value="All">All Categories ({merch.length})</option>
                        <option value="Apparel & Hoodies">Apparel & Hoodies</option>
                        <option value="Ceramics & Homeware">Ceramics & Homeware</option>
                        <option value="Totes & Bags">Totes & Bags</option>
                        <option value="Enamel Pins & Badges">Enamel Pins & Badges</option>
                        <option value="Stationery & Journals">Stationery & Journals</option>
                      </select>
                    </div>

                    <div className="flex items-center bg-[#FAF7F2] p-0.5 rounded-lg border border-[#E0D5CB]">
                      {(
                        [
                          { id: 'All', label: 'All Stock' },
                          { id: 'in_stock', label: 'In Stock' },
                          { id: 'out_of_stock', label: 'Out of Stock' },
                        ] as const
                      ).map((tab) => (
                        <button
                          key={tab.id}
                          onClick={() => setMerchStockFilter(tab.id)}
                          className={`px-2.5 py-1.5 text-[11px] font-semibold rounded-md transition-colors ${
                            merchStockFilter === tab.id
                              ? 'bg-[#2A1B14] text-white'
                              : 'text-[#6E5D53] hover:text-[#281B15]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* High-Density Maintenance Table / List */}
                <div className="bg-[#FFFDFB] rounded-xl border border-[#E0D5CB] shadow-xs overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-[#F5EFEB] border-b border-[#E0D5CB] text-[10px] font-bold uppercase tracking-wider text-[#6E5D53]">
                          <th className="py-3 pl-4 pr-3">SKU / Merchandise Item</th>
                          <th className="py-3 px-3">Category & Specs</th>
                          <th className="py-3 px-3">Variants (Sizes & Colors)</th>
                          <th className="py-3 px-3">Rescue Impact & Muse</th>
                          <th className="py-3 px-3">Base Price (PHP ₱) & Storefront</th>
                          <th className="py-3 px-3 text-center">Availability</th>
                          <th className="py-3 pl-3 pr-4 text-right">Maintenance</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EFE8E0] text-xs">
                        {filteredMerch.length === 0 ? (
                          <tr>
                            <td colSpan={7} className="py-12 text-center text-[#7A6B62]">
                              <div className="space-y-2">
                                <p className="font-semibold text-[#281B15]">No merchandise items match your filter criteria.</p>
                                <button
                                  onClick={() => {
                                    setMerchSearch('');
                                    setMerchCategoryFilter('All');
                                    setMerchStockFilter('All');
                                  }}
                                  className="text-xs text-[#C45A2C] hover:underline font-semibold"
                                >
                                  Reset all filters
                                </button>
                              </div>
                            </td>
                          </tr>
                        ) : (
                          filteredMerch.map((item) => {
                            const linkedCat = cats.find((c) => c.id === item.featuredCatId);
                            const isInlineEditingPrice = inlinePriceEdits[item.id] !== undefined;
                            const isConfirmingDelete = confirmDeleteMerchId === item.id;

                            return (
                              <tr
                                key={item.id}
                                className={`group transition-colors ${
                                  item.inStock
                                    ? 'hover:bg-[#FAF7F2]/90'
                                    : 'bg-[#F9F5F1]/60 opacity-80 hover:opacity-100'
                                }`}
                              >
                                {/* Col 1: Compact Micro-Avatar + Title + SKU */}
                                <td className="py-3 pl-4 pr-3 align-middle">
                                  <div className="flex items-center gap-3 min-w-[210px]">
                                    <img
                                      src={item.imageUrl}
                                      alt={item.title}
                                      className="w-9 h-9 rounded-lg object-cover bg-[#241913] border border-[#E0D5CB] shrink-0"
                                      referrerPolicy="no-referrer"
                                    />
                                    <div className="min-w-0">
                                      <div className="flex items-center gap-1.5">
                                        <button
                                          onClick={() => openEditMerchModal(item)}
                                          className="font-semibold text-[#281B15] hover:text-[#C45A2C] transition-colors truncate text-left"
                                          title="Click to edit item details"
                                        >
                                          {item.title}
                                        </button>
                                        {item.badge && (
                                          <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#EFE9E1] text-[#9A3412] shrink-0">
                                            {item.badge}
                                          </span>
                                        )}
                                      </div>
                                      <div className="flex items-center gap-2 text-[10px] text-[#8C7D73] font-mono mt-0.5">
                                        <span>SKU: {item.id.toUpperCase()}</span>
                                      </div>
                                    </div>
                                  </div>
                                </td>

                                {/* Col 2: Category & Material */}
                                <td className="py-3 px-3 align-middle">
                                  <div className="min-w-[140px]">
                                    <div className="font-medium text-[#281B15]">{item.category}</div>
                                    <div className="text-[11px] text-[#7A6B62] truncate max-w-[180px]" title={item.material}>
                                      {item.material}
                                    </div>
                                  </div>
                                </td>

                                {/* Col 3: Sizes & Color Swatches */}
                                <td className="py-3 px-3 align-middle">
                                  <div className="space-y-1 min-w-[130px]">
                                    <div className="text-[11px] font-mono text-[#281B15]">
                                      {item.sizes.join(' · ')}
                                    </div>
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      {item.colors.map((c, idx) => (
                                        <span
                                          key={idx}
                                          className="inline-flex items-center gap-1 text-[10px] text-[#6E5D53]"
                                          title={c.name}
                                        >
                                          <span
                                            className="w-2.5 h-2.5 rounded-full border border-[#C8B9AC] shrink-0"
                                            style={{ backgroundColor: c.hex }}
                                          />
                                          <span className="truncate max-w-[70px]">{c.name}</span>
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                </td>

                                {/* Col 4: Rescue Impact & Linked Cat */}
                                <td className="py-3 px-3 align-middle">
                                  <div className="max-w-[200px] space-y-0.5">
                                    <div className="text-[11px] text-[#4E5E48] font-medium line-clamp-1" title={item.rescueImpact}>
                                      {item.rescueImpact}
                                    </div>
                                    {linkedCat ? (
                                      <div className="text-[10px] text-[#7A6B62] flex items-center gap-1">
                                        <Heart className="w-3 h-3 text-[#C45A2C] shrink-0" />
                                        <span>Muse: {linkedCat.name}</span>
                                      </div>
                                    ) : (
                                      <div className="text-[10px] text-[#A8988C]">General Sanctuary Fund</div>
                                    )}
                                  </div>
                                </td>

                                {/* Col 5: Quick Inline Base PHP Price + Converted Display */}
                                <td className="py-3 px-3 align-middle">
                                  <div className="min-w-[145px]">
                                    {isInlineEditingPrice ? (
                                      <div className="flex items-center gap-1">
                                        <span className="text-[11px] font-mono font-bold text-[#C45A2C]">₱</span>
                                        <input
                                          type="number"
                                          step="1"
                                          min="1"
                                          value={inlinePriceEdits[item.id]}
                                          onChange={(e) =>
                                            setInlinePriceEdits((prev) => ({
                                              ...prev,
                                              [item.id]: e.target.value,
                                            }))
                                          }
                                          onKeyDown={(e) => {
                                            if (e.key === 'Enter') handleInlinePriceSave(item);
                                            if (e.key === 'Escape') {
                                              setInlinePriceEdits((prev) => {
                                                const next = { ...prev };
                                                delete next[item.id];
                                                return next;
                                              });
                                            }
                                          }}
                                          className="w-20 px-1.5 py-1 text-xs font-mono font-bold bg-[#FFFDFB] border border-[#C45A2C] rounded focus:outline-none tabular-nums"
                                          autoFocus
                                        />
                                        <button
                                          onClick={() => handleInlinePriceSave(item)}
                                          className="p-1 bg-emerald-700 text-white rounded hover:bg-emerald-800"
                                          title="Save PHP Price"
                                        >
                                          <Check className="w-3 h-3" />
                                        </button>
                                        <button
                                          onClick={() =>
                                            setInlinePriceEdits((prev) => {
                                              const next = { ...prev };
                                              delete next[item.id];
                                              return next;
                                            })
                                          }
                                          className="p-1 bg-[#E8DFD8] text-[#5C4D43] rounded hover:bg-[#D8CCC0]"
                                          title="Cancel"
                                        >
                                          <X className="w-3 h-3" />
                                        </button>
                                      </div>
                                    ) : (
                                      <div className="flex items-center gap-1.5">
                                        <button
                                          onClick={() =>
                                            setInlinePriceEdits((prev) => ({
                                              ...prev,
                                              [item.id]: String(item.price),
                                            }))
                                          }
                                          className="font-mono font-bold text-xs text-[#281B15] hover:text-[#C45A2C] px-1.5 py-0.5 rounded hover:bg-[#F3ECE4] transition-colors flex items-center gap-1 tabular-nums"
                                          title="Click to quick-edit base Philippine Peso (₱ PHP) price"
                                        >
                                          <span>
                                            ₱{item.price.toLocaleString('en-PH', {
                                              minimumFractionDigits: 2,
                                              maximumFractionDigits: 2,
                                            })}
                                          </span>
                                          <Edit className="w-2.5 h-2.5 opacity-50 group-hover:opacity-100" />
                                        </button>
                                      </div>
                                    )}
                                    <div className="text-[10px] font-mono text-[#7A6B62] pl-1.5 tabular-nums">
                                      Buyer ({currentCurrency}): {formatCurrency(item.price)}
                                    </div>
                                  </div>
                                </td>

                                {/* Col 6: One-Click Stock Toggle */}
                                <td className="py-3 px-3 align-middle text-center">
                                  <button
                                    onClick={() => updateMerch(item.id, { inStock: !item.inStock })}
                                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                                      item.inStock
                                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                                        : 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'
                                    }`}
                                    title="Click to toggle stock status in Firestore"
                                  >
                                    <span
                                      className={`w-1.5 h-1.5 rounded-full ${
                                        item.inStock ? 'bg-emerald-600' : 'bg-amber-600'
                                      }`}
                                    />
                                    <span>{item.inStock ? 'In Stock' : 'Out of Stock'}</span>
                                  </button>
                                </td>

                                {/* Col 7: Maintenance Actions (Edit, Duplicate, Delete) */}
                                <td className="py-3 pl-3 pr-4 align-middle text-right">
                                  {isConfirmingDelete ? (
                                    <div className="inline-flex items-center gap-1 bg-red-50 border border-red-200 px-2 py-1 rounded-lg">
                                      <span className="text-[10px] font-semibold text-red-800 mr-1">Delete SKU?</span>
                                      <button
                                        onClick={async () => {
                                          await deleteMerch(item.id);
                                          setConfirmDeleteMerchId(null);
                                        }}
                                        className="px-2 py-0.5 bg-red-600 hover:bg-red-700 text-white text-[10px] font-bold rounded"
                                      >
                                        Yes
                                      </button>
                                      <button
                                        onClick={() => setConfirmDeleteMerchId(null)}
                                        className="px-2 py-0.5 bg-white text-[#5C4D43] hover:bg-gray-100 text-[10px] font-semibold rounded border border-[#E0D5CB]"
                                      >
                                        No
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="inline-flex items-center justify-end gap-1">
                                      <button
                                        onClick={() => openEditMerchModal(item)}
                                        className="px-2.5 py-1.5 text-[11px] font-semibold text-[#281B15] bg-[#F5EFEB] hover:bg-[#EAE0D5] rounded-md transition-colors inline-flex items-center gap-1"
                                        title="Edit full product specification"
                                      >
                                        <Edit className="w-3 h-3" />
                                        <span>Edit</span>
                                      </button>
                                      <button
                                        onClick={() => handleDuplicateMerch(item)}
                                        className="px-2 py-1.5 text-[11px] font-medium text-[#5C4D43] hover:text-[#281B15] hover:bg-[#F5EFEB] rounded-md transition-colors"
                                        title="Duplicate SKU"
                                      >
                                        Clone
                                      </button>
                                      <button
                                        onClick={() => setConfirmDeleteMerchId(item.id)}
                                        className="p-1.5 text-[#8C7D73] hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                                        title="Delete SKU"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  )}
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Table Footer Summary */}
                  <div className="bg-[#FAF7F2] px-4 py-2.5 border-t border-[#E0D5CB] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-[#7A6B62]">
                    <span>
                      Showing <strong className="text-[#281B15] font-mono">{filteredMerch.length}</strong> of{' '}
                      <strong className="text-[#281B15] font-mono">{merch.length}</strong> merchandise SKUs
                    </span>
                    <span>
                      Tip: All maintenance prices are in Philippine Peso (₱ PHP). Click any ₱ price to edit inline, or click the availability badge to toggle stock status.
                    </span>
                  </div>
                </div>

                {/* Modal: Add or Edit Merch SKU */}
                {showAddMerchModal && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
                    <div className="bg-[#FAF7F2] rounded-2xl shadow-2xl border border-[#E0D5CB] w-full max-w-xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
                      <div className="flex items-center justify-between border-b border-[#E8DFD8] pb-3">
                        <div>
                          <h3 className="font-serif-brand text-xl font-bold text-[#281B15]">
                            {editingMerchId ? 'Edit Merchandise SKU' : 'Add New Sanctuary Merch SKU'}
                          </h3>
                          {editingMerchId && (
                            <p className="text-[11px] font-mono text-[#7A6B62]">
                              SKU ID: {editingMerchId.toUpperCase()}
                            </p>
                          )}
                        </div>
                        <button
                          onClick={() => {
                            setShowAddMerchModal(false);
                            setEditingMerchId(null);
                          }}
                          className="p-1 rounded-lg hover:bg-[#EAE0D5]"
                        >
                          <X className="w-5 h-5 text-[#7A6B62]" />
                        </button>
                      </div>

                      <form onSubmit={handleCreateMerch} className="space-y-3.5 text-xs">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div className="sm:col-span-2">
                            <label className="font-semibold block mb-1 text-[#281B15]">Product Title *</label>
                            <input
                              type="text"
                              required
                              value={newMerchTitle}
                              onChange={(e) => setNewMerchTitle(e.target.value)}
                              placeholder="e.g. Sanctuary Embroidered Crewneck"
                              className="w-full p-2 bg-[#FFFDFB] border border-[#E0D5CB] rounded-lg"
                            />
                          </div>
                          <div>
                            <label className="font-semibold block mb-1 text-[#281B15]">Optional Highlight Badge</label>
                            <input
                              type="text"
                              value={newMerchBadge}
                              onChange={(e) => setNewMerchBadge(e.target.value)}
                              placeholder="e.g. Best Seller"
                              className="w-full p-2 bg-[#FFFDFB] border border-[#E0D5CB] rounded-lg"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label className="font-semibold block mb-1 text-[#281B15]">Category</label>
                            <select
                              value={newMerchCategory}
                              onChange={(e) => setNewMerchCategory(e.target.value as MerchCategory)}
                              className="w-full p-2 bg-[#FFFDFB] border border-[#E0D5CB] rounded-lg"
                            >
                              <option value="Apparel & Hoodies">Apparel & Hoodies</option>
                              <option value="Ceramics & Homeware">Ceramics & Homeware</option>
                              <option value="Totes & Bags">Totes & Bags</option>
                              <option value="Enamel Pins & Badges">Enamel Pins & Badges</option>
                              <option value="Stationery & Journals">Stationery & Journals</option>
                            </select>
                          </div>
                          <div>
                            <label className="font-semibold block mb-1 text-[#281B15]">Base Price (PHP ₱) *</label>
                            <div className="relative">
                              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-mono font-bold text-[#7A6B62]">
                                ₱
                              </span>
                              <input
                                type="number"
                                step="1"
                                min="1"
                                required
                                value={newMerchPrice}
                                onChange={(e) => setNewMerchPrice(e.target.value)}
                                placeholder="1450"
                                className="w-full pl-6 pr-2 py-2 bg-[#FFFDFB] border border-[#E0D5CB] rounded-lg font-mono"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="font-semibold block mb-1 text-[#281B15]">Inventory Status</label>
                            <select
                              value={newMerchInStock ? 'in_stock' : 'out_of_stock'}
                              onChange={(e) => setNewMerchInStock(e.target.value === 'in_stock')}
                              className="w-full p-2 bg-[#FFFDFB] border border-[#E0D5CB] rounded-lg font-semibold"
                            >
                              <option value="in_stock">In Stock (Active)</option>
                              <option value="out_of_stock">Out of Stock (Paused)</option>
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="font-semibold block mb-1 text-[#281B15]">Material Specification</label>
                            <input
                              type="text"
                              value={newMerchMaterial}
                              onChange={(e) => setNewMerchMaterial(e.target.value)}
                              placeholder="e.g. 100% GOTS Organic Cotton"
                              className="w-full p-2 bg-[#FFFDFB] border border-[#E0D5CB] rounded-lg"
                            />
                          </div>
                          <div>
                            <label className="font-semibold block mb-1 text-[#281B15]">Direct Rescue Impact (PHP ₱)</label>
                            <input
                              type="text"
                              value={newMerchImpact}
                              onChange={(e) => setNewMerchImpact(e.target.value)}
                              placeholder="e.g. ₱500 funds feline vaccinations"
                              className="w-full p-2 bg-[#FFFDFB] border border-[#E0D5CB] rounded-lg"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="font-semibold block mb-1 text-[#281B15]">
                              Available Sizes (comma-separated)
                            </label>
                            <input
                              type="text"
                              value={newMerchSizes}
                              onChange={(e) => setNewMerchSizes(e.target.value)}
                              placeholder="S, M, L, XL"
                              className="w-full p-2 bg-[#FFFDFB] border border-[#E0D5CB] rounded-lg font-mono"
                            />
                          </div>
                          <div>
                            <label className="font-semibold block mb-1 text-[#281B15]">
                              Colors (comma-separated)
                            </label>
                            <input
                              type="text"
                              value={newMerchColors}
                              onChange={(e) => setNewMerchColors(e.target.value)}
                              placeholder="Cream, Charcoal, Sage"
                              className="w-full p-2 bg-[#FFFDFB] border border-[#E0D5CB] rounded-lg"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="font-semibold block mb-1 text-[#281B15]">Featured Rescue Cat Muse</label>
                            <select
                              value={newMerchFeaturedCatId}
                              onChange={(e) => setNewMerchFeaturedCatId(e.target.value)}
                              className="w-full p-2 bg-[#FFFDFB] border border-[#E0D5CB] rounded-lg"
                            >
                              <option value="">General Sanctuary Medical Fund</option>
                              {cats.map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.name} ({c.breed})
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="font-semibold block mb-1 text-[#281B15]">Product Image URL</label>
                            <input
                              type="url"
                              value={newMerchImageUrl}
                              onChange={(e) => setNewMerchImageUrl(e.target.value)}
                              placeholder="https://images.unsplash.com/..."
                              className="w-full p-2 bg-[#FFFDFB] border border-[#E0D5CB] rounded-lg"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="font-semibold block mb-1 text-[#281B15]">Product Description</label>
                          <textarea
                            rows={2}
                            value={newMerchDescription}
                            onChange={(e) => setNewMerchDescription(e.target.value)}
                            placeholder="Describe materials, fit, and craftsmanship..."
                            className="w-full p-2 bg-[#FFFDFB] border border-[#E0D5CB] rounded-lg"
                          />
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E8DFD8]">
                          <button
                            type="button"
                            onClick={() => {
                              setShowAddMerchModal(false);
                              setEditingMerchId(null);
                            }}
                            className="px-4 py-2 bg-[#EAE0D5] hover:bg-[#DDD1C4] text-[#281B15] font-semibold rounded-lg transition-colors"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="px-5 py-2 bg-[#C45A2C] hover:bg-[#A9481E] text-white font-semibold rounded-lg transition-colors"
                          >
                            {editingMerchId ? 'Update SKU in Firestore' : 'Save New SKU to Firestore'}
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* TAB 5: SOCIAL DISPATCHES & BLOG */}
        {activeTab === 'social' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex items-center justify-between pb-4 border-b border-[#E8DFD8]">
              <div>
                <h3 className="font-serif-brand text-2xl font-bold text-[#281B15]">
                  Rescue Photo Diary & Daily Dispatches
                </h3>
                <p className="text-xs text-[#7A6B62]">
                  Share everyday photo moments and milestones of rescued cats with sanctuary supporters.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {socialPosts.map((post) => (
                <div
                  key={post.id}
                  className="p-4 bg-[#FFFDFB] rounded-2xl border border-[#E0D5CB] shadow-xs flex flex-col sm:flex-row gap-4 items-start"
                >
                  <img
                    src={post.imageUrl}
                    alt=""
                    className="w-28 h-28 object-cover rounded-xl bg-[#241913] shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-[#281B15]">
                        {post.author} ({post.handle})
                      </p>
                      <span className="text-[10px] text-[#7A6B62]">{post.date}</span>
                    </div>
                    <p className="text-xs text-[#4A3B32] line-clamp-3 leading-relaxed">
                      {post.caption}
                    </p>
                    <div className="pt-2 text-xs text-[#7A6B62] flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <span>❤️ {post.likes} likes</span>
                        <span>💬 {post.commentsCount} comments</span>
                      </div>
                      {canManageSocial && (
                        <button
                          onClick={() => deleteSocialPost(post.id)}
                          className="text-xs font-semibold text-red-600 hover:text-red-800 inline-flex items-center gap-1"
                          title="Delete Dispatch"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: TEAM & ROLE MANAGEMENT (ADMIN ONLY — ASSIGN VOLUNTEERS & MODERATORS) */}
        {activeTab === 'team' && canManageTeam && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E8DFD8]">
              <div>
                <h3 className="font-serif-brand text-2xl font-bold text-[#281B15]">
                  Team & Role Assignments
                </h3>
                <p className="text-xs text-[#7A6B62]">
                  Assign Google accounts as Volunteers, Moderators, or Administrators. Permissions are enforced live by Firestore Security Rules.
                </p>
              </div>
              <div className="text-xs font-mono text-[#5C4D43] bg-[#F3ECE4] px-3 py-1.5 rounded-lg border border-[#E0D5CB]">
                Primary Admin: <strong>{PRIMARY_ADMIN_EMAIL}</strong>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: Assign Role by Google Email Form */}
              <div className="lg:col-span-5 bg-[#FFFDFB] rounded-2xl border border-[#E0D5CB] p-5 shadow-xs space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-[#F0E8E0]">
                  <UserPlus className="w-4 h-4 text-[#C45A2C]" />
                  <h4 className="font-serif-brand text-lg font-bold text-[#281B15]">
                    Assign Volunteer or Moderator
                  </h4>
                </div>

                <form onSubmit={handleAssignRoleSubmit} className="space-y-3.5 text-xs">
                  <div>
                    <label className="font-semibold text-[#281B15] block mb-1">
                      Google Account Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={assignEmail}
                      onChange={(e) => setAssignEmail(e.target.value)}
                      placeholder="name@gmail.com"
                      className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E0D5CB] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#C45A2C]"
                    />
                    <p className="text-[11px] text-[#8C7D73] mt-1">
                      You can pre-assign any Google email—their role activates automatically as soon as they sign in.
                    </p>
                  </div>

                  <div>
                    <label className="font-semibold text-[#281B15] block mb-1">
                      Assigned Role *
                    </label>
                    <select
                      value={assignRole}
                      onChange={(e) => setAssignRole(e.target.value as StaffRole)}
                      className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E0D5CB] rounded-lg font-semibold focus:outline-none focus:ring-1 focus:ring-[#C45A2C]"
                    >
                      <option value="volunteer">Volunteer — Manage Rescue Cats, Milestones, Inquiries & Orders</option>
                      <option value="moderator">Moderator — Publish & Moderate Social Dispatches & Feed</option>
                      <option value="admin">Admin — Full Control (Merch, Team Roles, Everything)</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold text-[#281B15] block mb-1">
                        Display Name (optional)
                      </label>
                      <input
                        type="text"
                        value={assignDisplayName}
                        onChange={(e) => setAssignDisplayName(e.target.value)}
                        placeholder="e.g. Alex Reyes"
                        className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E0D5CB] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-[#281B15] block mb-1">
                        Role Title (optional)
                      </label>
                      <input
                        type="text"
                        value={assignTitle}
                        onChange={(e) => setAssignTitle(e.target.value)}
                        placeholder="e.g. Sanctuary Care Volunteer"
                        className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E0D5CB] rounded-lg"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isAssigningRole}
                    className="w-full py-2.5 bg-[#C45A2C] hover:bg-[#A9481E] disabled:opacity-60 text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>{isAssigningRole ? 'Saving to Firestore...' : 'Save Role Assignment'}</span>
                  </button>
                </form>

                {/* Role Capabilities Reference */}
                <div className="pt-3 border-t border-[#F0E8E0] space-y-1.5 text-[11px] text-[#6B5C52]">
                  <p className="font-bold text-[#281B15] uppercase tracking-wider text-[10px]">Permission Breakdown</p>
                  <p><strong className="text-[#D97706]">Volunteer:</strong> Create/update rescue cats & milestones, manage inquiries & orders, post dispatches.</p>
                  <p><strong className="text-[#059669]">Moderator:</strong> Publish & moderate social dispatches and review security audit logs.</p>
                  <p><strong className="text-[#281B15]">Admin:</strong> Full access including merch catalog pricing/stock and team role assignment.</p>
                </div>
              </div>

              {/* Right: Current Staff Directory + Signed-In Community Accounts */}
              <div className="lg:col-span-7 space-y-6">
                {/* Active Staff Table */}
                <div className="bg-[#FFFDFB] rounded-2xl border border-[#E0D5CB] shadow-xs overflow-hidden">
                  <div className="px-5 py-3.5 bg-[#F5EFEB] border-b border-[#E8DFD8] flex items-center justify-between">
                    <h4 className="text-xs font-bold text-[#281B15] uppercase tracking-wider">
                      Assigned Staff & Administrators ({staffRoles.length})
                    </h4>
                  </div>

                  <div className="divide-y divide-[#F0E8E0]">
                    {staffRoles.length === 0 ? (
                      <p className="p-6 text-xs text-center text-[#7A6B62]">
                        No staff roles assigned yet.
                      </p>
                    ) : (
                      staffRoles.map((member) => {
                        const isOwner = member.email.toLowerCase() === PRIMARY_ADMIN_EMAIL.toLowerCase();
                        return (
                          <div
                            key={member.email}
                            className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FAF7F2] transition-colors"
                          >
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="text-sm font-bold text-[#281B15] truncate">{member.displayName}</p>
                                <span
                                  className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${
                                    member.role === 'admin'
                                      ? 'bg-[#2A1B14] text-white'
                                      : member.role === 'volunteer'
                                      ? 'bg-[#D97706] text-white'
                                      : 'bg-[#059669] text-white'
                                  }`}
                                >
                                  {member.role}
                                </span>
                                {isOwner && (
                                  <span className="text-[9px] px-1.5 py-0.5 rounded font-semibold bg-[#FAF0E6] text-[#C45A2C] border border-[#EED7C5]">
                                    Primary Owner
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-[#5C4D43] font-mono truncate">{member.email}</p>
                              <p className="text-[11px] text-[#8C7D73]">
                                {member.title} · Assigned by {member.assignedBy}
                              </p>
                            </div>

                            {!isOwner && (
                              <div className="flex items-center gap-2 shrink-0">
                                <select
                                  value={member.role}
                                  onChange={(e) =>
                                    assignStaffRole(
                                      member.email,
                                      e.target.value as StaffRole,
                                      member.displayName,
                                      member.title
                                    )
                                  }
                                  aria-label={`Change role for ${member.email}`}
                                  className="px-2.5 py-1.5 text-xs font-semibold bg-[#FAF7F2] border border-[#E0D5CB] rounded-lg text-[#281B15]"
                                >
                                  <option value="volunteer">Volunteer</option>
                                  <option value="moderator">Moderator</option>
                                  <option value="admin">Admin</option>
                                </select>
                                <button
                                  onClick={() => removeStaffRole(member.email)}
                                  className="px-2.5 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-colors flex items-center gap-1"
                                  title="Revoke staff role"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Revoke</span>
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Signed-In Users Directory (Quick Promote to Volunteer / Moderator) */}
                <div className="bg-[#FFFDFB] rounded-2xl border border-[#E0D5CB] shadow-xs overflow-hidden">
                  <div className="px-5 py-3.5 bg-[#F5EFEB] border-b border-[#E8DFD8] flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-[#281B15] uppercase tracking-wider">
                        Recent Signed-In Google Users ({unassignedUsers.length})
                      </h4>
                      <p className="text-[11px] text-[#7A6B62]">
                        Quickly promote any signed-in supporter to Volunteer or Moderator.
                      </p>
                    </div>
                  </div>

                  <div className="divide-y divide-[#F0E8E0]">
                    {unassignedUsers.length === 0 ? (
                      <p className="p-5 text-xs text-center text-[#7A6B62]">
                        No unassigned Google accounts have signed in yet. You can still assign any Google email directly using the form on the left.
                      </p>
                    ) : (
                      unassignedUsers.map((u) => (
                        <div
                          key={u.uid}
                          className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {u.photoURL ? (
                              <img
                                src={u.photoURL}
                                alt={u.displayName}
                                className="w-9 h-9 rounded-full object-cover border border-[#E0D5CB]"
                                referrerPolicy="no-referrer"
                              />
                            ) : (
                              <div className="w-9 h-9 rounded-full bg-[#EAE1D7] text-[#281B15] flex items-center justify-center font-bold text-xs">
                                {u.displayName[0]}
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-[#281B15] truncate">{u.displayName}</p>
                              <p className="text-[11px] font-mono text-[#7A6B62] truncate">{u.email}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              onClick={() => assignStaffRole(u.email, 'volunteer', u.displayName)}
                              className="px-2.5 py-1.5 text-xs font-semibold bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg transition-colors"
                            >
                              + Volunteer
                            </button>
                            <button
                              onClick={() => assignStaffRole(u.email, 'moderator', u.displayName)}
                              className="px-2.5 py-1.5 text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-lg transition-colors"
                            >
                              + Moderator
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: SECURITY AUDIT LOG */}
        {activeTab === 'audit' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E8DFD8]">
              <div>
                <h3 className="font-serif-brand text-2xl font-bold text-[#281B15]">
                  Firestore Security & Accountability Log
                </h3>
                <p className="text-xs text-[#7A6B62]">
                  Immutable ledger tracking all staff status changes, cat profile updates, and recorded financial transactions.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Filter logs by keyword..."
                  value={auditSearch}
                  onChange={(e) => setAuditSearch(e.target.value)}
                  className="px-3 py-1.5 text-xs bg-[#FFFDFB] border border-[#E0D5CB] rounded-lg"
                />

                <select
                  value={auditRoleFilter}
                  onChange={(e) => setAuditRoleFilter(e.target.value)}
                  className="px-3 py-1.5 text-xs bg-[#FFFDFB] border border-[#E0D5CB] rounded-lg"
                >
                  <option value="All">All Roles</option>
                  <option value="admin">Admin</option>
                  <option value="volunteer">Volunteer</option>
                  <option value="moderator">Moderator</option>
                </select>
              </div>
            </div>

            <div className="bg-[#FFFDFB] rounded-2xl border border-[#E0D5CB] shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F5EFEB] border-b border-[#E8DFD8] text-[#5C4D43] font-semibold">
                    <tr>
                      <th className="p-3.5">Timestamp</th>
                      <th className="p-3.5">Staff User</th>
                      <th className="p-3.5">Role</th>
                      <th className="p-3.5">Action Event</th>
                      <th className="p-3.5">Entity</th>
                      <th className="p-3.5">Details & Description</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0E8E0] text-[#3E3027]">
                    {filteredAuditLogs.map((entry) => (
                      <tr key={entry.id} className="hover:bg-[#FAF7F2] transition-colors">
                        <td className="p-3.5 font-mono text-[11px] text-[#7A6B62] whitespace-nowrap">
                          {new Date(entry.timestamp).toLocaleString()}
                        </td>
                        <td className="p-3.5 font-medium whitespace-nowrap">{entry.userName}</td>
                        <td className="p-3.5 whitespace-nowrap">
                          <span
                            className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${
                              entry.userRole === 'admin'
                                ? 'bg-stone-800 text-white'
                                : entry.userRole === 'volunteer'
                                ? 'bg-amber-600 text-white'
                                : 'bg-emerald-600 text-white'
                            }`}
                          >
                            {entry.userRole}
                          </span>
                        </td>
                        <td className="p-3.5 font-mono text-[11px] font-semibold text-[#C45A2C] whitespace-nowrap">
                          {entry.actionType}
                        </td>
                        <td className="p-3.5 font-mono text-[11px] text-[#7A6B62] whitespace-nowrap">
                          {entry.targetEntity} #{entry.targetId.slice(-6)}
                        </td>
                        <td className="p-3.5 leading-relaxed">
                          {entry.description}
                          {entry.changesSummary && (
                            <span className="block text-[10px] text-[#8C7D73] font-mono mt-0.5">
                              {entry.changesSummary}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
