import { useState } from 'react';
import {
  Check,
  Layers,
  Share2,
  Sprout,
  Star,
  Users,
} from 'lucide-react';
import type { NavSection, Nest, UserProfile } from '../types/cronium';
import { Avatar } from './Avatar';
import { resolveUserBadgeVariant, ScallopedVerifyBadge } from './ScallopedVerifyBadge';

interface ProfileSummaryCardProps {
  user: UserProfile;
  nests: Nest[];
  onNavigate?: (section: NavSection) => void;
  onOpenUserProfile?: (profileIdOrName: string) => void;
  onManageAccount?: () => void;
}

export function ProfileSummaryCard({
  user,
  nests,
  onNavigate,
  onOpenUserProfile,
  onManageAccount,
}: ProfileSummaryCardProps) {
  const [copiedShare, setCopiedShare] = useState(false);

  const joinedNestsCount = nests.filter((n) => n.joined).length;
  const totalSeedsLimit = user.seedsMinutesLimit + user.bonusSeedsMinutes;
  const seedsLimitLabel =
    totalSeedsLimit >= 60 && totalSeedsLimit % 60 === 0
      ? `${totalSeedsLimit / 60}h`
      : `${totalSeedsLimit}m`;
  const usagePercent = Math.min(
    100,
    Math.max(8, Math.round((user.seedsMinutesUsed / Math.max(1, totalSeedsLimit)) * 100))
  );

  const tierBadgeLabel =
    user.tier === 'pro' ? 'ULTRA' : user.tier === 'plus' ? 'PRO' : null;
  const manageCtaLabel =
    user.tier === 'pro'
      ? 'Manage Ultra Account'
      : user.tier === 'plus'
        ? 'Manage Pro Account'
        : 'Upgrade to Pro';
  const badgeVariant = resolveUserBadgeVariant(user.tier, user.verifiedColor);

  const handleOpenProfile = () => {
    if (onOpenUserProfile) {
      onOpenUserProfile(user.id);
    } else {
      onNavigate?.('profile');
    }
  };

  const handleShareProfile = () => {
    const shareUrl = `${window.location.origin}/#profile-${user.handle}`;
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    setCopiedShare(true);
    window.setTimeout(() => setCopiedShare(false), 1800);
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-[22px] border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden">
      {/* Top Purple Melding Gradient Bar */}
      <div className="h-[4px] w-full bg-gradient-to-r from-[#C084FC] via-[#7C3AED] to-[#4F39F6]" />

      <div className="p-4">
        {/* Identity Row: Avatar with Purple Melding Ring + Tier Label Below (Pro/Ultra only) + Name/Role */}
        <button
          type="button"
          onClick={handleOpenProfile}
          className={`w-full flex ${
            tierBadgeLabel ? 'items-start' : 'items-center'
          } gap-3 text-left group cursor-pointer focus-visible:outline-none`}
        >
          <div className="flex flex-col items-center shrink-0">
            <span className="p-[2.5px] rounded-full bg-gradient-to-tr from-[#C084FC] via-[#7C3AED] to-[#4F39F6] shadow-[0_4px_12px_rgba(108,77,255,0.22)]">
              <span className="block rounded-full p-[2px] bg-white dark:bg-slate-900">
                <Avatar
                  name={user.name}
                  src={user.avatar}
                  size="md"
                  shape="circle"
                  className="w-12 h-12"
                />
              </span>
            </span>
            {tierBadgeLabel && (
              <span
                className={`mt-1.5 inline-flex items-end gap-1 text-[10.5px] font-extrabold tracking-wide leading-none ${
                  user.tier === 'pro'
                    ? 'text-[#F59E0B] dark:text-[#FBBF24]'
                    : 'text-[#633BF5] dark:text-[#A5B4FC]'
                }`}
              >
                <Star
                  className={`w-3 h-3 shrink-0 ${
                    user.tier === 'pro'
                      ? 'fill-[#F59E0B] text-[#F59E0B] dark:fill-[#FBBF24] dark:text-[#FBBF24]'
                      : 'fill-[#633BF5] text-[#633BF5] dark:fill-[#A5B4FC] dark:text-[#A5B4FC]'
                  }`}
                />
                <span className="leading-none">{tierBadgeLabel}</span>
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1 pt-0.5">
            <div className="flex items-center gap-1.5">
              <span className="text-[14.5px] leading-none font-extrabold text-slate-900 dark:text-white group-hover:text-[#6C4DFF] dark:group-hover:text-[#A5B4FC] transition-colors truncate">
                {user.name}
              </span>
              {badgeVariant && (
                <ScallopedVerifyBadge variant={badgeVariant} size="sm" className="-mt-[0.5px]" />
              )}
            </div>
            <p className="text-[11.5px] font-medium text-slate-600 dark:text-slate-300 mt-0.5 leading-snug line-clamp-2">
              {user.role}
            </p>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5 truncate">
              {user.organization}
            </p>
          </div>
        </button>

        {/* Stats List */}
        <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800 space-y-2.5 text-[12px]">
          <button
            type="button"
            onClick={() => onNavigate?.('nests')}
            className="w-full flex items-center justify-between gap-2 text-left hover:opacity-85 transition-opacity cursor-pointer"
          >
            <span className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-400">
              <Layers className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
              <span>Joined Nests</span>
            </span>
            <span className="font-bold text-slate-900 dark:text-white tabular-nums">
              {joinedNestsCount}
            </span>
          </button>

          <button
            type="button"
            onClick={handleOpenProfile}
            className="w-full flex items-center justify-between gap-2 text-left hover:opacity-85 transition-opacity cursor-pointer"
          >
            <span className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-400">
              <Users className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
              <span>Connections</span>
            </span>
            <span className="font-bold text-slate-900 dark:text-white tabular-nums">
              {user.connectionsCount.toLocaleString()}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate?.('seeds')}
            className="w-full flex items-center justify-between gap-2 text-left hover:opacity-85 transition-opacity cursor-pointer"
          >
            <span className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-400">
              <Sprout className="w-3.5 h-3.5 text-[#7C3AED] dark:text-[#A5B4FC] shrink-0" />
              <span>Seeds Allowance</span>
            </span>
          </button>
        </div>

        {/* Seeds Usage Progress Bar with Purple Melding Gradient */}
        <div className="mt-2.5">
          <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#C084FC] via-[#7C5CFF] to-[#4F39F6] transition-all duration-300"
              style={{ width: `${usagePercent}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1.5 tabular-nums">
            {user.seedsMinutesUsed}m used of {seedsLimitLabel}
          </p>
        </div>

        {/* Bottom CTA Row: Manage Pro Account + Share */}
        <div className="mt-3.5 flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (onManageAccount) {
                onManageAccount();
              } else {
                handleOpenProfile();
              }
            }}
            className="flex-1 h-9 px-3.5 rounded-full bg-gradient-to-r from-[#9333EA] via-[#7C3AED] to-[#4F39F6] hover:brightness-105 text-white text-[12px] font-bold whitespace-nowrap shadow-[0_6px_16px_rgba(108,77,255,0.28)] transition-all active:scale-[0.98] cursor-pointer"
          >
            {manageCtaLabel}
          </button>

          <button
            type="button"
            onClick={handleShareProfile}
            aria-label="Share profile link"
            title={copiedShare ? 'Profile link copied!' : 'Share profile'}
            className="w-9 h-9 rounded-full border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-[#F5F2FF] dark:hover:bg-slate-800 hover:border-[#DDD6FE] text-slate-600 dark:text-slate-300 hover:text-[#6C4DFF] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            {copiedShare ? (
              <Check className="w-4 h-4 text-emerald-500" />
            ) : (
              <Share2 className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
