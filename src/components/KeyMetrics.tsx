import React from 'react';
import { Award, Shield, Landmark, Globe, Layers } from 'lucide-react';

interface KeyMetricsProps {
  onNavigate: (sectionId: string) => void;
}

export const KeyMetrics: React.FC<KeyMetricsProps> = () => {
  const metrics = [
    {
      icon: Landmark,
      value: '30+ Years',
      label: 'Investment Banking Heritage',
      description: 'Founded 1993 (originated as BESI, joined Haitong Group in 2015)'
    },
    {
      icon: Layers,
      value: '€35 Billion+',
      label: 'Structured & Advised Volume',
      description: 'Benchmark Eurobonds, project facilities, syndicated loans & M&A'
    },
    {
      icon: Globe,
      value: '7 Hubs',
      label: 'Cross-Border Footprint',
      description: 'Lisbon, Madrid, London, Paris, Warsaw, São Paulo & Macau'
    },
    {
      icon: Shield,
      value: 'BBB / Stable',
      label: 'Fitch & S&P Investment Grade',
      description: 'Solid capitalization with CET1 well above regulatory baselines'
    },
    {
      icon: Award,
      value: 'DECO PROteste',
      label: 'Top-Rated Savers Protocol',
      description: 'Award-winning term deposit solutions protected by FGD up to €100k'
    }
  ];

  return (
    <div className="bg-[#EAF2FA] border-b border-[#C9DCEE] shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 lg:gap-8 divide-y sm:divide-y-0 sm:divide-x divide-[#C9DCEE]">
          {metrics.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className={`flex flex-col justify-between ${idx !== 0 ? 'sm:pl-6' : ''} ${
                  idx !== 0 ? 'pt-4 sm:pt-0' : ''
                }`}
              >
                <div>
                  <div className="flex items-center gap-2 mb-2 text-[#0B5CAD]">
                    <Icon className="w-5 h-5 flex-shrink-0 text-[#4DC3C0]" />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#0B5CAD]">
                      Strength
                    </span>
                  </div>
                  <div className="text-xl sm:text-2xl font-extrabold text-[#0B5CAD] tracking-tight">
                    {item.value}
                  </div>
                  <div className="text-xs font-bold text-[#0A2A43] mt-1">{item.label}</div>
                </div>
                <p className="text-[11px] text-[#0A2A43]/80 mt-2 leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
