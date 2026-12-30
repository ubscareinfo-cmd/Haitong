import React, { useState, useEffect, useRef } from 'react';
import {
  Globe,
  Search,
  Lock,
  ChevronDown,
  Menu,
  X,
  Building,
  FileText,
  Mail,
  ChevronRight,
  Users
} from 'lucide-react';
import { HaitongLogo } from './HaitongLogo';
import { LIVE_MARKET_TICKERS } from '../data/haitongData';

interface HeaderProps {
  onOpenSearch: () => void;
  onOpenPortal: (tab?: 'corporate' | 'retail' | 'hgam' | 'next-of-kin') => void;
  onNavigate: (sectionId: string) => void;
  activeLanguage: string;
  onChangeLanguage: (lang: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenSearch,
  onOpenPortal,
  onNavigate,
  activeLanguage,
  onChangeLanguage
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [portalDropdownOpen, setPortalDropdownOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [tickerIndex, setTickerIndex] = useState(0);

  const portalRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setTickerIndex((prev) => (prev + 1) % LIVE_MARKET_TICKERS.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (portalRef.current && !portalRef.current.contains(e.target as Node)) {
        setPortalDropdownOpen(false);
      }
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const languages = [
    { code: 'EN', name: 'English (Global)' },
    { code: 'PT', name: 'Português (Portugal)' },
    { code: 'ES', name: 'Español (España)' },
    { code: 'ZH', name: '中文 (简体)' }
  ];

  const handleNavClick = (id: string) => {
    setMobileMenuOpen(false);
    onNavigate(id);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-gradient-to-b from-[#0560B0] to-[#1668B5] text-white shadow-md transition-all duration-200">
      {/* 1. TOP UTILITY BAR */}
      <div className="bg-[#0A3A5C]/35 text-white text-xs py-1.5 px-4 sm:px-8 border-b border-white/15">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Left: Market Rate Live Feed */}
          <div className="hidden lg:flex items-center gap-3 overflow-hidden">
            <span className="text-[10px] uppercase font-bold tracking-wider text-white/90 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#4DC3C0] animate-pulse inline-block" />
              Markets:
            </span>
            <div className="flex items-center gap-6 text-white font-mono text-[11px]">
              {LIVE_MARKET_TICKERS.slice(0, 4).map((ticker, idx) => (
                <div key={idx} className="flex items-center gap-1.5 whitespace-nowrap">
                  <span className="text-white/75 font-sans">{ticker.symbol}</span>
                  <span className="font-semibold text-white">{ticker.price}</span>
                  <span
                    className={`text-[10px] font-bold ${
                      ticker.up ? 'text-[#4DC3C0]' : 'text-[#F2B48A]'
                    }`}
                  >
                    {ticker.change}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Mobile ticker single item */}
          <div className="lg:hidden flex items-center gap-2 text-[11px] font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-[#4DC3C0] animate-pulse" />
            <span className="text-white/80 font-sans">{LIVE_MARKET_TICKERS[tickerIndex].symbol}:</span>
            <span className="font-bold text-white">{LIVE_MARKET_TICKERS[tickerIndex].price}</span>
            <span
              className={`text-[10px] font-bold ${
                LIVE_MARKET_TICKERS[tickerIndex].up ? 'text-[#4DC3C0]' : 'text-[#F2B48A]'
              }`}
            >
              {LIVE_MARKET_TICKERS[tickerIndex].change}
            </span>
          </div>

          {/* Right: Quick Links, Language, Search */}
          <div className="flex items-center gap-4 sm:gap-6 ml-auto">
            <button
              onClick={() => handleNavClick('where-we-are')}
              className="hidden sm:flex items-center gap-1 text-white/90 hover:text-white underline underline-offset-4 decoration-white/60 hover:decoration-white transition-colors cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-[#4DC3C0]" />
              <span>Global Presence</span>
            </button>

            <button
              onClick={() => handleNavClick('investor-relations')}
              className="hidden md:flex items-center gap-1 text-white/90 hover:text-white underline underline-offset-4 decoration-white/60 hover:decoration-white transition-colors cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-white/80" />
              <span>Investor Relations</span>
            </button>

            <button
              onClick={() => handleNavClick('contact')}
              className="hidden md:flex items-center gap-1 text-white/90 hover:text-white underline underline-offset-4 decoration-white/60 hover:decoration-white transition-colors cursor-pointer"
            >
              <Mail className="w-3.5 h-3.5 text-white/80" />
              <span>Careers &amp; Contacts</span>
            </button>

            {/* Language Selector */}
            <div className="relative" ref={langRef}>
              <button
                onClick={() => setLangDropdownOpen(!langDropdownOpen)}
                className="flex items-center gap-1.5 text-white bg-white/15 hover:bg-white/25 px-2.5 py-0.5 rounded-full border border-white/25 transition-colors cursor-pointer"
                aria-label="Select language"
              >
                <Globe className="w-3 h-3 text-[#4DC3C0]" />
                <span className="font-semibold text-[11px]">{activeLanguage}</span>
                <ChevronDown className="w-3 h-3 text-white/80" />
              </button>

              {langDropdownOpen && (
                <div className="absolute right-0 mt-1.5 w-44 bg-white text-[#0A2A43] rounded-xl shadow-xl border border-[#C9DCEE] py-1 z-50 animate-in fade-in slide-in-from-top-1">
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        onChangeLanguage(lang.code);
                        setLangDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-1.5 text-xs flex items-center justify-between hover:bg-[#EAF2FA] transition-colors cursor-pointer ${
                        activeLanguage === lang.code
                          ? 'font-bold text-[#0B5CAD] bg-[#EAF2FA]'
                          : 'text-[#0A2A43]'
                      }`}
                    >
                      <span>{lang.name}</span>
                      {activeLanguage === lang.code && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#4DC3C0]" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Search */}
            <button
              onClick={onOpenSearch}
              className="flex items-center gap-1 text-white/90 hover:text-white underline underline-offset-4 decoration-white/60 hover:decoration-white transition-colors cursor-pointer"
              title="Search site"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Search</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. MAIN NAVIGATION BAR */}
      <div className={`px-4 sm:px-8 border-b border-white/15 transition-all ${isScrolled ? 'py-3' : 'py-4'}`}>
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Brand Logo */}
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="group flex items-center"
          >
            <HaitongLogo variant="light" />
          </a>

          {/* Desktop Nav Links */}
          <nav className="hidden xl:flex items-center gap-6 text-[13px] font-semibold text-white">
            <button
              onClick={() => handleNavClick('who-we-are')}
              className="text-white hover:text-[#F6D9A8] underline underline-offset-8 decoration-white/80 hover:decoration-[#4DC3C0] py-1 transition-colors cursor-pointer"
            >
              Who We Are
            </button>
            <button
              onClick={() => handleNavClick('what-we-do')}
              className="text-white hover:text-[#F6D9A8] underline underline-offset-8 decoration-white/80 hover:decoration-[#4DC3C0] py-1 transition-colors cursor-pointer"
            >
              What We Do
            </button>
            <button
              onClick={() => handleNavClick('deals')}
              className="text-white hover:text-[#F6D9A8] underline underline-offset-8 decoration-white/80 hover:decoration-[#4DC3C0] py-1 transition-colors cursor-pointer"
            >
              Deals &amp; Credentials
            </button>
            <button
              onClick={() => handleNavClick('where-we-are')}
              className="text-white hover:text-[#F6D9A8] underline underline-offset-8 decoration-white/80 hover:decoration-[#4DC3C0] py-1 transition-colors cursor-pointer"
            >
              Where We Are
            </button>
            <button
              onClick={() => handleNavClick('savings')}
              className="text-white hover:text-[#F6D9A8] underline underline-offset-8 decoration-white/80 hover:decoration-[#4DC3C0] py-1 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <span>Savings &amp; Deposits</span>
              <span className="text-[10px] bg-[#4DC3C0] text-[#0A2A43] font-bold px-1.5 py-0.2 rounded-full uppercase no-underline">
                DECO
              </span>
            </button>
            <button
              onClick={() => handleNavClick('investor-relations')}
              className="text-white hover:text-[#F6D9A8] underline underline-offset-8 decoration-white/80 hover:decoration-[#4DC3C0] py-1 transition-colors cursor-pointer"
            >
              Investor Relations
            </button>
            <button
              onClick={() => handleNavClick('news')}
              className="text-white hover:text-[#F6D9A8] underline underline-offset-8 decoration-white/80 hover:decoration-[#4DC3C0] py-1 transition-colors cursor-pointer"
            >
              News
            </button>
          </nav>

          {/* Action CTAs */}
          <div className="flex items-center gap-3">
            {/* Secure Portal Dropdown Button */}
            <div className="relative" ref={portalRef}>
              <button
                onClick={() => setPortalDropdownOpen(!portalDropdownOpen)}
                className="hidden sm:flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-full bg-white text-[#0B5CAD] hover:bg-[#0B5CAD] hover:text-white border border-white transition-all shadow-sm cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Client Access</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {portalDropdownOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-2xl border border-[#C9DCEE] p-2 z-50 text-left animate-in fade-in">
                  <div className="px-3 py-2 border-b border-[#C9DCEE] mb-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#0B5CAD]">
                      Digital Banking Gateways
                    </p>
                    <p className="text-xs text-[#0A2A43]/75">Select your access method</p>
                  </div>

                  <button
                    onClick={() => {
                      setPortalDropdownOpen(false);
                      onOpenPortal('corporate');
                    }}
                    className="w-full text-left p-2.5 rounded-lg hover:bg-[#EAF2FA] transition-colors flex items-start gap-3 group cursor-pointer"
                  >
                    <div className="p-2 bg-[#EAF2FA] text-[#0B5CAD] rounded-lg mt-0.5 group-hover:bg-[#0B5CAD] group-hover:text-white transition-colors">
                      <Building className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-[#0A2A43] block group-hover:text-[#0B5CAD]">
                        Standard Login
                      </span>
                      <span className="text-[11px] text-[#0A2A43]/70 block">
                        Corporate FX, Term Deposits &amp; HGAM Funds
                      </span>
                    </div>
                  </button>

                  <button
                    onClick={() => {
                      setPortalDropdownOpen(false);
                      onOpenPortal('next-of-kin');
                    }}
                    className="w-full text-left p-2.5 rounded-lg bg-amber-50/70 hover:bg-amber-50 border border-amber-200/80 transition-colors flex items-start gap-3 group cursor-pointer mt-1"
                  >
                    <div className="p-2 bg-amber-100 text-amber-800 rounded-lg mt-0.5">
                      <Lock className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#0A2A43] block">
                          Login for Next of Kin
                        </span>
                        <span className="text-[9px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 whitespace-nowrap">
                          Temporarily Restricted
                        </span>
                      </div>
                      <span className="text-[11px] text-amber-900/80 block mt-0.5">
                        Temporarily unavailable during compliance review
                      </span>
                    </div>
                  </button>
                </div>
              )}
            </div>

            {/* Direct Banker Inquiry Button */}
            <button
              onClick={() => handleNavClick('contact')}
              className="bg-white text-[#0B5CAD] hover:bg-[#0B5CAD] hover:text-white border border-white px-4 py-2 rounded-full text-xs font-bold tracking-wider uppercase shadow-sm transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
            >
              <span>Contact Us</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>

            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="xl:hidden p-2 rounded-lg text-white hover:bg-white/15 focus:outline-none cursor-pointer"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* 3. MOBILE MENU DRAWER */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-white text-[#0A2A43] border-b border-[#C9DCEE] px-6 py-5 space-y-4 shadow-xl">
          <div className="flex flex-col space-y-2 text-sm font-semibold">
            <button
              onClick={() => handleNavClick('who-we-are')}
              className="text-left py-2 border-b border-[#C9DCEE] text-[#0A2A43] hover:text-[#0B5CAD]"
            >
              Who We Are
            </button>
            <button
              onClick={() => handleNavClick('what-we-do')}
              className="text-left py-2 border-b border-[#C9DCEE] text-[#0A2A43] hover:text-[#0B5CAD]"
            >
              What We Do (Investment Banking Services)
            </button>
            <button
              onClick={() => handleNavClick('deals')}
              className="text-left py-2 border-b border-[#C9DCEE] text-[#0A2A43] hover:text-[#0B5CAD]"
            >
              Deals &amp; Track Record
            </button>
            <button
              onClick={() => handleNavClick('where-we-are')}
              className="text-left py-2 border-b border-[#C9DCEE] text-[#0A2A43] hover:text-[#0B5CAD]"
            >
              Where We Are (Global Offices)
            </button>
            <button
              onClick={() => handleNavClick('savings')}
              className="text-left py-2 border-b border-[#C9DCEE] text-[#0A2A43] hover:text-[#0B5CAD] flex items-center justify-between"
            >
              <span>Savings &amp; Term Deposits</span>
              <span className="text-[10px] bg-[#EAF2FA] text-[#0B5CAD] border border-[#C9DCEE] px-2 py-0.5 rounded-full font-bold">
                DECO
              </span>
            </button>
            <button
              onClick={() => handleNavClick('investor-relations')}
              className="text-left py-2 border-b border-[#C9DCEE] text-[#0A2A43] hover:text-[#0B5CAD]"
            >
              Investor Relations &amp; Ratings
            </button>
            <button
              onClick={() => handleNavClick('news')}
              className="text-left py-2 border-b border-[#C9DCEE] text-[#0A2A43] hover:text-[#0B5CAD]"
            >
              News &amp; Press Releases
            </button>
          </div>

          <div className="pt-2 border-t border-[#C9DCEE] space-y-2">
            <p className="text-xs uppercase font-bold text-[#0B5CAD]">Client Access</p>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenPortal('corporate');
              }}
              className="w-full text-left py-2 px-3 bg-[#EAF2FA] hover:bg-[#0B5CAD] hover:text-white rounded-lg text-xs font-semibold text-[#0A2A43] flex items-center justify-between transition-colors"
            >
              <span>Standard Login</span>
              <Lock className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenPortal('next-of-kin');
              }}
              className="w-full text-left py-2 px-3 bg-amber-50 hover:bg-amber-100/80 border border-amber-200 rounded-lg text-xs font-semibold text-[#0A2A43] flex items-center justify-between gap-2 transition-colors"
            >
              <span className="flex items-center gap-2">
                <span>Login for Next of Kin</span>
                <span className="text-[9px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                  Temporarily Restricted
                </span>
              </span>
              <Lock className="w-3.5 h-3.5 text-amber-700 flex-shrink-0" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
