import React from 'react';
import { Scale } from 'lucide-react';

export const RulesDisclaimerSection: React.FC = () => {
  return (
    <section
      id="rules-disclaimer"
      className="no-print rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 space-y-5"
    >
      <div className="flex items-start gap-3">
        <Scale className="h-5 w-5 text-slate-800 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-slate-900">
            Service Rules & Legal Disclaimer · सेवा नियम एवं विधिक अस्वीकरण
          </h2>
          <p className="text-sm text-slate-600">
            Court Parisar Facilitation Center — Operated & Made by Harvansh Faujdar
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3 text-xs leading-relaxed text-slate-600 border-t border-slate-200 pt-5">
        <div className="space-y-1.5">
          <p className="text-sm font-semibold text-slate-900">
            01. Physical Verification & Notary Act
          </p>
          <p>
            Online booking of Notary slots, affidavits, or agreements is strictly for queue scheduling and draft preparation. Final notarization, oath administration, Notary Register entry, and official seal require the deponent&apos;s physical presence with original photo ID under the Notaries Act, 1952.
          </p>
        </div>

        <div className="space-y-1.5">
          <p className="text-sm font-semibold text-slate-900">
            02. e-Stamp & E-Mitra Compliance
          </p>
          <p>
            e-Stamp certificates and E-Mitra applications (Certificates, Jan Aadhaar, Ration Card, Pension, AEPS, PAN, Recruitment) are processed strictly through authorized SHCIL / Rajasthan E-Mitra / NPCI portals as per applicable government rules and fee norms.
          </p>
        </div>

        <div className="space-y-1.5">
          <p className="text-sm font-semibold text-slate-900">
            03. Transparent Counter Fee & Commission
          </p>
          <p>
            Estimated fees shown in calculators include stamp face value or portal charges plus typing/facilitation fees. Platform service commission (₹5 to ₹10) is settled transparently with authorized Court Parisar partners upon payment confirmation.
          </p>
        </div>
      </div>
    </section>
  );
};
