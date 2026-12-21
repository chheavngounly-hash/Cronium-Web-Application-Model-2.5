import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Bell,
  Bot,
  Check,
  CheckCircle2,
  ChevronRight,
  Cloud,
  Copy,
  Crown,
  Database,
  EyeOff,
  Fingerprint,
  KeyRound,
  Laptop,
  Layers,
  Lock,
  MessageCircle,
  MessageSquare,
  Moon,
  RotateCcw,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sun,
  Trash2,
  Trophy,
  Unlock,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import { PEER_PROFILES, PLAN_DEFINITIONS } from '../data/croniumData';
import type {
  Nest,
  PlanTier,
  ProfileAchievement,
  UserProfile,
} from '../types/cronium';
import { Avatar } from './Avatar';
import { ScallopedVerifyBadge } from './ScallopedVerifyBadge';

interface CustomAddOn {
  id: string;
  name: string;
  description: string;
  priceMonthly: number;
  core?: boolean;
}

const CUSTOM_ADDONS: CustomAddOn[] = [
  {
    id: 'extra_nest',
    name: 'Extra Nest Slot',
    description: 'Join +2 additional curated communities beyond your plan limit.',
    priceMonthly: 3,
    core: true,
  },
  {
    id: 'extra_feed_time',
    name: 'Extra Feed Time',
    description: 'Add +20 minutes of calm Seeds reading per 6-hour cycle.',
    priceMonthly: 2,
    core: true,
  },
  {
    id: 'ads_badge',
    name: 'Ads Control & Verification Badge',
    description: 'Reduce Ads + Purple verification badge or Remove Ads + Gold verification badge.',
    priceMonthly: 4,
    core: true,
  },
  {
    id: 'boost_impressions',
    name: 'Boost Impressions',
    description: 'Surface your Seeds and profile more frequently to matched peers.',
    priceMonthly: 4,
  },
  {
    id: 'smarter_matching',
    name: 'Smarter Matching',
    description: 'Deep interest & local-chapter ranking inside Rust Nest Match.',
    priceMonthly: 3,
  },
  {
    id: 'ai_editing',
    name: 'AI Profile & Post Editing',
    description: 'Unlimited Rust bio rewrites, Seed drafts, and verified pitches.',
    priceMonthly: 3,
  },
  {
    id: 'expanded_links',
    name: 'Expanded Links & Highlights',
    description: 'Showcase unlimited verified links, awards, and featured works.',
    priceMonthly: 2,
  },
  {
    id: 'hide_network',
    name: 'Hide My Communities & Connections',
    description: 'Keep your Nest memberships and network directory private.',
    priceMonthly: 2,
  },
];

/* -------------------------------------------------------------------------- */
/* 1. Communities Modal (Unified & Connected with ConnectionsModal Tabs)      */
/* -------------------------------------------------------------------------- */
export function CommunitiesModal({
  open,
  onClose,
  profile,
  isOwnProfile,
  joinedNests,
  onOpenNest,
  onOpenUpgrade,
  onToggleHideCommunities,
  onToggleHideConnections,
  onMessageUser,
  onOpenUserProfile,
}: {
  open: boolean;
  onClose: () => void;
  profile: UserProfile;
  isOwnProfile: boolean;
  joinedNests: Nest[];
  onOpenNest: (nestId: string) => void;
  onOpenUpgrade: () => void;
  onToggleHideCommunities?: () => void;
  onToggleHideConnections?: () => void;
  onMessageUser?: (peerId: string) => void;
  onOpenUserProfile?: (userId: string) => void;
}) {
  return (
    <ConnectionsModal
      open={open}
      onClose={onClose}
      profile={profile}
      joinedNests={joinedNests}
      isOwnProfile={isOwnProfile}
      initialTab="communities"
      onOpenNest={onOpenNest}
      onOpenUpgrade={onOpenUpgrade}
      onToggleHideCommunities={onToggleHideCommunities}
      onToggleHideConnections={onToggleHideConnections}
      onMessageUser={onMessageUser ?? (() => {})}
      onOpenUserProfile={onOpenUserProfile ?? (() => {})}
    />
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Connections / Network Directory Modal                                   */
/* -------------------------------------------------------------------------- */
export function ConnectionsModal({
  open,
  onClose,
  profile,
  joinedNests = [],
  isOwnProfile = true,
  initialTab = 'connections',
  onOpenNest,
  onOpenUpgrade,
  onToggleHideCommunities,
  onToggleHideConnections,
  onMessageUser,
  onOpenUserProfile,
}: {
  open: boolean;
  onClose: () => void;
  profile: UserProfile;
  joinedNests?: Nest[];
  isOwnProfile?: boolean;
  initialTab?: 'communities' | 'connections';
  followedAuthorIds?: string[];
  onToggleFollow?: (authorId: string, authorName: string) => void;
  onOpenNest?: (nestId: string) => void;
  onOpenUpgrade?: () => void;
  onToggleHideCommunities?: () => void;
  onToggleHideConnections?: () => void;
  onMessageUser: (peerId: string) => void;
  onOpenUserProfile: (userId: string) => void;
}) {
  const [activeTab, setActiveTab] = useState<'communities' | 'connections'>(initialTab);

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
    }
  }, [open, initialTab]);

  const peers = useMemo(() => {
    return Object.values(PEER_PROFILES).filter((p) => p.id !== profile.id);
  }, [profile.id]);

  if (!open) return null;

  const isLockedCommunities = !isOwnProfile && profile.hideCommunitiesOnProfile;
  const isFreePlan = profile.tier === 'free';
  const communitiesCount = joinedNests.length || profile.communitiesCount || 0;

  const handleHideConnectionsAction = () => {
    if (isFreePlan && onOpenUpgrade) {
      onClose();
      onOpenUpgrade();
      return;
    }
    onToggleHideConnections?.();
  };

  const handleHideCommunitiesAction = () => {
    if (isFreePlan && onOpenUpgrade) {
      onClose();
      onOpenUpgrade();
      return;
    }
    onToggleHideCommunities?.();
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Network connections"
      className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-start justify-center pt-10 sm:pt-16 px-4 pb-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[460px] max-h-[84vh] bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-[28px] shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header matching reference screenshots */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3 shrink-0 bg-white dark:bg-slate-900">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close connections"
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4.5 h-4.5" />
          </button>
          <div className="min-w-0">
            <h3 className="text-[15.5px] font-extrabold text-slate-900 dark:text-white leading-tight truncate">
              {profile.name}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {activeTab === 'communities'
                ? `${communitiesCount} Verified Communities`
                : `${profile.connectionsCount.toLocaleString()} Network Connections`}
            </p>
          </div>
        </div>

        {/* Communities | Connections Segmented Underline Tabs */}
        <div className="grid grid-cols-2 border-b border-slate-100 dark:border-slate-800 shrink-0 bg-white dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setActiveTab('communities')}
            className={`relative py-3.5 px-3 text-[13.5px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'communities'
                ? 'text-[#059669] dark:text-emerald-400'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span>Communities</span>
            <span className="text-[12.5px] font-semibold text-slate-400 dark:text-slate-500 tabular-nums">
              ({communitiesCount})
            </span>
            {activeTab === 'communities' && (
              <span
                aria-hidden="true"
                className="absolute left-5 right-5 bottom-0 h-[2.5px] rounded-full bg-[#059669] dark:bg-emerald-400"
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('connections')}
            className={`relative py-3.5 px-3 text-[13.5px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'connections'
                ? 'text-[#059669] dark:text-emerald-400'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span>Connections</span>
            <span className="text-[12.5px] font-semibold text-slate-400 dark:text-slate-500 tabular-nums">
              ({profile.connectionsCount.toLocaleString()})
            </span>
            {activeTab === 'connections' && (
              <span
                aria-hidden="true"
                className="absolute left-5 right-5 bottom-0 h-[2.5px] rounded-full bg-[#059669] dark:bg-emerald-400"
              />
            )}
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-3.5 sm:p-4 overflow-y-auto space-y-2.5 bg-[#FAFBFD] dark:bg-slate-950/40">
          {activeTab === 'connections' ? (
            peers.map((peer, idx) => {
              const degree = idx < 4 ? '1st' : '2nd';
              const isAmberBadge = peer.verifiedColor === 'amber' || idx === 3;
              const statusLabel =
                peer.status === 'online'
                  ? 'Online'
                  : peer.status === 'away'
                    ? 'Just Away'
                    : 'Offline';
              const isOnline = peer.status === 'online';

              return (
                <div
                  key={peer.id}
                  className="p-3.5 rounded-[20px] border border-slate-200/85 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-3 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenUserProfile(peer.id);
                    }}
                    className="flex items-center gap-3 min-w-0 flex-1 text-left group cursor-pointer"
                  >
                    <Avatar
                      name={peer.name}
                      src={peer.avatar}
                      size="md"
                      shape="circle"
                      className="w-11 h-11 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-[14px] font-extrabold text-slate-900 dark:text-white group-hover:text-[#6B33FA] dark:group-hover:text-[#A5B4FC] truncate transition-colors">
                          {peer.name}
                        </span>
                        <span
                          aria-label="Verified member"
                          className={`w-4 h-4 rounded-full inline-flex items-center justify-center shrink-0 text-white ${
                            isAmberBadge ? 'bg-[#F59E0B]' : 'bg-[#10B981]'
                          }`}
                        >
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </span>
                        <span className="text-[11.5px] font-medium text-slate-400 dark:text-slate-500 shrink-0">
                          · {degree}
                        </span>
                      </div>

                      <div
                        className={`text-[12px] leading-snug mt-0.5 ${
                          isOnline
                            ? 'font-semibold text-[#059669] dark:text-emerald-400'
                            : 'font-medium text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {statusLabel}
                      </div>

                      <div className="text-[12px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {peer.role} @ {peer.organization}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onMessageUser(peer.id);
                    }}
                    className="h-9 px-3.5 rounded-full bg-[#6B33FA] hover:bg-[#5A24E8] text-white text-[12.5px] font-bold inline-flex items-center gap-1.5 shrink-0 shadow-[0_4px_12px_rgba(107,51,250,0.24)] transition-colors cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Message</span>
                  </button>
                </div>
              );
            })
          ) : isLockedCommunities ? (
            <div className="p-5 rounded-2xl border border-indigo-200/80 dark:border-indigo-900/60 bg-white dark:bg-slate-900 text-center space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-[#6B33FA]/10 text-[#6B33FA] dark:text-[#818CF8] flex items-center justify-center mx-auto">
                <Lock className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Private Community List
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {profile.name} limits full community visibility to verified mutual circles.
                </p>
              </div>
              {onOpenUpgrade && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenUpgrade();
                  }}
                  className="h-9 px-4 rounded-full bg-[#6B33FA] hover:bg-[#5A24E8] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Unlock Full Network Access</span>
                </button>
              )}
            </div>
          ) : joinedNests.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-8">
              No communities joined yet.
            </p>
          ) : (
            joinedNests.map((nest) => (
              <div
                key={nest.id}
                onClick={() => {
                  if (!onOpenNest) return;
                  onClose();
                  onOpenNest(nest.id);
                }}
                role={onOpenNest ? 'button' : undefined}
                tabIndex={onOpenNest ? 0 : undefined}
                onKeyDown={(e) => {
                  if (onOpenNest && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    onClose();
                    onOpenNest(nest.id);
                  }
                }}
                className={`p-3.5 rounded-[20px] border border-slate-200/85 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-3 transition-colors ${
                  onOpenNest
                    ? 'hover:border-slate-300 dark:hover:border-slate-700 cursor-pointer'
                    : ''
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-2xl overflow-hidden bg-slate-900 shrink-0 ring-1 ring-slate-200/80 dark:ring-slate-700">
                    {nest.coverImage ? (
                      <img
                        src={nest.coverImage}
                        alt={nest.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span
                        className="w-full h-full text-xs font-bold text-white flex items-center justify-center"
                        style={{ backgroundColor: nest.accentHex }}
                      >
                        {nest.name
                          .split(' ')
                          .slice(0, 2)
                          .map((w) => w[0])
                          .join('')}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-[14px] font-extrabold text-slate-900 dark:text-white truncate">
                        {nest.name}
                      </span>
                      <span
                        aria-label="Verified community"
                        className="w-4 h-4 rounded-full inline-flex items-center justify-center shrink-0 bg-[#F59E0B] text-white"
                      >
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </span>
                    </div>
                    <div className="text-[12px] font-semibold text-[#059669] dark:text-emerald-400 mt-0.5 tabular-nums">
                      Active · {nest.activeMembers} Online
                    </div>
                    <div className="text-[12px] text-slate-500 dark:text-slate-400 truncate mt-0.5 tabular-nums">
                      {nest.category} · {nest.totalMembers.toLocaleString()} members
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}

          {/* Bottom Hide My Connections / Hide My Communities Bar (referencing attached screenshots) */}
          {isOwnProfile && activeTab === 'connections' && (
            <div className="p-3.5 sm:p-4 rounded-[20px] border border-slate-200/85 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <span className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                  <EyeOff className="w-[18px] h-[18px]" strokeWidth={1.9} />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[13.5px] font-bold text-slate-900 dark:text-white leading-tight truncate">
                      Hide my connections
                    </span>
                    {isFreePlan && (
                      <Lock
                        className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0"
                        strokeWidth={2.2}
                      />
                    )}
                  </div>
                  <p className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                    {isFreePlan
                      ? 'Subscribe to hide connections · At least 1 stays visible'
                      : profile.hideConnectionsOnProfile
                        ? 'Connections hidden from visitors · At least 1 stays visible'
                        : 'Visible to everyone · At least 1 stays visible'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={Boolean(!isFreePlan && profile.hideConnectionsOnProfile)}
                aria-label="Hide my connections"
                onClick={handleHideConnectionsAction}
                className={`relative w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 cursor-pointer ${
                  !isFreePlan && profile.hideConnectionsOnProfile
                    ? 'bg-[#059669]'
                    : 'bg-slate-300/90 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                    !isFreePlan && profile.hideConnectionsOnProfile
                      ? 'translate-x-5'
                      : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          )}

          {isOwnProfile && activeTab === 'communities' && (
            <div className="p-3.5 sm:p-4 rounded-[20px] border border-slate-200/85 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <span className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                  <EyeOff className="w-[18px] h-[18px]" strokeWidth={1.9} />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[13.5px] font-bold text-slate-900 dark:text-white leading-tight truncate">
                      Hide my communities
                    </span>
                    {isFreePlan && (
                      <Lock
                        className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0"
                        strokeWidth={2.2}
                      />
                    )}
                  </div>
                  <p className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                    {isFreePlan
                      ? 'Subscribe to hide communities · At least 1 stays visible'
                      : profile.hideCommunitiesOnProfile
                        ? 'Communities hidden from visitors · At least 1 stays visible'
                        : 'Visible to everyone · At least 1 stays visible'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={Boolean(!isFreePlan && profile.hideCommunitiesOnProfile)}
                aria-label="Hide my communities"
                onClick={handleHideCommunitiesAction}
                className={`relative w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 cursor-pointer ${
                  !isFreePlan && profile.hideCommunitiesOnProfile
                    ? 'bg-[#059669]'
                    : 'bg-slate-300/90 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                    !isFreePlan && profile.hideCommunitiesOnProfile
                      ? 'translate-x-5'
                      : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Verified Honor Detail Modal                                             */
/* -------------------------------------------------------------------------- */
export function HonorDetailModal({
  achievement,
  ownerName,
  onClose,
}: {
  achievement: ProfileAchievement | null;
  ownerName: string;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);

  if (!achievement) return null;

  const handleCopyCredential = () => {
    const text = `${achievement.title} — ${achievement.organization} (${achievement.year}). ${achievement.summary}`;
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Verified honor details"
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4.5 h-4.5 text-emerald-500" />
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              Verified Honor
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close honor modal"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#EEF2FF] dark:bg-indigo-950/70 text-[#4F39F6] dark:text-[#818CF8] flex items-center justify-center shrink-0">
              <Award className="w-5.5 h-5.5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white leading-snug">
                {achievement.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Awarded to {ownerName}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-[#FAFBFD] dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Issuing Organization
              </div>
              <div className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">
                {achievement.organization}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#FAFBFD] dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Year &amp; Verification
              </div>
              <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{achievement.year} · Verified</span>
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#F5F8FF] dark:bg-slate-950/70 border border-indigo-100 dark:border-slate-800">
            <div className="text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
              Milestone Summary
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {achievement.summary}
            </p>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={handleCopyCredential}
              className="h-9 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied Summary' : 'Copy Credential'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-4 rounded-xl bg-[#4F39F6] hover:bg-[#432DD7] text-white text-xs font-semibold cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Subscription Plans, Custom Add-Ons & AI Verified Pitch Modal            */
/* -------------------------------------------------------------------------- */
export function SubscriptionAndPitchModal({
  open,
  initialTab = 'plans',
  onClose,
  user,
  onSwitchPlan,
  onApplyAddOns,
}: {
  open: boolean;
  initialTab?: 'plans' | 'addons' | 'pitch';
  onClose: () => void;
  user: UserProfile;
  onSwitchPlan: (tier: PlanTier) => void;
  onApplyAddOns: (addonIds: string[]) => void;
}) {
  const [tab, setTab] = useState<'plans' | 'addons' | 'pitch'>(initialTab);
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([
    'extra_nest',
    'extra_feed_time',
    'ads_badge',
  ]);
  const [addonsSavedNotice, setAddonsSavedNotice] = useState(false);

  // AI Verified Pitch state
  const [targetRole, setTargetRole] = useState('Community Product Lead / Advisory Partner');
  const [generatedPitch, setGeneratedPitch] = useState('');
  const [pitchCopied, setPitchCopied] = useState(false);

  if (!open) return null;

  const monthlyTotal = selectedAddOns.reduce((sum, id) => {
    const found = CUSTOM_ADDONS.find((a) => a.id === id);
    return sum + (found?.priceMonthly ?? 0);
  }, 0);

  const toggleAddOn = (id: string) => {
    setSelectedAddOns((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleGeneratePitch = () => {
    const topAchievement = user.achievements[0];
    const topSkills = user.skills.slice(0, 4).join(', ');
    const pitch = [
      `Hi there — I’m ${user.name}, currently ${user.role} at ${user.organization} (${user.location}), reaching out regarding ${targetRole.trim() || 'upcoming collaboration opportunities'}.`,
      '',
      user.bio,
      '',
      topAchievement
        ? `A recent verified milestone I’m proud of: ${topAchievement.title} (${topAchievement.organization}, ${topAchievement.year}) — ${topAchievement.summary}`
        : `I love collaborating across ${topSkills} and helping teams turn complex ideas into welcoming everyday products.`,
      '',
      `You can explore my verified links (${user.email}${user.verifiedLinks[0] ? ` · ${user.verifiedLinks[0].url.replace(/^https?:\/\//i, '')}` : ''}) or message me directly on Cronium (${user.handle}). Would love to connect!`,
    ].join('\n');
    setGeneratedPitch(pitch);
  };

  const handleCopyPitch = () => {
    if (!generatedPitch) return;
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(generatedPitch).catch(() => {});
    }
    setPitchCopied(true);
    window.setTimeout(() => setPitchCopied(false), 1800);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Cronium plans, custom add-ons, and AI pitch generator"
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Crown className="w-5 h-5 text-[#4F39F6] dark:text-[#818CF8]" />
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Insights, Plans &amp; Boost
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Flexible plans, modular add-ons, and verified profile pitch tools
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close plans modal"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Strip */}
        <div className="px-5 py-2.5 border-b border-slate-100 dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-950/50">
          <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            {[
              { id: 'plans' as const, label: 'Compare Plans' },
              { id: 'addons' as const, label: 'Custom Add-Ons' },
              { id: 'pitch' as const, label: 'AI Verified Pitch' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  tab === item.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          {tab === 'plans' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {(['free', 'plus', 'pro'] as const).map((tierId) => {
                const plan = PLAN_DEFINITIONS[tierId];
                const isCurrent = user.tier === tierId;
                const badge =
                  tierId === 'plus' ? 'Popular' : tierId === 'pro' ? 'Best Value' : null;

                return (
                  <div
                    key={tierId}
                    className={`p-4 rounded-2xl border flex flex-col justify-between gap-4 ${
                      isCurrent
                        ? 'border-[#4F39F6] bg-[#F5F8FF] dark:bg-indigo-950/30'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/50'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                          {plan.name}
                        </span>
                        {badge && (
                          <span className="px-2 py-0.5 rounded-full bg-[#4F39F6]/10 dark:bg-indigo-950 text-[#4F39F6] dark:text-[#818CF8] text-[10px] font-bold">
                            {badge}
                          </span>
                        )}
                      </div>

                      <div>
                        <div className="text-xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                          {plan.price}
                        </div>
                        <p className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {plan.tagline}
                        </p>
                      </div>

                      <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                        <li className="flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          <span>Up to {plan.nestsLimit} curated Nests</span>
                        </li>
                        <li className="flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          <span>{plan.seedsMinutesLimit}m Seeds / 6h cycle</span>
                        </li>
                        {plan.highlights.slice(0, 3).map((hl) => (
                          <li key={hl} className="flex items-start gap-1.5">
                            <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                            <span>{hl}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      disabled={isCurrent}
                      onClick={() => onSwitchPlan(tierId)}
                      className={`w-full h-9 rounded-xl text-xs font-bold transition-colors ${
                        isCurrent
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 cursor-default'
                          : 'bg-[#4F39F6] hover:bg-[#432DD7] text-white cursor-pointer'
                      }`}
                    >
                      {isCurrent ? 'Current Plan ✓' : `Switch to ${plan.name}`}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'addons' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    Only pay for what you need
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Mix and match individual features anytime without upgrading your full tier.
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedAddOns(CUSTOM_ADDONS.filter((a) => a.core).map((a) => a.id))
                    }
                    className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Core 3
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedAddOns(CUSTOM_ADDONS.map((a) => a.id))}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Select All
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedAddOns([])}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {CUSTOM_ADDONS.map((addon) => {
                  const active = selectedAddOns.includes(addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      onClick={() => toggleAddOn(addon.id)}
                      className={`p-3 rounded-xl border text-left transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                        active
                          ? 'border-[#4F39F6] bg-[#F5F8FF] dark:bg-indigo-950/35'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/50 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {addon.name}
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                          {addon.description}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-xs font-extrabold font-mono tabular-nums text-[#4F39F6] dark:text-[#818CF8]">
                          +${addon.priceMonthly}/mo
                        </div>
                        <div
                          className={`mt-1.5 ml-auto w-5 h-5 rounded-full flex items-center justify-center border ${
                            active
                              ? 'bg-[#4F39F6] border-[#4F39F6] text-white'
                              : 'border-slate-300 dark:border-slate-700'
                          }`}
                        >
                          {active && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="p-3.5 rounded-2xl bg-[#FAFBFD] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Selected ({selectedAddOns.length} add-ons)
                  </div>
                  <div className="text-lg font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                    ${monthlyTotal}
                    <span className="text-xs font-medium text-slate-500"> / month</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {addonsSavedNotice && (
                    <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      Applied!
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      onApplyAddOns(selectedAddOns);
                      setAddonsSavedNotice(true);
                      window.setTimeout(() => setAddonsSavedNotice(false), 2200);
                    }}
                    className="h-9 px-4 rounded-xl bg-[#4F39F6] hover:bg-[#432DD7] text-white text-xs font-bold cursor-pointer"
                  >
                    Apply Custom Add-Ons
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === 'pitch' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#F5F8FF] dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#4F39F6] dark:text-[#818CF8]">
                  <Bot className="w-4 h-4" />
                  <span>AI Verified Pitch Generator</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Automatically drafts a warm, grounded introduction using your verified Cronium
                  highlights, bio, and links.
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                  Target Role, Project, or Opportunity
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    placeholder="e.g. Product Advisor, Community Partner, Speaking Invite..."
                    className="flex-1 h-9 px-3 rounded-xl bg-[#FAFBFD] dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={handleGeneratePitch}
                    className="h-9 px-4 rounded-xl bg-[#4F39F6] hover:bg-[#432DD7] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Generate Pitch</span>
                  </button>
                </div>
              </div>

              {generatedPitch && (
                <div className="space-y-2.5">
                  <textarea
                    rows={8}
                    value={generatedPitch}
                    onChange={(e) => setGeneratedPitch(e.target.value)}
                    className="w-full p-3.5 rounded-2xl bg-[#FAFBFD] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-100 leading-relaxed resize-none"
                  />
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleCopyPitch}
                      className="h-9 px-4 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {pitchCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400 dark:text-emerald-600" />
                          <span>Pitch Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Application Pitch</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Weekly Challenge Submission Modal (Mission 5)                           */
/* -------------------------------------------------------------------------- */
export function WeeklyChallengeModal({
  open,
  onClose,
  onSubmitSolution,
}: {
  open: boolean;
  onClose: () => void;
  onSubmitSolution: (approach: string, reasoning: string) => void;
}) {
  const [approach, setApproach] = useState('');
  const [reasoning, setReasoning] = useState('');

  if (!open) return null;

  const isValid = approach.trim().length >= 10 && reasoning.trim().length >= 10;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    onSubmitSolution(approach.trim(), reasoning.trim());
    setApproach('');
    setReasoning('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Weekly Community Challenge"
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="w-4.5 h-4.5 text-[#4F39F6] dark:text-[#818CF8]" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Weekly Challenge Submission
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close challenge modal"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="p-3.5 rounded-xl bg-[#F5F8FF] dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
            <strong className="text-slate-900 dark:text-white block mb-1">
              This Week’s Prompt
            </strong>
            How would you design a calm, welcoming onboarding experience for a brand-new member
            joining a 500-person local community so they feel included on day one?
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
              Your Approach <span className="text-slate-400 font-normal">(min 10 characters)</span>
            </label>
            <textarea
              rows={3}
              value={approach}
              onChange={(e) => setApproach(e.target.value)}
              placeholder="Outline your step-by-step idea..."
              className="w-full p-3 rounded-xl bg-[#FAFBFD] dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white resize-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
              Reasoning &amp; Trade-offs{' '}
              <span className="text-slate-400 font-normal">(min 10 characters)</span>
            </label>
            <textarea
              rows={3}
              value={reasoning}
              onChange={(e) => setReasoning(e.target.value)}
              placeholder="Share why this approach works and what trade-offs you considered..."
              className="w-full p-3 rounded-xl bg-[#FAFBFD] dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-3.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!isValid}
              className="h-9 px-4 rounded-xl bg-[#4F39F6] hover:bg-[#432DD7] disabled:opacity-45 text-white text-xs font-bold cursor-pointer"
            >
              Submit Solution (+2 Slots)
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. Multi-Screen Settings Modal & Biometric/PIN Lock Screen                 */
/* -------------------------------------------------------------------------- */
type SettingsSubView =
  | 'main'
  | 'security'
  | 'devices'
  | 'storage'
  | 'notifications'
  | 'appearance';

function SettingsSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-[28px] w-[50px] shrink-0 items-center rounded-full p-[3px] transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#633BF5]/40 ${
        checked ? 'bg-[#633BF5]' : 'bg-slate-200 dark:bg-slate-700'
      }`}
    >
      <span
        className={`inline-block h-[22px] w-[22px] rounded-full bg-white shadow-sm transition-transform duration-200 ${
          checked ? 'translate-x-[22px]' : 'translate-x-0'
        }`}
      />
    </button>
  );
}

function playNotificationChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.12);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  } catch {
    // Ignore audio context autoplay restrictions
  }
}

export function SettingsAndLockModal({
  open,
  onClose,
  user,
  darkMode,
  onSetDarkMode,
  onUpdateProfile,
  onSimulatePushNotification,
  onResetDefaults,
  onOpenProfile,
}: {
  open: boolean;
  onClose: () => void;
  user: UserProfile;
  darkMode: boolean;
  onSetDarkMode: (dark: boolean) => void;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onSimulatePushNotification: () => void;
  onResetDefaults: () => void;
  onOpenProfile?: () => void;
}) {
  const [activeView, setActiveView] = useState<SettingsSubView>('main');

  // Security & Authentication state
  const [biometricEnabled, setBiometricEnabled] = useState(true);
  const [sessionLocked, setSessionLocked] = useState(false);
  const [pinValue, setPinValue] = useState('');
  const [pinError, setPinError] = useState(false);
  const [biometricScanning, setBiometricScanning] = useState(false);

  // Connected Devices state
  const [googleSynced, setGoogleSynced] = useState(false);
  const [googleSyncing, setGoogleSyncing] = useState(false);

  // Offline Storage state
  const [storageData, setStorageData] = useState({
    messages: 18.6,
    photos: 11.2,
    sync: 2.6,
  });
  const [storageClearedToast, setStorageClearedToast] = useState(false);

  // Notifications state
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [dmAlertsEnabled, setDmAlertsEnabled] = useState(true);
  const [mentionAlertsEnabled, setMentionAlertsEnabled] = useState(true);
  const [connectionAlertsEnabled, setConnectionAlertsEnabled] = useState(true);
  const [pushSentToast, setPushSentToast] = useState(false);

  // Sign Out confirmation state
  const [signOutConfirmOpen, setSignOutConfirmOpen] = useState(false);
  const [signedOutBanner, setSignedOutBanner] = useState(false);

  // Reset subview back to main when opening
  useEffect(() => {
    if (open) {
      setActiveView('main');
      setSignOutConfirmOpen(false);
    }
  }, [open]);

  // Keep user profile privacy prop accessible if needed
  void onUpdateProfile;

  const totalStorageMb = Number(
    (storageData.messages + storageData.photos + storageData.sync).toFixed(1)
  );

  const planLabel =
    user.tier === 'pro'
      ? 'Executive Plan'
      : user.tier === 'plus'
        ? 'Cronium Plus'
        : 'Free Plan';

  const handleUnlockPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinValue.trim() === '1234') {
      setSessionLocked(false);
      setPinValue('');
      setPinError(false);
    } else {
      setPinError(true);
    }
  };

  const handleBiometricUnlock = () => {
    setBiometricScanning(true);
    window.setTimeout(() => {
      setBiometricScanning(false);
      setSessionLocked(false);
      setPinValue('');
      setPinError(false);
    }, 650);
  };

  const handleToggleGoogleSync = () => {
    if (googleSynced) {
      setGoogleSynced(false);
      return;
    }
    setGoogleSyncing(true);
    window.setTimeout(() => {
      setGoogleSyncing(false);
      setGoogleSynced(true);
    }, 650);
  };

  const handleClearOfflineStorage = () => {
    setStorageData({ messages: 0, photos: 0, sync: 0 });
    setStorageClearedToast(true);
    window.setTimeout(() => setStorageClearedToast(false), 2600);
  };

  const handleRestoreOfflineStorage = () => {
    setStorageData({ messages: 18.6, photos: 11.2, sync: 2.6 });
  };

  const handleTriggerSimulatedPush = () => {
    onSimulatePushNotification();
    if (audioEnabled) {
      playNotificationChime();
    }
    setPushSentToast(true);
    window.setTimeout(() => setPushSentToast(false), 2600);
  };

  // Interactive Signed-Out Screen (graceful re-sign-in)
  if (signedOutBanner) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Signed out"
        className="fixed inset-0 z-[70] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4"
      >
        <div className="w-full max-w-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 text-center space-y-5 shadow-2xl">
          <div className="flex justify-center">
            <Avatar name={user.name} src={user.avatar} size="lg" shape="circle" className="w-16 h-16" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              Signed out of Cronium
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Your local encrypted session for {user.name} has been safely closed.
            </p>
          </div>
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => {
                setSignedOutBanner(false);
                onClose();
              }}
              className="w-full h-11 rounded-2xl bg-[#633BF5] hover:bg-[#522CE2] text-white text-xs font-bold cursor-pointer transition-colors"
            >
              Sign Back In as {user.name}
            </button>
            <button
              type="button"
              onClick={() => {
                onResetDefaults();
                setSignedOutBanner(false);
                onClose();
              }}
              className="w-full h-10 rounded-2xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Workspace &amp; Sign In</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Interactive Lock Screen Overlay
  if (sessionLocked) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Session locked"
        className="fixed inset-0 z-[70] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4"
      >
        <div className="w-full max-w-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 text-center space-y-5 shadow-2xl">
          <div className="w-14 h-14 rounded-2xl bg-[#633BF5]/10 text-[#633BF5] dark:text-[#818CF8] flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              Cronium Session Locked
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Enter your 4-digit PIN (<span className="font-mono font-bold">1234</span>) or scan
              biometrics to continue as {user.name}.
            </p>
          </div>

          <form onSubmit={handleUnlockPin} className="space-y-3">
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                maxLength={4}
                value={pinValue}
                onChange={(e) => {
                  setPinValue(e.target.value);
                  setPinError(false);
                }}
                placeholder="Enter PIN (1234)"
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#FAFBFD] dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-center font-mono tracking-[0.4em] text-sm font-bold text-slate-900 dark:text-white"
              />
            </div>
            {pinError && (
              <p className="text-xs font-semibold text-red-600 dark:text-red-400">
                Incorrect PIN. Try 1234 or use Face ID / Touch ID.
              </p>
            )}
            <button
              type="submit"
              className="w-full h-10 rounded-xl bg-[#633BF5] hover:bg-[#522CE2] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Unlock className="w-4 h-4" />
              <span>Unlock with PIN</span>
            </button>
          </form>

          {biometricEnabled && (
            <button
              type="button"
              onClick={handleBiometricUnlock}
              disabled={biometricScanning}
              className="w-full h-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Fingerprint
                className={`w-4.5 h-4.5 text-[#633BF5] dark:text-[#818CF8] ${
                  biometricScanning ? 'animate-pulse' : ''
                }`}
              />
              <span>
                {biometricScanning
                  ? 'Verifying Biometrics...'
                  : 'Scan Biometrics (Face ID / Touch ID)'}
              </span>
            </button>
          )}
        </div>
      </div>
    );
  }

  if (!open) return null;

  const SUBVIEW_META: Record<
    Exclude<SettingsSubView, 'main'>,
    { title: string; subtitle: string }
  > = {
    security: {
      title: 'Security & Authentication',
      subtitle: 'Face ID, Touch ID & screen lock',
    },
    devices: {
      title: 'Connected Devices',
      subtitle: 'Your signed-in devices & sync',
    },
    storage: {
      title: 'Offline Storage',
      subtitle: 'Offline access & saved data',
    },
    notifications: {
      title: 'Notifications',
      subtitle: 'Push alerts, channels & audio preferences',
    },
    appearance: {
      title: 'Interface Appearance',
      subtitle: 'Light & dark workspace display theme',
    },
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Settings"
      className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-start justify-center pt-10 sm:pt-14 px-4 pb-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[448px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-[28px] shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Subtle Pill Handle */}
        <div className="pt-2.5 pb-1 flex justify-center shrink-0">
          <span
            aria-hidden="true"
            className="w-10 h-1 rounded-full bg-slate-200/90 dark:bg-slate-700"
          />
        </div>

        {/* Header: Main vs Sub-Screen */}
        {activeView === 'main' ? (
          <div className="px-5 pt-2 pb-3.5 flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close settings"
              className="w-8 h-8 -ml-1.5 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-[18px] h-[18px]" strokeWidth={2} />
            </button>
            <h2 className="text-[20px] font-extrabold tracking-tight text-slate-900 dark:text-white">
              Settings
            </h2>
          </div>
        ) : (
          <div className="px-5 pt-2 pb-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3.5 shrink-0">
            <button
              type="button"
              onClick={() => setActiveView('main')}
              aria-label="Back to settings"
              className="w-8 h-8 -ml-1.5 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-[18px] h-[18px]" strokeWidth={2} />
            </button>
            <div className="min-w-0">
              <h2 className="text-[17px] font-extrabold tracking-tight text-slate-900 dark:text-white leading-snug">
                {SUBVIEW_META[activeView].title}
              </h2>
              <p className="text-[12.5px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                {SUBVIEW_META[activeView].subtitle}
              </p>
            </div>
          </div>
        )}

        {/* Scrollable View Body */}
        <div className="px-5 pb-6 pt-1 overflow-y-auto flex-1">
          {/* ==================== SCREEN 1: MAIN SETTINGS ==================== */}
          {activeView === 'main' && (
            <div className="space-y-5">
              {/* Profile Summary Card */}
              <button
                type="button"
                onClick={() => {
                  onOpenProfile?.();
                  onClose();
                }}
                className="w-full p-3.5 rounded-2xl border border-slate-200/85 dark:border-slate-800 bg-white dark:bg-slate-950/60 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative shrink-0">
                    <Avatar
                      name={user.name}
                      src={user.avatar}
                      size="md"
                      shape="circle"
                      className="w-11 h-11"
                    />
                    <span className="w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900 absolute -bottom-0.5 -right-0.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-[14.5px] font-extrabold text-slate-900 dark:text-white truncate">
                        {user.name}
                      </span>
                      {user.tier !== 'free' && (
                        <ScallopedVerifyBadge
                          variant={user.tier === 'pro' ? 'gold' : 'purple'}
                          size="sm"
                        />
                      )}
                    </div>
                    <p className="text-[12px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      @{user.handle.replace(/^@/, '')} · {planLabel}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 text-[12px] font-bold">
                    Verified
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </div>
              </button>

              {/* Group 1: Account & Privacy */}
              <div className="space-y-2">
                <div className="px-1 text-[12.5px] font-medium text-slate-500 dark:text-slate-400">
                  Account &amp; Privacy
                </div>
                <div className="rounded-2xl border border-slate-200/85 dark:border-slate-800 bg-white dark:bg-slate-950/60 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
                  {/* Security & Authentication */}
                  <button
                    type="button"
                    onClick={() => setActiveView('security')}
                    className="w-full px-4 py-3.5 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span className="w-10 h-10 rounded-xl bg-slate-100/90 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                        <ShieldCheck className="w-[18px] h-[18px]" strokeWidth={1.85} />
                      </span>
                      <div className="min-w-0">
                        <div className="text-[14px] font-bold text-slate-900 dark:text-white leading-snug">
                          Security &amp; Authentication
                        </div>
                        <div className="text-[12px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {biometricEnabled
                            ? 'Face ID & Touch ID active'
                            : 'PIN screen lock active'}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>

                  {/* Connected Devices */}
                  <button
                    type="button"
                    onClick={() => setActiveView('devices')}
                    className="w-full px-4 py-3.5 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span className="w-10 h-10 rounded-xl bg-slate-100/90 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                        <Laptop className="w-[18px] h-[18px]" strokeWidth={1.85} />
                      </span>
                      <div className="min-w-0">
                        <div className="text-[14px] font-bold text-slate-900 dark:text-white leading-snug">
                          Connected Devices
                        </div>
                        <div className="text-[12px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {googleSynced
                            ? 'Synced with Google · 2 devices active'
                            : 'Sign in with Google to sync across devices'}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>

                  {/* Offline Storage */}
                  <button
                    type="button"
                    onClick={() => setActiveView('storage')}
                    className="w-full px-4 py-3.5 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span className="w-10 h-10 rounded-xl bg-slate-100/90 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                        <Database className="w-[18px] h-[18px]" strokeWidth={1.85} />
                      </span>
                      <div className="min-w-0">
                        <div className="text-[14px] font-bold text-slate-900 dark:text-white leading-snug">
                          Offline Storage
                        </div>
                        <div className="text-[12px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          Online · {totalStorageMb.toFixed(1)} MB saved
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                </div>
              </div>

              {/* Group 2: Preferences */}
              <div className="space-y-2">
                <div className="px-1 text-[12.5px] font-medium text-slate-500 dark:text-slate-400">
                  Preferences
                </div>
                <div className="rounded-2xl border border-slate-200/85 dark:border-slate-800 bg-white dark:bg-slate-950/60 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
                  {/* Notifications */}
                  <button
                    type="button"
                    onClick={() => setActiveView('notifications')}
                    className="w-full px-4 py-3.5 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span className="w-10 h-10 rounded-xl bg-slate-100/90 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                        <Bell className="w-[18px] h-[18px]" strokeWidth={1.85} />
                      </span>
                      <div className="min-w-0">
                        <div className="text-[14px] font-bold text-slate-900 dark:text-white leading-snug">
                          Notifications
                        </div>
                        <div className="text-[12px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {audioEnabled
                            ? 'Push alerts & audio active'
                            : 'Push alerts active · Audio muted'}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>

                  {/* Interface Appearance */}
                  <button
                    type="button"
                    onClick={() => setActiveView('appearance')}
                    className="w-full px-4 py-3.5 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span className="w-10 h-10 rounded-xl bg-slate-100/90 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                        {darkMode ? (
                          <Moon className="w-[18px] h-[18px]" strokeWidth={1.85} />
                        ) : (
                          <Sun className="w-[18px] h-[18px]" strokeWidth={1.85} />
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="text-[14px] font-bold text-slate-900 dark:text-white leading-snug">
                          Interface Appearance
                        </div>
                        <div className="text-[12px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {darkMode ? 'Dark Obsidian Theme' : 'Light Executive Theme'}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                </div>
              </div>

              {/* Footer: Sign Out + Version */}
              <div className="pt-2 text-center space-y-3">
                {signOutConfirmOpen ? (
                  <div className="p-3.5 rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/60 dark:bg-rose-950/30 space-y-2.5">
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      Sign out of {user.name}&apos;s Cronium session?
                    </p>
                    <div className="flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSignOutConfirmOpen(false)}
                        className="h-8 px-3.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSignOutConfirmOpen(false);
                          setSignedOutBanner(true);
                        }}
                        className="h-8 px-4 rounded-full bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold cursor-pointer"
                      >
                        Sign Out
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSignOutConfirmOpen(true)}
                    className="text-[14px] font-bold text-rose-500 hover:text-rose-600 transition-colors cursor-pointer"
                  >
                    Sign Out
                  </button>
                )}

                <p className="text-[12px] text-slate-400">
                  Cronium v2.4 · Private &amp; Protected
                </p>
              </div>
            </div>
          )}

          {/* ==================== SCREEN 2: SECURITY & AUTH ==================== */}
          {activeView === 'security' && (
            <div className="space-y-4 pt-3.5">
              {/* Card 1: Face ID & Lock Session */}
              <div className="rounded-2xl border border-slate-200/85 dark:border-slate-800 bg-white dark:bg-slate-950/60 divide-y divide-slate-100 dark:divide-slate-800">
                <div className="p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <Fingerprint
                      className="w-[22px] h-[22px] text-slate-600 dark:text-slate-300 shrink-0"
                      strokeWidth={1.8}
                    />
                    <div className="min-w-0">
                      <div className="text-[14px] font-bold text-slate-900 dark:text-white leading-snug">
                        Face ID &amp; Touch ID Sign-In
                      </div>
                      <div className="text-[12px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                        Quick, secure sign-in with Touch ID or Face ID
                      </div>
                    </div>
                  </div>
                  <SettingsSwitch
                    checked={biometricEnabled}
                    onChange={setBiometricEnabled}
                    label="Toggle Face ID and Touch ID Sign-In"
                  />
                </div>

                <div className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[14px] font-bold text-slate-900 dark:text-white leading-snug">
                      Lock Session Immediately
                    </div>
                    <div className="text-[12px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                      Requires Face ID or PIN to unlock
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSessionLocked(true)}
                    className="h-9 px-3.5 rounded-full bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[12.5px] font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Lock Now</span>
                  </button>
                </div>
              </div>

              {/* Card 2: Account Protection */}
              <div className="rounded-2xl border border-slate-200/85 dark:border-slate-800 bg-white dark:bg-slate-950/60 p-4">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <ShieldCheck className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                  <span className="text-[11.5px] font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                    ACCOUNT PROTECTION
                  </span>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800 text-[13px]">
                  <div className="py-3 flex items-center justify-between gap-3">
                    <span className="text-slate-500 dark:text-slate-400">Sign-in Protection</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {biometricEnabled ? 'Active & Ready' : 'PIN Protection Active'}
                    </span>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-3">
                    <span className="text-slate-500 dark:text-slate-400">Message Privacy</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      Private &amp; Encrypted
                    </span>
                  </div>
                  <div className="pt-3 pb-0.5 flex items-center justify-between gap-3">
                    <span className="text-slate-500 dark:text-slate-400">Privacy Mode</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      Private · No activity logs
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== SCREEN 3: CONNECTED DEVICES ==================== */}
          {activeView === 'devices' && (
            <div className="pt-3.5">
              <div className="rounded-2xl border border-slate-200/85 dark:border-slate-800 bg-white dark:bg-slate-950/60 p-4 space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[14px] font-bold text-slate-900 dark:text-white">
                    Cross-Device Cloud Sync
                  </span>
                  <span
                    className={`px-3 py-1 rounded-full text-[11.5px] font-semibold ${
                      googleSynced
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {googleSynced ? 'Cloud Synced' : 'Local Only'}
                  </span>
                </div>

                {/* Primary Device Row */}
                <div className="p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/80 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <Laptop className="w-[18px] h-[18px] text-slate-500 dark:text-slate-400 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-bold text-slate-900 dark:text-white truncate">
                        Windows PC (Chrome)
                      </div>
                      <div className="text-[11.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        Windows · Chrome · {googleSynced ? 'Google Cloud Sync' : 'Local Device'}
                      </div>
                    </div>
                  </div>
                  <span className="text-[12px] font-medium text-slate-500 dark:text-slate-400 shrink-0">
                    This Device
                  </span>
                </div>

                {/* Secondary Synced Device (shown when synced) */}
                {googleSynced && (
                  <div className="p-3.5 rounded-2xl border border-emerald-200/80 dark:border-emerald-900/50 bg-emerald-50/35 dark:bg-emerald-950/20 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <Smartphone className="w-[18px] h-[18px] text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-bold text-slate-900 dark:text-white truncate">
                          iPhone 16 Pro (Cronium iOS)
                        </div>
                        <div className="text-[11.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          iOS · Encrypted Sync · Just now
                        </div>
                      </div>
                    </div>
                    <span className="text-[12px] font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                      Synced
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleToggleGoogleSync}
                  disabled={googleSyncing}
                  className={`w-full h-11 rounded-2xl text-[13.5px] font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    googleSynced
                      ? 'border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
                      : 'bg-[#633BF5] hover:bg-[#522CE2] text-white shadow-[0_6px_16px_rgba(99,59,245,0.24)]'
                  }`}
                >
                  <Cloud className="w-4 h-4" />
                  <span>
                    {googleSyncing
                      ? 'Connecting Google Sync...'
                      : googleSynced
                        ? 'Disconnect Google Sync'
                        : 'Sign in with Google to Sync Devices'}
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* ==================== SCREEN 4: OFFLINE STORAGE ==================== */}
          {activeView === 'storage' && (
            <div className="space-y-4 pt-3.5">
              {/* Card 1: Connection Status & Clear Storage */}
              <div className="rounded-2xl border border-slate-200/85 dark:border-slate-800 bg-white dark:bg-slate-950/60 divide-y divide-slate-100 dark:divide-slate-800">
                <div className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[14px] font-bold text-slate-900 dark:text-white leading-snug">
                      Connection Status
                    </div>
                    <div className="text-[12px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Connected and syncing live
                    </div>
                  </div>
                  <span className="px-3.5 py-1.5 rounded-full border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-slate-900 text-[12.5px] font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center gap-2 shrink-0">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span>Online</span>
                  </span>
                </div>

                <div className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[14px] font-bold text-slate-900 dark:text-white leading-snug">
                      Saved Offline Data
                    </div>
                    <div className="text-[12px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                      {storageClearedToast
                        ? 'Offline cache cleared successfully'
                        : `${totalStorageMb.toFixed(1)} MB of messages saved for offline viewing`}
                    </div>
                  </div>
                  {totalStorageMb > 0 ? (
                    <button
                      type="button"
                      onClick={handleClearOfflineStorage}
                      className="h-9 px-3.5 rounded-full border border-rose-200 dark:border-rose-900/60 bg-white dark:bg-slate-900 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-500 text-[12.5px] font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Clear Storage</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleRestoreOfflineStorage}
                      className="h-9 px-3.5 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 text-slate-700 dark:text-slate-200 text-[12.5px] font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Re-sync</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Card 2: Storage Breakdown */}
              <div className="rounded-2xl border border-slate-200/85 dark:border-slate-800 bg-white dark:bg-slate-950/60 p-4">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <Database className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                  <span className="text-[11.5px] font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                    STORAGE BREAKDOWN
                  </span>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800 text-[13px]">
                  <div className="py-3 flex items-center justify-between gap-3">
                    <span className="text-slate-500 dark:text-slate-400">Saved Messages</span>
                    <span className="font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                      {storageData.messages.toFixed(1)} MB
                    </span>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-3">
                    <span className="text-slate-500 dark:text-slate-400">
                      Saved Photos &amp; Previews
                    </span>
                    <span className="font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                      {storageData.photos.toFixed(1)} MB
                    </span>
                  </div>
                  <div className="pt-3 pb-0.5 flex items-center justify-between gap-3">
                    <span className="text-slate-500 dark:text-slate-400">Sync Data</span>
                    <span className="font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                      {storageData.sync.toFixed(1)} MB
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== SCREEN 5: NOTIFICATIONS ==================== */}
          {activeView === 'notifications' && (
            <div className="space-y-4 pt-3.5">
              {/* Card 1: Notification Audio & Simulate Push */}
              <div className="rounded-2xl border border-slate-200/85 dark:border-slate-800 bg-white dark:bg-slate-950/60 p-4 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <Volume2
                      className="w-[20px] h-[20px] text-slate-600 dark:text-slate-300 shrink-0"
                      strokeWidth={1.85}
                    />
                    <div className="min-w-0">
                      <div className="text-[14px] font-bold text-slate-900 dark:text-white leading-snug">
                        Notification Audio
                      </div>
                      <div className="text-[12px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Play audio tone on incoming alerts
                      </div>
                    </div>
                  </div>
                  <SettingsSwitch
                    checked={audioEnabled}
                    onChange={setAudioEnabled}
                    label="Toggle Notification Audio"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleTriggerSimulatedPush}
                  className="w-full h-11 rounded-2xl bg-[#633BF5] hover:bg-[#522CE2] text-white text-[13.5px] font-bold inline-flex items-center justify-center gap-2 shadow-[0_6px_16px_rgba(99,59,245,0.24)] transition-colors cursor-pointer"
                >
                  <Bell className="w-4 h-4" />
                  <span>
                    {pushSentToast
                      ? 'Incoming Push Notification Delivered!'
                      : 'Simulate Incoming Push Notification'}
                  </span>
                </button>
              </div>

              {/* Card 2: Alert Categories */}
              <div className="rounded-2xl border border-slate-200/85 dark:border-slate-800 bg-white dark:bg-slate-950/60 p-4">
                <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-[11.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    ALERT CATEGORIES
                  </span>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  <div className="py-3.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-[14px] font-bold text-slate-900 dark:text-white leading-snug">
                        Direct Messages
                      </div>
                      <div className="text-[12px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Encrypted 1-on-1 message alerts
                      </div>
                    </div>
                    <SettingsSwitch
                      checked={dmAlertsEnabled}
                      onChange={setDmAlertsEnabled}
                      label="Toggle Direct Messages alerts"
                    />
                  </div>

                  <div className="py-3.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-[14px] font-bold text-slate-900 dark:text-white leading-snug">
                        Community Mentions
                      </div>
                      <div className="text-[12px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Replies &amp; highlights in joined nests
                      </div>
                    </div>
                    <SettingsSwitch
                      checked={mentionAlertsEnabled}
                      onChange={setMentionAlertsEnabled}
                      label="Toggle Community Mentions alerts"
                    />
                  </div>

                  <div className="pt-3.5 pb-0.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-[14px] font-bold text-slate-900 dark:text-white leading-snug">
                        Network Connections
                      </div>
                      <div className="text-[12px] text-slate-500 dark:text-slate-400 mt-0.5">
                        New verified connection requests
                      </div>
                    </div>
                    <SettingsSwitch
                      checked={connectionAlertsEnabled}
                      onChange={setConnectionAlertsEnabled}
                      label="Toggle Network Connections alerts"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== SCREEN 6: INTERFACE APPEARANCE ==================== */}
          {activeView === 'appearance' && (
            <div className="pt-4">
              <div className="grid grid-cols-2 gap-3.5">
                {/* Light Executive */}
                <button
                  type="button"
                  onClick={() => onSetDarkMode(false)}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between min-h-[132px] ${
                    !darkMode
                      ? 'border-[1.5px] border-[#633BF5] bg-[#FAF8FF] dark:bg-indigo-950/35 shadow-[0_2px_12px_rgba(99,59,245,0.08)]'
                      : 'border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-950/60 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 w-full">
                    <span className="w-10 h-10 rounded-xl bg-slate-100/90 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center">
                      <Sun className="w-[19px] h-[19px]" strokeWidth={1.85} />
                    </span>
                    {!darkMode && (
                      <CheckCircle2 className="w-5 h-5 text-[#633BF5] shrink-0" strokeWidth={2} />
                    )}
                  </div>
                  <div className="mt-4">
                    <div className="text-[14px] font-extrabold text-slate-900 dark:text-white leading-snug">
                      Light Executive
                    </div>
                    <div className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Crisp high-contrast default
                    </div>
                  </div>
                </button>

                {/* Dark Obsidian */}
                <button
                  type="button"
                  onClick={() => onSetDarkMode(true)}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between min-h-[132px] ${
                    darkMode
                      ? 'border-[1.5px] border-[#633BF5] bg-[#FAF8FF] dark:bg-indigo-950/40 shadow-[0_2px_12px_rgba(99,59,245,0.14)]'
                      : 'border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-950/60 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 w-full">
                    <span className="w-10 h-10 rounded-xl bg-slate-100/90 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center">
                      <Moon className="w-[19px] h-[19px]" strokeWidth={1.85} />
                    </span>
                    {darkMode && (
                      <CheckCircle2 className="w-5 h-5 text-[#633BF5] dark:text-[#818CF8] shrink-0" strokeWidth={2} />
                    )}
                  </div>
                  <div className="mt-4">
                    <div className="text-[14px] font-extrabold text-slate-900 dark:text-white leading-snug">
                      Dark Obsidian
                    </div>
                    <div className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Low-glare night mode
                    </div>
                  </div>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
