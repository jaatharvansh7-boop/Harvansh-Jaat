import React, { useState } from 'react';
import { Check, Copy, FileText, Printer } from 'lucide-react';
import { TemplateId } from '../../types/app';

export const FormsTemplatesSection: React.FC = () => {
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateId>('affidavit');
  const [copied, setCopied] = useState(false);

  // Affidavit fields
  const [affName, setAffName] = useState('Rajesh Kumar Verma');
  const [affFather, setAffFather] = useState('Shri Mohan Lal Verma');
  const [affAge, setAffAge] = useState('32');
  const [affAddress, setAffAddress] = useState('Ward No. 14, Near Court Parisar');
  const [affPurpose, setAffPurpose] = useState(
    'Name spelling correction / Residence & Identity verification'
  );

  // Rent Agreement fields
  const [landlordName, setLandlordName] = useState('Shri Harishankar Sharma');
  const [tenantName, setTenantName] = useState('Amit Kumar Gupta');
  const [propertyAddr, setPropertyAddr] = useState('House No. 42, Civil Lines');
  const [monthlyRent, setMonthlyRent] = useState('7500');
  const [depositAmt, setDepositAmt] = useState('15000');
  const [leaseMonths, setLeaseMonths] = useState('11');

  // Biodata fields
  const [bioName, setBioName] = useState('Ankit Sharma');
  const [bioDob, setBioDob] = useState('14 Aug 1997');
  const [bioEducation, setBioEducation] = useState('B.Tech (Computer Science)');
  const [bioOccupation, setBioOccupation] = useState('Junior Engineer, State Dept.');
  const [bioFamily, setBioFamily] = useState(
    'Father: Shri Dinesh Sharma (Retd. Teacher) · Mother: Smt. Kavita Sharma'
  );
  const [bioContact, setBioContact] = useState('98290-XXXXX · Court Parisar Road');

  // Certificate guidance filter
  const [certFocus, setCertFocus] = useState<'income' | 'caste' | 'domicile'>('income');

  const getDraftText = (): string => {
    if (selectedTemplate === 'affidavit') {
      return `AFFIDAVIT / शपथ पत्र

I, ${affName || '___________'}, S/o / D/o / W/o ${affFather || '___________'}, aged about ${affAge || '__'} years, R/o ${affAddress || '___________'}, do hereby solemnly affirm and state on oath as under:

1. That I am a bona fide citizen of India and residing permanently at the above-mentioned address.
2. That this affidavit is being executed for the purpose of: ${affPurpose || '___________'}.
3. That all particulars and supporting identity documents (Aadhaar / Voter ID / Ration Card) submitted by me are true, genuine, and correct to the best of my knowledge.
4. That nothing material has been concealed herein, and I undertake full legal responsibility for the veracity of these statements.

Place: Court Parisar
Date: ${new Date().toLocaleDateString('en-IN')}

DEPONENT / शपथकर्ता
(${affName || 'Signature'})

VERIFICATION:
Verified at Court Parisar on ${new Date().toLocaleDateString('en-IN')} that the contents of paras 1 to 4 of this affidavit are true and correct to my personal knowledge.`;
    }

    if (selectedTemplate === 'rent_agreement') {
      return `RENT AGREEMENT / किरायानामा (11 MONTHS)

This Rent Agreement is executed at Court Parisar on ${new Date().toLocaleDateString('en-IN')} between:

FIRST PARTY (LANDLORD / मकान मालिक): ${landlordName || '___________'}
AND
SECOND PARTY (TENANT / किरायेदार): ${tenantName || '___________'}

WHEREAS the First Party is the lawful owner of premises situated at: ${propertyAddr || '___________'}, and has agreed to let out the same to the Second Party on the following terms:

1. TENURE: The tenancy shall be for a period of ${leaseMonths || '11'} months only, commencing from ${new Date().toLocaleDateString('en-IN')}.
2. MONTHLY RENT: The Second Party shall pay a monthly rent of Rs. ${monthlyRent || '____'}/- on or before the 5th day of each English calendar month.
3. SECURITY DEPOSIT: An interest-free refundable security deposit of Rs. ${depositAmt || '____'}/- has been paid, refundable at the time of peaceful handover of keys after adjusting electricity/water dues or damages, if any.
4. PURPOSE: The premises shall be used strictly for residential/authorized purpose and shall not be sub-let without prior written consent.
5. NOTICE PERIOD: Either party may terminate this agreement by giving one (1) month prior written notice.

FIRST PARTY (Landlord): ___________________
SECOND PARTY (Tenant): ___________________
WITNESS 1: ___________________
WITNESS 2: ___________________`;
    }

    if (selectedTemplate === 'biodata') {
      return `PERSONAL & FAMILY BIODATA / परिचय विवरण

Full Name: ${bioName || '___________'}
Date of Birth: ${bioDob || '___________'}
Qualification: ${bioEducation || '___________'}
Occupation: ${bioOccupation || '___________'}

FAMILY BACKGROUND:
${bioFamily || '___________'}

CONTACT & ADDRESS:
${bioContact || '___________'}

Declaration: Above details are accurate and shared for family/verification reference.`;
    }

    const guidanceMap = {
      income: `INCOME CERTIFICATE (आय प्रमाण पत्र) — STEP-BY-STEP GUIDANCE
1. Form Requirement: Use the official 4-Page Income Declaration Format (4 पन्नों का प्रारूप).
2. Mandatory Signatures:
   - Applicant / Head of Family signature on Declaration page.
   - Two Witnesses (गवाह) with full name, address & Aadhaar copy.
   - Notary Advocate attestation OR 2 Gazetted Officer signatures with seal.
3. Attachments: Aadhaar Card, Jan Aadhaar Card, Ration Card copy, Salary Slip / Form-16 (if salaried).
4. Submission: Submit scanned PDF at Court Parisar E-Mitra desk for same-day portal upload.`,
      caste: `CASTE CERTIFICATE (जाति प्रमाण पत्र) — STEP-BY-STEP GUIDANCE
1. Eligibility Format: Choose State OBC/SC/ST/EWS or Central Government OBC/EWS format.
2. Mandatory Attachments:
   - Applicant Aadhaar & Jan Aadhaar Card.
   - Father's / Ancestral Caste Proof (Old Revenue Record, Jamabandi, or 1950/1993 Residence Proof for OBC/SC/ST).
   - Patwari / Tehsildar & Sarpanch/Ward Parshad verification report on form.
   - Non-Creamy Layer Income Declaration (for OBC-NCL / EWS).
3. Submission: Court Parisar E-Mitra desk verifies completeness before uploading to Tehsildar portal.`,
      domicile: `DOMICILE / BONAFIDE CERTIFICATE (मूल निवास प्रमाण पत्र) — GUIDANCE
1. Residence Requirement: Continuous residence proof of 10+ years in the district/state.
2. Mandatory Attachments:
   - Aadhaar Card & Jan Aadhaar Card.
   - Voter ID / Electricity Bill / School Transfer Certificate / Ration Card showing 10-year stay.
   - Signed Self-Declaration Form + Patwari/Parshad report.
3. Processing Time: Typically 5–7 working days after Tehsildar digital approval.`,
    };
    return guidanceMap[certFocus];
  };

  const draftText = getDraftText();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(draftText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const templates: { id: TemplateId; title: string; titleHi: string }[] = [
    { id: 'affidavit', title: 'Affidavit', titleHi: 'शपथ पत्र' },
    { id: 'rent_agreement', title: 'Rent Agreement', titleHi: 'किरायानामा' },
    { id: 'biodata', title: 'Biodata', titleHi: 'बायोडाटा' },
    {
      id: 'certificate_guidance',
      title: 'Income / Caste / Domicile',
      titleHi: 'प्रमाण पत्र मार्गदर्शन',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="no-print space-y-3">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-900">
            Forms & Templates · तैयार फॉर्म व ड्राफ्ट
          </h2>
          <p className="text-sm text-slate-600">
            Fill fields below to preview, copy, or print clean legal drafts and certificate checklists.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {templates.map((tpl) => {
            const active = selectedTemplate === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setSelectedTemplate(tpl.id)}
                className={`min-h-[52px] rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                  active
                    ? 'border-blue-700 bg-blue-700 text-white'
                    : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                }`}
              >
                <p className="text-sm font-semibold truncate">{tpl.title}</p>
                <p
                  className={`text-xs truncate ${
                    active ? 'text-blue-100' : 'text-slate-500'
                  }`}
                >
                  {tpl.titleHi}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <div className="no-print lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <FileText className="h-4 w-4 text-blue-700 shrink-0" />
            <span>Fill Template Details · विवरण भरें</span>
          </div>

          {selectedTemplate === 'affidavit' && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Deponent Name · शपथकर्ता नाम
                </label>
                <input
                  type="text"
                  value={affName}
                  onChange={(e) => setAffName(e.target.value)}
                  className="min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Father / Husband Name
                  </label>
                  <input
                    type="text"
                    value={affFather}
                    onChange={(e) => setAffFather(e.target.value)}
                    className="min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Age (Years)
                  </label>
                  <input
                    type="number"
                    value={affAge}
                    onChange={(e) => setAffAge(e.target.value)}
                    className="min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Residential Address · पता
                </label>
                <input
                  type="text"
                  value={affAddress}
                  onChange={(e) => setAffAddress(e.target.value)}
                  className="min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Affidavit Purpose · उद्देश्य
                </label>
                <textarea
                  rows={2}
                  value={affPurpose}
                  onChange={(e) => setAffPurpose(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
          )}

          {selectedTemplate === 'rent_agreement' && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Landlord Name · मकान मालिक
                </label>
                <input
                  type="text"
                  value={landlordName}
                  onChange={(e) => setLandlordName(e.target.value)}
                  className="min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Tenant Name · किरायेदार
                </label>
                <input
                  type="text"
                  value={tenantName}
                  onChange={(e) => setTenantName(e.target.value)}
                  className="min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Property Address · संपत्ति का पता
                </label>
                <input
                  type="text"
                  value={propertyAddr}
                  onChange={(e) => setPropertyAddr(e.target.value)}
                  className="min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Rent (₹/mo)
                  </label>
                  <input
                    type="number"
                    value={monthlyRent}
                    onChange={(e) => setMonthlyRent(e.target.value)}
                    className="min-h-[44px] w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Deposit (₹)
                  </label>
                  <input
                    type="number"
                    value={depositAmt}
                    onChange={(e) => setDepositAmt(e.target.value)}
                    className="min-h-[44px] w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Months
                  </label>
                  <input
                    type="number"
                    value={leaseMonths}
                    onChange={(e) => setLeaseMonths(e.target.value)}
                    className="min-h-[44px] w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          {selectedTemplate === 'biodata' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={bioName}
                    onChange={(e) => setBioName(e.target.value)}
                    className="min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Date of Birth
                  </label>
                  <input
                    type="text"
                    value={bioDob}
                    onChange={(e) => setBioDob(e.target.value)}
                    className="min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Education · शिक्षा
                </label>
                <input
                  type="text"
                  value={bioEducation}
                  onChange={(e) => setBioEducation(e.target.value)}
                  className="min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Occupation · कार्य / पद
                </label>
                <input
                  type="text"
                  value={bioOccupation}
                  onChange={(e) => setBioOccupation(e.target.value)}
                  className="min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Family Details · पारिवारिक विवरण
                </label>
                <textarea
                  rows={2}
                  value={bioFamily}
                  onChange={(e) => setBioFamily(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Contact & Address
                </label>
                <input
                  type="text"
                  value={bioContact}
                  onChange={(e) => setBioContact(e.target.value)}
                  className="min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
          )}

          {selectedTemplate === 'certificate_guidance' && (
            <div className="space-y-3">
              <p className="text-xs text-slate-600">
                Select certificate type to view required formats, attestation rules, and filing checklist:
              </p>
              <div className="grid grid-cols-1 gap-2">
                {[
                  { id: 'income', label: 'Income Certificate · आय प्रमाण पत्र' },
                  { id: 'caste', label: 'Caste Certificate · जाति प्रमाण पत्र' },
                  { id: 'domicile', label: 'Domicile / Bonafide · मूल निवास' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      setCertFocus(item.id as 'income' | 'caste' | 'domicile')
                    }
                    className={`min-h-[44px] rounded-lg border px-3.5 py-2 text-left text-sm font-medium transition-colors ${
                      certFocus === item.id
                        ? 'border-blue-700 bg-blue-50 text-blue-900'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="print-only-area lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
          <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Live Draft Preview · दस्तावेज़ पूर्वावलोकन
              </h3>
              <p className="text-xs text-slate-500">
                Ready for A4 / Stamp Paper printing or Notary review
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="min-h-[44px] inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-600" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>Copy Text</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="min-h-[44px] inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                <Printer className="h-4 w-4" />
                <span>Print / PDF</span>
              </button>
            </div>
          </div>

          <pre className="whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-5 font-sans text-sm leading-relaxed text-slate-900 print:border-none print:bg-white print:p-0">
            {draftText}
          </pre>
        </div>
      </div>
    </div>
  );
};
