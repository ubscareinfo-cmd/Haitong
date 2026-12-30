import React from 'react';
import { Newspaper, Calendar, Clock, ArrowRight, Tag } from 'lucide-react';
import { PRESS_ARTICLES } from '../data/haitongData';
import { PressArticle } from '../types';

interface NewsSectionProps {
  onSelectArticle: (article: PressArticle) => void;
}

export const NewsSection: React.FC<NewsSectionProps> = ({ onSelectArticle }) => {
  return (
    <section id="news" className="py-14 bg-transparent scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="bg-[#EAF2FA] rounded-2xl border border-[#C9DCEE] shadow-md p-6 sm:p-10">
          {/* Section Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0B5CAD] block mb-2">
                Corporate Communications
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B5CAD] tracking-tight uppercase">
                News &amp; Press Releases
              </h2>
              <p className="text-[#0A2A43]/80 mt-3 text-base">
                Latest transactions, market recognition, ratings updates, and strategic announcements from Haitong Bank.
              </p>
            </div>
          </div>

          {/* News Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {PRESS_ARTICLES.map((article) => (
              <div
                key={article.id}
                onClick={() => onSelectArticle(article)}
                className="bg-white rounded-xl border border-[#C9DCEE] hover:border-[#0B5CAD] p-6 hover:shadow-lg transition-all flex flex-col justify-between cursor-pointer group"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-[#0A2A43]/60 mb-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#0B5CAD] bg-[#EAF2FA] border border-[#C9DCEE] px-2.5 py-0.5 rounded-full">
                      {article.category}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#4DC3C0]" />
                      {article.readTime}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-[#0B5CAD] group-hover:text-[#0560B0] transition-colors line-clamp-3 leading-snug">
                    {article.title}
                  </h3>

                  <p className="text-xs text-[#0A2A43]/80 mt-3 line-clamp-3 leading-relaxed">
                    {article.summary}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#C9DCEE] flex items-center justify-between text-xs text-[#0A2A43]/60">
                  <span className="flex items-center gap-1 font-mono text-[11px]">
                    <Calendar className="w-3 h-3" />
                    {article.date}
                  </span>

                  <span className="inline-flex items-center gap-1 font-bold text-[#0B5CAD] group-hover:text-[#0560B0] transition-colors uppercase text-[11px]">
                    <span>Read</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
