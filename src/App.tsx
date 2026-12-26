/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext.tsx';
import { Navbar } from './components/Navbar.tsx';
import { HeroSection } from './components/HeroSection.tsx';
import { MerchStoreView } from './components/MerchStoreView.tsx';
import { CatRescueView } from './components/CatRescueView.tsx';
import { SocialFeedView } from './components/SocialFeedView.tsx';
import { VisitUsView } from './components/VisitUsView.tsx';
import { ContactView } from './components/ContactView.tsx';
import { AdminDashboard } from './components/AdminDashboard.tsx';
import { CartDrawer } from './components/CartDrawer.tsx';
import { CheckoutModal } from './components/CheckoutModal.tsx';
import { NotificationToast } from './components/NotificationToast.tsx';
import { Footer } from './components/Footer.tsx';

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; errorMessage: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, errorMessage: error.message || 'An unexpected error occurred.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#FFFDFB] border border-[#E0D5CB] rounded-2xl p-6 space-y-4 text-center shadow-sm">
            <h2 className="font-serif-brand text-2xl font-bold text-[#281B15]">Something went wrong</h2>
            <p className="text-xs text-[#6B5C52] leading-relaxed break-words">
              {this.state.errorMessage}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#C45A2C] hover:bg-[#A9481E] text-white text-xs font-semibold rounded-lg transition-colors"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const MainContent: React.FC<{ gmpQuotaExceeded: boolean }> = ({ gmpQuotaExceeded }) => {
  const { activeView } = useApp();
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#281B15] selection:bg-[#EED7C5] selection:text-[#281B15]">
      {gmpQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Top Bar Navigation */}
      <Navbar />

      {/* Main View Router */}
      <main className="flex-1">
        {activeView === 'merch' && (
          <>
            <HeroSection />
            <MerchStoreView />
          </>
        )}

        {activeView === 'cats' && <CatRescueView />}

        {activeView === 'social' && <SocialFeedView />}

        {activeView === 'visit' && <VisitUsView />}

        {activeView === 'contact' && <ContactView />}

        {activeView === 'admin' && <AdminDashboard />}
      </main>

      {/* Cart Drawer */}
      <CartDrawer onOpenCheckout={() => setIsCheckoutOpen(true)} />

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        donationAmount={500}
        donationFundTarget="Cat Cabin Food & Litter Supply Fund"
      />

      {/* Real-time Notification Toast Alert */}
      <NotificationToast />

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default function App() {
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  useEffect(() => {
    const handleQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  return (
    <ErrorBoundary>
      <AppProvider>
        <MainContent gmpQuotaExceeded={gmpQuotaExceeded} />
      </AppProvider>
    </ErrorBoundary>
  );
}
