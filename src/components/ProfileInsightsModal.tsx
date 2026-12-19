import { useState } from 'react';
import { ArrowLeft, Check, Crown, Lock } from 'lucide-react';
import type { UserProfile } from '../types/cronium';
import { Avatar } from './Avatar';

interface ProfileInsightsModalProps {
  open: boolean;
  onClose: () => void;
  user: UserProfile;
  followedAuthorIds: string[];
  onToggleFollow: (authorId: string, authorName: string) => void;
  onOpenUserProfile: (profileIdOrName: string) => void;
  onOpenPlansModal: () => void;
  insightsUnlocked?: boolean;
}

type BoostTierId = 'standard' | 'pro_boost' | 'spotlight';

const BOOST_TIERS: Array<{
  id: BoostTierId;
  multiplier: string;
  label: string;
  reach: string;
  weeklyRange: string;
  views30d: number;
  requiresSub: boolean;
}> = [
  {
    id: 'standard',
    multiplier: '1x',
    label: 'Standard',
    reach: '1.1K - 1.5K/wk',
    weeklyRange: '1.1K–1.5K',
    views30d: 1420,
    requiresSub: false,
  },
  {
    id: 'pro_boost',
    multiplier: '3.4x',
    label: 'Pro Boost',
    reach: '4.5K - 5.2K/wk',
    weeklyRange: '4.5K–5.2K',
    views30d: 4828,
    requiresSub: true,
  },
  {
    id: 'spotlight',
    multiplier: '5x',
    label: 'Spotlight',
    reach: '6.8K - 7.9K/wk',
    weeklyRange: '6.8K–7.9K',
    views30d: 7100,
    requiresSub: true,
  },
];

const DISCOVERY_SOURCES = [
  {
    label: '#High-Throughput Systems',
    percent: 48,
    barColor: 'bg-[#633BF5]',
  },
  {
    label: '#a16z Seeds',
    percent: 32,
    barColor: 'bg-[#5B6CF6]',
  },
  {
    label: 'Direct Search',
    percent: 20,
    barColor: 'bg-[#10B981]',
  },
];

export function ProfileInsightsModal({
  open,
  onClose,
  user,
  followedAuthorIds,
  onToggleFollow,
  onOpenUserProfile,
  onOpenPlansModal,
  insightsUnlocked = false,
}: ProfileInsightsModalProps) {
  const [localUnlocked, setLocalUnlocked] = useState(false);
  const [activeBoost, setActiveBoost] = useState<BoostTierId>('standard');

  if (!open) return null;

  const insightsSubscribed = insightsUnlocked || localUnlocked;

  const currentTier =
    BOOST_TIERS.find((t) => t.id === activeBoost) ?? BOOST_TIERS[0];

  const handleSelectBoost = (tierId: BoostTierId, requiresSub: boolean) => {
    if (requiresSub && !insightsSubscribed) {
      onOpenPlansModal();
      return;
    }
    setActiveBoost(tierId);
  };

  const handleSubscribeClick = () => {
    onOpenPlansModal();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-insights-modal-title"
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[440px] max-h-[90vh] bg-white dark:bg-slate-900 rounded-[28px] border border-slate-200/90 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col view-enter"
      >
        {/* Top Grab Handle + Header */}
        <div className="px-5 pt-3 pb-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div className="w-10 h-1 rounded-full bg-slate-200 dark:bg-slate-700 mx-auto mb-3.5" />
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Profile Insights"
              className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200/90 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h2
                  id="profile-insights-modal-title"
                  className="text-[18px] font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight"
                >
                  Profile Insights
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-[#ECE5FF] dark:bg-indigo-950/80 text-[#633BF5] dark:text-[#A5B4FC] text-[11.5px] font-bold font-mono tabular-nums">
                  {currentTier.multiplier}
                </span>
              </div>
              <p className="text-[12.5px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                <span className="font-bold text-[#633BF5] dark:text-[#A5B4FC] tabular-nums">
                  {currentTier.views30d.toLocaleString()} views
                </span>{' '}
                <span>(30d)</span>
                <span className="mx-1.5 text-slate-300 dark:text-slate-600">·</span>
                <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                  {currentTier.weeklyRange}
                </span>{' '}
                <span>weekly reach</span>
              </p>
            </div>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 overflow-y-auto space-y-6">
          {/* 1. Visibility Multiplier */}
          <div className="space-y-2.5">
            <h3 className="text-[13.5px] font-bold text-slate-900 dark:text-white">
              Visibility Multiplier
            </h3>

            <div className="grid grid-cols-3 gap-2.5">
              {BOOST_TIERS.map((tier) => {
                const isSelected = activeBoost === tier.id;
                const isLocked = tier.requiresSub && !insightsSubscribed;

                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => handleSelectBoost(tier.id, tier.requiresSub)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                      isSelected
                        ? 'border-[1.5px] border-[#633BF5] bg-[#FAF8FF] dark:bg-indigo-950/35 shadow-2xs'
                        : 'border-slate-200/90 dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-950/50 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 w-full">
                      <span
                        className={`text-[15px] font-extrabold font-mono tabular-nums ${
                          isSelected
                            ? 'text-[#633BF5] dark:text-[#A5B4FC]'
                            : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {tier.multiplier}
                      </span>
                      {isSelected ? (
                        <span className="w-2.5 h-2.5 rounded-full bg-[#633BF5] dark:bg-[#818CF8] shrink-0" />
                      ) : isLocked ? (
                        <Lock className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
                      ) : (
                        <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      )}
                    </div>

                    <div>
                      <div
                        className={`text-[12.5px] font-bold leading-tight ${
                          isSelected
                            ? 'text-[#633BF5] dark:text-[#A5B4FC]'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {tier.label}
                      </div>
                      <div className="text-[11px] text-slate-400 dark:text-slate-500 font-mono tabular-nums mt-0.5">
                        {tier.reach}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Recent Profile Viewers */}
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="text-[13.5px] font-bold text-slate-900 dark:text-white">
                Recent Profile Viewers
              </h3>
              {insightsSubscribed && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenPlansModal();
                  }}
                  className="text-[11.5px] font-semibold text-[#633BF5] dark:text-[#A5B4FC] hover:underline cursor-pointer"
                >
                  Manage Plan
                </button>
              )}
            </div>

            {!insightsSubscribed ? (
              <div
                role="button"
                tabIndex={0}
                onClick={handleSubscribeClick}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSubscribeClick();
                  }
                }}
                className="p-4 rounded-2xl bg-gradient-to-r from-[#633BF5] via-[#6D35F6] to-[#7C3AED] hover:brightness-105 shadow-[0_10px_24px_rgba(99,59,245,0.28)] flex items-center justify-between gap-3 cursor-pointer transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-xs flex items-center justify-center shrink-0">
                    <Crown className="w-5 h-5 text-amber-300" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-bold text-white leading-snug truncate">
                      Subscribe to view profiles
                    </div>
                    <div className="text-[11.5px] text-white/80 leading-snug truncate">
                      See all 17 viewers &amp; Pro Boost
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSubscribeClick();
                  }}
                  className="px-4 py-2 rounded-full bg-white hover:bg-indigo-50 text-[#633BF5] text-[12.5px] font-bold whitespace-nowrap shrink-0 shadow-xs transition-all active:scale-95 cursor-pointer"
                >
                  Subscribe
                </button>
              </div>
            ) : (
              <div className="px-3.5 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/70 flex items-center justify-between gap-2 text-xs text-emerald-700 dark:text-emerald-300">
                <span className="font-semibold">
                  Pro Boost active — viewing recent profile visitors
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setLocalUnlocked(false);
                    setActiveBoost('standard');
                  }}
                  className="text-[11px] font-semibold underline opacity-80 hover:opacity-100 cursor-pointer"
                >
                  Manage
                </button>
              </div>
            )}

            {/* Viewer Rows (Blurred until subscribed, interactive once unlocked) */}
            <div className="space-y-3">
              {user.recentVisitors.slice(0, 3).map((visitor, idx) => {
                const isFollowing = followedAuthorIds.some(
                  (id) => id === visitor.id || visitor.name.toLowerCase().includes(id.replace('u_', ''))
                );
                return (
                  <div
                    key={visitor.id}
                    aria-hidden={!insightsSubscribed}
                    className={`flex items-center justify-between gap-3 py-1 transition-all duration-200 ${
                      insightsSubscribed
                        ? ''
                        : 'blur-[5px] select-none pointer-events-none opacity-85'
                    }`}
                  >
                    <button
                      type="button"
                      tabIndex={insightsSubscribed ? 0 : -1}
                      onClick={() => {
                        if (!insightsSubscribed) return;
                        onClose();
                        onOpenUserProfile(visitor.name);
                      }}
                      className="flex items-center gap-3 min-w-0 text-left group cursor-pointer"
                    >
                      <Avatar
                        name={visitor.name}
                        src={visitor.avatar}
                        size="md"
                        shape="circle"
                        className="w-10 h-10 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-bold text-slate-900 dark:text-white group-hover:text-[#633BF5] truncate">
                          {visitor.name}
                        </div>
                        <div className="text-[11.5px] text-slate-500 dark:text-slate-400 truncate">
                          {visitor.role} · {visitor.visitedAt}
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      tabIndex={insightsSubscribed ? 0 : -1}
                      onClick={() =>
                        insightsSubscribed && onToggleFollow(visitor.id, visitor.name)
                      }
                      className={`h-8 px-3.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        idx === 0 && !isFollowing
                          ? 'bg-[#633BF5] text-white hover:bg-[#522EE6]'
                          : isFollowing
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {isFollowing ? 'Following' : 'Follow'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. Top Discovery Sources */}
          <div className="space-y-3.5 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[13.5px] font-bold text-slate-900 dark:text-white">
                Top Discovery Sources
              </h3>
              <span className="text-[11.5px] text-slate-400 dark:text-slate-500 font-medium">
                Share of views
              </span>
            </div>

            <div className="space-y-3">
              {DISCOVERY_SOURCES.map((source) => (
                <div key={source.label} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[12.5px]">
                    <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                      {source.label}
                    </span>
                    <span className="font-bold font-mono tabular-nums text-slate-900 dark:text-white shrink-0">
                      {source.percent}%
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${source.barColor} transition-all duration-300`}
                      style={{ width: `${source.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
