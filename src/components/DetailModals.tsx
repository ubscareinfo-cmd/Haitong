import React, { useState } from 'react';
import { X, Award, CheckCircle2, FileText, Download, Building, Calendar, ArrowRight, ShieldCheck, Share2 } from 'lucide-react';
import { DealTombstone, PressArticle, FinancialReport } from '../types';
import { HaitongLogo } from './HaitongLogo';

// 1. DEAL TOMBSTONE DETAIL MODAL
interface DealModalProps {
  deal: DealTombstone | null;
  onClose: () => void;
  onInquire: (dealTitle: string) => void;
}

export const DealModal: React.FC<DealModalProps> = ({ deal, onClose, onInquire }) => {
  if (!deal) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A3A5C]/75 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-2xl shadow-2xl border border-[#C9DCEE] max-w-xl w-full overflow-hidden">
        
        {/* Header */}
        <div className="bg-gradient-to-b from-[#0560B0] to-[#1668B5] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-[#F6D9A8]" />
            <span className="text-xs font-bold uppercase tracking-wider text-white">
              Transaction Dossier
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-white/80 hover:text-white hover:bg-white/15 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="text-center pb-4 border-b border-[#C9DCEE]">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0B5CAD]">
              {deal.sector} • {deal.country}
            </span>
            <h3 className="text-2xl font-extrabold text-[#0B5CAD] mt-1">
              {deal.client}
            </h3>
            <div className="my-3 py-2 px-5 inline-block bg-[#EAF2FA] border border-[#C9DCEE] rounded-xl">
              <span className="text-2xl font-extrabold text-[#0B5CAD] font-mono">
                {deal.amount}
              </span>
            </div>
            <div className="text-xs font-bold uppercase text-[#0A2A43]">
              Role: <span className="text-[#0B5CAD]">{deal.role}</span>
            </div>
            <span className="text-xs text-[#0A2A43]/65 block mt-1">
              Executed: {deal.date} • {deal.businessLine}
            </span>
          </div>

          <div className="space-y-4 text-xs text-[#0A2A43]/85">
            <div>
              <h4 className="font-extrabold uppercase text-[#0B5CAD] text-[10px] tracking-wider mb-1">
                Transaction Overview
              </h4>
              <p className="leading-relaxed text-[#0A2A43] text-sm">
                {deal.description}
              </p>
            </div>

            <div>
              <h4 className="font-extrabold uppercase text-[#0B5CAD] text-[10px] tracking-wider mb-2">
                Mandate Highlights &amp; Structuring Points
              </h4>
              <div className="space-y-2">
                {deal.highlights.map((h, i) => (
                  <div key={i} className="flex items-center gap-2 text-[#0A2A43] bg-[#EAF2FA] border border-[#C9DCEE] p-2.5 rounded-lg">
                    <CheckCircle2 className="w-4 h-4 text-[#2E9E6B] flex-shrink-0" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => {
                onClose();
                onInquire(`${deal.client} (${deal.amount})`);
              }}
              className="flex-1 py-2.5 bg-white hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-[#0B5CAD] text-xs font-bold uppercase tracking-wider rounded-full shadow text-center transition-all cursor-pointer"
            >
              Inquire About Similar Facilities
            </button>
            <button
              onClick={onClose}
              className="py-2.5 px-5 bg-[#EAF2FA] hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-[#C9DCEE] text-xs font-bold uppercase rounded-full transition-all cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};


// 2. ARTICLE MODAL
interface ArticleModalProps {
  article: PressArticle | null;
  onClose: () => void;
}

export const ArticleModal: React.FC<ArticleModalProps> = ({ article, onClose }) => {
  if (!article) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A3A5C]/75 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-2xl shadow-2xl border border-[#C9DCEE] max-w-2xl w-full overflow-hidden max-h-[85vh] flex flex-col">
        
        {/* Header */}
        <div className="bg-gradient-to-b from-[#0560B0] to-[#1668B5] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#4DC3C0]" />
            <span className="text-xs font-bold uppercase tracking-wider text-white">
              {article.category}
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-white/80 hover:text-white hover:bg-white/15 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-5">
          <div className="space-y-2 border-b border-[#C9DCEE] pb-4">
            <div className="flex items-center gap-3 text-xs text-[#0A2A43]/65 font-mono">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-[#0B5CAD]" />
                {article.date}
              </span>
              <span>•</span>
              <span>{article.readTime}</span>
            </div>
            <h2 className="text-2xl font-extrabold text-[#0B5CAD] leading-snug">
              {article.title}
            </h2>
          </div>

          <div className="space-y-4 text-sm text-[#0A2A43]/90 leading-relaxed">
            {article.content.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          {/* Tags */}
          <div className="pt-4 border-t border-[#C9DCEE]">
            <span className="text-[11px] uppercase font-bold tracking-wider text-[#0B5CAD] block mb-2">
              Topic Tags
            </span>
            <div className="flex flex-wrap gap-1.5">
              {article.tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="text-xs bg-[#EAF2FA] text-[#0B5CAD] border border-[#C9DCEE] px-3 py-1 rounded-full font-semibold"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="p-4 bg-[#EAF2FA] border-t border-[#C9DCEE] flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-white hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-[#0B5CAD] text-xs font-bold uppercase tracking-wider rounded-full transition-all cursor-pointer"
          >
            Back to News
          </button>
        </div>

      </div>
    </div>
  );
};


// 3. REPORT DOWNLOAD SIMULATION MODAL
interface ReportModalProps {
  report: FinancialReport | null;
  onClose: () => void;
}

export const ReportDownloadModal: React.FC<ReportModalProps> = ({ report, onClose }) => {
  const [downloaded, setDownloaded] = useState(false);

  if (!report) return null;

  const handleDownload = () => {
    setDownloaded(true);
    setTimeout(() => {
      // Trigger browser file download blob simulation
      const element = document.createElement("a");
      const file = new Blob([`Haitong Bank S.A. Official Financial Publication\nDocument: ${report.title}\nCategory: ${report.category}\nDate: ${report.releaseDate}\nAuditor: PricewaterhouseCoopers & Associados, SROC, Lda.\nStatus: Approved by General Meeting and Supervisory Board`], {type: 'text/plain'});
      element.href = URL.createObjectURL(file);
      element.download = `${report.title.replace(/\s+/g, '_')}.txt`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A3A5C]/75 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-2xl shadow-2xl border border-[#C9DCEE] max-w-lg w-full overflow-hidden">
        
        <div className="bg-gradient-to-b from-[#0560B0] to-[#1668B5] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Download className="w-5 h-5 text-[#4DC3C0]" />
            <span className="text-xs font-bold uppercase tracking-wider text-white">
              Financial Report Download
            </span>
          </div>
          <button onClick={onClose} className="p-1 rounded-full text-white/80 hover:text-white hover:bg-white/15 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <span className="text-xs font-bold uppercase text-[#0B5CAD]">
              {report.category}
            </span>
            <h3 className="text-lg font-bold text-[#0B5CAD] mt-1">
              {report.title}
            </h3>
            <p className="text-xs text-[#0A2A43]/80 mt-2 leading-relaxed">
              {report.description}
            </p>
          </div>

          <div className="bg-[#EAF2FA] p-4 rounded-xl border border-[#C9DCEE] space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-[#0A2A43]/70">Period:</span>
              <strong className="text-[#0A2A43]">{report.period}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-[#0A2A43]/70">Release Date:</span>
              <strong className="text-[#0A2A43]">{report.releaseDate}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-[#0A2A43]/70">File Size:</span>
              <strong className="text-[#0A2A43]">PDF • {report.fileSize}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-[#0A2A43]/70">Independent Auditor:</span>
              <strong className="text-[#0A2A43]">PwC (Portugal)</strong>
            </div>
          </div>

          {downloaded ? (
            <div className="p-3 bg-[#2E9E6B]/10 border border-[#2E9E6B]/30 rounded-lg text-[#1F704B] text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#2E9E6B] flex-shrink-0" />
              <span>Document download initiated successfully.</span>
            </div>
          ) : (
            <button
              onClick={handleDownload}
              className="w-full py-3 bg-white hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-[#0B5CAD] text-xs font-bold uppercase tracking-wider rounded-full shadow flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Official PDF Document</span>
            </button>
          )}

          <div className="text-[10px] text-[#0A2A43]/60 text-center">
            Report registered with CMVM (Portuguese Securities Market Commission)
          </div>
        </div>

      </div>
    </div>
  );
};
