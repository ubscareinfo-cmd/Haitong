import React, { useState } from 'react';
import {
  FileText,
  Download,
  Shield,
  TrendingUp,
  CheckCircle2,
  Calendar,
  Building,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { CREDIT_RATINGS, FINANCIAL_REPORTS } from '../data/haitongData';
import { FinancialReport } from '../types';

interface InvestorRelationsProps {
  onDownloadReport: (report: FinancialReport) => void;
}

export const InvestorRelations: React.FC<InvestorRelationsProps> = ({ onDownloadReport }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = [
    'All',
    'Annual Reports',
    'Half-Year Reports',
    'Pillar 3 & Risk',
    'ESG & Sustainability'
  ];

  const filteredReports = FINANCIAL_REPORTS.filter((rep) => {
    if (selectedCategory === 'All') return true;
    return rep.category === selectedCategory;
  });

  return (
    <section id="investor-relations" className="py-14 bg-transparent scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="bg-white rounded-2xl border border-[#C9DCEE] shadow-md p-6 sm:p-10">
          {/* Section Header */}
          <div className="max-w-3xl mb-12">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0B5CAD] mb-2">
              <TrendingUp className="w-4 h-4 text-[#4DC3C0]" />
              <span>Transparency &amp; Governance</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B5CAD] tracking-tight uppercase">
              Investor Relations &amp; Credit Ratings
            </h2>
            <p className="text-[#0A2A43]/80 mt-3 text-base leading-relaxed">
              Direct access to Haitong Bank’s financial statements, regulatory capital disclosures, institutional ratings, and ESG commitments.
            </p>
          </div>

          {/* 1. CREDIT RATINGS MATRIX */}
          <div className="mb-14">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#0B5CAD] flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#4DC3C0]" />
                <span>Institutional Credit Ratings</span>
              </h3>
              <span className="text-xs text-[#0A2A43]/60 font-mono">Affirmed 2023-2024</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {CREDIT_RATINGS.map((rating, idx) => (
                <div
                  key={idx}
                  className="bg-[#EAF2FA] border border-[#C9DCEE] rounded-xl p-6 hover:border-[#0B5CAD] transition-all relative overflow-hidden"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-[#0A2A43]">{rating.agency}</span>
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-[#2E9E6B]/15 text-[#1F704B] border border-[#2E9E6B]/30 px-2.5 py-0.5 rounded-full">
                      {rating.category}
                    </span>
                  </div>

                  <div className="flex items-baseline gap-3 my-2">
                    <span className="text-4xl font-extrabold text-[#0B5CAD] tracking-tight font-mono">
                      {rating.rating}
                    </span>
                    <span className="text-xs font-semibold text-[#0A2A43]/80">
                      Outlook: <strong className="text-[#2E9E6B]">{rating.outlook}</strong>
                    </span>
                  </div>

                  <div className="pt-3 border-t border-[#C9DCEE] text-xs text-[#0A2A43]/75 flex justify-between items-center">
                    <span>Short-Term: <strong className="text-[#0A2A43]">{rating.shortTerm}</strong></span>
                    <span>Date: {rating.dateAffirmed}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 2. FINANCIAL STATEMENTS & PILLAR 3 DISCLOSURES */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
              <div>
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#0B5CAD] flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#4DC3C0]" />
                  <span>Financial Reports &amp; Publications</span>
                </h3>
                <p className="text-xs text-[#0A2A43]/70 mt-0.5">Audited consolidated accounts and risk reporting.</p>
              </div>

              {/* Category tabs */}
              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`text-xs font-bold px-3.5 py-1.5 rounded-full border transition-all cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-[#0B5CAD] text-white border-[#0B5CAD] shadow-sm'
                        : 'bg-[#EAF2FA] text-[#0B5CAD] border-[#C9DCEE] hover:bg-[#0B5CAD] hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredReports.map((report) => (
                <div
                  key={report.id}
                  className="bg-[#EAF2FA]/50 border border-[#C9DCEE] rounded-xl p-5 hover:bg-white hover:shadow-md hover:border-[#0B5CAD]/50 transition-all flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-[#0A2A43]/60 mb-2">
                      <span className="font-bold text-[#0B5CAD] uppercase text-[10px] tracking-wider">
                        {report.category}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {report.releaseDate}
                      </span>
                    </div>

                    <h4 className="text-base font-bold text-[#0B5CAD] group-hover:text-[#0560B0] transition-colors">
                      {report.title}
                    </h4>
                    <p className="text-xs text-[#0A2A43]/80 mt-2 leading-relaxed">
                      {report.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#C9DCEE] flex items-center justify-between">
                    <span className="text-xs font-mono text-[#0A2A43]/65">PDF • {report.fileSize}</span>
                    <button
                      onClick={() => onDownloadReport(report)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-4 py-1.5 rounded-full bg-white text-[#0B5CAD] border border-[#C9DCEE] hover:bg-[#0B5CAD] hover:text-white hover:border-[#0B5CAD] transition-colors cursor-pointer"
                    >
                      <span>Download Report</span>
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Shareholder Note */}
          <div className="mt-12 bg-[#EAF2FA] border border-[#C9DCEE] rounded-xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-[#0B5CAD] text-white flex items-center justify-center flex-shrink-0 font-bold text-xs">
                100%
              </div>
              <div>
                <h5 className="text-sm font-bold text-[#0B5CAD]">Shareholder Structure</h5>
                <p className="text-xs text-[#0A2A43]/80">
                  Haitong Bank S.A. is 100% owned by Haitong Securities Co., Ltd., listed on the Shanghai Stock Exchange (600837) and the Hong Kong Stock Exchange (6837).
                </p>
              </div>
            </div>
            <span className="text-xs font-mono text-[#0A2A43]/65 whitespace-nowrap">
              Lisbon Commercial Registry No. 501385932
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
