import React, { useState } from 'react';
import {
  ShieldCheck,
  Calculator,
  ArrowRight,
  Award,
  CheckCircle2,
  Lock,
  Percent,
  Coins,
  FileCheck
} from 'lucide-react';
import { TERM_DEPOSITS } from '../data/haitongData';
import { DepositProduct } from '../types';

interface SavingsCalculatorProps {
  onOpenDepositsPortal: () => void;
  onOpenInquiry: (initialData?: { term: number; amount: number }) => void;
}

export const SavingsCalculator: React.FC<SavingsCalculatorProps> = ({
  onOpenDepositsPortal,
  onOpenInquiry
}) => {
  const [depositAmount, setDepositAmount] = useState<number>(25000);
  const [selectedTermMonths, setSelectedTermMonths] = useState<number>(12);

  const selectedProduct =
    TERM_DEPOSITS.find((p) => p.termMonths === selectedTermMonths) || TERM_DEPOSITS[1];

  // Financial calculations
  // Interest Gross = Principal * (TANB / 100) * (Months / 12)
  const grossInterest = depositAmount * (selectedProduct.tanb / 100) * (selectedProduct.termMonths / 12);
  const irsTax = grossInterest * 0.28; // Portuguese standard 28% capital income withholding tax
  const netInterest = grossInterest - irsTax;
  const totalMaturityPayout = depositAmount + netInterest;

  return (
    <section id="savings" className="py-14 bg-transparent scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="bg-white rounded-2xl border border-[#C9DCEE] shadow-md p-6 sm:p-10">
          {/* Section Header */}
          <div className="max-w-3xl mb-10">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0B5CAD] mb-2">
              <ShieldCheck className="w-4 h-4 text-[#4DC3C0]" />
              <span>Retail &amp; Institutional Wealth Solutions</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B5CAD] tracking-tight uppercase">
              Savings &amp; Term Deposits — Guaranteed Yield
            </h2>
            <p className="text-[#0A2A43]/80 mt-3 text-base leading-relaxed">
              Protect your capital with competitive fixed returns backed by European institutional safety. Haitong Bank Term Deposits are officially distinguished by DECO PROteste.
            </p>
          </div>

          {/* Safety & Protocol Banners */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <div className="bg-[#EAF2FA] border border-[#C9DCEE] rounded-xl p-4 sm:p-5 flex items-start gap-4 shadow-sm">
              <div className="p-2.5 bg-white border border-[#C9DCEE] text-[#0B5CAD] rounded-lg flex-shrink-0 mt-0.5">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase text-[#0B5CAD]">
                  DECO PROteste Endorsed
                </span>
                <h4 className="text-sm font-bold text-[#0B5CAD] mt-0.5">
                  Protocol with DECO PROteste
                </h4>
                <p className="text-xs text-[#0A2A43]/80 mt-1 leading-relaxed">
                  Recognised by Portugal's leading consumer protection organisation for outstanding return-to-safety ratio for retail depositors.
                </p>
              </div>
            </div>

            <div className="bg-[#EAF2FA] border border-[#C9DCEE] rounded-xl p-4 sm:p-5 flex items-start gap-4 shadow-sm">
              <div className="p-2.5 bg-white border border-[#C9DCEE] text-[#2E9E6B] rounded-lg flex-shrink-0 mt-0.5">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase text-[#2E9E6B]">
                  100% Capital Guaranteed
                </span>
                <h4 className="text-sm font-bold text-[#0B5CAD] mt-0.5">
                  Fundo de Garantia de Depósitos (FGD)
                </h4>
                <p className="text-xs text-[#0A2A43]/80 mt-1 leading-relaxed">
                  Eligible deposits protected up to €100,000 per depositor under the Portuguese legal Deposit Guarantee Scheme framework.
                </p>
              </div>
            </div>
          </div>

          {/* Calculator Interface Box */}
          <div className="bg-[#EAF2FA]/60 rounded-2xl border border-[#C9DCEE] shadow-sm p-6 sm:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              
              {/* Input Controls */}
              <div className="lg:col-span-7 space-y-6">
                
                <div>
                  <label className="text-xs font-extrabold uppercase tracking-wider text-[#0B5CAD] block mb-2">
                    1. Choose Deposit Amount (€)
                  </label>
                  <div className="flex items-center gap-3">
                    <div className="relative flex-1">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#0B5CAD] font-bold text-sm">
                        €
                      </span>
                      <input
                        type="number"
                        min={10000}
                        max={250000}
                        step={1000}
                        value={depositAmount}
                        onChange={(e) => setDepositAmount(Number(e.target.value))}
                        className="w-full pl-8 pr-4 py-3 text-lg font-bold text-[#0A2A43] bg-white border border-[#C9DCEE] rounded-xl focus:ring-2 focus:ring-[#0B5CAD] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Range slider */}
                  <input
                    type="range"
                    min={10000}
                    max={250000}
                    step={5000}
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(Number(e.target.value))}
                    className="w-full mt-3 accent-[#0B5CAD] cursor-pointer"
                  />

                  <div className="flex justify-between text-[11px] text-[#0A2A43]/70 font-mono mt-1">
                    <span>Min: €10,000</span>
                    <span>FGD Threshold: €100,000</span>
                    <span>Max: €250,000</span>
                  </div>
                </div>

                {/* Term Selection */}
                <div>
                  <label className="text-xs font-extrabold uppercase tracking-wider text-[#0B5CAD] block mb-2">
                    2. Select Maturity Term
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {TERM_DEPOSITS.map((dep) => {
                      const isSelected = dep.termMonths === selectedTermMonths;
                      return (
                        <button
                          key={dep.termMonths}
                          onClick={() => setSelectedTermMonths(dep.termMonths)}
                          className={`p-3 rounded-xl border text-center transition-all relative cursor-pointer ${
                            isSelected
                              ? 'bg-[#0B5CAD] text-white border-[#0B5CAD] shadow'
                              : 'bg-white text-[#0A2A43] border-[#C9DCEE] hover:bg-[#EAF2FA]'
                          }`}
                        >
                          {dep.decoEndorsed && (
                            <span className="absolute -top-2 left-1/2 -translate-x-1/2 text-[9px] bg-[#4DC3C0] text-[#0A2A43] px-2 py-0.5 rounded-full font-extrabold">
                              TOP PICK
                            </span>
                          )}
                          <span className="block text-sm font-bold">
                            {dep.termMonths} Months
                          </span>
                          <span className={`block text-xs font-extrabold mt-1 ${isSelected ? 'text-[#F6D9A8]' : 'text-[#0B5CAD]'}`}>
                            {dep.tanb.toFixed(2)}% TANB
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="text-xs text-[#0A2A43]/80 space-y-1 pt-2">
                  <p>• Interest payment frequency: <strong className="text-[#0A2A43]">{selectedProduct.interestPayment}</strong></p>
                  <p>• Standard IRS withholding: 28% for residents in Portugal (exemptions apply to non-residents with double taxation treaties).</p>
                </div>

              </div>

              {/* Live Calculation Summary Output */}
              <div className="lg:col-span-5 bg-gradient-to-br from-[#0A3A5C] via-[#0B4A6B] to-[#1F7F95] text-white rounded-2xl p-6 sm:p-8 shadow-xl space-y-5">
                
                <div className="flex items-center justify-between pb-3 border-b border-white/15">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#EAF2FA]">
                    Simulation Outcome
                  </span>
                  <span className="text-[10px] font-mono font-bold text-[#0A2A43] bg-[#4DC3C0] px-2.5 py-0.5 rounded-full">
                    GUARANTEED RETURN
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-baseline text-xs text-[#EAF2FA]">
                    <span>Gross Annual Rate (TANB):</span>
                    <span className="font-mono text-base font-bold text-white">
                      {selectedProduct.tanb.toFixed(2)}%
                    </span>
                  </div>

                  <div className="flex justify-between items-baseline text-xs text-[#EAF2FA]">
                    <span>Gross Interest Earned:</span>
                    <span className="font-mono font-bold text-white">
                      + €{grossInterest.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>

                  <div className="flex justify-between items-baseline text-xs text-[#EAF2FA]">
                    <span>Est. IRS Withholding (28%):</span>
                    <span className="font-mono font-semibold text-[#F2B48A]">
                      - €{irsTax.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>

                  <div className="flex justify-between items-baseline text-xs text-[#EAF2FA]">
                    <span>Net Interest Earned:</span>
                    <span className="font-mono font-bold text-[#4DC3C0]">
                      + €{netInterest.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>

                {/* Total Payout */}
                <div className="pt-4 border-t border-white/20">
                  <span className="text-xs uppercase font-extrabold text-[#C9DCEE] block">
                    Total Capital at Maturity
                  </span>
                  <div className="text-3xl font-extrabold text-white font-mono tracking-tight mt-1">
                    €{totalMaturityPayout.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-2.5 pt-2">
                  <button
                    onClick={() => onOpenInquiry({ term: selectedProduct.termMonths, amount: depositAmount })}
                    className="w-full py-3 bg-white hover:bg-[#0B5CAD] text-[#0B5CAD] hover:text-white border border-white hover:border-[#0B5CAD] text-xs font-bold uppercase tracking-wider rounded-full shadow-lg transition-all flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
                  >
                    <span>Open Term Deposit Account</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    onClick={onOpenDepositsPortal}
                    className="w-full py-2.5 bg-white/10 hover:bg-white text-white hover:text-[#0B5CAD] text-xs font-bold uppercase tracking-wider rounded-full border border-white/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Existing Depositor Login</span>
                  </button>
                </div>

              </div>

            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
