import React, { useState, useEffect } from 'react';
import {
  Send,
  Building,
  CheckCircle2,
  MapPin,
  Clock,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { OFFICES } from '../data/haitongData';
import { WhatsAppIcon, WHATSAPP_URL, WHATSAPP_LABEL } from './WhatsAppIcon';

interface ContactSectionProps {
  prefilledDivision?: string;
  prefilledOfficeCity?: string;
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  prefilledDivision,
  prefilledOfficeCity
}) => {
  const [formData, setFormData] = useState({
    fullName: '',
    company: '',
    email: '',
    division: prefilledDivision || 'Corporate & Project Finance',
    office: prefilledOfficeCity || 'Lisbon',
    message: '',
    consent: true
  });

  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [ticketId, setTicketId] = useState('');

  useEffect(() => {
    if (prefilledDivision) {
      setFormData((prev) => ({ ...prev, division: prefilledDivision }));
    }
    if (prefilledOfficeCity) {
      setFormData((prev) => ({ ...prev, office: prefilledOfficeCity }));
    }
  }, [prefilledDivision, prefilledOfficeCity]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
      setTicketId(`HTB-${Math.floor(100000 + Math.random() * 900000)}`);
    }, 800);
  };

  return (
    <section id="contact" className="py-14 bg-transparent scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="bg-white rounded-2xl border border-[#C9DCEE] shadow-md p-6 sm:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            
            {/* Left Column: Direct Corporate Contacts */}
            <div className="lg:col-span-5 space-y-8">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0B5CAD] mb-2">
                  <Building className="w-4 h-4 text-[#4DC3C0]" />
                  <span>Client Advisory &amp; Inquiries</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B5CAD] tracking-tight uppercase">
                  Connect with Our Investment Bankers
                </h2>
                <p className="text-[#0A2A43]/80 mt-3 text-sm leading-relaxed">
                  Whether you require structured financing for renewable infrastructure, debt origination, strategic M&amp;A advisory, or term deposit placement, our specialists across Lisbon, Madrid, London, Warsaw, and São Paulo are ready to assist.
                </p>
              </div>

              {/* Quick Contacts Block */}
              <div className="bg-[#EAF2FA] rounded-2xl p-6 border border-[#C9DCEE] space-y-4">
                <h3 className="text-xs uppercase font-extrabold tracking-wider text-[#0B5CAD]">
                  Lisbon Global Headquarters
                </h3>

                <div className="space-y-3 text-xs text-[#0A2A43]/85">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[#0B5CAD] flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-[#0A2A43]">Haitong Bank S.A.</span>
                      <p>Rua Alexandre Herculano, 38 - Edifício Quartzo</p>
                      <p>1269-180 Lisboa, Portugal</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Clock className="w-4 h-4 text-[#0B5CAD] flex-shrink-0" />
                    <span>Mon – Fri: 08:30 – 18:30 (WET / CET-1)</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <WhatsAppIcon className="w-4 h-4 text-[#25D366] flex-shrink-0" />
                    <a
                      href={WHATSAPP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[#0B5CAD] hover:underline"
                    >
                      {WHATSAPP_LABEL}
                    </a>
                  </div>
                </div>
              </div>

              {/* Whistleblowing & Regulatory notice */}
              <div className="p-4 bg-[#EAF2FA] rounded-xl border border-[#C9DCEE] text-xs text-[#0A2A43]/85 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[#2E9E6B] flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#0B5CAD] block font-bold">Confidentiality &amp; Compliance</strong>
                  All corporate inquiries and mandate communications are processed in strict compliance with the Portuguese Banking Law, EU GDPR, and ECB supervisory regulations.
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Inquiry Form */}
            <div className="lg:col-span-7">
              <div className="bg-[#EAF2FA] rounded-2xl border border-[#C9DCEE] p-6 sm:p-10 shadow-sm">
                
                {submitted ? (
                  <div className="text-center py-10 space-y-4">
                    <div className="w-16 h-16 bg-[#2E9E6B]/15 text-[#2E9E6B] rounded-full flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-10 h-10" />
                    </div>
                    <h3 className="text-2xl font-bold text-[#0B5CAD]">
                      Inquiry Received Successfully
                    </h3>
                    <p className="text-xs text-[#0A2A43]/75 font-mono">
                      Reference ID: <strong className="text-[#0A2A43]">{ticketId}</strong>
                    </p>
                    <p className="text-sm text-[#0A2A43]/85 max-w-md mx-auto leading-relaxed">
                      Thank you for reaching out to Haitong Bank. Your request has been routed to our <strong>{formData.division}</strong> team at the <strong>{formData.office}</strong> desk. A senior representative will contact you within 1 business day.
                    </p>
                    <button
                      onClick={() => {
                        setSubmitted(false);
                        setFormData({
                          fullName: '',
                          company: '',
                          email: '',
                          division: 'Corporate & Project Finance',
                          office: 'Lisbon',
                          message: '',
                          consent: true
                        });
                      }}
                      className="mt-4 px-6 py-2.5 bg-white hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-[#0B5CAD] text-xs font-bold uppercase tracking-wider rounded-full transition-all cursor-pointer"
                    >
                      Send Another Inquiry
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    
                    <div className="border-b border-[#C9DCEE] pb-3 mb-4">
                      <h3 className="text-lg font-bold text-[#0B5CAD] uppercase">
                        Corporate Advisory &amp; Mandate Request
                      </h3>
                      <p className="text-xs text-[#0A2A43]/75">
                        Submit details of your capital requirement, financing facility, or deposit placement.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold text-[#0A2A43] block mb-1">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.fullName}
                          onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                          placeholder="e.g. Dr. Alexandre Silva"
                          className="w-full px-3.5 py-2 text-xs text-[#0A2A43] border border-[#C9DCEE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B5CAD] bg-white"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-[#0A2A43] block mb-1">
                          Company / Institution *
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.company}
                          onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                          placeholder="e.g. Iberia Renewables Group"
                          className="w-full px-3.5 py-2 text-xs text-[#0A2A43] border border-[#C9DCEE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B5CAD] bg-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-[#0A2A43] block mb-1">
                        Corporate Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="Enter your corporate email"
                        className="w-full px-3.5 py-2 text-xs text-[#0A2A43] border border-[#C9DCEE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B5CAD] bg-white"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold text-[#0A2A43] block mb-1">
                          Business Line / Division *
                        </label>
                        <select
                          value={formData.division}
                          onChange={(e) => setFormData({ ...formData, division: e.target.value })}
                          className="w-full px-3.5 py-2 text-xs text-[#0A2A43] border border-[#C9DCEE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B5CAD] bg-white"
                        >
                          <option value="Corporate & Project Finance">Corporate &amp; Project Financing</option>
                          <option value="Mergers & Acquisitions (M&A)">Mergers &amp; Acquisitions (M&amp;A)</option>
                          <option value="Capital Markets (DCM & ECM)">Capital Markets (DCM &amp; ECM)</option>
                          <option value="Fixed Income & Treasury">Fixed Income &amp; Treasury</option>
                          <option value="Corporate Derivatives">Corporate Derivatives &amp; Hedging</option>
                          <option value="Term Deposits & Savings">Term Deposits &amp; Savings (DECO Protocol)</option>
                          <option value="Asset Management (HGAM)">Asset Management (HGAM SGOIC)</option>
                          <option value="General & Media Inquiries">General / Media Relations</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-xs font-bold text-[#0A2A43] block mb-1">
                          Preferred Branch Hub *
                        </label>
                        <select
                          value={formData.office}
                          onChange={(e) => setFormData({ ...formData, office: e.target.value })}
                          className="w-full px-3.5 py-2 text-xs text-[#0A2A43] border border-[#C9DCEE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B5CAD] bg-white"
                        >
                          {OFFICES.map((o) => (
                            <option key={o.id} value={o.city}>
                              {o.city} ({o.country})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-[#0A2A43] block mb-1">
                        Inquiry Details / Scope of Transaction *
                      </label>
                      <textarea
                        required
                        rows={4}
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        placeholder="Please summarize the financing size, timeline, sector, or specific advisory requirement..."
                        className="w-full px-3.5 py-2 text-xs text-[#0A2A43] border border-[#C9DCEE] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B5CAD] bg-white"
                      />
                    </div>

                    <div className="flex items-start gap-2 pt-1">
                      <input
                        type="checkbox"
                        id="consent"
                        required
                        checked={formData.consent}
                        onChange={(e) => setFormData({ ...formData, consent: e.target.checked })}
                        className="mt-0.5 accent-[#0B5CAD]"
                      />
                      <label htmlFor="consent" className="text-[11px] text-[#0A2A43]/80 leading-tight">
                        I accept Haitong Bank's Privacy Policy and consent to the processing of corporate contact details for official banking communication.
                      </label>
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full py-3 bg-white hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-[#0B5CAD] text-xs font-bold uppercase tracking-wider rounded-full shadow transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50 cursor-pointer"
                      >
                        {submitting ? (
                          <span>Submitting Mandate Request...</span>
                        ) : (
                          <>
                            <Send className="w-3.5 h-3.5" />
                            <span>Submit Mandate Inquiry</span>
                          </>
                        )}
                      </button>
                    </div>

                  </form>
                )}

              </div>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
};
