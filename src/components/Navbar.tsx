import React, { useState } from 'react';
import { useApp, MainView } from '../context/AppContext.tsx';
import {
  ShoppingBag,
  Bell,
  ShieldCheck,
  Menu,
  X,
  Heart,
  Sparkles,
  MessageSquare,
  CheckCircle,
  Database,
  Shirt,
  LogIn,
  LogOut,
  Users,
  MapPin,
} from 'lucide-react';
import { UserRole } from '../types.ts';

export const Navbar: React.FC = () => {
  const {
    activeView,
    setActiveView,
    cart,
    setIsCartOpen,
    notifications,
    unreadNotificationCount,
    markNotificationRead,
    markAllNotificationsRead,
    currentUser,
    authLoading,
    isStaff,
    loginWithGoogle,
    logout,
    currentCurrency,
    setCurrency,
    detectedLocationName,
    detectedCurrency,
    isCurrencyAutoDetected,
    detectAndApplyLocationCurrency,
    availableCurrencies,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [currencyDropdownOpen, setCurrencyDropdownOpen] = useState(false);

  const totalCartItems = cart.reduce((acc, item) => acc + item.quantity, 0);

  const handleNavClick = (view: MainView) => {
    setActiveView(view);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getRoleBadgeStyle = (role: UserRole) => {
    switch (role) {
      case 'admin':
        return 'bg-[#C45A2C] text-white';
      case 'volunteer':
        return 'bg-[#D97706] text-white';
      case 'moderator':
        return 'bg-[#059669] text-white';
      default:
        return 'bg-[#EAE1D7] text-[#4A3B32]';
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E8DFD8] transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-6 h-20">
            {/* Zone 1: Brand Wordmark */}
            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={() => handleNavClick('merch')}
                className="text-left group focus:outline-none"
              >
                <div className="flex items-center gap-2">
                  <span className="font-serif-brand text-2xl sm:text-3xl font-bold tracking-tight text-[#281B15] group-hover:text-[#C45A2C] transition-colors">
                    CAThography
                  </span>
                  <span className="hidden sm:inline-block text-xs font-medium tracking-widest text-[#B84E22] uppercase">
                    · Cat Cabin & Shop
                  </span>
                </div>
                <p className="text-[11px] text-[#7A6B62] tracking-wider hidden md:block">
                  Laoag City, Ilocos Norte · Independent Cat Rescue
                </p>
              </button>
            </div>

            {/* Zone 2: Navigation Links */}
            <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#4A3B32]">
              <button
                onClick={() => handleNavClick('merch')}
                className={`whitespace-nowrap shrink-0 transition-colors py-1 relative ${
                  activeView === 'merch'
                    ? 'text-[#C45A2C] font-semibold'
                    : 'hover:text-[#281B15]'
                }`}
              >
                Souvenir Shop
                {activeView === 'merch' && (
                  <span className="absolute bottom-0 left-0 w-full h-[2px] bg-[#C45A2C]" />
                )}
              </button>
              <button
                onClick={() => handleNavClick('cats')}
                className={`whitespace-nowrap shrink-0 transition-colors py-1 relative ${
                  activeView === 'cats'
                    ? 'text-[#C45A2C] font-semibold'
                    : 'hover:text-[#281B15]'
                }`}
              >
                Cat Cabin Rescues
                {activeView === 'cats' && (
                  <span className="absolute bottom-0 left-0 w-full h-[2px] bg-[#C45A2C]" />
                )}
              </button>
              <button
                onClick={() => handleNavClick('social')}
                className={`whitespace-nowrap shrink-0 transition-colors py-1 relative ${
                  activeView === 'social'
                    ? 'text-[#C45A2C] font-semibold'
                    : 'hover:text-[#281B15]'
                }`}
              >
                Cat Cabin Dispatches
                {activeView === 'social' && (
                  <span className="absolute bottom-0 left-0 w-full h-[2px] bg-[#C45A2C]" />
                )}
              </button>
              <button
                onClick={() => handleNavClick('visit')}
                className={`whitespace-nowrap shrink-0 transition-colors py-1 relative ${
                  activeView === 'visit'
                    ? 'text-[#C45A2C] font-semibold'
                    : 'hover:text-[#281B15]'
                }`}
              >
                Visit Us
                {activeView === 'visit' && (
                  <span className="absolute bottom-0 left-0 w-full h-[2px] bg-[#C45A2C]" />
                )}
              </button>
              <button
                onClick={() => handleNavClick('contact')}
                className={`whitespace-nowrap shrink-0 transition-colors py-1 relative ${
                  activeView === 'contact'
                    ? 'text-[#C45A2C] font-semibold'
                    : 'hover:text-[#281B15]'
                }`}
              >
                Support & Inquiries
                {activeView === 'contact' && (
                  <span className="absolute bottom-0 left-0 w-full h-[2px] bg-[#C45A2C]" />
                )}
              </button>
            </nav>

            {/* Zone 3: Actions (Currency, Notifications for Staff, Cart, Google Auth Account) */}
            <div className="flex items-center gap-2.5 shrink-0">
              {/* Currency Switcher (with Location Auto-Detection) */}
              <div className="relative">
                <button
                  onClick={() => {
                    setCurrencyDropdownOpen(!currencyDropdownOpen);
                    setNotifDropdownOpen(false);
                    setAccountMenuOpen(false);
                  }}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[#F3ECE4] hover:bg-[#EAE1D7] text-[#281B15] rounded-lg transition-colors text-xs font-semibold focus:outline-none"
                  title={`Currency: ${currentCurrency} (${isCurrencyAutoDetected ? `Auto-detected for ${detectedLocationName}` : 'Manual selection'})`}
                >
                  <span className="text-sm">{availableCurrencies.find((c) => c.code === currentCurrency)?.flag}</span>
                  <span className="font-mono">{currentCurrency}</span>
                  <span className="text-[11px] text-[#7A6B62]">
                    ({availableCurrencies.find((c) => c.code === currentCurrency)?.symbol})
                  </span>
                </button>

                {currencyDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-60 bg-[#FFFDFB] rounded-xl shadow-xl border border-[#E8DFD8] p-2 z-50 animate-in fade-in">
                    <div className="px-2 py-1.5 border-b border-[#F0E8E0] mb-1.5 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-[#7A6B62] uppercase tracking-wider">
                          Store Currency
                        </span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#F3ECE4] text-[#5C4D43]">
                          {isCurrencyAutoDetected ? 'Auto · Location' : 'Manual'}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#5C4D43] flex items-center justify-between gap-2">
                        <span className="truncate">
                          Location: <strong className="text-[#281B15]">{detectedLocationName}</strong> ({detectedCurrency})
                        </span>
                        {!isCurrencyAutoDetected && (
                          <button
                            onClick={async () => {
                              await detectAndApplyLocationCurrency();
                              setCurrencyDropdownOpen(false);
                            }}
                            className="text-[10px] font-semibold text-[#C45A2C] hover:underline shrink-0"
                          >
                            Reset to Local
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="space-y-0.5">
                      {availableCurrencies.map((curr) => (
                        <button
                          key={curr.code}
                          onClick={() => {
                            setCurrency(curr.code);
                            setCurrencyDropdownOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-2.5 py-1.5 text-xs rounded-lg transition-colors ${
                            currentCurrency === curr.code
                              ? 'bg-[#FAF0E6] text-[#C45A2C] font-bold'
                              : 'text-[#4A3B32] hover:bg-[#FAF7F2]'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span>{curr.flag}</span>
                            <span className="font-mono">{curr.code}</span>
                            <span className="text-[#8C7D73] text-[11px]">
                              {curr.name} ({curr.symbol})
                            </span>
                          </div>
                          {currentCurrency === curr.code && <CheckCircle className="w-3.5 h-3.5 text-[#C45A2C]" />}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Staff Notifications Dropdown (visible only to signed-in staff) */}
              {isStaff && (
                <div className="relative">
                  <button
                    onClick={() => {
                      setNotifDropdownOpen(!notifDropdownOpen);
                      setCurrencyDropdownOpen(false);
                      setAccountMenuOpen(false);
                    }}
                    className="relative p-2 text-[#4A3B32] hover:text-[#281B15] hover:bg-[#F3ECE4] rounded-full transition-colors focus:outline-none"
                    title="Staff Notifications"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadNotificationCount > 0 && (
                      <span className="absolute top-1 right-1 w-4 h-4 bg-[#C45A2C] text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                        {unreadNotificationCount}
                      </span>
                    )}
                  </button>

                  {notifDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-[#FFFDFB] rounded-xl shadow-xl border border-[#E8DFD8] p-4 z-50 animate-in fade-in slide-in-from-top-2">
                      <div className="flex items-center justify-between pb-3 border-b border-[#F0E8E0]">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-[#281B15]">Live Notifications</span>
                          {unreadNotificationCount > 0 && (
                            <span className="text-xs px-2 py-0.5 bg-[#FAF0E6] text-[#C45A2C] font-medium rounded-full">
                              {unreadNotificationCount} new
                            </span>
                          )}
                        </div>
                        <button
                          onClick={markAllNotificationsRead}
                          className="text-xs text-[#7A6B62] hover:text-[#281B15] transition-colors"
                        >
                          Mark all read
                        </button>
                      </div>

                      <div className="max-h-72 overflow-y-auto divide-y divide-[#F3ECE4] py-2">
                        {notifications.length === 0 ? (
                          <p className="text-xs text-center text-[#7A6B62] py-4">No recent notifications</p>
                        ) : (
                          notifications.slice(0, 6).map((notif) => (
                            <div
                              key={notif.id}
                              onClick={() => {
                                markNotificationRead(notif.id);
                                if (notif.targetTab) {
                                  setActiveView('admin');
                                  setNotifDropdownOpen(false);
                                }
                              }}
                              className={`p-2.5 rounded-lg cursor-pointer transition-colors ${
                                !notif.read ? 'bg-[#FAF5EE]' : 'hover:bg-[#FAF7F2]'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-xs font-semibold text-[#281B15]">{notif.title}</p>
                                <span className="text-[10px] text-[#8C7D73] whitespace-nowrap">{notif.timestamp}</span>
                              </div>
                              <p className="text-xs text-[#5C4D43] mt-0.5 line-clamp-2">{notif.message}</p>
                            </div>
                          ))
                        )}
                      </div>

                      <div className="pt-2 border-t border-[#F0E8E0] text-center">
                        <button
                          onClick={() => {
                            setActiveView('admin');
                            setNotifDropdownOpen(false);
                          }}
                          className="text-xs font-medium text-[#C45A2C] hover:underline"
                        >
                          Open Staff Console →
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Shopping Bag */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="relative flex items-center gap-2 px-3 py-2 bg-[#F3ECE4] hover:bg-[#EAE1D7] text-[#281B15] rounded-lg transition-colors text-xs font-semibold"
                title="View Bag"
              >
                <ShoppingBag className="w-4 h-4 text-[#C45A2C]" />
                <span className="hidden sm:inline">Bag</span>
                {totalCartItems > 0 && (
                  <span className="w-5 h-5 bg-[#C45A2C] text-white text-[11px] font-bold rounded-full flex items-center justify-center">
                    {totalCartItems}
                  </span>
                )}
              </button>

              {/* Real Google Authentication & Account Menu */}
              <div className="relative">
                {authLoading ? (
                  <div className="px-3 py-2 rounded-lg bg-[#EAE1D7] text-[#7A6B62] text-xs font-medium">
                    Checking...
                  </div>
                ) : !currentUser ? (
                  <button
                    onClick={loginWithGoogle}
                    className="flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#2A1B14] hover:bg-[#C45A2C] text-[#FAF7F2] transition-colors"
                    title="Sign in with Google"
                  >
                    <LogIn className="w-3.5 h-3.5 text-[#F59E0B]" />
                    <span>Sign In</span>
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => {
                        setAccountMenuOpen(!accountMenuOpen);
                        setCurrencyDropdownOpen(false);
                        setNotifDropdownOpen(false);
                      }}
                      className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        activeView === 'admin'
                          ? 'ring-2 ring-[#C45A2C] bg-[#2A1B14] text-[#FAF7F2]'
                          : 'bg-[#2A1B14] hover:bg-[#3D281F] text-[#FAF7F2]'
                      }`}
                      title={`${currentUser.name} (${currentUser.email})`}
                    >
                      {currentUser.avatarUrl ? (
                        <img
                          src={currentUser.avatarUrl}
                          alt={currentUser.name}
                          className="w-5 h-5 rounded-full object-cover border border-white/20"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <ShieldCheck className="w-3.5 h-3.5 text-[#F59E0B]" />
                      )}
                      <span className="hidden md:inline max-w-[90px] truncate">
                        {currentUser.name.split(' ')[0]}
                      </span>
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded uppercase tracking-wider font-bold ${getRoleBadgeStyle(
                          currentUser.role
                        )}`}
                      >
                        {currentUser.role}
                      </span>
                    </button>

                    {accountMenuOpen && (
                      <div className="absolute right-0 mt-2 w-72 bg-[#FFFDFB] rounded-xl shadow-2xl border border-[#E8DFD8] p-3 z-50 animate-in fade-in space-y-3">
                        <div className="flex items-center gap-3 pb-3 border-b border-[#F0E8E0]">
                          {currentUser.avatarUrl ? (
                            <img
                              src={currentUser.avatarUrl}
                              alt={currentUser.name}
                              className="w-10 h-10 rounded-full object-cover border border-[#E0D5CB]"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-[#2A1B14] text-white flex items-center justify-center font-bold text-sm">
                              {currentUser.name[0]}
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-[#281B15] truncate">{currentUser.name}</p>
                            <p className="text-[11px] text-[#7A6B62] truncate">{currentUser.email}</p>
                            <div className="flex items-center gap-1.5 mt-1">
                              <span
                                className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${getRoleBadgeStyle(
                                  currentUser.role
                                )}`}
                              >
                                {currentUser.role}
                              </span>
                              {currentUser.isPrimaryAdmin && (
                                <span className="text-[9px] px-1.5 py-0.5 rounded font-semibold bg-[#FAF0E6] text-[#C45A2C] border border-[#EED7C5]">
                                  Primary Owner
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          {isStaff ? (
                            <button
                              onClick={() => {
                                setActiveView('admin');
                                setAccountMenuOpen(false);
                              }}
                              className="w-full py-2 px-3 text-left text-xs font-semibold bg-[#C45A2C] hover:bg-[#A9481E] text-white rounded-lg transition-colors flex items-center justify-between"
                            >
                              <span className="flex items-center gap-2">
                                <ShieldCheck className="w-4 h-4" />
                                <span>Open Staff Dashboard</span>
                              </span>
                              {currentUser.role === 'admin' && <Users className="w-3.5 h-3.5 opacity-80" />}
                            </button>
                          ) : (
                            <p className="text-[11px] text-[#7A6B62] px-1 leading-relaxed">
                              Signed in as a community supporter. Staff privileges are assigned by the sanctuary administrator.
                            </p>
                          )}

                          <button
                            onClick={async () => {
                              setAccountMenuOpen(false);
                              await logout();
                            }}
                            className="w-full py-2 px-3 text-xs font-semibold text-[#5C4D43] hover:text-[#281B15] hover:bg-[#F3ECE4] rounded-lg transition-colors flex items-center gap-2"
                          >
                            <LogOut className="w-3.5 h-3.5" />
                            <span>Sign Out of Google</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Mobile menu toggle */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 text-[#4A3B32] hover:text-[#281B15] rounded-md focus:outline-none"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#FAF7F2] border-b border-[#E8DFD8] px-4 pt-2 pb-6 space-y-3 animate-in fade-in">
            <button
              onClick={() => handleNavClick('merch')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                activeView === 'merch'
                  ? 'bg-[#F3ECE4] text-[#C45A2C] font-semibold'
                  : 'text-[#4A3B32]'
              }`}
            >
              <Shirt className="w-4 h-4 text-[#C45A2C]" />
              CAThography Souvenir Shop
            </button>
            <button
              onClick={() => handleNavClick('cats')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                activeView === 'cats'
                  ? 'bg-[#F3ECE4] text-[#C45A2C] font-semibold'
                  : 'text-[#4A3B32]'
              }`}
            >
              <Heart className="w-4 h-4 text-[#C45A2C]" />
              Cat Cabin Rescues
            </button>
            <button
              onClick={() => handleNavClick('social')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                activeView === 'social'
                  ? 'bg-[#F3ECE4] text-[#C45A2C] font-semibold'
                  : 'text-[#4A3B32]'
              }`}
            >
              <Sparkles className="w-4 h-4 text-[#C45A2C]" />
              Cat Cabin Dispatches
            </button>
            <button
              onClick={() => handleNavClick('visit')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                activeView === 'visit'
                  ? 'bg-[#F3ECE4] text-[#C45A2C] font-semibold'
                  : 'text-[#4A3B32]'
              }`}
            >
              <MapPin className="w-4 h-4 text-[#C45A2C]" />
              Visit Us (Laoag City Map)
            </button>
            <button
              onClick={() => handleNavClick('contact')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                activeView === 'contact'
                  ? 'bg-[#F3ECE4] text-[#C45A2C] font-semibold'
                  : 'text-[#4A3B32]'
              }`}
            >
              <MessageSquare className="w-4 h-4 text-[#C45A2C]" />
              Support & Inquiries
            </button>

            {currentUser ? (
              <div className="space-y-2 pt-1">
                {isStaff && (
                  <button
                    onClick={() => handleNavClick('admin')}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                      activeView === 'admin'
                        ? 'bg-[#2A1B14] text-[#FAF7F2]'
                        : 'bg-[#EAE1D7] text-[#281B15]'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4 text-[#F59E0B]" />
                    Staff Dashboard ({currentUser.role})
                  </button>
                )}
                <button
                  onClick={async () => {
                    setMobileMenuOpen(false);
                    await logout();
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold text-[#5C4D43] bg-[#F3ECE4]"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out ({currentUser.email})
                </button>
              </div>
            ) : (
              <button
                onClick={async () => {
                  setMobileMenuOpen(false);
                  await loginWithGoogle();
                }}
                className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-sm font-semibold bg-[#2A1B14] text-[#FAF7F2]"
              >
                <LogIn className="w-4 h-4 text-[#F59E0B]" />
                Sign In with Google
              </button>
            )}

            {/* Mobile Currency Selection */}
            <div className="pt-3 border-t border-[#E8DFD8] space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-[#7A6B62] uppercase tracking-wider">
                <span>
                  Currency ({isCurrencyAutoDetected ? `Auto: ${detectedLocationName}` : 'Manual'}):
                </span>
                <div className="flex items-center gap-2">
                  {!isCurrencyAutoDetected && (
                    <button
                      onClick={detectAndApplyLocationCurrency}
                      className="text-[10px] text-[#C45A2C] underline font-semibold normal-case"
                    >
                      Use Local ({detectedCurrency})
                    </button>
                  )}
                  <span className="text-[#C45A2C] font-mono">
                    {currentCurrency} ({availableCurrencies.find((c) => c.code === currentCurrency)?.symbol})
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
                {availableCurrencies.map((c) => (
                  <button
                    key={c.code}
                    onClick={() => setCurrency(c.code)}
                    className={`py-1.5 px-1.5 text-xs font-semibold rounded-lg border flex items-center justify-center gap-1 transition-all ${
                      currentCurrency === c.code
                        ? 'bg-[#2A1B14] text-[#FAF7F2] border-[#2A1B14]'
                        : 'bg-[#FFFDFB] text-[#4A3B32] border-[#E0D5CB] hover:bg-[#F3ECE4]'
                    }`}
                  >
                    <span>{c.flag}</span>
                    <span>{c.code}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
};
