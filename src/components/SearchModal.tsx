import React, { useState, useEffect } from 'react';
import { Search, X, ArrowRight, Building, FileText, Globe, Award, Newspaper } from 'lucide-react';
import { BUSINESS_LINES, DEALS_TOMBSTONES, OFFICES, PRESS_ARTICLES, FINANCIAL_REPORTS } from '../data/haitongData';
import { DealTombstone, PressArticle, OfficeLocation, BusinessLine } from '../types';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectDeal: (deal: DealTombstone) => void;
  onSelectArticle: (article: PressArticle) => void;
  onNavigate: (sectionId: string) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  onSelectDeal,
  onSelectArticle,
  onNavigate
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const q = query.toLowerCase().trim();

  const matchingDeals = q
    ? DEALS_TOMBSTONES.filter(
        (d) =>
          d.client.toLowerCase().includes(q) ||
          d.role.toLowerCase().includes(q) ||
          d.sector.toLowerCase().includes(q) ||
          d.description.toLowerCase().includes(q)
      )
    : [];

  const matchingOffices = q
    ? OFFICES.filter(
        (o) =>
          o.city.toLowerCase().includes(q) ||
          o.country.toLowerCase().includes(q) ||
          o.role.toLowerCase().includes(q)
      )
    : [];

  const matchingServices = q
    ? BUSINESS_LINES.filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          b.description.toLowerCase().includes(q) ||
          b.coreServices.some((s) => s.toLowerCase().includes(q))
      )
    : [];

  const matchingArticles = q
    ? PRESS_ARTICLES.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.summary.toLowerCase().includes(q) ||
          a.tags.some((t) => t.toLowerCase().includes(q))
      )
    : [];

  const totalResults =
    matchingDeals.length + matchingOffices.length + matchingServices.length + matchingArticles.length;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-[#0A3A5C]/75 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-2xl shadow-2xl border border-[#C9DCEE] max-w-2xl w-full overflow-hidden flex flex-col max-h-[80vh]">
        
        {/* Search Input Bar */}
        <div className="p-4 sm:p-5 border-b border-[#C9DCEE] flex items-center gap-3 bg-[#EAF2FA]/40">
          <Search className="w-5 h-5 text-[#0B5CAD]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search deals (e.g. EDP, Mota-Engil), services, offices, or press..."
            className="w-full text-sm font-medium text-[#0A2A43] bg-transparent focus:outline-none placeholder:text-[#0A2A43]/45"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="text-xs font-semibold text-[#0B5CAD] hover:underline px-1 cursor-pointer"
            >
              Clear
            </button>
          )}
          <button
            onClick={onClose}
            className="p-1 rounded-full text-[#0A2A43]/60 hover:text-[#0B5CAD] hover:bg-[#EAF2FA] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Results Container */}
        <div className="overflow-y-auto p-4 sm:p-6 space-y-6">
          {!query && (
            <div className="space-y-4">
              <p className="text-xs uppercase font-extrabold tracking-wider text-[#0B5CAD]">
                Popular Searches
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  'EDP Green Bond',
                  'Term Deposits DECO',
                  'Lisbon Headquarters',
                  'Corporate & Project Finance',
                  'Fitch BBB Rating',
                  'M&A Cross-Border',
                  'São Paulo Branch'
                ].map((term) => (
                  <button
                    key={term}
                    onClick={() => setQuery(term)}
                    className="text-xs font-semibold bg-[#EAF2FA] hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-[#C9DCEE] px-3.5 py-1.5 rounded-full transition-colors cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}

          {query && totalResults === 0 && (
            <div className="text-center py-10 text-[#0A2A43]/60 text-xs">
              No results found for "<span className="font-semibold text-[#0B5CAD]">{query}</span>"
            </div>
          )}

          {/* Deals Results */}
          {matchingDeals.length > 0 && (
            <div className="space-y-2">
              <span className="text-[11px] uppercase font-bold tracking-wider text-[#0B5CAD] block">
                Transactions &amp; Tombstones ({matchingDeals.length})
              </span>
              <div className="space-y-1.5">
                {matchingDeals.map((deal) => (
                  <button
                    key={deal.id}
                    onClick={() => {
                      onClose();
                      onSelectDeal(deal);
                    }}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-[#EAF2FA] border border-[#C9DCEE] flex items-center justify-between group transition-colors cursor-pointer"
                  >
                    <div>
                      <span className="text-xs font-bold text-[#0B5CAD] block group-hover:text-[#0560B0]">
                        {deal.client} • {deal.amount}
                      </span>
                      <span className="text-[11px] text-[#0A2A43]/75">
                        {deal.role} — {deal.sector} ({deal.date})
                      </span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[#4DC3C0] group-hover:text-[#0B5CAD] transition-colors" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Business Line Results */}
          {matchingServices.length > 0 && (
            <div className="space-y-2">
              <span className="text-[11px] uppercase font-bold tracking-wider text-[#0B5CAD] block">
                Business Lines &amp; Services ({matchingServices.length})
              </span>
              <div className="space-y-1.5">
                {matchingServices.map((srv) => (
                  <button
                    key={srv.id}
                    onClick={() => {
                      onClose();
                      onNavigate('what-we-do');
                    }}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-[#EAF2FA] border border-[#C9DCEE] flex items-center justify-between group transition-colors cursor-pointer"
                  >
                    <div>
                      <span className="text-xs font-bold text-[#0B5CAD] block">
                        {srv.title}
                      </span>
                      <span className="text-[11px] text-[#0A2A43]/75 line-clamp-1">
                        {srv.tagline}
                      </span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[#4DC3C0] group-hover:text-[#0B5CAD]" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Office Results */}
          {matchingOffices.length > 0 && (
            <div className="space-y-2">
              <span className="text-[11px] uppercase font-bold tracking-wider text-[#0B5CAD] block">
                Global Offices &amp; Branches ({matchingOffices.length})
              </span>
              <div className="space-y-1.5">
                {matchingOffices.map((off) => (
                  <button
                    key={off.id}
                    onClick={() => {
                      onClose();
                      onNavigate('where-we-are');
                    }}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-[#EAF2FA] border border-[#C9DCEE] flex items-center justify-between group transition-colors cursor-pointer"
                  >
                    <div>
                      <span className="text-xs font-bold text-[#0B5CAD] block">
                        {off.city}, {off.country}
                      </span>
                      <span className="text-[11px] text-[#0A2A43]/75">
                        {off.role}
                      </span>
                    </div>
                    <Globe className="w-3.5 h-3.5 text-[#4DC3C0] group-hover:text-[#0B5CAD]" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Articles */}
          {matchingArticles.length > 0 && (
            <div className="space-y-2">
              <span className="text-[11px] uppercase font-bold tracking-wider text-[#0B5CAD] block">
                News &amp; Press ({matchingArticles.length})
              </span>
              <div className="space-y-1.5">
                {matchingArticles.map((art) => (
                  <button
                    key={art.id}
                    onClick={() => {
                      onClose();
                      onSelectArticle(art);
                    }}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-[#EAF2FA] border border-[#C9DCEE] flex items-center justify-between group transition-colors cursor-pointer"
                  >
                    <div>
                      <span className="text-xs font-bold text-[#0B5CAD] block group-hover:text-[#0560B0]">
                        {art.title}
                      </span>
                      <span className="text-[11px] text-[#0A2A43]/75">
                        {art.date} • {art.category}
                      </span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[#4DC3C0] group-hover:text-[#0B5CAD]" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="p-3 bg-[#EAF2FA] border-t border-[#C9DCEE] text-center text-[11px] text-[#0A2A43]/75">
          Press <kbd className="px-1.5 py-0.5 bg-white border border-[#C9DCEE] rounded font-mono text-[10px] text-[#0B5CAD]">ESC</kbd> to close search
        </div>

      </div>
    </div>
  );
};
