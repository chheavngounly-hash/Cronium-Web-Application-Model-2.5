import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Brain,
  Briefcase,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Crown,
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
  Snowflake,
  Sparkles,
  Users,
  Wand2,
} from 'lucide-react';
import type { PlanTier, UserProfile } from '../types/cronium';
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

/** Subtle decorative holiday SVG tree accent for membership cards */
function MiniHolidayTree({ className = 'w-14 h-16' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 76" className={className} aria-hidden="true">
      <ellipse cx="32" cy="70" rx="16" ry="3.5" fill="#94A3B8" fillOpacity="0.22" />
      <rect x="28.5" y="58" width="7" height="11" rx="2" fill="#92400E" />
      <path d="M32 10L16 32H48L32 10Z" fill="#2F855A" />
      <path d="M32 22L12 46H52L32 22Z" fill="#276749" />
      <path d="M32 34L8 60H56L32 34Z" fill="#22543D" />
      {/* Snow tips & festive ornaments */}
      <path d="M32 10L25 20C28 18.5 36 18.5 39 20L32 10Z" fill="#F8FAFC" fillOpacity="0.88" />
      <circle cx="25" cy="36" r="2.3" fill="#EF4444" />
      <circle cx="38" cy="40" r="2.3" fill="#F59E0B" />
      <circle cx="22" cy="50" r="2.4" fill="#F59E0B" />
      <circle cx="34" cy="52" r="2.3" fill="#EF4444" />
      <circle cx="44" cy="52" r="2.2" fill="#38BDF8" />
      <path
        d="M32 3L34 8L39 8.5L35.2 11.8L36.3 16.5L32 14L27.7 16.5L28.8 11.8L25 8.5L30 8L32 3Z"
        fill="#FBBF24"
      />
    </svg>
  );
}

/** Subtle decorative holiday SVG gift cluster */
function MiniHolidayGifts({ className = 'w-11 h-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 56 44" className={className} aria-hidden="true">
      <rect x="6" y="16" width="22" height="22" rx="3.5" fill="#0D9488" />
      <rect x="4.5" y="12" width="25" height="6" rx="2" fill="#0F766E" />
      <rect x="15" y="12" width="4" height="26" fill="#EF4444" />
      <path d="M17 12C13 12 10 9.5 11.5 7.5C13 5.5 16 9 17 12Z" fill="#EF4444" />
      <path d="M17 12C21 12 24 9.5 22.5 7.5C21 5.5 18 9 17 12Z" fill="#F87171" />
      <rect x="30" y="21" width="18" height="17" rx="3" fill="#F59E0B" />
      <rect x="28.5" y="17.5" width="21" height="5" rx="2" fill="#D97706" />
      <rect x="37.5" y="17.5" width="3.5" height="20.5" fill="#10B981" />
    </svg>
  );
}

/** Subtle decorative holiday SVG snowman */
function MiniSnowman({ className = 'w-12 h-14' }: { className?: string }) {
  return (
    <svg viewBox="0 0 56 66" className={className} aria-hidden="true">
      <ellipse cx="28" cy="61" rx="14" ry="3" fill="#94A3B8" fillOpacity="0.24" />
      <circle cx="28" cy="46" r="14" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.2" />
      <circle cx="28" cy="27" r="10.5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
      {/* Beanie */}
      <path d="M18 22C19 13 37 13 38 22H18Z" fill="#1E293B" />
      <circle cx="28" cy="12" r="3" fill="#E2E8F0" />
      {/* Eyes & carrot nose */}
      <circle cx="24.5" cy="25.5" r="1.3" fill="#0F172A" />
      <circle cx="31.5" cy="25.5" r="1.3" fill="#0F172A" />
      <path d="M28 27.5L35 29L28 30.2Z" fill="#F97316" />
      {/* Scarf */}
      <rect x="19" y="34.5" width="18" height="4.2" rx="2" fill="#DC2626" />
      <rect x="30" y="37" width="4.5" height="10" rx="2" fill="#EF4444" />
      {/* Buttons */}
      <circle cx="28" cy="44" r="1.4" fill="#334155" />
      <circle cx="28" cy="50" r="1.4" fill="#334155" />
    </svg>
  );
}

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
          ? 'Cronium Plus activated — $0 first month unlocked!'
          : 'Cronium Pro activated — $0 first month unlocked!'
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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="membership-tier-title"
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[440px] max-h-[92vh] rounded-[28px] border border-amber-200/40 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col bg-[#EDF1F8] dark:bg-slate-950 view-enter"
      >
        {/* Sticky Warm Festive Header */}
        <div className="px-4 py-3.5 bg-gradient-to-b from-[#F5F2EC] to-[#EFECE5] dark:from-slate-900 dark:to-slate-900/95 border-b border-amber-200/45 dark:border-slate-800 shrink-0">
          <div className="flex items-start gap-2.5">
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
              className="w-9 h-9 rounded-full bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0 shadow-2xs transition-colors cursor-pointer mt-0.5"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#F59E0B] via-[#D97706] to-[#B45309] shadow-[0_6px_14px_rgba(217,119,6,0.35)] flex items-center justify-center text-white shrink-0 mt-0.5">
              <Crown className="w-5 h-5" />
            </div>

            <div className="min-w-0 flex-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/95 dark:bg-rose-950/60 border border-rose-200/80 dark:border-rose-800/60 text-[11px] font-bold text-[#DC2626] dark:text-rose-300 shadow-2xs">
                <Snowflake className="w-3 h-3 text-teal-600 dark:text-teal-400" />
                <span>Merry Christmas</span>
              </span>

              <h2
                id="membership-tier-title"
                className="text-[17.5px] font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight mt-1"
              >
                Choose Your Membership Tier
              </h2>
              <p className="text-[11.5px] text-slate-600 dark:text-slate-400 leading-snug mt-0.5">
                Select the plan that matches your networking, Nests, profile insights, and Seeds access needs.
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

        {/* Scrollable Frosted Winter Body */}
        <div className="relative flex-1 overflow-y-auto p-3.5 space-y-3.5 bg-[radial-gradient(circle_at_top_left,rgba(199,210,254,0.65),transparent_55%),radial-gradient(circle_at_bottom_right,rgba(221,214,254,0.65),transparent_55%),linear-gradient(180deg,#DDE7F6_0%,#EEF2FA_50%,#DCE5F5_100%)] dark:bg-[radial-gradient(circle_at_top_left,rgba(79,70,229,0.22),transparent_55%),linear-gradient(180deg,#0F172A_0%,#111827_100%)]">
          {/* Ambient Winter Snowflakes */}
          <div aria-hidden="true" className="pointer-events-none select-none">
            <Snowflake className="w-5 h-5 text-sky-400/35 absolute top-5 right-7" />
            <Snowflake className="w-4 h-4 text-indigo-400/30 absolute top-44 left-3" />
          </div>

          {/* 1. FREE TIER CARD (shown when Pay-As-You-Need is collapsed, or collapsed out of focus) */}
          {!payAsYouNeedOpen && (
            <section className="relative bg-white/94 dark:bg-slate-900/94 backdrop-blur-md rounded-[22px] border-[1.5px] border-[#8B7BFF]/45 dark:border-indigo-500/35 p-4 shadow-sm overflow-hidden">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-[16px] font-extrabold text-slate-900 dark:text-white leading-tight">
                    Free tier
                  </h3>
                  <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Limited basic usage
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <MiniHolidayGifts className="w-10 h-8 hidden sm:block" />
                  <div className="text-right">
                    <span className="text-[18px] font-extrabold text-slate-900 dark:text-white tabular-nums">
                      $ 0
                    </span>{' '}
                    <span className="text-[11.5px] text-slate-500 dark:text-slate-400">
                      / Month
                    </span>
                  </div>
                </div>
              </div>

              <div className="relative mt-3.5 pr-14">
                <ul className="space-y-1.5 text-[12.5px] text-slate-700 dark:text-slate-300">
                  {[
                    '2 default nests',
                    'Only 20 minutes Seeds time / 6 hours',
                    '20 connections/week',
                    'Featured achievements limitations',
                    'Ads',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="absolute -right-1 bottom-0 pointer-events-none opacity-95">
                  <MiniHolidayTree className="w-14 h-16" />
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleSelectPlan('free')}
                className={`mt-4 w-full h-10 rounded-full text-[13px] font-bold transition-all cursor-pointer ${
                  user.tier === 'free'
                    ? 'bg-white dark:bg-slate-900 border-[1.5px] border-[#6C4DFF] text-[#5B43F6] dark:text-[#A5B4FC]'
                    : 'bg-white hover:bg-[#F5F2FF] dark:bg-slate-800 dark:hover:bg-slate-700 border-[1.5px] border-[#8B7BFF]/70 text-[#5B43F6] dark:text-[#A5B4FC]'
                }`}
              >
                {user.tier === 'free' ? 'Current Plan ✓' : 'Switch to Free tier'}
              </button>
            </section>
          )}

          {/* 2. ONLY PAY FOR WHAT YOU NEED (Interactive Expandable Card) */}
          <section className="relative bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-[22px] border-[1.5px] border-[#7C5CFF]/60 dark:border-indigo-500/50 p-4 shadow-sm overflow-hidden">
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
              className="flex items-start gap-3 cursor-pointer"
            >
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#7C5CFF] to-[#5B43F6] shadow-[0_6px_14px_rgba(108,77,255,0.28)] flex items-center justify-center text-white shrink-0">
                <SlidersHorizontal className="w-5 h-5" />
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="text-[15px] font-extrabold text-slate-900 dark:text-white leading-snug">
                  Only pay for what you need
                </h3>
                <p className="text-[12px] text-slate-600 dark:text-slate-300 leading-snug mt-0.5">
                  Pick small, separate dashboards individually or buy multiple at once — starting at{' '}
                  <span className="font-bold text-[#6C4DFF] dark:text-[#A5B4FC]">$0.49</span>.
                </p>
              </div>

              <div className="flex flex-col items-center gap-1 shrink-0">
                <span className="w-8 h-8 rounded-full bg-[#F3F0FF] dark:bg-indigo-950/80 text-[#6C4DFF] dark:text-[#A5B4FC] flex items-center justify-center">
                  {payAsYouNeedOpen ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </span>
                <MiniSnowman className="w-8 h-9 -mt-1 pointer-events-none" />
              </div>
            </div>

            <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] font-medium text-slate-700 dark:text-slate-300">
                  Create or Join Nest
                </span>
                <span className="px-2.5 py-0.5 rounded-full border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] font-medium text-slate-700 dark:text-slate-300">
                  AI Jobs 3-in-1
                </span>
                <span className="px-2.5 py-0.5 rounded-full border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  +8 more
                </span>
              </div>

              <button
                type="button"
                onClick={() => setPayAsYouNeedOpen((prev) => !prev)}
                className="text-[12.5px] font-bold text-[#6C4DFF] dark:text-[#A5B4FC] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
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

          {/* 3. CRONIUM PLUS CARD (Screenshots 2 & 3) */}
          {!payAsYouNeedOpen && (
            <section className="relative bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-[22px] border-[1.5px] border-[#7C5CFF]/55 dark:border-indigo-500/45 p-4 shadow-sm overflow-hidden">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h3 className="text-[16px] font-extrabold text-slate-900 dark:text-white leading-tight">
                      Cronium Plus
                    </h3>
                    <ScallopedVerifyBadge variant="purple" size="sm" />
                    <span className="px-2 py-0.5 rounded-full bg-[#633BF5] text-white text-[9.5px] font-extrabold tracking-wide">
                      POPULAR
                    </span>
                  </div>
                  <p className="text-[12px] font-semibold text-[#633BF5] dark:text-[#A5B4FC] mt-0.5">
                    Strongly recommended
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <div className="leading-none">
                    <span className="text-[19px] font-extrabold text-slate-900 dark:text-white tabular-nums">
                      $0
                    </span>{' '}
                    <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                      1st mo
                    </span>
                  </div>
                  <div className="text-[11px] font-semibold text-[#633BF5] dark:text-[#A5B4FC] mt-0.5 tabular-nums">
                    then $4.99 / month
                  </div>
                </div>
              </div>

              <div className="relative mt-3.5 pr-14">
                <ul className="space-y-1.5 text-[12.5px] text-slate-700 dark:text-slate-300">
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-[#633BF5] shrink-0 mt-0.5" />
                    <span>With 5 curated nests joining</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-[#633BF5] shrink-0 mt-0.5" />
                    <span>Up to 30 minutes Seeds time / 6 hours</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-[#633BF5] shrink-0 mt-0.5" />
                    <span>Up to 50 connections / day</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-[#633BF5] shrink-0 mt-0.5" />
                    <span>Recommend with higher-quality networks</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-[#633BF5] shrink-0" />
                    <span>Purple badge verification</span>
                    <ScallopedVerifyBadge variant="purple" size="xs" />
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-[#633BF5] shrink-0 mt-0.5" />
                    <span>Boost impressions and know who views your profile</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-[#633BF5] shrink-0 mt-0.5" />
                    <span>Reduce Ads</span>
                  </li>
                </ul>

                <div className="absolute -right-1 bottom-2 pointer-events-none opacity-95">
                  <MiniHolidayTree className="w-16 h-20" />
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleSelectPlan('plus')}
                className={`mt-4 w-full h-11 rounded-full text-[13px] font-bold transition-all cursor-pointer ${
                  user.tier === 'plus'
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300'
                    : 'bg-gradient-to-r from-[#5B43F6] via-[#633BF5] to-[#6D35F6] hover:brightness-105 text-white shadow-[0_8px_20px_rgba(99,59,245,0.3)]'
                }`}
              >
                {user.tier === 'plus' ? 'Current Plan ✓' : 'Switch to Cronium Plus'}
              </button>
            </section>
          )}

          {/* 4. CRONIUM PRO CARD (Screenshot 3) */}
          {!payAsYouNeedOpen && (
            <section className="relative bg-white/96 dark:bg-slate-900/96 backdrop-blur-md rounded-[22px] border-[1.5px] border-[#8B5CF6]/70 dark:border-purple-500/55 p-4 shadow-sm overflow-hidden">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h3 className="text-[16px] font-extrabold text-slate-900 dark:text-white leading-tight">
                      Cronium Pro
                    </h3>
                    <ScallopedVerifyBadge variant="gold" size="sm" />
                    <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#633BF5] text-white text-[9.5px] font-extrabold tracking-wide">
                      BEST VALUE
                    </span>
                  </div>
                  <p className="text-[12px] font-semibold text-[#7C3AED] dark:text-[#C4B5FD] mt-0.5">
                    For professional
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <div className="leading-none">
                    <span className="text-[19px] font-extrabold text-slate-900 dark:text-white tabular-nums">
                      $0
                    </span>{' '}
                    <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                      1st mo
                    </span>
                  </div>
                  <div className="text-[11px] font-semibold text-[#7C3AED] dark:text-[#C4B5FD] mt-0.5 tabular-nums">
                    then $9.99 / month
                  </div>
                </div>
              </div>

              <div className="relative mt-3.5 pr-14">
                <ul className="space-y-1.5 text-[12.5px] text-slate-700 dark:text-slate-300">
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-[#7C3AED] shrink-0 mt-0.5" />
                    <span>10 curated nests allowed</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-[#7C3AED] shrink-0 mt-0.5" />
                    <span>Seeds up to 40 minutes / 6 hours</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-[#7C3AED] shrink-0 mt-0.5" />
                    <span>Unlimited connections</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-[#7C3AED] shrink-0 mt-0.5" />
                    <span>AI-powered profile and post editing</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />
                    <span>AI-driven job application</span>
                    <Briefcase className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-[#7C3AED] shrink-0 mt-0.5" />
                    <span>Boost impressions and know who views your profile</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-[#7C3AED] shrink-0 mt-0.5" />
                    <span>Connect to almost like-minded people</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />
                    <span>Gold badge verification</span>
                    <ScallopedVerifyBadge variant="gold" size="xs" />
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-[#7C3AED] shrink-0 mt-0.5" />
                    <span>No ads</span>
                  </li>
                </ul>

                <div className="absolute -right-1 top-1 pointer-events-none opacity-95">
                  <MiniSnowman className="w-12 h-14" />
                </div>
                <div className="absolute -right-1 bottom-0 pointer-events-none opacity-95">
                  <MiniHolidayTree className="w-14 h-16" />
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleSelectPlan('pro')}
                className={`mt-4 w-full h-11 rounded-full text-[13px] font-bold transition-all cursor-pointer ${
                  user.tier === 'pro'
                    ? 'bg-gradient-to-r from-[#8B5CF6] via-[#7C3AED] to-[#633BF5] text-white shadow-[0_8px_20px_rgba(124,58,237,0.34)]'
                    : 'bg-gradient-to-r from-[#8B5CF6] via-[#7C3AED] to-[#633BF5] hover:brightness-105 text-white shadow-[0_8px_20px_rgba(124,58,237,0.34)]'
                }`}
              >
                {user.tier === 'pro' ? 'Current Plan · Cronium Pro ✓' : 'Switch to Cronium Pro'}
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
    </div>
  );
}
