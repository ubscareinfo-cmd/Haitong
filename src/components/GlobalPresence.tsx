import React, { useState } from 'react';
import {
  MapPin,
  ShieldCheck,
  Building2,
  ExternalLink,
  ChevronRight,
  Globe2,
  Send
} from 'lucide-react';
import { OFFICES } from '../data/haitongData';
import { OfficeLocation } from '../types';
import { WhatsAppIcon, WHATSAPP_URL, WHATSAPP_LABEL } from './WhatsAppIcon';

interface GlobalPresenceProps {
  onContactOffice: (office: OfficeLocation) => void;
}

export const GlobalPresence: React.FC<GlobalPresenceProps> = ({ onContactOffice }) => {
  const [selectedOfficeId, setSelectedOfficeId] = useState<string>('lisbon');

  const activeOffice = OFFICES.find((o) => o.id === selectedOfficeId) || OFFICES[0];

  return (
    <section id="where-we-are" className="py-20 bg-gradient-to-br from-[#0A3A5C] via-[#0B4A6B] to-[#1F7F95] text-white scroll-mt-20 relative overflow-hidden">
      
      {/* Background World Glow */}
      <div className="absolute inset-0 bg-[radial-gradient(#4DC3C0_1px,transparent_1px)] [background-size:28px_28px] opacity-15 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="max-w-3xl mb-12">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#4DC3C0] mb-2">
            <Globe2 className="w-4 h-4 text-[#4DC3C0]" />
            <span>International Network</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white uppercase">
            Where We Are — Global Presence
          </h2>
          <p className="text-[#EAF2FA] mt-3 text-base leading-relaxed">
            Headquartered in Lisbon, Haitong Bank operates licensed banking branches and entities across Europe, Latin America, and Asia.
          </p>
        </div>

        {/* Stylized Interactive Map Container */}
        <div className="bg-[#0A3A5C]/90 border border-white/15 rounded-2xl p-6 sm:p-8 mb-10 shadow-2xl relative backdrop-blur-sm">
          
          <div className="text-xs font-mono text-[#C9DCEE] mb-4 flex items-center justify-between border-b border-white/15 pb-3">
            <span>HAITONG GLOBAL NETWORK GRID</span>
            <span className="text-[#4DC3C0] flex items-center gap-1.5 font-semibold">
              <span className="w-2 h-2 rounded-full bg-[#2E9E6B] animate-pulse" />
              All Hubs Operational
            </span>
          </div>

          {/* Interactive World Vector Silhouette Representation */}
          <div className="relative w-full aspect-[21/9] min-h-[220px] sm:min-h-[320px] bg-[#072B45] rounded-xl overflow-hidden border border-white/15 flex items-center justify-center">
            
            {/* World grid background lines */}
            <svg className="w-full h-full absolute inset-0 opacity-20 stroke-[#4DC3C0]" fill="none">
              <line x1="0" y1="25%" x2="100%" y2="25%" strokeDasharray="3 3" />
              <line x1="0" y1="50%" x2="100%" y2="50%" strokeDasharray="3 3" />
              <line x1="0" y1="75%" x2="100%" y2="75%" strokeDasharray="3 3" />
              <line x1="25%" y1="0" x2="25%" y2="100%" strokeDasharray="3 3" />
              <line x1="50%" y1="0" x2="50%" y2="100%" strokeDasharray="3 3" />
              <line x1="75%" y1="0" x2="75%" y2="100%" strokeDasharray="3 3" />
            </svg>

            {/* Stylized continent vectors */}
            <div className="absolute inset-0 pointer-events-none opacity-30">
              {/* Europe & Africa sketch */}
              <div className="absolute left-[42%] top-[25%] w-[15%] h-[45%] border border-[#4DC3C0]/70 rounded-full" />
              {/* Asia sketch */}
              <div className="absolute left-[65%] top-[20%] w-[25%] h-[40%] border border-[#4DC3C0]/70 rounded-3xl" />
              {/* South America sketch */}
              <div className="absolute left-[26%] top-[55%] w-[12%] h-[35%] border border-[#4DC3C0]/70 rounded-2xl" />
            </div>

            {/* Interactive City Nodes on Map */}
            {OFFICES.map((office) => {
              const isSelected = office.id === selectedOfficeId;
              return (
                <button
                  key={office.id}
                  onClick={() => setSelectedOfficeId(office.id)}
                  style={{
                    left: `${office.coordinates.x}%`,
                    top: `${office.coordinates.y}%`
                  }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 group focus:outline-none z-20 cursor-pointer"
                  title={`${office.city}, ${office.country}`}
                >
                  <div className="relative flex items-center justify-center">
                    {/* Pulsing ring for selected office */}
                    {isSelected && (
                      <span className="absolute w-8 h-8 rounded-full bg-[#4DC3C0]/50 animate-ping" />
                    )}
                    {/* Node Dot */}
                    <div
                      className={`w-3.5 h-3.5 rounded-full border-2 transition-all ${
                        isSelected
                          ? 'bg-[#F6D9A8] border-white scale-125 shadow-lg'
                          : 'bg-white border-[#0A3A5C] group-hover:bg-[#4DC3C0]'
                      }`}
                    />
                    {/* Hover City Tooltip */}
                    <span
                      className={`absolute top-5 whitespace-nowrap text-[11px] font-bold px-2.5 py-0.5 rounded-full shadow-lg transition-all ${
                        isSelected
                          ? 'bg-white text-[#0B5CAD] opacity-100'
                          : 'bg-[#0A3A5C] text-white border border-white/20 opacity-0 group-hover:opacity-100'
                      }`}
                    >
                      {office.city}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Quick City Switcher Pills */}
          <div className="flex flex-wrap items-center gap-2 mt-6">
            {OFFICES.map((office) => (
              <button
                key={office.id}
                onClick={() => setSelectedOfficeId(office.id)}
                className={`text-xs font-bold uppercase tracking-wider px-4 py-1.5 rounded-full border transition-all cursor-pointer ${
                  selectedOfficeId === office.id
                    ? 'bg-white text-[#0B5CAD] border-white shadow'
                    : 'bg-white/10 text-white border-white/25 hover:bg-[#0B5CAD] hover:border-[#0B5CAD]'
                }`}
              >
                {office.city}
              </button>
            ))}
          </div>

        </div>

        {/* Selected Office Detail Card */}
        <div className="bg-[#0A3A5C]/85 border border-white/15 rounded-2xl p-6 sm:p-8 shadow-xl backdrop-blur-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-3">
                <span className="text-xs uppercase font-extrabold tracking-wider text-[#0A2A43] bg-[#4DC3C0] px-2.5 py-1 rounded-full">
                  {activeOffice.region}
                </span>
                <span className="text-xs text-[#C9DCEE] font-mono">
                  {activeOffice.country}
                </span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
                <span>{activeOffice.city}</span>
                <span className="text-sm font-normal text-[#C9DCEE]">— {activeOffice.role}</span>
              </h3>

              <div className="space-y-2.5 text-sm text-[#EAF2FA] pt-2">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#F2B48A] mt-1 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-white">{activeOffice.address}</p>
                    <p className="text-xs text-[#C9DCEE]">{activeOffice.postalCode}, {activeOffice.country}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 pt-1">
                  <ShieldCheck className="w-4 h-4 text-[#F6D9A8] mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-[#C9DCEE]">{activeOffice.regulator}</p>
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <WhatsAppIcon className="w-4 h-4 text-[#25D366] flex-shrink-0" />
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-white hover:text-[#4DC3C0] hover:underline transition-colors"
                  >
                    {WHATSAPP_LABEL}
                  </a>
                </div>
              </div>

              <div className="pt-3">
                <button
                  onClick={() => onContactOffice(activeOffice)}
                  className="bg-white hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-white hover:border-[#0B5CAD] text-xs font-bold uppercase tracking-wider px-6 py-2.5 rounded-full shadow transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Contact {activeOffice.city} Office</span>
                </button>
              </div>
            </div>

            {/* Right Column: Key Operational Specialties in this Location */}
            <div className="lg:col-span-5 bg-[#072B45]/80 rounded-xl p-6 border border-white/15 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#4DC3C0] block">
                Local Focus &amp; Branch Capabilities
              </span>
              <div className="space-y-2">
                {activeOffice.features.map((feature, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-xs text-[#EAF2FA]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#4DC3C0]" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-4 border-t border-white/15 text-xs text-[#C9DCEE]">
                <p>
                  To schedule an in-person meeting or mandate discussion with our senior banking officers in {activeOffice.city}, please contact the local executive desk.
                </p>
              </div>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
};
