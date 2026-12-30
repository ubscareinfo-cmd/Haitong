import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  TrendingUp,
  CheckCircle2,
  ExternalLink
} from 'lucide-react';

interface HeroSliderProps {
  onNavigate: (sectionId: string) => void;
  onOpenPortal: (tab?: 'corporate' | 'retail') => void;
}

export const HeroSlider: React.FC<HeroSliderProps> = ({ onNavigate, onOpenPortal }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const slides = [
    {
      id: 0,
      kicker: 'Cross-Border Investment Banking',
      title: 'A Financial Bridge Connecting Europe, China, and Latin America',
      subtitle:
        'Headquartered in Lisbon and backed by Haitong Securities, we structure landmark cross-border corporate finance, M&A advisory, and capital markets transactions across three continents.',
      imageBg: 'from-[#0A3A5C] via-[#0B4A6B] to-[#1F7F95]',
      pattern:
        'radial-gradient(circle at 82% 28%, rgba(77,195,192,0.28) 0%, rgba(242,180,138,0.12) 35%, transparent 65%)',
      badges: [
        'European Central Bank & Banco de Portugal Regulated',
        'Parent Group: Haitong Securities Co., Ltd.',
        'Fitch BBB Rating'
      ],
      primaryBtnText: 'Explore What We Do',
      primaryTarget: 'what-we-do',
      secondaryBtnText: 'View Landmark Deals',
      secondaryTarget: 'deals',
      cardMetric: {
        value: '€35B+',
        label: 'Cumulative Structured Debt & Advisory',
        sub: 'Across European & Latin American markets'
      }
    },
    {
      id: 1,
      kicker: 'Global Capital Markets & Green Debt',
      title: 'Landmark DCM & ESG Debt Underwriting Excellence',
      subtitle:
        'Proven expertise as Joint Bookrunner and Mandated Arranger on major European green bonds, commercial paper programs, and infrastructure debentures.',
      imageBg: 'from-[#0A3A5C] via-[#0B4A6B] to-[#1F7F95]',
      pattern:
        'radial-gradient(circle at 78% 35%, rgba(77,195,192,0.28) 0%, rgba(246,217,168,0.12) 38%, transparent 65%)',
      badges: [
        'EDP €750M Green Bond Bookrunner',
        'Iberian & Brazilian Market Leader',
        'SFDR & EU Taxonomy Compliant'
      ],
      primaryBtnText: 'Capital Markets Division',
      primaryTarget: 'what-we-do',
      secondaryBtnText: 'Recent Tombstones',
      secondaryTarget: 'deals',
      cardMetric: {
        value: '100+',
        label: 'Benchmark Debt Issuances Managed',
        sub: 'Distributed to global institutional investors'
      }
    },
    {
      id: 2,
      kicker: 'Institutional & Retail Savings',
      title: 'Guaranteed Term Deposits with Exceptional Returns',
      subtitle:
        'Distinguished by DECO PROteste for standout saver value. Enjoy gross returns up to 3.50% TANB, 100% protected up to €100,000 by the Portuguese Deposit Guarantee Fund.',
      imageBg: 'from-[#0A3A5C] via-[#0B4A6B] to-[#1F7F95]',
      pattern:
        'radial-gradient(circle at 75% 40%, rgba(77,195,192,0.28) 0%, rgba(242,180,138,0.14) 38%, transparent 62%)',
      badges: [
        'DECO PROteste Selected Protocol',
        'Protected by Portuguese FGD (€100,000)',
        'Fixed 6, 12, 24 & 36 Months'
      ],
      primaryBtnText: 'Simulate Term Deposit',
      primaryTarget: 'savings',
      secondaryBtnText: 'Access Deposits Portal',
      isPortalAction: true,
      cardMetric: {
        value: '3.50%',
        label: 'Gross Annual Nominal Rate (TANB)',
        sub: '12-Month DECO Protocol Featured Deposit'
      }
    }
  ];

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [isPaused, slides.length]);

  const slide = slides[currentSlide];

  return (
    <section
      className="relative overflow-hidden bg-[#0A3A5C] text-white min-h-[580px] lg:min-h-[640px] flex items-center"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Deep Teal-Navy to Aurora Teal Background Gradient */}
      <div
        className={`absolute inset-0 bg-gradient-to-br ${slide.imageBg} transition-colors duration-1000`}
        style={{ backgroundImage: slide.pattern }}
      />

      {/* Subtle aurora / sunset coastal glow */}
      <div
        className="absolute inset-x-0 bottom-0 h-32 pointer-events-none opacity-35"
        style={{
          background:
            'linear-gradient(180deg, transparent 0%, rgba(242,180,138,0.22) 60%, rgba(246,217,168,0.35) 100%)'
        }}
      />

      {/* Stylized Lighthouse & Aurora Beam Illustration Overlay */}
      <div className="absolute right-[2%] bottom-0 w-[45%] h-[90%] opacity-20 pointer-events-none hidden md:block">
        <svg viewBox="0 0 600 500" className="w-full h-full" fill="none">
          {/* Aurora arcs */}
          <path d="M 40,140 Q 260,30 560,110" stroke="#4DC3C0" strokeWidth="2.5" strokeOpacity="0.8" />
          <path d="M 80,190 Q 300,70 580,160" stroke="#F6D9A8" strokeWidth="1.5" strokeOpacity="0.6" />
          {/* Lighthouse beam */}
          <polygon points="430,185 110,95 110,275" fill="url(#lighthouseBeam)" />
          {/* Lighthouse tower */}
          <path d="M415 470 L424 210 L446 210 L455 470 Z" fill="#FFFFFF" fillOpacity="0.55" />
          <rect x="421" y="182" width="28" height="28" rx="2" fill="#F6D9A8" fillOpacity="0.8" />
          <polygon points="418,182 435,160 452,182" fill="#FFFFFF" fillOpacity="0.7" />
          <circle cx="435" cy="196" r="7" fill="#F6D9A8" />
          {/* Coastal horizon */}
          <path d="M0 470 Q 300 445 600 470 L600 500 L0 500 Z" fill="#0A3A5C" fillOpacity="0.6" />
          <defs>
            <linearGradient id="lighthouseBeam" x1="430" y1="185" x2="110" y2="185" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F6D9A8" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#4DC3C0" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-8 py-16 lg:py-24 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Main Slide Content */}
          <div className="lg:col-span-8 space-y-6">
            {/* Kicker badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 backdrop-blur-md border border-[#4DC3C0]/40 text-[#F6D9A8] text-xs font-bold tracking-wider uppercase">
              <span className="w-2 h-2 rounded-full bg-[#4DC3C0]" />
              <span>{slide.kicker}</span>
            </div>

            {/* Slide Title */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[46px] font-extrabold tracking-tight leading-[1.15] text-white">
              {slide.title}
            </h1>

            {/* Subtitle description */}
            <p className="text-base sm:text-lg text-white/90 max-w-2xl font-normal leading-relaxed">
              {slide.subtitle}
            </p>

            {/* Badges / Accreditations */}
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
              {slide.badges.map((badge, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-1.5 text-xs text-white bg-white/10 border border-white/20 px-3 py-1 rounded-full"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#4DC3C0] flex-shrink-0" />
                  <span>{badge}</span>
                </div>
              ))}
            </div>

            {/* Slide Action Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-4">
              <button
                onClick={() => onNavigate(slide.primaryTarget)}
                className="bg-white text-[#0B5CAD] hover:bg-[#0B5CAD] hover:text-white border border-white font-bold uppercase px-7 py-3.5 rounded-full text-xs tracking-wider shadow-lg transition-all flex items-center gap-2 active:scale-95 cursor-pointer"
              >
                <span>{slide.primaryBtnText}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => {
                  if (slide.isPortalAction) {
                    onOpenPortal('retail');
                  } else if (slide.secondaryTarget) {
                    onNavigate(slide.secondaryTarget);
                  }
                }}
                className="bg-white/15 hover:bg-white text-white hover:text-[#0B5CAD] font-bold uppercase px-6 py-3.5 rounded-full text-xs tracking-wider border border-white/40 backdrop-blur-sm transition-all flex items-center gap-2 active:scale-95 cursor-pointer"
              >
                <span>{slide.secondaryBtnText}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Right Highlight Card (Financial Key Metric) */}
          <div className="lg:col-span-4 flex flex-col items-start lg:items-end">
            <div className="w-full max-w-sm bg-white/12 backdrop-blur-md rounded-2xl p-6 border border-white/25 shadow-2xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-white/20">
                <span className="text-xs uppercase font-bold tracking-wider text-white flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-[#4DC3C0]" />
                  Verified Mandate
                </span>
                <span className="text-[10px] font-mono font-bold text-[#0A2A43] bg-[#4DC3C0] px-2.5 py-0.5 rounded-full">
                  ACTIVE 2024
                </span>
              </div>

              <div>
                <span className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
                  {slide.cardMetric.value}
                </span>
                <p className="text-sm font-semibold text-[#F6D9A8] mt-1">
                  {slide.cardMetric.label}
                </p>
                <p className="text-xs text-white/80 mt-1">{slide.cardMetric.sub}</p>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => onNavigate('deals')}
                  className="w-full py-2.5 px-4 text-xs font-bold uppercase tracking-wider bg-white text-[#0B5CAD] hover:bg-[#0B5CAD] hover:text-white rounded-full flex items-center justify-between transition-colors cursor-pointer"
                >
                  <span>Explore Deal Tombstones</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Carousel Bottom Controls */}
        <div className="flex items-center justify-between mt-12 pt-6 border-t border-white/20">
          <div className="flex items-center gap-2.5">
            {slides.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentSlide(idx)}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  currentSlide === idx ? 'w-8 bg-[#4DC3C0]' : 'w-2.5 bg-white/35 hover:bg-white/60'
                }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
            <span className="text-xs text-white/80 ml-3 font-mono">
              0{currentSlide + 1} / 0{slides.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)}
              className="p-2 rounded-full bg-white/15 hover:bg-white text-white hover:text-[#0B5CAD] transition-colors cursor-pointer"
              aria-label="Previous slide"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => setCurrentSlide((prev) => (prev + 1) % slides.length)}
              className="p-2 rounded-full bg-white/15 hover:bg-white text-white hover:text-[#0B5CAD] transition-colors cursor-pointer"
              aria-label="Next slide"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
