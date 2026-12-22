import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  Brain,
  Briefcase,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Eye,
  EyeOff,
  FileText,
  Heart,
  Layers,
  Link2,
  MessageSquare,
  Minus,
  Plus,
  Search,
  Server,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Users,
  Wand2,
} from 'lucide-react';
import type { PlanTier, UserProfile } from '../types/cronium';
import { CroniumLogo } from './CroniumLogo';
import { ScallopedVerifyBadge } from './ScallopedVerifyBadge';

interface MembershipTierModalProps {
  open: boolean;
  onClose: () => void;
  onBack?: () => void;
  user: UserProfile;
  onSwitchPlan: (tier: PlanTier) => void;
  onApplyAddOns: (addonIds: string[]) => void;
  onSubscriptionActivated?: () => void;
}

type AddOnId =
  | 'extra_nest'
  | 'extra_feed_time'
  | 'extra_connections'
  | 'ads_badge'
  | 'boost_impressions'
  | 'smarter_matching'
  | 'ai_jobs'
  | 'ai_editing'
  | 'expanded_links'
  | 'hide_network';

const ALL_ADDON_IDS: AddOnId[] = [
  'extra_nest',
  'extra_feed_time',
  'extra_connections',
  'ads_badge',
  'boost_impressions',
  'smarter_matching',
  'ai_jobs',
  'ai_editing',
  'expanded_links',
  'hide_network',
];

const CORE_3_ADDONS: AddOnId[] = ['extra_nest', 'extra_feed_time', 'ads_badge'];

export function MembershipTierModal({
  open,
  onClose,
  onBack,
  user,
  onSwitchPlan,
  onApplyAddOns,
  onSubscriptionActivated,
}: MembershipTierModalProps) {
  const [payAsYouNeedOpen, setPayAsYouNeedOpen] = useState(false);

  // Quantity controls for modular add-ons (default 0 as in screenshots, Buy still uses default 1x price if 0)
  const [nestQty, setNestQty] = useState(0);
  const [feedQty, setFeedQty] = useState(0);
  const [connQty, setConnQty] = useState(0);

  // Dual-tier choice states
  const [badgeOption, setBadgeOption] = useState<'purple' | 'gold'>('purple');
  const [boostOption, setBoostOption] = useState<'medium' | 'superb'>('medium');
  const [matchOption, setMatchOption] = useState<'moderate' | 'excellent'>('moderate');
  const [jobsOption, setJobsOption] = useState<'5day' | '15day'>('5day');

  // Multi-buy selections & purchased feedback
  const [selectedAddOns, setSelectedAddOns] = useState<AddOnId[]>([]);
  const [purchasedIds, setPurchasedIds] = useState<string[]>([]);
  const [checkoutBanner, setCheckoutBanner] = useState<string | null>(null);

  const selectedTotal = useMemo(() => {
    let total = 0;
    for (const id of selectedAddOns) {
      if (id === 'extra_nest') total += Math.max(1, nestQty) * 0.49;
      if (id === 'extra_feed_time') total += Math.max(1, feedQty) * 0.49;
      if (id === 'extra_connections') total += Math.max(1, connQty) * 0.99;
      if (id === 'ads_badge') total += badgeOption === 'purple' ? 1.49 : 2.99;
      if (id === 'boost_impressions') total += boostOption === 'medium' ? 0.99 : 1.99;
      if (id === 'smarter_matching') total += matchOption === 'moderate' ? 0.99 : 1.49;
      if (id === 'ai_jobs') total += jobsOption === '5day' ? 2.99 : 5.99;
      if (id === 'ai_editing') total += 1.49;
      if (id === 'expanded_links') total += 0.99;
      if (id === 'hide_network') total += 0.49;
    }
    return total;
  }, [
    selectedAddOns,
    nestQty,
    feedQty,
    connQty,
    badgeOption,
    boostOption,
    matchOption,
    jobsOption,
  ]);

  if (!open) return null;

  const toggleSelectAddOn = (id: AddOnId) => {
    setSelectedAddOns((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBuySingleAddOn = (id: AddOnId, label: string) => {
    onApplyAddOns([id]);
    setPurchasedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    if (id === 'boost_impressions' || id === 'ads_badge') {
      onSubscriptionActivated?.();
    }
    setCheckoutBanner(`Activated ${label}`);
    window.setTimeout(() => setCheckoutBanner(null), 2600);
  };

  const handleCheckoutSelected = () => {
    if (selectedAddOns.length === 0) return;
    onApplyAddOns(selectedAddOns);
    setPurchasedIds((prev) => Array.from(new Set([...prev, ...selectedAddOns])));
    if (
      selectedAddOns.includes('boost_impressions') ||
      selectedAddOns.includes('ads_badge')
    ) {
      onSubscriptionActivated?.();
    }
    setCheckoutBanner(
      `Activated ${selectedAddOns.length} modular add-on${selectedAddOns.length === 1 ? '' : 's'} ($${selectedTotal.toFixed(2)})`
    );
    setSelectedAddOns([]);
    window.setTimeout(() => setCheckoutBanner(null), 3000);
  };

  const handleSelectPlan = (tier: PlanTier) => {
    onSwitchPlan(tier);
    if (tier === 'plus' || tier === 'pro') {
      onSubscriptionActivated?.();
    }
    setCheckoutBanner(
      tier === 'free'
        ? 'Switched to Free tier'
        : tier === 'plus'
          ? 'Cronium Pro activated — $0 first month unlocked!'
          : 'Cronium Ultra activated — $0 first month unlocked!'
    );
    window.setTimeout(() => setCheckoutBanner(null), 2800);
  };

  const renderSelectBtn = (id: AddOnId) => {
    const selected = selectedAddOns.includes(id);
    return (
      <button
        type="button"
        onClick={() => toggleSelectAddOn(id)}
        className={`h-7 px-3 rounded-full text-[11.5px] font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
          selected
            ? 'bg-[#6C4DFF] text-white shadow-xs'
            : 'bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#6C4DFF] hover:text-[#6C4DFF]'
        }`}
      >
        {selected ? (
          <>
            <Check className="w-3 h-3 stroke-[3]" />
            <span>Selected</span>
          </>
        ) : (
          <>
            <Plus className="w-3 h-3" />
            <span>Select</span>
          </>
        )}
      </button>
    );
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="membership-tier-title"
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-start justify-center pt-10 sm:pt-16 px-4 pb-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[440px] max-h-[84vh] rounded-[28px] border border-slate-200/90 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col bg-white dark:bg-slate-900"
      >
        {/* Clean White Header */}
        <div className="px-4 py-4 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={() => {
                if (onBack) {
                  onBack();
                } else {
                  onClose();
                }
              }}
              aria-label="Back"
              className="w-9 h-9 rounded-full bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-200 flex items-center justify-center shrink-0 transition-colors cursor-pointer mt-0.5"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 shadow-[0_2px_10px_rgba(99,59,245,0.14)] flex items-center justify-center shrink-0 mt-0.5">
              <CroniumLogo size={26} />
            </div>

            <div className="min-w-0 flex-1">
              <div className="text-[12px] font-semibold text-[#633BF5] dark:text-[#A5B4FC] leading-tight">
                Cronium Membership
              </div>
              <h2
                id="membership-tier-title"
                className="text-[18px] font-extrabold tracking-tight text-slate-950 dark:text-white leading-tight mt-0.5"
              >
                Choose Your Plan
              </h2>
              <p className="text-[12px] text-slate-500 dark:text-slate-400 leading-snug mt-1">
                Scale your Nests, profile insights, Seeds access, and verification badge.
              </p>
            </div>
          </div>
        </div>

        {/* Live Confirmation Toast Banner */}
        {checkoutBanner && (
          <div className="px-4 py-2 bg-emerald-600 text-white text-xs font-bold flex items-center justify-between gap-2 shrink-0">
            <span className="inline-flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 stroke-[3]" />
              <span>{checkoutBanner}</span>
            </span>
          </div>
        )}

        {/* Scrollable Clean Body */}
        <div className="relative flex-1 overflow-y-auto p-4 space-y-4 bg-[#F7F8FC] dark:bg-slate-950">
          {/* 1. FREE TIER CARD */}
          {!payAsYouNeedOpen && (
            <section className="bg-white dark:bg-slate-900 rounded-[22px] border border-[#C4B5FD]/85 dark:border-indigo-500/40 p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-[16px] font-extrabold text-slate-950 dark:text-white leading-tight">
                    Free tier
                  </h3>
                  <p className="text-[12.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Limited basic usage
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[19px] font-extrabold text-slate-950 dark:text-white tabular-nums">
                    $ 0
                  </span>{' '}
                  <span className="text-[12px] text-slate-500 dark:text-slate-400">
                    / Month
                  </span>
                </div>
              </div>

              <ul className="mt-4 space-y-2.5 text-[13px] text-slate-800 dark:text-slate-200">
                {[
                  '2 default nests',
                  'Only 20 minutes Seeds time / 6 hours',
                  '20 connections/week',
                  'Featured achievements limitations',
                  'No verification badge',
                  'Ads',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0 mt-1" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => handleSelectPlan('free')}
                className={`mt-5 w-full h-11 rounded-full text-[13.5px] font-semibold transition-all cursor-pointer ${
                  user.tier === 'free'
                    ? 'bg-white dark:bg-slate-900 border border-[#7C67F8] text-[#5B43F6] dark:text-[#A5B4FC]'
                    : 'bg-white hover:bg-[#F5F2FF] dark:bg-slate-900 dark:hover:bg-slate-800 border border-[#8B7BFF]/80 text-[#5B43F6] dark:text-[#A5B4FC]'
                }`}
              >
                {user.tier === 'free' ? 'Current Plan ✓' : 'Switch to Free tier'}
              </button>
            </section>
          )}

          {/* 2. ONLY PAY FOR WHAT YOU NEED (Interactive Expandable Card) */}
          <section className="bg-white dark:bg-slate-900 rounded-[22px] border border-slate-200/90 dark:border-slate-800 p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
            <div
              role="button"
              tabIndex={0}
              onClick={() => setPayAsYouNeedOpen((prev) => !prev)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setPayAsYouNeedOpen((prev) => !prev);
                }
              }}
              className="flex items-start gap-3.5 cursor-pointer"
            >
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#7C4DFF] to-[#633BF5] shadow-[0_6px_14px_rgba(99,59,245,0.28)] flex items-center justify-center text-white shrink-0">
                <SlidersHorizontal className="w-5 h-5" />
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="text-[15.5px] font-extrabold text-slate-950 dark:text-white leading-snug">
                  Only pay for what you need
                </h3>
                <p className="text-[12.5px] text-slate-600 dark:text-slate-300 leading-relaxed mt-1">
                  Pick small, separate dashboards individually or buy multiple at once — starting at{' '}
                  <span className="font-bold text-[#633BF5] dark:text-[#A5B4FC]">$0.49</span>.
                </p>
              </div>

              <span className="w-9 h-9 rounded-full border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#633BF5] dark:text-[#A5B4FC] flex items-center justify-center shrink-0">
                {payAsYouNeedOpen ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </span>
            </div>

            <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="px-2.5 py-1 rounded-full border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  Create or Join Nest
                </span>
                <span className="px-2.5 py-1 rounded-full border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  AI Jobs 3-in-1
                </span>
                <span className="px-2.5 py-1 rounded-full border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  +8 more
                </span>
              </div>

              <button
                type="button"
                onClick={() => setPayAsYouNeedOpen((prev) => !prev)}
                className="text-[13px] font-bold text-[#633BF5] dark:text-[#A5B4FC] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                {payAsYouNeedOpen ? 'Hide options' : 'Customize & Buy'}
              </button>
            </div>
          </section>

          {/* EXPANDED PAY-AS-YOU-NEED MODULAR CATALOG (Screenshots 4, 5, 6) */}
          {payAsYouNeedOpen && (
            <div className="space-y-3 view-enter">
              {/* Multi-Buy Quick Select Bar */}
              <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl border border-indigo-200/80 dark:border-slate-800 px-3.5 py-2.5 flex items-center justify-between gap-2 shadow-2xs">
                <div className="flex items-center gap-2 min-w-0">
                  <Layers className="w-4 h-4 text-[#6C4DFF] dark:text-[#A5B4FC] shrink-0" />
                  <span className="text-[12.5px] font-bold text-slate-800 dark:text-slate-100 truncate">
                    Multi-Buy Quick Select
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setSelectedAddOns(CORE_3_ADDONS)}
                    className="h-7 px-3 rounded-full bg-[#6C4DFF] hover:bg-[#5B43F6] text-white text-[11.5px] font-bold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Core 3</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedAddOns(
                        selectedAddOns.length === ALL_ADDON_IDS.length ? [] : ALL_ADDON_IDS
                      )
                    }
                    className="h-7 px-3 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-[#6C4DFF] text-slate-700 dark:text-slate-200 text-[11.5px] font-bold whitespace-nowrap cursor-pointer"
                  >
                    {selectedAddOns.length === ALL_ADDON_IDS.length
                      ? 'Clear All'
                      : 'Select All (10)'}
                  </button>
                </div>
              </div>

              {/* Add-on 1: Create or Join 1 Curated Nest */}
              <div className="bg-white/95 dark:bg-slate-900/95 rounded-[22px] border border-indigo-200/80 dark:border-slate-800 p-4 space-y-3 shadow-xs">
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-[#F3F0FF] dark:bg-indigo-950/70 text-[#6C4DFF] dark:text-[#A5B4FC] flex items-center justify-center shrink-0">
                      <Server className="w-4.5 h-4.5" />
                    </span>
                    <div className="min-w-0">
                      <h4 className="text-[13.5px] font-extrabold text-slate-900 dark:text-white leading-snug">
                        Create or Join 1 Curated Nest
                      </h4>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-[#F3F0FF] dark:bg-indigo-950/70 border border-indigo-200/80 dark:border-indigo-800 text-[10.5px] font-bold text-[#6C4DFF] dark:text-[#A5B4FC]">
                        1+1 Early Bonus
                      </span>
                      <p className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                        $0.49 each · Create with Auto-Invite or join · 1+1 free for early subscribers
                      </p>
                    </div>
                  </div>
                  {renderSelectBtn('extra_nest')}
                </div>

                <div className="px-3 py-2 rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 flex items-center justify-between gap-2">
                  <span className="text-[11.5px] text-slate-600 dark:text-slate-300 truncate">
                    Default: 1 + 1 free (create or join 2 nests)
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setNestQty((q) => Math.max(0, q - 1))}
                      aria-label="Decrease curated nest count"
                      className="w-7 h-7 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-500 flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-4 text-center text-[13px] font-bold text-slate-900 dark:text-white tabular-nums">
                      {nestQty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setNestQty((q) => q + 1)}
                      aria-label="Increase curated nest count"
                      className="w-7 h-7 rounded-lg bg-[#6C4DFF] hover:bg-[#5B43F6] text-white flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <span className="text-[12px] text-slate-600 dark:text-slate-400 tabular-nums">
                    Subtotal: ${(nestQty * 0.49).toFixed(2)}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleBuySingleAddOn('extra_nest', 'Create or Join Curated Nest')
                    }
                    className="h-8 px-4 rounded-full bg-[#F3F0FF] hover:bg-[#E7E2FF] dark:bg-indigo-950/70 text-[#6C4DFF] dark:text-[#A5B4FC] text-[12px] font-bold whitespace-nowrap cursor-pointer"
                  >
                    {purchasedIds.includes('extra_nest')
                      ? 'Purchased ✓'
                      : `Buy $${(Math.max(1, nestQty) * 0.49).toFixed(2)}`}
                  </button>
                </div>
              </div>

              {/* Add-on 2: Extra Feed Time */}
              <div className="bg-white/95 dark:bg-slate-900/95 rounded-[22px] border border-indigo-200/80 dark:border-slate-800 p-4 space-y-3 shadow-xs">
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-[#F3F0FF] dark:bg-indigo-950/70 text-[#6C4DFF] dark:text-[#A5B4FC] flex items-center justify-center shrink-0">
                      <Clock className="w-4.5 h-4.5" />
                    </span>
                    <div className="min-w-0">
                      <h4 className="text-[13.5px] font-extrabold text-slate-900 dark:text-white leading-snug">
                        Extra Feed Time
                      </h4>
                      <p className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                        $0.49/mo · +10 minutes / 6 hours of feed
                      </p>
                    </div>
                  </div>
                  {renderSelectBtn('extra_feed_time')}
                </div>

                <div className="px-3 py-2 rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 flex items-center justify-between gap-2">
                  <span className="text-[11.5px] text-slate-600 dark:text-slate-300 truncate">
                    Default: +10 minutes / 6 hours of feed
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setFeedQty((q) => Math.max(0, q - 1))}
                      aria-label="Decrease feed time blocks"
                      className="w-7 h-7 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-500 flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-4 text-center text-[13px] font-bold text-slate-900 dark:text-white tabular-nums">
                      {feedQty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setFeedQty((q) => q + 1)}
                      aria-label="Increase feed time blocks"
                      className="w-7 h-7 rounded-lg bg-[#6C4DFF] hover:bg-[#5B43F6] text-white flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <span className="text-[12px] text-slate-600 dark:text-slate-400 tabular-nums">
                    Subtotal: ${(feedQty * 0.49).toFixed(2)}/mo
                  </span>
                  <button
                    type="button"
                    onClick={() => handleBuySingleAddOn('extra_feed_time', 'Extra Feed Time')}
                    className="h-8 px-4 rounded-full bg-[#F3F0FF] hover:bg-[#E7E2FF] dark:bg-indigo-950/70 text-[#6C4DFF] dark:text-[#A5B4FC] text-[12px] font-bold whitespace-nowrap cursor-pointer"
                  >
                    {purchasedIds.includes('extra_feed_time')
                      ? 'Purchased ✓'
                      : `Buy $${(Math.max(1, feedQty) * 0.49).toFixed(2)}/mo`}
                  </button>
                </div>
              </div>

              {/* Add-on 3: Extra Weekly Connections */}
              <div className="bg-white/95 dark:bg-slate-900/95 rounded-[22px] border border-indigo-200/80 dark:border-slate-800 p-4 space-y-3 shadow-xs">
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-[#F3F0FF] dark:bg-indigo-950/70 text-[#6C4DFF] dark:text-[#A5B4FC] flex items-center justify-center shrink-0">
                      <Users className="w-4.5 h-4.5" />
                    </span>
                    <div className="min-w-0">
                      <h4 className="text-[13.5px] font-extrabold text-slate-900 dark:text-white leading-snug">
                        Extra Weekly Connections
                      </h4>
                      <p className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                        $0.99/week · +10 connections/week
                      </p>
                    </div>
                  </div>
                  {renderSelectBtn('extra_connections')}
                </div>

                <div className="px-3 py-2 rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 flex items-center justify-between gap-2">
                  <span className="text-[11.5px] text-slate-600 dark:text-slate-300 truncate">
                    Default: +10 connections/week
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setConnQty((q) => Math.max(0, q - 1))}
                      aria-label="Decrease weekly connections"
                      className="w-7 h-7 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-500 flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-4 text-center text-[13px] font-bold text-slate-900 dark:text-white tabular-nums">
                      {connQty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setConnQty((q) => q + 1)}
                      aria-label="Increase weekly connections"
                      className="w-7 h-7 rounded-lg bg-[#6C4DFF] hover:bg-[#5B43F6] text-white flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <span className="text-[12px] text-slate-600 dark:text-slate-400 tabular-nums">
                    Subtotal: ${(connQty * 0.99).toFixed(2)}/week
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleBuySingleAddOn('extra_connections', 'Extra Weekly Connections')
                    }
                    className="h-8 px-4 rounded-full bg-[#F3F0FF] hover:bg-[#E7E2FF] dark:bg-indigo-950/70 text-[#6C4DFF] dark:text-[#A5B4FC] text-[12px] font-bold whitespace-nowrap cursor-pointer"
                  >
                    {purchasedIds.includes('extra_connections')
                      ? 'Purchased ✓'
                      : `Buy $${(Math.max(1, connQty) * 0.99).toFixed(2)}/week`}
                  </button>
                </div>
              </div>

              {/* Add-on 4: Ads Control & Verification Badge */}
              <div className="bg-white/95 dark:bg-slate-900/95 rounded-[22px] border border-indigo-200/80 dark:border-slate-800 p-4 space-y-3 shadow-xs">
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-[#F3F0FF] dark:bg-indigo-950/70 text-[#6C4DFF] dark:text-[#A5B4FC] flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-4.5 h-4.5" />
                    </span>
                    <div className="min-w-0">
                      <h4 className="text-[13.5px] font-extrabold text-slate-900 dark:text-white leading-snug">
                        Ads Control &amp; Verification Badge
                      </h4>
                      <p className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                        Reduce Ads + Purple ($1.49) or Remove Ads + Gold ($2.99)
                      </p>
                    </div>
                  </div>
                  {renderSelectBtn('ads_badge')}
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setBadgeOption('purple')}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      badgeOption === 'purple'
                        ? 'border-[#6C4DFF] bg-[#F8F6FF] dark:bg-indigo-950/40 shadow-2xs'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <ScallopedVerifyBadge variant="purple" size="xs" />
                      <span className="text-[12px] font-bold text-[#633BF5] dark:text-[#A5B4FC]">
                        Purple Badge
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 leading-snug">
                      Reduce Ads + Purple verification
                    </p>
                    <div className="mt-2 text-[13px] font-extrabold text-slate-900 dark:text-white tabular-nums">
                      $1.49{' '}
                      <span className="text-[11px] font-medium text-slate-400">/ mo</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setBadgeOption('gold')}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      badgeOption === 'gold'
                        ? 'border-[#6C4DFF] bg-[#F8F6FF] dark:bg-indigo-950/40 shadow-2xs'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <ScallopedVerifyBadge variant="gold" size="xs" />
                      <span className="text-[12px] font-bold text-amber-600 dark:text-amber-400">
                        Gold Badge
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 leading-snug">
                      Remove Ads + Gold verification
                    </p>
                    <div className="mt-2 text-[13px] font-extrabold text-slate-900 dark:text-white tabular-nums">
                      $2.99{' '}
                      <span className="text-[11px] font-medium text-slate-400">/ mo</span>
                    </div>
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <span className="text-[11.5px] text-slate-500 dark:text-slate-400">
                    Default: Purple ($1.49/mo)
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleBuySingleAddOn(
                        'ads_badge',
                        badgeOption === 'purple' ? 'Purple Verification Badge' : 'Gold Verification Badge'
                      )
                    }
                    className="h-8 px-4 rounded-full bg-[#F3F0FF] hover:bg-[#E7E2FF] dark:bg-indigo-950/70 text-[#6C4DFF] dark:text-[#A5B4FC] text-[12px] font-bold whitespace-nowrap cursor-pointer"
                  >
                    {purchasedIds.includes('ads_badge')
                      ? 'Purchased ✓'
                      : `Buy $${badgeOption === 'purple' ? '1.49' : '2.99'}/mo`}
                  </button>
                </div>
              </div>

              {/* Add-on 5: Boost Impressions & Profile Viewers */}
              <div className="bg-white/95 dark:bg-slate-900/95 rounded-[22px] border-[1.5px] border-[#7C5CFF]/60 dark:border-indigo-500/50 p-4 space-y-3 shadow-xs">
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-[#F3F0FF] dark:bg-indigo-950/70 text-[#6C4DFF] dark:text-[#A5B4FC] flex items-center justify-center shrink-0">
                      <Eye className="w-4.5 h-4.5" />
                    </span>
                    <div className="min-w-0">
                      <h4 className="text-[13.5px] font-extrabold text-slate-900 dark:text-white leading-snug">
                        Boost Impressions &amp; Profile Viewers
                      </h4>
                      <p className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Amplify reach &amp; see who views your profile
                      </p>
                    </div>
                  </div>
                  {renderSelectBtn('boost_impressions')}
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setBoostOption('medium')}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      boostOption === 'medium'
                        ? 'border-[#6C4DFF] bg-[#F8F6FF] dark:bg-indigo-950/40 shadow-2xs'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300'
                    }`}
                  >
                    <div className="text-[12px] font-bold text-slate-900 dark:text-white">
                      Medium Boost
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                      Steady reach + profile viewers
                    </p>
                    <div className="mt-2 text-[13px] font-extrabold text-[#6C4DFF] dark:text-[#A5B4FC] tabular-nums">
                      $0.99{' '}
                      <span className="text-[11px] font-medium text-slate-400">/ mo</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setBoostOption('superb')}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      boostOption === 'superb'
                        ? 'border-[#6C4DFF] bg-[#F8F6FF] dark:bg-indigo-950/40 shadow-2xs'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[12px] font-bold text-slate-900 dark:text-white">
                        Superb Boost
                      </span>
                      <span className="px-1.5 py-0.5 rounded-md bg-[#F3F0FF] dark:bg-indigo-950 border border-indigo-200/80 dark:border-indigo-800 text-[9.5px] font-extrabold text-[#6C4DFF] dark:text-[#A5B4FC]">
                        MAX
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                      Top reach + full viewer log
                    </p>
                    <div className="mt-2 text-[13px] font-extrabold text-[#6C4DFF] dark:text-[#A5B4FC] tabular-nums">
                      $1.99{' '}
                      <span className="text-[11px] font-medium text-slate-400">/ mo</span>
                    </div>
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <span className="text-[11.5px] text-slate-500 dark:text-slate-400">
                    Default: Medium ($0.99/mo)
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleBuySingleAddOn(
                        'boost_impressions',
                        boostOption === 'medium' ? 'Medium Boost' : 'Superb Boost'
                      )
                    }
                    className="h-8 px-4 rounded-full bg-[#F3F0FF] hover:bg-[#E7E2FF] dark:bg-indigo-950/70 text-[#6C4DFF] dark:text-[#A5B4FC] text-[12px] font-bold whitespace-nowrap cursor-pointer"
                  >
                    {purchasedIds.includes('boost_impressions')
                      ? 'Purchased ✓'
                      : `Buy $${boostOption === 'medium' ? '0.99' : '1.99'}/mo`}
                  </button>
                </div>
              </div>

              {/* Add-on 6: Smarter Matching Algorithms */}
              <div className="bg-white/95 dark:bg-slate-900/95 rounded-[22px] border border-indigo-200/80 dark:border-slate-800 p-4 space-y-3 shadow-xs">
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-[#F3F0FF] dark:bg-indigo-950/70 text-[#6C4DFF] dark:text-[#A5B4FC] flex items-center justify-center shrink-0">
                      <Brain className="w-4.5 h-4.5" />
                    </span>
                    <div className="min-w-0">
                      <h4 className="text-[13.5px] font-extrabold text-slate-900 dark:text-white leading-snug">
                        Smarter Matching Algorithms
                      </h4>
                      <p className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                        Higher-quality networks &amp; compatible partner suggestions
                      </p>
                    </div>
                  </div>
                  {renderSelectBtn('smarter_matching')}
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setMatchOption('moderate')}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      matchOption === 'moderate'
                        ? 'border-[#6C4DFF] bg-[#F8F6FF] dark:bg-indigo-950/40 shadow-2xs'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300'
                    }`}
                  >
                    <div className="text-[12px] font-bold text-slate-900 dark:text-white">
                      Moderate
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                      Higher-quality networks
                    </p>
                    <div className="mt-2 text-[13px] font-extrabold text-[#6C4DFF] dark:text-[#A5B4FC] tabular-nums">
                      $0.99{' '}
                      <span className="text-[11px] font-medium text-slate-400">/ mo</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMatchOption('excellent')}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      matchOption === 'excellent'
                        ? 'border-[#6C4DFF] bg-[#F8F6FF] dark:bg-indigo-950/40 shadow-2xs'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[12px] font-bold text-slate-900 dark:text-white">
                        Excellent
                      </span>
                      <Heart className="w-3.5 h-3.5 text-[#6C4DFF] dark:text-[#A5B4FC] shrink-0" />
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                      Almost like-minded + suggests compatible partners
                    </p>
                    <div className="mt-2 text-[13px] font-extrabold text-[#6C4DFF] dark:text-[#A5B4FC] tabular-nums">
                      $1.49{' '}
                      <span className="text-[11px] font-medium text-slate-400">/ mo</span>
                    </div>
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <span className="text-[11.5px] text-slate-500 dark:text-slate-400">
                    Default: Moderate ($0.99/mo)
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleBuySingleAddOn('smarter_matching', 'Smarter Matching Algorithms')
                    }
                    className="h-8 px-4 rounded-full bg-[#F3F0FF] hover:bg-[#E7E2FF] dark:bg-indigo-950/70 text-[#6C4DFF] dark:text-[#A5B4FC] text-[12px] font-bold whitespace-nowrap cursor-pointer"
                  >
                    {purchasedIds.includes('smarter_matching')
                      ? 'Purchased ✓'
                      : `Buy $${matchOption === 'moderate' ? '0.99' : '1.49'}/mo`}
                  </button>
                </div>
              </div>

              {/* Add-on 7: AI Job-Driven Application (3-in-1) */}
              <div className="bg-white/95 dark:bg-slate-900/95 rounded-[22px] border border-indigo-200/80 dark:border-slate-800 p-4 space-y-3 shadow-xs">
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-[#F3F0FF] dark:bg-indigo-950/70 text-[#6C4DFF] dark:text-[#A5B4FC] flex items-center justify-center shrink-0">
                      <Briefcase className="w-4.5 h-4.5" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h4 className="text-[13.5px] font-extrabold text-slate-900 dark:text-white leading-snug">
                          AI Job-Driven Application
                        </h4>
                        <span className="px-2 py-0.5 rounded-full bg-[#F3F0FF] dark:bg-indigo-950 border border-indigo-200/80 dark:border-indigo-800 text-[10px] font-extrabold text-[#6C4DFF] dark:text-[#A5B4FC]">
                          3-in-1
                        </span>
                      </div>

                      <div className="mt-2 flex flex-col gap-1.5">
                        <span className="inline-flex items-center gap-1.5 w-fit px-2.5 py-1 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 text-[11px] font-medium text-slate-700 dark:text-slate-300">
                          <FileText className="w-3.5 h-3.5 text-[#6C4DFF]" />
                          <span>Write CV / Resume</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 w-fit px-2.5 py-1 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 text-[11px] font-medium text-slate-700 dark:text-slate-300">
                          <Search className="w-3.5 h-3.5 text-[#6C4DFF]" />
                          <span>Find Relevant Jobs</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 w-fit px-2.5 py-1 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 text-[11px] font-medium text-slate-700 dark:text-slate-300">
                          <MessageSquare className="w-3.5 h-3.5 text-[#6C4DFF]" />
                          <span>Manage Employer Chats</span>
                        </span>
                      </div>
                    </div>
                  </div>
                  {renderSelectBtn('ai_jobs')}
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setJobsOption('5day')}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      jobsOption === '5day'
                        ? 'border-[#6C4DFF] bg-[#F8F6FF] dark:bg-indigo-950/40 shadow-2xs'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300'
                    }`}
                  >
                    <div className="text-[12px] font-bold text-slate-900 dark:text-white">
                      5 Jobs / Day
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                      Send 5 tailored applications daily
                    </p>
                    <div className="mt-2 text-[13px] font-extrabold text-[#6C4DFF] dark:text-[#A5B4FC] tabular-nums">
                      $2.99{' '}
                      <span className="text-[11px] font-medium text-slate-400">/ week</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setJobsOption('15day')}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      jobsOption === '15day'
                        ? 'border-[#6C4DFF] bg-[#F8F6FF] dark:bg-indigo-950/40 shadow-2xs'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[12px] font-bold text-slate-900 dark:text-white">
                        15 Jobs / Day
                      </span>
                      <Sparkles className="w-3.5 h-3.5 text-[#6C4DFF] dark:text-[#A5B4FC] shrink-0" />
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                      15 daily sends + better AI model
                    </p>
                    <div className="mt-2 text-[13px] font-extrabold text-[#6C4DFF] dark:text-[#A5B4FC] tabular-nums">
                      $5.99{' '}
                      <span className="text-[11px] font-medium text-slate-400">/ week</span>
                    </div>
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <span className="text-[11.5px] text-slate-500 dark:text-slate-400">
                    Default: 5/day ($2.99/wk)
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleBuySingleAddOn('ai_jobs', 'AI Job-Driven Application')
                    }
                    className="h-8 px-4 rounded-full bg-[#F3F0FF] hover:bg-[#E7E2FF] dark:bg-indigo-950/70 text-[#6C4DFF] dark:text-[#A5B4FC] text-[12px] font-bold whitespace-nowrap cursor-pointer"
                  >
                    {purchasedIds.includes('ai_jobs')
                      ? 'Purchased ✓'
                      : `Buy $${jobsOption === '5day' ? '2.99' : '5.99'}`}
                  </button>
                </div>
              </div>

              {/* Add-on 8: AI Profile & Post Editing */}
              <div className="bg-white/95 dark:bg-slate-900/95 rounded-[22px] border border-indigo-200/80 dark:border-slate-800 p-4 space-y-3 shadow-xs">
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-[#F3F0FF] dark:bg-indigo-950/70 text-[#6C4DFF] dark:text-[#A5B4FC] flex items-center justify-center shrink-0">
                      <Wand2 className="w-4.5 h-4.5" />
                    </span>
                    <div className="min-w-0">
                      <h4 className="text-[13.5px] font-extrabold text-slate-900 dark:text-white leading-snug">
                        AI Profile &amp; Post Editing
                      </h4>
                      <p className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                        $1.49/mo · Special frame + AI-powered customization
                      </p>
                    </div>
                  </div>
                  {renderSelectBtn('ai_editing')}
                </div>

                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <span className="text-[11.5px] text-slate-500 dark:text-slate-400">
                    Special profile frame + AI edits
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleBuySingleAddOn('ai_editing', 'AI Profile & Post Editing')
                    }
                    className="h-8 px-4 rounded-full bg-[#F3F0FF] hover:bg-[#E7E2FF] dark:bg-indigo-950/70 text-[#6C4DFF] dark:text-[#A5B4FC] text-[12px] font-bold whitespace-nowrap cursor-pointer"
                  >
                    {purchasedIds.includes('ai_editing') ? 'Purchased ✓' : 'Buy $1.49/mo'}
                  </button>
                </div>
              </div>

              {/* Add-on 9: Expanded Links & Highlights */}
              <div className="bg-white/95 dark:bg-slate-900/95 rounded-[22px] border border-indigo-200/80 dark:border-slate-800 p-4 space-y-3 shadow-xs">
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-[#F3F0FF] dark:bg-indigo-950/70 text-[#6C4DFF] dark:text-[#A5B4FC] flex items-center justify-center shrink-0">
                      <Link2 className="w-4.5 h-4.5" />
                    </span>
                    <div className="min-w-0">
                      <h4 className="text-[13.5px] font-extrabold text-slate-900 dark:text-white leading-snug">
                        Expanded Links &amp; Highlights
                      </h4>
                      <p className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                        $0.99/mo · More than 3 verified links &amp; 5 highlights
                      </p>
                    </div>
                  </div>
                  {renderSelectBtn('expanded_links')}
                </div>

                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <span className="text-[11.5px] text-slate-500 dark:text-slate-400">
                    3+ verified links &amp; 5+ highlights
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleBuySingleAddOn('expanded_links', 'Expanded Links & Highlights')
                    }
                    className="h-8 px-4 rounded-full bg-[#F3F0FF] hover:bg-[#E7E2FF] dark:bg-indigo-950/70 text-[#6C4DFF] dark:text-[#A5B4FC] text-[12px] font-bold whitespace-nowrap cursor-pointer"
                  >
                    {purchasedIds.includes('expanded_links') ? 'Purchased ✓' : 'Buy $0.99/mo'}
                  </button>
                </div>
              </div>

              {/* Add-on 10: Hide My Communities & Connections */}
              <div className="bg-white/95 dark:bg-slate-900/95 rounded-[22px] border border-indigo-200/80 dark:border-slate-800 p-4 space-y-3 shadow-xs">
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-[#F3F0FF] dark:bg-indigo-950/70 text-[#6C4DFF] dark:text-[#A5B4FC] flex items-center justify-center shrink-0">
                      <EyeOff className="w-4.5 h-4.5" />
                    </span>
                    <div className="min-w-0">
                      <h4 className="text-[13.5px] font-extrabold text-slate-900 dark:text-white leading-snug">
                        Hide My Communities &amp; Connections
                      </h4>
                      <p className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                        $0.49/mo · Hide selected communities &amp; connections on your profile
                      </p>
                    </div>
                  </div>
                  {renderSelectBtn('hide_network')}
                </div>

                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <span className="text-[11.5px] text-slate-500 dark:text-slate-400">
                    Selective privacy for nests &amp; connections
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleBuySingleAddOn('hide_network', 'Hide Communities & Connections')
                    }
                    className="h-8 px-4 rounded-full bg-[#F3F0FF] hover:bg-[#E7E2FF] dark:bg-indigo-950/70 text-[#6C4DFF] dark:text-[#A5B4FC] text-[12px] font-bold whitespace-nowrap cursor-pointer"
                  >
                    {purchasedIds.includes('hide_network') ? 'Purchased ✓' : 'Buy $0.49/mo'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 3. CRONIUM PRO CARD */}
          {!payAsYouNeedOpen && (
            <section className="bg-gradient-to-b from-[#FAF8FF] to-[#F6F3FF]/60 dark:from-slate-900 dark:to-slate-900 rounded-[22px] border border-[#C4B5FD]/90 dark:border-indigo-500/45 p-5 shadow-[0_2px_12px_rgba(99,59,245,0.05)]">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h3 className="text-[16px] font-extrabold text-slate-950 dark:text-white leading-tight">
                      Cronium Pro
                    </h3>
                    <ScallopedVerifyBadge variant="purple" size="sm" />
                    <span className="px-2.5 py-0.5 rounded-full bg-[#5B43F6] text-white text-[10px] font-bold tracking-wide uppercase">
                      POPULAR
                    </span>
                  </div>
                  <p className="text-[12.5px] font-semibold text-[#5B43F6] dark:text-[#A5B4FC] mt-0.5">
                    Strongly recommended
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <div className="leading-none">
                    <span className="text-[20px] font-extrabold text-slate-950 dark:text-white tabular-nums">
                      $0
                    </span>{' '}
                    <span className="text-[11.5px] font-bold text-emerald-600 dark:text-emerald-400">
                      1st mo
                    </span>
                  </div>
                  <div className="text-[11.5px] font-semibold text-[#5B43F6] dark:text-[#A5B4FC] mt-1 tabular-nums">
                    then $4.99 / month
                  </div>
                </div>
              </div>

              <ul className="mt-4 space-y-2.5 text-[13px] text-slate-800 dark:text-slate-200">
                <li className="flex items-start gap-2.5">
                  <Check className="w-3.5 h-3.5 text-[#5B43F6] shrink-0 mt-1" />
                  <span>With 5 curated nests joining</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-3.5 h-3.5 text-[#5B43F6] shrink-0 mt-1" />
                  <span>Up to 30 minutes Seeds time / 6 hours</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-3.5 h-3.5 text-[#5B43F6] shrink-0 mt-1" />
                  <span>Up to 50 connections / day</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-3.5 h-3.5 text-[#5B43F6] shrink-0 mt-1" />
                  <span>Recommend with higher-quality networks</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-3.5 h-3.5 text-[#5B43F6] shrink-0" />
                  <span>Purple badge verification</span>
                  <ScallopedVerifyBadge variant="purple" size="xs" />
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-3.5 h-3.5 text-[#5B43F6] shrink-0 mt-1" />
                  <span>Boost impressions and know who views your profile</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-3.5 h-3.5 text-[#5B43F6] shrink-0 mt-1" />
                  <span>Reduce Ads</span>
                </li>
              </ul>

              <button
                type="button"
                onClick={() => handleSelectPlan('plus')}
                className={`mt-5 w-full h-11 rounded-full text-[13.5px] font-bold transition-all cursor-pointer ${
                  user.tier === 'plus'
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300'
                    : 'bg-gradient-to-r from-[#5B43F6] to-[#633BF5] hover:brightness-105 text-white shadow-[0_8px_20px_rgba(99,59,245,0.28)]'
                }`}
              >
                {user.tier === 'plus' ? 'Current Plan · Cronium Pro ✓' : 'Switch to Cronium Pro'}
              </button>
            </section>
          )}

          {/* 4. CRONIUM ULTRA CARD */}
          {!payAsYouNeedOpen && (
            <section className="bg-gradient-to-b from-[#FCF9FF] to-[#F9F4FF]/70 dark:from-slate-900 dark:to-slate-900 rounded-[22px] border border-[#D8B4FE]/90 dark:border-purple-500/50 p-5 shadow-[0_2px_12px_rgba(124,58,237,0.06)]">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h3 className="text-[16px] font-extrabold text-slate-950 dark:text-white leading-tight">
                      Cronium Ultra
                    </h3>
                    <ScallopedVerifyBadge variant="gold" size="sm" />
                    <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] text-white text-[10px] font-bold tracking-wide uppercase">
                      BEST VALUE
                    </span>
                  </div>
                  <p className="text-[12.5px] font-semibold text-[#7C3AED] dark:text-[#C4B5FD] mt-0.5">
                    For power users &amp; professionals
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <div className="leading-none">
                    <span className="text-[20px] font-extrabold text-slate-950 dark:text-white tabular-nums">
                      $0
                    </span>{' '}
                    <span className="text-[11.5px] font-bold text-emerald-600 dark:text-emerald-400">
                      1st mo
                    </span>
                  </div>
                  <div className="text-[11.5px] font-semibold text-[#7C3AED] dark:text-[#C4B5FD] mt-1 tabular-nums">
                    then $9.99 / month
                  </div>
                </div>
              </div>

              <ul className="mt-4 space-y-2.5 text-[13px] text-slate-800 dark:text-slate-200">
                <li className="flex items-start gap-2.5">
                  <Check className="w-3.5 h-3.5 text-[#7C3AED] shrink-0 mt-1" />
                  <span>10 curated nests allowed</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-3.5 h-3.5 text-[#7C3AED] shrink-0 mt-1" />
                  <span>Seeds up to 40 minutes / 6 hours</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-3.5 h-3.5 text-[#7C3AED] shrink-0 mt-1" />
                  <span>Unlimited connections</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-3.5 h-3.5 text-[#7C3AED] shrink-0 mt-1" />
                  <span>AI-powered profile and post editing</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />
                  <span>AI-driven Job application</span>
                  <Briefcase className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-3.5 h-3.5 text-[#7C3AED] shrink-0 mt-1" />
                  <span>Boost impressions and know who views your profile</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-3.5 h-3.5 text-[#7C3AED] shrink-0 mt-1" />
                  <span>Connect to almost like-minded people</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />
                  <span>Gold badge verification</span>
                  <ScallopedVerifyBadge variant="gold" size="xs" />
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-3.5 h-3.5 text-[#7C3AED] shrink-0 mt-1" />
                  <span>No ads</span>
                </li>
              </ul>

              <button
                type="button"
                onClick={() => handleSelectPlan('pro')}
                className={`mt-5 w-full h-11 rounded-full text-[13.5px] font-bold transition-all cursor-pointer ${
                  user.tier === 'pro'
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300'
                    : 'bg-gradient-to-r from-[#8B35F6] via-[#7C3AED] to-[#6D28D9] hover:brightness-105 text-white shadow-[0_8px_20px_rgba(124,58,237,0.3)]'
                }`}
              >
                {user.tier === 'pro' ? 'Current Plan · Cronium Ultra ✓' : 'Switch to Cronium Ultra'}
              </button>
            </section>
          )}
        </div>

        {/* Sticky Multi-Buy Checkout Footer when modular add-ons are selected */}
        {payAsYouNeedOpen && selectedAddOns.length > 0 && (
          <div className="px-4 py-3 bg-white dark:bg-slate-900 border-t border-indigo-200/80 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0 shadow-[0_-6px_20px_rgba(15,23,42,0.06)]">
            <div className="min-w-0">
              <div className="text-[12.5px] font-extrabold text-slate-900 dark:text-white tabular-nums">
                {selectedAddOns.length} add-on{selectedAddOns.length === 1 ? '' : 's'} selected
              </div>
              <div className="text-[11.5px] font-semibold text-[#6C4DFF] dark:text-[#A5B4FC] tabular-nums">
                Total: ${selectedTotal.toFixed(2)}
              </div>
            </div>
            <button
              type="button"
              onClick={handleCheckoutSelected}
              className="h-9 px-5 rounded-full bg-gradient-to-r from-[#8B5CF6] via-[#6C4DFF] to-[#5B43F6] hover:brightness-105 text-white text-[12.5px] font-bold shadow-[0_6px_16px_rgba(108,77,255,0.3)] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Buy Selected
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
