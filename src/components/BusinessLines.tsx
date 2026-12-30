import React, { useState } from 'react';
import {
  Building2,
  Handshake,
  TrendingUp,
  Landmark,
  ShieldCheck,
  PieChart,
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  Mail
} from 'lucide-react';
import { BUSINESS_LINES } from '../data/haitongData';
import { BusinessLine } from '../types';

interface BusinessLinesProps {
  onSelectBusinessLine: (line: BusinessLine) => void;
  onFilterDeals: (businessLineTitle: string) => void;
  onContactDivision: (divisionTitle: string) => void;
}

export const BusinessLines: React.FC<BusinessLinesProps> = ({
  onFilterDeals,
  onContactDivision
}) => {
  const [selectedId, setSelectedId] = useState<string>(BUSINESS_LINES[0].id);

  const activeLine = BUSINESS_LINES.find((b) => b.id === selectedId) || BUSINESS_LINES[0];

  const getIcon = (name: string) => {
    switch (name) {
      case 'Building2':
        return <Building2 className="w-5 h-5" />;
      case 'Handshake':
        return <Handshake className="w-5 h-5" />;
      case 'TrendingUp':
        return <TrendingUp className="w-5 h-5" />;
      case 'Landmark':
        return <Landmark className="w-5 h-5" />;
      case 'ShieldCheck':
        return <ShieldCheck className="w-5 h-5" />;
      case 'PieChart':
      default:
        return <PieChart className="w-5 h-5" />;
    }
  };

  return (
    <section id="what-we-do" className="py-14 bg-transparent scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="bg-[#EAF2FA] rounded-2xl border border-[#C9DCEE] shadow-md p-6 sm:p-10">
          {/* Section Heading */}
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0B5CAD] block mb-2">
                Solutions &amp; Expertise
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B5CAD] tracking-tight">
                What We Do — Investment Banking Services
              </h2>
              <p className="text-[#0A2A43] mt-3 text-base">
                Comprehensive financial structuring, advisory, capital market underwriting, and institutional asset management.
              </p>
            </div>

            <div className="text-xs text-[#0A2A43] font-semibold bg-white px-4 py-2 rounded-full border border-[#C9DCEE] shadow-sm">
              <span>Regulated Activities: </span>
              <span className="text-[#0B5CAD] font-bold">Banking, Underwriting &amp; Asset Management</span>
            </div>
          </div>

          {/* Horizontal Navigation Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 mb-8">
            {BUSINESS_LINES.map((line) => {
              const isActive = line.id === selectedId;
              return (
                <button
                  key={line.id}
                  onClick={() => setSelectedId(line.id)}
                  className={`flex flex-col items-center justify-center p-3 sm:p-4 rounded-xl text-center transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#0B5CAD] text-white shadow-md ring-2 ring-[#0B5CAD]'
                      : 'bg-white hover:bg-white/80 text-[#0A2A43] border border-[#C9DCEE] hover:border-[#0B5CAD]'
                  }`}
                >
                  <div
                    className={`mb-2 p-2 rounded-lg ${
                      isActive ? 'bg-[#4DC3C0] text-[#0A2A43]' : 'bg-[#EAF2FA] text-[#0B5CAD]'
                    }`}
                  >
                    {getIcon(line.iconName)}
                  </div>
                  <span className="text-xs font-bold leading-tight line-clamp-2">
                    {line.shortTitle}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Detailed Business Line Card */}
          <div className="bg-white rounded-2xl border border-[#C9DCEE] shadow-sm p-6 sm:p-10 transition-all">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Description & Core Services */}
              <div className="lg:col-span-7 space-y-6">
                <div>
                  <div className="inline-flex items-center gap-2 text-xs font-bold text-[#0B5CAD] uppercase tracking-wider mb-1">
                    <span>Investment Banking Division</span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0B5CAD] tracking-tight">
                    {activeLine.title}
                  </h3>
                  <p className="text-sm font-semibold text-[#0A2A43] mt-2 italic">
                    "{activeLine.tagline}"
                  </p>
                  <p className="text-sm text-[#0A2A43]/90 mt-4 leading-relaxed">
                    {activeLine.overview}
                  </p>
                </div>

                {/* Core Services Checklist */}
                <div>
                  <h4 className="text-xs uppercase font-extrabold tracking-wider text-[#0B5CAD] mb-3 flex items-center gap-2">
                    <FileCheck2 className="w-4 h-4 text-[#4DC3C0]" />
                    <span>Key Structuring &amp; Execution Capabilities</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {activeLine.coreServices.map((service, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2 text-xs text-[#0A2A43] bg-[#EAF2FA] p-2.5 rounded-lg border border-[#C9DCEE]"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#2E9E6B] flex-shrink-0 mt-0.5" />
                        <span className="font-medium">{service}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-4 pt-3">
                  <button
                    onClick={() => onContactDivision(activeLine.title)}
                    className="bg-white text-[#0B5CAD] hover:bg-[#0B5CAD] hover:text-white border border-[#0B5CAD] text-xs font-bold uppercase tracking-wider px-6 py-3 rounded-full shadow-sm transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Speak with Division Banker</span>
                  </button>

                  <button
                    onClick={() => onFilterDeals(activeLine.title)}
                    className="bg-[#EAF2FA] hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-[#C9DCEE] text-xs font-bold uppercase tracking-wider px-6 py-3 rounded-full transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <span>View Division Deals</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Right Column: Highlights, Sectors & Coverage Head */}
              <div className="lg:col-span-5 bg-[#EAF2FA] rounded-xl p-6 border border-[#C9DCEE] space-y-5">
                <div>
                  <span className="text-[11px] uppercase font-bold tracking-wider text-[#0B5CAD] block mb-1">
                    Track Record Highlights
                  </span>
                  <ul className="space-y-2 mt-2">
                    {activeLine.keyHighlights.map((hl, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-[#0A2A43]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#4DC3C0] mt-1.5 flex-shrink-0" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-3 border-t border-[#C9DCEE]">
                  <span className="text-[11px] uppercase font-bold tracking-wider text-[#0B5CAD] block mb-2">
                    Representative Industry Sectors
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {activeLine.representativeSectors.map((sector, idx) => (
                      <span
                        key={idx}
                        className="text-[11px] font-semibold bg-white border border-[#C9DCEE] text-[#0A2A43] px-2.5 py-1 rounded-full"
                      >
                        {sector}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#C9DCEE]">
                  <span className="text-[11px] uppercase font-bold tracking-wider text-[#0B5CAD] block mb-1">
                    Origination &amp; Mandate Contact
                  </span>
                  <p className="text-xs font-bold text-[#0A2A43]">{activeLine.contactHead}</p>
                  <p className="text-[11px] text-[#0A2A43]/75 mt-0.5">
                    Contact via European or Latin American desk
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
