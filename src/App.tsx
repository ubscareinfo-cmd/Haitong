import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Header } from './components/Header';
import { HeroSlider } from './components/HeroSlider';
import { KeyMetrics } from './components/KeyMetrics';
import { CorporateBridgeBanner } from './components/CorporateBridgeBanner';
import { BusinessLines } from './components/BusinessLines';
import { DealsShowcase } from './components/DealsShowcase';
import { GlobalPresence } from './components/GlobalPresence';
import { SavingsCalculator } from './components/SavingsCalculator';
import { InvestorRelations } from './components/InvestorRelations';
import { NewsSection } from './components/NewsSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { SearchModal } from './components/SearchModal';
import { ClientPortalModal } from './components/ClientPortalModal';
import { DealModal, ArticleModal, ReportDownloadModal } from './components/DetailModals';
import { ClientDashboard } from './components/ClientDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import {
  DeactivatedAccountScreen,
  VerificationRequiredScreen,
  VerifyEmailScreen,
} from './components/AuthGateScreens';
import { useAuth } from './context/AuthContext';
import { auth } from './firebase';
import { isVerifiedAdminEmail } from './lib/validation';
import { DealTombstone, PressArticle, FinancialReport, OfficeLocation } from './types';

function normalizePathname(raw: string): string {
  if (!raw) return '/';
  const cleaned = raw.replace(/\/+$/, '');
  return cleaned || '/';
}

export default function App() {
  const {
    user,
    profile,
    authReady,
    profileLoading,
    emailVerified,
    isDeactivated,
    isVerificationRequired,
  } = useAuth();

  const [pathname, setPathname] = useState<string>(() =>
    normalizePathname(window.location.pathname)
  );
  const [activeLanguage, setActiveLanguage] = useState<string>('EN');
  const [searchOpen, setSearchOpen] = useState(false);
  const [portalModalOpen, setPortalModalOpen] = useState(false);
  const [portalInitialTab, setPortalInitialTab] = useState<'corporate' | 'retail' | 'hgam' | 'next-of-kin'>('corporate');

  // Modals state
  const [selectedDeal, setSelectedDeal] = useState<DealTombstone | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<PressArticle | null>(null);
  const [selectedReport, setSelectedReport] = useState<FinancialReport | null>(null);

  // Pre-fills for contact form
  const [prefilledDivision, setPrefilledDivision] = useState<string>('');
  const [prefilledOfficeCity, setPrefilledOfficeCity] = useState<string>('');

  useEffect(() => {
    const handlePopState = () => {
      setPathname(normalizePathname(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (to: string) => {
    const target = normalizePathname(to);
    if (normalizePathname(window.location.pathname) !== target) {
      window.history.pushState({}, '', target);
    }
    setPathname(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleOpenPortal = (tab: 'corporate' | 'retail' | 'hgam' | 'next-of-kin' = 'corporate') => {
    setPortalInitialTab(tab);
    setPortalModalOpen(true);
  };

  const handleContactDivision = (divisionTitle: string) => {
    setPrefilledDivision(divisionTitle);
    handleNavigate('contact');
  };

  const handleContactOffice = (office: OfficeLocation) => {
    setPrefilledOfficeCity(office.city);
    handleNavigate('contact');
  };

  const handleDealInquire = (dealName: string) => {
    setPrefilledDivision(`Inquiry regarding ${dealName}`);
    handleNavigate('contact');
  };

  // Dedicated /admin route (accessible directly on Vercel via SPA rewrite or via Admin Login link)
  if (pathname === '/admin') {
    return (
      <>
        <AdminDashboard
          onNavigateHome={() => navigate('/')}
          onOpenSignIn={() => handleOpenPortal('corporate')}
        />
        <ClientPortalModal
          isOpen={portalModalOpen}
          onClose={() => setPortalModalOpen(false)}
          initialTab={portalInitialTab}
          onAuthSuccess={() => setPortalModalOpen(false)}
          onOpenAdminLogin={() => setPortalModalOpen(false)}
        />
      </>
    );
  }

  // Signed-in user flow: wait for profile, check deactivation, check email verification, then dashboard
  if (authReady && user) {
    if (profileLoading && !profile) {
      return (
        <div className="min-h-screen bg-gradient-to-b from-[#6FA3D2] to-[#8FB5DA] flex items-center justify-center p-4 font-sans text-[#0A2A43]">
          <div className="bg-white rounded-2xl border border-[#C9DCEE] shadow-xl p-8 text-center space-y-3">
            <Loader2 className="w-7 h-7 animate-spin text-[#0B5CAD] mx-auto" />
            <p className="text-sm font-bold text-[#0B5CAD]">Loading your account…</p>
          </div>
        </div>
      );
    }

    if (isVerificationRequired) {
      return <VerificationRequiredScreen />;
    }

    if (isDeactivated) {
      return <DeactivatedAccountScreen />;
    }

    if (!emailVerified) {
      return <VerifyEmailScreen />;
    }

    return <ClientDashboard onOpenAdmin={() => navigate('/admin')} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#6FA3D2] to-[#8FB5DA] text-[#0A2A43] flex flex-col font-sans">
      
      {/* 1. Header with Live Rates Ticker, Languages & Navigation */}
      <Header
        onOpenSearch={() => setSearchOpen(true)}
        onOpenPortal={handleOpenPortal}
        onNavigate={handleNavigate}
        activeLanguage={activeLanguage}
        onChangeLanguage={(lang) => setActiveLanguage(lang)}
      />

      {/* 2. Main Page Content */}
      <main className="flex-1">
        
        {/* Dynamic Hero Carousel */}
        <HeroSlider
          onNavigate={handleNavigate}
          onOpenPortal={handleOpenPortal}
        />

        {/* Institutional Proof Points & Key Figures */}
        <KeyMetrics onNavigate={handleNavigate} />

        {/* The China - Europe - Latin America Financial Bridge */}
        <CorporateBridgeBanner onNavigate={handleNavigate} />

        {/* Business Lines (What We Do) */}
        <BusinessLines
          onSelectBusinessLine={() => {}}
          onFilterDeals={() => handleNavigate('deals')}
          onContactDivision={handleContactDivision}
        />

        {/* Deal Tombstones & Credentials */}
        <DealsShowcase
          onSelectDeal={(deal) => setSelectedDeal(deal)}
        />

        {/* Global Presence Map & Offices */}
        <GlobalPresence
          onContactOffice={handleContactOffice}
        />

        {/* Savings & Term Deposits (DECO PROteste Endorsed) */}
        <SavingsCalculator
          onOpenDepositsPortal={() => handleOpenPortal('retail')}
          onOpenInquiry={(data) => {
            if (data) {
              setPrefilledDivision(`Term Deposit Application (${data.term}M - €${data.amount.toLocaleString()})`);
            } else {
              setPrefilledDivision('Term Deposits & Savings');
            }
            handleNavigate('contact');
          }}
        />

        {/* Investor Relations & Credit Ratings */}
        <InvestorRelations
          onDownloadReport={(report) => setSelectedReport(report)}
        />

        {/* Press Releases & News */}
        <NewsSection
          onSelectArticle={(article) => setSelectedArticle(article)}
        />

        {/* Corporate Advisory & Mandate Inquiry Form */}
        <ContactSection
          prefilledDivision={prefilledDivision}
          prefilledOfficeCity={prefilledOfficeCity}
        />
      </main>

      {/* 3. Comprehensive Institutional Footer */}
      <Footer
        onNavigate={handleNavigate}
        onOpenPortal={handleOpenPortal}
      />

      {/* 4. Global Modals & Dialogs */}
      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectDeal={(deal) => setSelectedDeal(deal)}
        onSelectArticle={(article) => setSelectedArticle(article)}
        onNavigate={handleNavigate}
      />

      <ClientPortalModal
        isOpen={portalModalOpen}
        onClose={() => setPortalModalOpen(false)}
        initialTab={portalInitialTab}
        onOpenAdminLogin={() => {
          setPortalModalOpen(false);
          navigate('/admin');
        }}
        onAuthSuccess={() => {
          setPortalModalOpen(false);
          if (
            isVerifiedAdminEmail(auth.currentUser?.email, auth.currentUser?.emailVerified)
          ) {
            navigate('/admin');
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }}
      />

      <DealModal
        deal={selectedDeal}
        onClose={() => setSelectedDeal(null)}
        onInquire={handleDealInquire}
      />

      <ArticleModal
        article={selectedArticle}
        onClose={() => setSelectedArticle(null)}
      />

      <ReportDownloadModal
        report={selectedReport}
        onClose={() => setSelectedReport(null)}
      />

    </div>
  );
}
