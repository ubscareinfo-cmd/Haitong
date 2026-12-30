import React from 'react';
import { HaitongLogo } from './HaitongLogo';
import { WhatsAppIcon, WHATSAPP_URL, WHATSAPP_LABEL } from './WhatsAppIcon';
import {
  ShieldCheck,
  Building,
  Globe2,
  Lock,
  ArrowUp,
  ExternalLink,
  ChevronRight
} from 'lucide-react';

interface FooterProps {
  onNavigate: (sectionId: string) => void;
  onOpenPortal: (tab?: 'corporate' | 'retail' | 'hgam') => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenPortal }) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-gradient-to-b from-[#0A3A5C] to-[#0B4A6B] text-[#EAF2FA] text-xs border-t border-white/15">
      
      {/* 1. Main Footer Navigation Columns */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          
          {/* Col 1: Brand & Profile */}
          <div className="lg:col-span-2 space-y-5">
            <HaitongLogo variant="light" />
            
            <p className="text-[#C9DCEE] text-xs leading-relaxed max-w-sm">
              Haitong Bank S.A. is a European regulated investment bank headquartered in Lisbon, wholly owned by Haitong Securities Co., Ltd. We provide a strategic cross-border financial bridge connecting European, Chinese, and Latin American capital markets.
            </p>

            <div className="space-y-1.5 text-[11px] text-[#C9DCEE] font-mono">
              <p>Registered Office: Rua Alexandre Herculano, 38, Lisbon</p>
              <p>Commercial Registry: Lisbon NIPC 501 385 932</p>
              <p>Share Capital: €422,015,483 fully paid</p>
              <p>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#EAF2FA] hover:text-white hover:underline transition-colors"
                >
                  <WhatsAppIcon className="w-3.5 h-3.5 text-[#25D366] flex-shrink-0" />
                  <span>{WHATSAPP_LABEL}</span>
                </a>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => onOpenPortal('corporate')}
                className="px-4 py-1.5 bg-white hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white rounded-full text-[11px] font-bold uppercase tracking-wider border border-white hover:border-[#0B5CAD] flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Lock className="w-3 h-3" />
                <span>Corporate FX Portal</span>
              </button>
              <button
                onClick={() => onOpenPortal('retail')}
                className="px-4 py-1.5 bg-white/10 hover:bg-white text-white hover:text-[#0B5CAD] rounded-full text-[11px] font-bold uppercase tracking-wider border border-white/30 flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <ShieldCheck className="w-3 h-3 text-[#4DC3C0]" />
                <span>Term Deposits</span>
              </button>
            </div>
          </div>

          {/* Col 2: What We Do */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white border-b border-white/15 pb-2">
              What We Do
            </h4>
            <ul className="space-y-2 text-xs text-[#C9DCEE]">
              <li>
                <button
                  onClick={() => onNavigate('what-we-do')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Corporate &amp; Project Financing
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('what-we-do')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Mergers &amp; Acquisitions (M&amp;A)
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('what-we-do')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Capital Markets (DCM &amp; ECM)
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('what-we-do')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Fixed Income &amp; Treasury
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('what-we-do')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Corporate Derivatives
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('what-we-do')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  HGAM Asset Management
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Global Presence */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white border-b border-white/15 pb-2">
              Global Presence
            </h4>
            <ul className="space-y-2 text-xs text-[#C9DCEE]">
              <li>
                <button onClick={() => onNavigate('where-we-are')} className="hover:text-white transition-colors cursor-pointer">
                  Lisbon (Headquarters)
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('where-we-are')} className="hover:text-white transition-colors cursor-pointer">
                  Madrid Branch
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('where-we-are')} className="hover:text-white transition-colors cursor-pointer">
                  London Branch
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('where-we-are')} className="hover:text-white transition-colors cursor-pointer">
                  Paris Representative Office
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('where-we-are')} className="hover:text-white transition-colors cursor-pointer">
                  Warsaw Branch (CEE)
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('where-we-are')} className="hover:text-white transition-colors cursor-pointer">
                  São Paulo (Haitong Brasil)
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('where-we-are')} className="hover:text-white transition-colors cursor-pointer">
                  Macau Branch
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Corporate & Transparency */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white border-b border-white/15 pb-2">
              Investor Relations &amp; ESG
            </h4>
            <ul className="space-y-2 text-xs text-[#C9DCEE]">
              <li>
                <button onClick={() => onNavigate('investor-relations')} className="hover:text-white transition-colors cursor-pointer">
                  Consolidated Financial Reports
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('investor-relations')} className="hover:text-white transition-colors cursor-pointer">
                  Pillar 3 &amp; Risk Disclosures
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('investor-relations')} className="hover:text-white transition-colors cursor-pointer">
                  Institutional Credit Ratings
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('savings')} className="hover:text-white transition-colors cursor-pointer">
                  DECO PROteste Term Deposits
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('news')} className="hover:text-white transition-colors cursor-pointer">
                  Press Releases &amp; Insights
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('contact')} className="hover:text-white transition-colors cursor-pointer">
                  Careers &amp; Job Opportunities
                </button>
              </li>
            </ul>
          </div>

        </div>

        {/* 2. Regulatory Compliance Banner */}
        <div className="mt-14 pt-8 border-t border-white/15 text-[11px] text-[#C9DCEE] leading-relaxed space-y-3">
          <div className="flex flex-wrap items-center gap-3 text-white font-semibold">
            <ShieldCheck className="w-4 h-4 text-[#4DC3C0]" />
            <span>Supervisory &amp; Regulatory Authorities:</span>
            <span className="text-[#C9DCEE] font-normal">
              Banco de Portugal (Registration No. 0048) • CMVM (Registration No. 165) • European Central Bank (ECB) • Banco de España (No. 1493) • UK Prudential Regulation Authority &amp; Financial Conduct Authority (FCA) • KNF (Poland) • Banco Central do Brasil &amp; CVM • AMCM (Macao).
            </span>
          </div>

          <p>
            Deposits placed with Haitong Bank S.A. in Portugal are guaranteed by the Fundo de Garantia de Depósitos (Portuguese Deposit Guarantee Fund), established under Portuguese Decree-Law no. 298/92, up to the maximum limit of €100,000 per depositor.
          </p>
        </div>

        {/* 3. Bottom Legal Links & Copyright */}
        <div className="mt-8 pt-6 border-t border-white/15 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] text-[#C9DCEE]">
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <span>© 2024 Haitong Bank, S.A. All rights reserved.</span>
            <a href="#privacy" onClick={(e) => { e.preventDefault(); }} className="hover:text-white transition-colors">
              Privacy Policy
            </a>
            <a href="#cookies" onClick={(e) => { e.preventDefault(); }} className="hover:text-white transition-colors">
              Cookies Policy
            </a>
            <a href="#whistleblowing" onClick={(e) => { e.preventDefault(); }} className="hover:text-white transition-colors">
              Whistleblowing Channel
            </a>
            <a href="#complaints" onClick={(e) => { e.preventDefault(); }} className="hover:text-white transition-colors">
              Complaints Book
            </a>
            <a href="#mifid" onClick={(e) => { e.preventDefault(); }} className="hover:text-white transition-colors">
              MiFID II
            </a>
          </div>

          <button
            onClick={scrollToTop}
            className="flex items-center gap-1.5 text-[#0B5CAD] bg-white hover:bg-[#0B5CAD] hover:text-white transition-colors px-4 py-1.5 rounded-full font-bold uppercase tracking-wider border border-white cursor-pointer"
            aria-label="Back to top"
          >
            <span>Top</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>
    </footer>
  );
};
