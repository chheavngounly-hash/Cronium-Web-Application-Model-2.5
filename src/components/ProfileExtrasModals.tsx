import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Bell,
  Bot,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  Fingerprint,
  KeyRound,
  Layers,
  Lock,
  MessageCircle,
  Moon,
  RotateCcw,
  Search,
  ShieldCheck,
  Sliders,
  Sparkles,
  Sun,
  Trophy,
  Unlock,
  UserCheck,
  UserPlus,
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
    description: 'Zero sponsored cards and priority verified badge highlight.',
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
/* 1. Communities Modal                                                       */
/* -------------------------------------------------------------------------- */
export function CommunitiesModal({
  open,
  onClose,
  profile,
  isOwnProfile,
  joinedNests,
  onOpenNest,
  onOpenUpgrade,
}: {
  open: boolean;
  onClose: () => void;
  profile: UserProfile;
  isOwnProfile: boolean;
  joinedNests: Nest[];
  onOpenNest: (nestId: string) => void;
  onOpenUpgrade: () => void;
}) {
  if (!open) return null;

  const isLockedForPeer = !isOwnProfile && profile.hideCommunitiesOnProfile;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Communities directory"
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[82vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-4.5 h-4.5 text-[#4F39F6] dark:text-[#818CF8]" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {isOwnProfile ? 'Your Communities' : `${profile.name}’s Communities`}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close communities modal"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-3">
          {isLockedForPeer ? (
            <div className="p-5 rounded-2xl border border-indigo-200/80 dark:border-indigo-900/60 bg-[#F5F8FF] dark:bg-indigo-950/30 text-center space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-[#4F39F6]/10 text-[#4F39F6] dark:text-[#818CF8] flex items-center justify-center mx-auto">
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
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenUpgrade();
                }}
                className="h-9 px-4 rounded-xl bg-[#4F39F6] hover:bg-[#432DD7] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Unlock Full Network Access · Try it free for one month</span>
              </button>
            </div>
          ) : (
            <>
              {joinedNests.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-6">
                  No communities joined yet.
                </p>
              ) : (
                joinedNests.map((nest) => (
                  <div
                    key={nest.id}
                    className="p-3.5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-950/60 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl overflow-hidden bg-slate-900 shrink-0 ring-1 ring-slate-200/80 dark:ring-slate-700">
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
                        <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {nest.name}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {nest.category} · {nest.activeMembers} online
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenNest(nest.id);
                      }}
                      className="h-8 px-3 rounded-xl bg-[#4F39F6] hover:bg-[#432DD7] text-white text-xs font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <span>Open Nest</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}

              {!isOwnProfile && (
                <div className="p-4 rounded-2xl border border-indigo-200/70 dark:border-indigo-900/50 bg-[#F5F8FF] dark:bg-indigo-950/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      Unlock Full Network Access
                    </div>
                    <p className="text-[11.5px] text-slate-600 dark:text-slate-400 mt-0.5">
                      See mutual chapters, warm intro paths, and hidden community circles.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenUpgrade();
                    }}
                    className="h-8 px-3.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Try it free for one month
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Connections / Network Directory Modal                                   */
/* -------------------------------------------------------------------------- */
export function ConnectionsModal({
  open,
  onClose,
  profile,
  followedAuthorIds,
  onToggleFollow,
  onMessageUser,
  onOpenUserProfile,
}: {
  open: boolean;
  onClose: () => void;
  profile: UserProfile;
  followedAuthorIds: string[];
  onToggleFollow: (authorId: string, authorName: string) => void;
  onMessageUser: (peerId: string) => void;
  onOpenUserProfile: (userId: string) => void;
}) {
  const [query, setQuery] = useState('');

  const peers = useMemo(() => {
    const all = Object.values(PEER_PROFILES).filter((p) => p.id !== profile.id);
    const q = query.trim().toLowerCase();
    if (!q) return all;
    return all.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q) ||
        p.organization.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q)
    );
  }, [profile.id, query]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Network directory"
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[84vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="w-4.5 h-4.5 text-[#4F39F6] dark:text-[#818CF8]" />
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Network Directory
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {profile.connectionsCount.toLocaleString()} verified connections
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close network directory"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-950/60">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search people by name, role, city, or organization..."
              className="w-full h-9 pl-9 pr-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4F39F6]/30"
            />
          </div>
        </div>

        <div className="p-4 overflow-y-auto space-y-2.5">
          {peers.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-8">
              No matching peers found for “{query}”.
            </p>
          ) : (
            peers.map((peer) => {
              const following = followedAuthorIds.includes(peer.id);
              return (
                <div
                  key={peer.id}
                  className="p-3 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-950/50 flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenUserProfile(peer.id);
                    }}
                    className="flex items-center gap-3 min-w-0 text-left group cursor-pointer"
                  >
                    <Avatar name={peer.name} src={peer.avatar} size="md" shape="circle" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-[#4F39F6] truncate">
                        {peer.name}
                      </div>
                      <div className="text-[11.5px] text-slate-600 dark:text-slate-300 truncate">
                        {peer.role}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {peer.organization} · {peer.location}
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleFollow(peer.id, peer.name)}
                      className={`h-8 px-3 rounded-full text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                        following
                          ? 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100'
                          : 'border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-[#4F39F6]'
                      }`}
                    >
                      {following ? (
                        <>
                          <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Following</span>
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>Follow</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onMessageUser(peer.id);
                      }}
                      className="h-8 px-3 rounded-full bg-[#4F39F6] hover:bg-[#432DD7] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Message</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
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
/* 6. Settings & Security Biometric/PIN Lock Screen Modal                     */
/* -------------------------------------------------------------------------- */
export function SettingsAndLockModal({
  open,
  onClose,
  user,
  darkMode,
  onSetDarkMode,
  onUpdateProfile,
  onSimulatePushNotification,
  onResetDefaults,
}: {
  open: boolean;
  onClose: () => void;
  user: UserProfile;
  darkMode: boolean;
  onSetDarkMode: (dark: boolean) => void;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onSimulatePushNotification: () => void;
  onResetDefaults: () => void;
}) {
  const [biometricEnabled, setBiometricEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [pushSentToast, setPushSentToast] = useState(false);

  // Interactive Lock Screen Overlay
  const [sessionLocked, setSessionLocked] = useState(false);
  const [pinValue, setPinValue] = useState('');
  const [pinError, setPinError] = useState(false);
  const [biometricScanning, setBiometricScanning] = useState(false);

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

  if (sessionLocked) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Session locked"
        className="fixed inset-0 z-[70] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4"
      >
        <div className="w-full max-w-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 text-center space-y-5 shadow-2xl">
          <div className="w-14 h-14 rounded-2xl bg-[#4F39F6]/10 text-[#4F39F6] dark:text-[#818CF8] flex items-center justify-center mx-auto">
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
              className="w-full h-10 rounded-xl bg-[#4F39F6] hover:bg-[#432DD7] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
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
                className={`w-4.5 h-4.5 text-[#4F39F6] dark:text-[#818CF8] ${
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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Profile settings and security"
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[86vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sliders className="w-4.5 h-4.5 text-[#4F39F6] dark:text-[#818CF8]" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Settings &amp; Security
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings modal"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5">
          {/* Account & Privacy */}
          <div className="space-y-2.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Account &amp; Privacy
            </div>
            <label className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-950/60 flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  Hide My Communities &amp; Connections
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Keep your joined Nests private from non-mutual visitors.
                </div>
              </div>
              <input
                type="checkbox"
                checked={user.hideCommunitiesOnProfile}
                onChange={(e) =>
                  onUpdateProfile({ hideCommunitiesOnProfile: e.target.checked })
                }
                className="w-4 h-4 accent-[#4F39F6] cursor-pointer"
              />
            </label>
          </div>

          {/* Security & Authentication */}
          <div className="space-y-2.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Security &amp; Authentication
            </div>
            <label className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-950/60 flex items-center justify-between gap-3 cursor-pointer">
              <div className="flex items-center gap-2.5">
                <Fingerprint className="w-4.5 h-4.5 text-[#4F39F6] dark:text-[#818CF8] shrink-0" />
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    Face ID &amp; Touch ID Sign-In
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Allow instant biometric unlock alongside PIN 1234.
                  </div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={biometricEnabled}
                onChange={(e) => setBiometricEnabled(e.target.checked)}
                className="w-4 h-4 accent-[#4F39F6] cursor-pointer"
              />
            </label>

            <button
              type="button"
              onClick={() => setSessionLocked(true)}
              className="w-full h-10 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-[#4F39F6] text-xs font-bold text-slate-800 dark:text-slate-100 inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 text-[#4F39F6] dark:text-[#818CF8]" />
              <span>Lock Session Immediately</span>
            </button>
          </div>

          {/* Notifications */}
          <div className="space-y-2.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Notifications
            </div>
            <label className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-950/60 flex items-center justify-between gap-3 cursor-pointer">
              <div className="flex items-center gap-2.5">
                <Volume2 className="w-4.5 h-4.5 text-slate-500 shrink-0" />
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    Notification Audio
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Gentle chime when you receive mentions or direct messages.
                  </div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={audioEnabled}
                onChange={(e) => setAudioEnabled(e.target.checked)}
                className="w-4 h-4 accent-[#4F39F6] cursor-pointer"
              />
            </label>

            <button
              type="button"
              onClick={() => {
                onSimulatePushNotification();
                setPushSentToast(true);
                window.setTimeout(() => setPushSentToast(false), 2200);
              }}
              className="w-full h-10 px-4 rounded-xl bg-[#EEF2FF] dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-950 text-[#4F39F6] dark:text-[#818CF8] text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Bell className="w-3.5 h-3.5" />
              <span>
                {pushSentToast
                  ? 'Incoming Push Notification Delivered!'
                  : 'Simulate Incoming Push Notification'}
              </span>
            </button>
          </div>

          {/* Interface Appearance */}
          <div className="space-y-2.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Interface Appearance
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onSetDarkMode(false)}
                className={`p-3 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer ${
                  !darkMode
                    ? 'border-[#4F39F6] bg-[#F5F8FF] text-[#4F39F6]'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Sun className="w-4 h-4" />
                <span>Light Executive</span>
              </button>
              <button
                type="button"
                onClick={() => onSetDarkMode(true)}
                className={`p-3 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer ${
                  darkMode
                    ? 'border-[#4F39F6] bg-indigo-950/50 text-[#818CF8]'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Moon className="w-4 h-4" />
                <span>Dark Obsidian</span>
              </button>
            </div>
          </div>

          {/* Reset */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                onResetDefaults();
                onClose();
              }}
              className="h-9 px-3.5 rounded-xl border border-red-200 dark:border-red-900/60 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset to Default</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-4 rounded-xl bg-[#4F39F6] hover:bg-[#432DD7] text-white text-xs font-bold cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
