import React, { useState } from 'react';
import {
  ClipboardList,
  FileText,
  Keyboard,
  Landmark,
  Scale,
  Stamp,
} from 'lucide-react';
import { AppStoreProvider, useAppStore } from './context/AppStoreContext';
import { CustomerTab, UserMode } from './types/app';
import { EStampSection } from './components/customer/EStampSection';
import { TypingDraftingSection } from './components/customer/TypingDraftingSection';
import { NotarySlotSection } from './components/customer/NotarySlotSection';
import { FormsTemplatesSection } from './components/customer/FormsTemplatesSection';
import { EmitraServicesSection } from './components/customer/EmitraServicesSection';
import { OrderTrackerSection } from './components/customer/OrderTrackerSection';
import { PartnerModeView } from './components/partner/PartnerModeView';
import { SuperAdminView } from './components/admin/SuperAdminView';
import { RulesDisclaimerSection } from './components/RulesDisclaimerSection';

const HERO_IMAGE_PATH = '/src/assets/images/court_parisar_desk_1797441967152.jpg';

const CUSTOMER_TABS: {
  id: CustomerTab;
  label: string;
  shortLabel: string;
  labelHi: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  {
    id: 'estamp',
    label: 'e-Stamp Booking',
    shortLabel: 'e-Stamp',
    labelHi: 'ई-स्टाम्प',
    icon: Stamp,
  },
  {
    id: 'typing',
    label: 'Typing & Drafting',
    shortLabel: 'Typing',
    labelHi: 'टाइपिंग',
    icon: Keyboard,
  },
  {
    id: 'notary',
    label: 'Notary Slots',
    shortLabel: 'Notary',
    labelHi: 'नोटरी',
    icon: Scale,
  },
  {
    id: 'forms',
    label: 'Forms & Templates',
    shortLabel: 'Forms',
    labelHi: 'फॉर्म',
    icon: FileText,
  },
  {
    id: 'emitra',
    label: 'E-Mitra Services',
    shortLabel: 'E-Mitra',
    labelHi: 'ई-मित्र',
    icon: Landmark,
  },
  {
    id: 'track',
    label: 'Track Order',
    shortLabel: 'Track',
    labelHi: 'स्थिति',
    icon: ClipboardList,
  },
];

const CourtParisarShell: React.FC = () => {
  const { orders } = useAppStore();
  const [userMode, setUserMode] = useState<UserMode>('customer');
  const [customerTab, setCustomerTab] = useState<CustomerTab>('estamp');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const navigateCustomerTab = (tab: CustomerTab) => {
    setUserMode('customer');
    setCustomerTab(tab);
    const workspaceEl = document.getElementById('workspace-main');
    if (workspaceEl) {
      workspaceEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 pb-16 md:pb-0">
      {/* Top Bar: strict 3-zone single-row contract */}
      <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setUserMode('customer');
              setCustomerTab('estamp');
            }}
            className="font-display text-sm sm:text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 truncate max-w-[235px] sm:max-w-none"
          >
            Court Parisar · Made by Harvansh Faujdar
          </a>

          <nav
            aria-label="Primary services"
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <button
              type="button"
              onClick={() => navigateCustomerTab('estamp')}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              e-Stamp
            </button>
            <button
              type="button"
              onClick={() => navigateCustomerTab('typing')}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Typing
            </button>
            <button
              type="button"
              onClick={() => navigateCustomerTab('notary')}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Notary
            </button>
            <button
              type="button"
              onClick={() => navigateCustomerTab('emitra')}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              E-Mitra
            </button>
            <button
              type="button"
              onClick={() => navigateCustomerTab('forms')}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Forms
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => navigateCustomerTab('track')}
              className="min-h-[40px] rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              Track Order ({orders.length})
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 py-6 sm:py-8 space-y-8">
        {/* Hero Overview */}
        <section className="no-print grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold text-blue-700">
                Court Parisar Facilitation Center · कोर्ट परिसर सेवा केंद्र
              </p>
              <h1
                className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight"
                style={{ textWrap: 'balance' }}
              >
                e-Stamp, Notary Slots, Legal Typing &amp; E-Mitra Services at Court Parisar
              </h1>
              <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
                Calculate fees upfront, upload documents, book priority counter slots, print standard affidavits &amp; rent agreements, and track real-time completion.
              </p>
            </div>

            {/* Mode Switcher Toolbar (in Hero/Workspace area per Top Bar Contract) */}
            <div className="space-y-2">
              <p className="text-xs font-medium text-slate-500">
                Select Workspace Mode · कार्य मोड चुनें
              </p>
              <div className="grid grid-cols-1 gap-1.5 sm:inline-grid sm:grid-cols-3 rounded-xl bg-slate-100 p-1.5">
                <button
                  type="button"
                  onClick={() => setUserMode('customer')}
                  className={`min-h-[44px] rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                    userMode === 'customer'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Customer · ग्राहक सेवा
                </button>
                <button
                  type="button"
                  onClick={() => setUserMode('partner')}
                  className={`min-h-[44px] rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                    userMode === 'partner'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Partner Login · पार्टनर
                </button>
                <button
                  type="button"
                  onClick={() => setUserMode('admin')}
                  className={`min-h-[44px] rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                    userMode === 'admin'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Super Admin · Harvansh Faujdar
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[200px] lg:min-h-full bg-slate-900">
            {!heroImgFailed ? (
              <img
                src={HERO_IMAGE_PATH}
                alt="Court Parisar documentation and notary facilitation counter"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-[220px] flex-col items-center justify-center bg-gradient-to-br from-slate-800 to-slate-950 p-6 text-center text-white space-y-2">
                <Scale className="h-10 w-10 text-blue-400" />
                <p className="font-display text-lg font-bold">
                  Court Parisar Facilitation Desk
                </p>
                <p className="text-xs text-slate-300">
                  e-Stamp · Notary · Typing · E-Mitra
                </p>
              </div>
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 text-white">
              <p className="text-xs font-medium text-slate-200">
                Court Parisar Service Complex · सुबह 9:30 से शाम 5:30 बजे तक
              </p>
            </div>
          </div>
        </section>

        {/* Active Workspace Section */}
        <section id="workspace-main" className="space-y-6 scroll-mt-16">
          {userMode === 'customer' && (
            <>
              {/* Desktop & Tablet Customer Service Tabs */}
              <div className="no-print hidden md:grid grid-cols-6 gap-2 rounded-2xl border border-slate-200 bg-white p-2">
                {CUSTOMER_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const active = customerTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setCustomerTab(tab.id)}
                      className={`min-h-[56px] flex flex-col items-start justify-center gap-0.5 rounded-xl px-3.5 py-2 text-left transition-colors ${
                        active
                          ? 'bg-blue-700 text-white'
                          : 'bg-transparent text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-xs font-bold whitespace-nowrap">
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{tab.shortLabel}</span>
                      </div>
                      <span
                        className={`text-[11px] truncate ${
                          active ? 'text-blue-100' : 'text-slate-500'
                        }`}
                      >
                        {tab.labelHi}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Mobile Quick Selector for Forms (so all 6 tabs remain 1-tap reachable alongside bottom 5-tab bar) */}
              <div className="no-print flex md:hidden items-center gap-1.5 overflow-x-auto pb-1">
                {CUSTOMER_TABS.map((tab) => {
                  const active = customerTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setCustomerTab(tab.id)}
                      className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                        active
                          ? 'border-blue-700 bg-blue-700 text-white'
                          : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      {tab.shortLabel} · {tab.labelHi}
                    </button>
                  );
                })}
              </div>

              {customerTab === 'estamp' && (
                <EStampSection
                  onOrderCreated={() => {}}
                  onGoToTrack={() => setCustomerTab('track')}
                />
              )}
              {customerTab === 'typing' && (
                <TypingDraftingSection
                  onOrderCreated={() => {}}
                  onGoToTrack={() => setCustomerTab('track')}
                />
              )}
              {customerTab === 'notary' && (
                <NotarySlotSection
                  onOrderCreated={() => {}}
                  onGoToTrack={() => setCustomerTab('track')}
                />
              )}
              {customerTab === 'forms' && <FormsTemplatesSection />}
              {customerTab === 'emitra' && (
                <EmitraServicesSection
                  onOrderCreated={() => {}}
                  onGoToTrack={() => setCustomerTab('track')}
                />
              )}
              {customerTab === 'track' && <OrderTrackerSection />}
            </>
          )}

          {userMode === 'partner' && <PartnerModeView />}
          {userMode === 'admin' && <SuperAdminView />}
        </section>

        {/* Service Rules & Legal Disclaimer */}
        <RulesDisclaimerSection />
      </main>

      {/* Footer */}
      <footer className="no-print border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 sm:px-6 py-6 sm:flex-row sm:items-center sm:justify-between text-xs text-slate-600">
          <div className="space-y-1">
            <p className="font-semibold text-slate-900">
              Court Parisar Service Center — Made by Harvansh Faujdar
            </p>
            <p>
              e-Stamp · Online Typing &amp; Drafting · Notary Slots · Forms &amp; Templates · E-Mitra Facilitation
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => navigateCustomerTab('forms')}
              className="hover:text-slate-900 font-medium"
            >
              Forms &amp; Guides
            </button>
            <button
              type="button"
              onClick={() => setUserMode('partner')}
              className="hover:text-slate-900 font-medium"
            >
              Partner Desk
            </button>
            <button
              type="button"
              onClick={() => setUserMode('admin')}
              className="hover:text-slate-900 font-medium"
            >
              Owner Admin
            </button>
            <a href="#rules-disclaimer" className="hover:text-slate-900 font-medium">
              Rules &amp; Disclaimer
            </a>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Thumb-Zone Navigation (Customer Mode) */}
      {userMode === 'customer' && (
        <nav
          aria-label="Mobile navigation"
          className="no-print fixed bottom-0 left-0 right-0 z-40 grid h-14 grid-cols-5 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden"
        >
          {(
            ['estamp', 'typing', 'notary', 'emitra', 'track'] as CustomerTab[]
          ).map((tabId) => {
            const tab = CUSTOMER_TABS.find((t) => t.id === tabId)!;
            const Icon = tab.icon;
            const active = customerTab === tabId;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => navigateCustomerTab(tab.id)}
                className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors ${
                  active ? 'text-blue-700' : 'text-slate-500'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{tab.shortLabel}</span>
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
};

export default function App() {
  return (
    <AppStoreProvider>
      <CourtParisarShell />
    </AppStoreProvider>
  );
}
