import React from 'react';
import { Compass, Globe2, Building, Landmark, ChevronRight } from 'lucide-react';

interface CorporateBridgeBannerProps {
  onNavigate: (sectionId: string) => void;
}

export const CorporateBridgeBanner: React.FC<CorporateBridgeBannerProps> = ({ onNavigate }) => {
  return (
    <section id="who-we-are" className="py-14 bg-transparent scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="bg-white rounded-2xl border border-[#C9DCEE] shadow-md p-6 sm:p-10">
          {/* Section Header */}
          <div className="max-w-3xl mb-10">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0B5CAD] mb-2">
              <Compass className="w-4 h-4 text-[#4DC3C0]" />
              <span>Institutional Identity &amp; Strategic Positioning</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B5CAD] tracking-tight leading-tight">
              A Specialized Financial Bridge Across Three Continents
            </h2>
            <p className="text-[#0A2A43] mt-4 text-base sm:text-lg leading-relaxed">
              Haitong Bank is a European regulated investment bank headquartered in Lisbon, combining decades of Iberian and European market experience with the financial power and institutional reach of Haitong Securities, one of China’s leading securities houses.
            </p>
          </div>

          {/* The 3 Pillars of the Bridge */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Pillar 1: Europe */}
            <div className="bg-[#EAF2FA] border border-[#C9DCEE] rounded-xl p-6 relative hover:shadow-lg transition-all group">
              <div className="w-12 h-12 rounded-xl bg-white border border-[#C9DCEE] text-[#0B5CAD] flex items-center justify-center mb-5 group-hover:bg-[#0B5CAD] group-hover:text-white transition-colors">
                <Landmark className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#0B5CAD]">
                European Heritage
              </span>
              <h3 className="text-xl font-bold text-[#0B5CAD] mt-1 mb-3">
                Lisbon Headquarters &amp; European Hubs
              </h3>
              <p className="text-sm text-[#0A2A43] leading-relaxed">
                Operating with a full European banking license granted by the Bank of Portugal and the European Central Bank. Our teams in Lisbon, Madrid, London, Paris, and Warsaw provide local corporate coverage, advisory, and syndicated debt solutions.
              </p>
              <div className="mt-5 pt-4 border-t border-[#C9DCEE] flex items-center justify-between text-xs font-bold text-[#0B5CAD]">
                <span>Branches in Lisbon, Madrid, London, Paris &amp; Warsaw</span>
              </div>
            </div>

            {/* Pillar 2: China */}
            <div className="bg-[#EAF2FA] border border-[#C9DCEE] rounded-xl p-6 relative hover:shadow-lg transition-all group">
              <div className="w-12 h-12 rounded-xl bg-white border border-[#C9DCEE] text-[#0B5CAD] flex items-center justify-center mb-5 group-hover:bg-[#0B5CAD] group-hover:text-white transition-colors">
                <Globe2 className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#0B5CAD]">
                Chinese Capital Gateway
              </span>
              <h3 className="text-xl font-bold text-[#0B5CAD] mt-1 mb-3">
                Haitong Securities Parentage
              </h3>
              <p className="text-sm text-[#0A2A43] leading-relaxed">
                Wholly owned by Haitong Securities Co., Ltd., dual-listed in Shanghai (SSE: 600837) and Hong Kong (HKEX: 6837). We offer unprecedented access to Chinese institutional liquidity, sovereign funds, Panda bond issuances, and strategic investors.
              </p>
              <div className="mt-5 pt-4 border-t border-[#C9DCEE] flex items-center justify-between text-xs font-bold text-[#0B5CAD]">
                <span>Shanghai HQ &amp; Macau Lusophone Platform</span>
              </div>
            </div>

            {/* Pillar 3: Latin America */}
            <div className="bg-[#EAF2FA] border border-[#C9DCEE] rounded-xl p-6 relative hover:shadow-lg transition-all group">
              <div className="w-12 h-12 rounded-xl bg-white border border-[#C9DCEE] text-[#0B5CAD] flex items-center justify-center mb-5 group-hover:bg-[#0B5CAD] group-hover:text-white transition-colors">
                <Building className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#0B5CAD]">
                Emerging Americas
              </span>
              <h3 className="text-xl font-bold text-[#0B5CAD] mt-1 mb-3">
                Haitong Banco de Investimento do Brasil
              </h3>
              <p className="text-sm text-[#0A2A43] leading-relaxed">
                Based on Avenida Faria Lima in São Paulo, our Brazilian bank is a renowned market leader in infrastructure debentures, power transmission financing, agribusiness, and cross-border Brazil-China bilateral investments.
              </p>
              <div className="mt-5 pt-4 border-t border-[#C9DCEE] flex items-center justify-between text-xs font-bold text-[#0B5CAD]">
                <span>Full Investment Banking License in Brazil</span>
              </div>
            </div>
          </div>

          {/* Corporate Commitment Banner */}
          <div className="mt-10 bg-gradient-to-r from-[#0A3A5C] via-[#0B4A6B] to-[#1F7F95] rounded-2xl p-8 sm:p-10 text-white shadow-lg flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="space-y-2 max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-wider text-[#4DC3C0]">
                Executive Commitment
              </span>
              <h3 className="text-2xl font-bold text-white tracking-tight">
                Driving Sustainable Growth &amp; Cross-Border Synergy
              </h3>
              <p className="text-sm text-white/90 leading-relaxed">
                We leverage our multilateral positioning to assist clients with complex cross-border challenges, ESG-aligned green financing frameworks, and strategic cross-border acquisitions.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 flex-shrink-0">
              <button
                onClick={() => onNavigate('what-we-do')}
                className="bg-white text-[#0B5CAD] hover:bg-[#0B5CAD] hover:text-white border border-white px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider shadow transition-all flex items-center gap-2 cursor-pointer"
              >
                <span>Our Business Lines</span>
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onNavigate('where-we-are')}
                className="bg-white/15 hover:bg-white text-white hover:text-[#0B5CAD] border border-white/40 px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
              >
                <span>View Global Presence</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
