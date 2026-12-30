import React, { useState } from 'react';
import { Filter, Search, Building, ArrowUpRight } from 'lucide-react';
import { DEALS_TOMBSTONES } from '../data/haitongData';
import { DealTombstone } from '../types';

interface DealsShowcaseProps {
  onSelectDeal: (deal: DealTombstone) => void;
  activeFilter?: string;
}

export const DealsShowcase: React.FC<DealsShowcaseProps> = ({ onSelectDeal }) => {
  const [selectedSector, setSelectedSector] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const sectors = [
    'All',
    'Energy & Infrastructure',
    'Industrials & Materials',
    'Financial & Sovereign',
    'Consumer & Real Estate'
  ];

  const filteredDeals = DEALS_TOMBSTONES.filter((deal) => {
    const matchesSector = selectedSector === 'All' || deal.sector === selectedSector;
    const matchesQuery =
      deal.client.toLowerCase().includes(searchQuery.toLowerCase()) ||
      deal.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
      deal.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      deal.businessLine.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSector && matchesQuery;
  });

  return (
    <section id="deals" className="py-14 bg-transparent scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="bg-white rounded-2xl border border-[#C9DCEE] shadow-md p-6 sm:p-10">
          {/* Section Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0B5CAD] block mb-2">
                Credentials &amp; Track Record
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B5CAD] tracking-tight">
                Selected Landmark Transactions
              </h2>
              <p className="text-[#0A2A43] mt-3 text-base">
                A sample of our recent debt underwriting, syndicated facilities, cross-border M&amp;A advisory, and green finance tombstones.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-[#0B5CAD] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search deals, clients or roles..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 pr-4 py-2 text-xs text-[#0A2A43] bg-[#EAF2FA] border border-[#C9DCEE] rounded-full focus:outline-none focus:ring-2 focus:ring-[#0B5CAD] w-64 shadow-sm placeholder:text-[#0A2A43]/60"
                />
              </div>
            </div>
          </div>

          {/* Sector Filter Chips */}
          <div className="flex flex-wrap items-center gap-2 mb-8 pb-3 border-b border-[#C9DCEE]">
            <span className="text-xs font-bold text-[#0B5CAD] flex items-center gap-1 mr-2">
              <Filter className="w-3.5 h-3.5" />
              Filter:
            </span>
            {sectors.map((sec) => (
              <button
                key={sec}
                onClick={() => setSelectedSector(sec)}
                className={`text-xs font-bold px-3.5 py-1.5 rounded-full transition-all cursor-pointer ${
                  selectedSector === sec
                    ? 'bg-[#0B5CAD] text-white shadow'
                    : 'bg-[#EAF2FA] text-[#0A2A43] border border-[#C9DCEE] hover:bg-[#0B5CAD] hover:text-white'
                }`}
              >
                {sec}
              </button>
            ))}
            <span className="ml-auto text-xs text-[#0A2A43]/70 font-mono">
              Showing {filteredDeals.length} tombstones
            </span>
          </div>

          {/* Tombstone Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredDeals.map((deal) => (
              <div
                key={deal.id}
                onClick={() => onSelectDeal(deal)}
                className="group cursor-pointer bg-[#EAF2FA] rounded-xl border border-[#C9DCEE] hover:border-[#0B5CAD] transition-all hover:shadow-xl p-6 flex flex-col justify-between text-center relative overflow-hidden"
              >
                {/* Subtle top brand band */}
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#0560B0] via-[#4DC3C0] to-[#1668B5]" />

                <div>
                  <div className="flex items-center justify-between text-[10px] text-[#0A2A43]/75 font-bold uppercase tracking-wider mb-4">
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-[#4DC3C0] group-hover:bg-[#0B5CAD] transition-colors" />
                      {deal.country}
                    </span>
                    <span>{deal.date}</span>
                  </div>

                  <h3 className="text-lg font-extrabold text-[#0B5CAD] tracking-tight line-clamp-2 min-h-[3rem] flex items-center justify-center">
                    {deal.client}
                  </h3>

                  <div className="my-3 py-2 px-3 bg-white rounded-lg border border-[#C9DCEE] transition-colors">
                    <span className="text-xl font-extrabold text-[#0A2A43] tracking-tight font-mono">
                      {deal.amount}
                    </span>
                  </div>

                  <p className="text-xs text-[#0A2A43]/85 line-clamp-2 leading-relaxed min-h-[2.5rem]">
                    {deal.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#C9DCEE]">
                  <div className="inline-block px-3 py-1 rounded-full bg-white text-[#0B5CAD] border border-[#C9DCEE] font-bold text-[11px] uppercase tracking-wide group-hover:bg-[#0B5CAD] group-hover:text-white transition-colors">
                    {deal.role}
                  </div>
                  <div className="text-[10px] text-[#0A2A43]/70 uppercase tracking-wider mt-2 flex items-center justify-center gap-1">
                    <span>Haitong Bank</span>
                    <ArrowUpRight className="w-3 h-3 text-[#0B5CAD] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Empty State */}
          {filteredDeals.length === 0 && (
            <div className="text-center py-12 bg-[#EAF2FA] rounded-xl border border-[#C9DCEE]">
              <Building className="w-10 h-10 text-[#0B5CAD]/40 mx-auto mb-3" />
              <p className="text-sm font-bold text-[#0B5CAD]">
                No credentials found matching your criteria
              </p>
              <p className="text-xs text-[#0A2A43]/80 mt-1">
                Try resetting the sector filter or search keyword.
              </p>
              <button
                onClick={() => {
                  setSelectedSector('All');
                  setSearchQuery('');
                }}
                className="mt-4 px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#0B5CAD] bg-white border border-[#0B5CAD] rounded-full hover:bg-[#0B5CAD] hover:text-white transition-all cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
