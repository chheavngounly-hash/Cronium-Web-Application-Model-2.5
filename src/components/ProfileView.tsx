import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  Ban,
  Building2,
  CalendarCheck,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Crown,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  FileText,
  Gift,
  Globe,
  Handshake,
  HelpCircle,
  Landmark,
  Link2,
  Lock,
  MapPin,
  MessageCircle,
  MoreHorizontal,
  Share2,
  Sparkles,
  Sun,
  TrendingUp,
  Trophy,
  Upload,
  User,
  X,
  Zap,
} from 'lucide-react';
import { PLAN_DEFINITIONS } from '../data/croniumData';
import type {
  Nest,
  PlanTier,
  ProfileAchievement,
  ReactionType,
  SeedPost,
  UserProfile,
} from '../types/cronium';
import { Avatar } from './Avatar';
import { CroniumLogo } from './CroniumLogo';
import {
  EditHighlightsModal,
  EditVerifiedLinksModal,
  HighlightIcon,
  MiniBrandIcon,
  resolveHighlightIconKey,
} from './ProfileEditDetailsModals';
import {
  CommunitiesModal,
  ConnectionsModal,
  HonorDetailModal,
  SettingsAndLockModal,
  SubscriptionAndPitchModal,
  WeeklyChallengeModal,
} from './ProfileExtrasModals';
import {
  FramedAvatar,
  ProfileCoverBackgroundModal,
  ProfilePhotoFramesModal,
} from './ProfileMediaModals';
import { MembershipTierModal } from './MembershipTierModal';
import { MutualFriendsCard } from './MutualFriendsCard';
import { ProfileInsightsModal } from './ProfileInsightsModal';
import {
  ProfileSettingsSheetsModal,
  type ProfileSettingsSheetKey,
} from './ProfileSettingsSheetsModal';
import { resolveUserBadgeVariant, ScallopedVerifyBadge } from './ScallopedVerifyBadge';
import { SeedCard } from './SeedCard';

interface ProfileViewProps {
  profile: UserProfile;
  isOwnProfile: boolean;
  currentUserId: string;
  currentUserName: string;
  currentUserAvatar?: string;
  darkMode: boolean;
  onSetDarkMode: (dark: boolean) => void;
  nests: Nest[];
  seeds: SeedPost[];
  followedAuthorIds: string[];
  claimedNestMissionIds: string[];
  userCommentCount: number;
  messagedPeersCount: number;
  onBackToMyProfile: () => void;
  onOpenUserProfile: (userId: string) => void;
  onMessageUser: (peerId: string) => void;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onSwitchPlan: (tier: PlanTier) => void;
  onApplyCustomAddOns: (addonIds: string[]) => void;
  onClaimNestMission: (missionId: string, rewardSlots: number) => void;
  onSimulatePushNotification: () => void;
  onResetWorkspace: () => void;
  onOpenNest: (nestId: string) => void;
  onOpenNestsDirectory: () => void;
  onOpenSeeds: () => void;
  onToggleFollowAuthor: (authorId: string, authorName: string) => void;
  onReactSeed: (seedId: string, reaction: ReactionType) => void;
  onToggleSaveSeed: (seedId: string) => void;
  onRepostSeed: (seedId: string, commentary?: string) => void;
  onAddSeedComment: (seedId: string, content: string) => void;
  onDeleteSeedComment?: (seedId: string, commentId: string) => void;
  onDeleteSeed?: (seedId: string) => void;
}

function VerifiedBadge({
  tier,
  color,
}: {
  tier?: PlanTier;
  color: UserProfile['verifiedColor'];
}) {
  const variant = resolveUserBadgeVariant(tier, color);
  if (!variant) return null;
  return <ScallopedVerifyBadge variant={variant} size="md" />;
}

/** Purple Star-Shield Mission Badge matching Image 4 */
function MissionStarShieldIcon() {
  return (
    <svg viewBox="0 0 56 56" className="w-12 h-12 shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id="earnShieldGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#5B43F6" />
        </linearGradient>
      </defs>
      <ellipse cx="28" cy="48" rx="14" ry="3" fill="#6338F6" fillOpacity="0.14" />
      <ellipse
        cx="28"
        cy="28"
        rx="24"
        ry="11"
        transform="rotate(-24 28 28)"
        fill="none"
        stroke="#7C3AED"
        strokeWidth="1.4"
        strokeOpacity="0.45"
      />
      <path
        d="M28 8L43 16.5V34.5L28 43L13 34.5V16.5L28 8Z"
        fill="url(#earnShieldGrad)"
      />
      <path
        d="M28 11.5L39.5 18V33L28 39.5L16.5 33V18L28 11.5Z"
        fill="none"
        stroke="white"
        strokeOpacity="0.3"
        strokeWidth="1.5"
      />
      <path
        d="M28 17.5L30.6 22.8L36.4 23.6L32.2 27.7L33.2 33.4L28 30.7L22.8 33.4L23.8 27.7L19.6 23.6L25.4 22.8L28 17.5Z"
        fill="white"
      />
      <circle cx="48" cy="18" r="2.2" fill="#A78BFA" />
      <circle cx="9" cy="36" r="1.8" fill="#818CF8" />
    </svg>
  );
}

/** Purple & Gold Gift Box Illustration matching Image 5 */
function GiftPromoIllustration() {
  return (
    <svg viewBox="0 0 56 56" className="w-12 h-12 shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id="giftBoxGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7C3AED" />
          <stop offset="100%" stopColor="#5B43F6" />
        </linearGradient>
      </defs>
      <ellipse cx="28" cy="49" rx="16" ry="3" fill="#6338F6" fillOpacity="0.14" />
      <rect x="11" y="23" width="34" height="22" rx="4" fill="url(#giftBoxGrad)" />
      <rect x="8.5" y="16" width="39" height="9" rx="3" fill="#6D28D9" />
      <rect x="24.5" y="16" width="7" height="29" fill="#FACC15" />
      <path
        d="M28 16C23 16 17 14 17 10.5C17 8 19.5 7 22 8.2C24.8 9.6 26.8 13.5 28 16Z"
        fill="#FACC15"
      />
      <path
        d="M28 16C33 16 39 14 39 10.5C39 8 36.5 7 34 8.2C31.2 9.6 29.2 13.5 28 16Z"
        fill="#FDE047"
      />
      <circle cx="48" cy="14" r="2" fill="#818CF8" />
      <circle cx="8" cy="12" r="1.6" fill="#FACC15" />
      <circle cx="49" cy="34" r="1.5" fill="#C4B5FD" />
    </svg>
  );
}

function ProfileQrMatrixSvg({ seed }: { seed: string }) {
  const modules = useMemo(() => {
    const size = 21;
    let hash = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    const cells: Array<{ x: number; y: number }> = [];
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        // Reserve 7x7 finder corners + 1px quiet separator
        const inTopLeft = x < 8 && y < 8;
        const inTopRight = x >= size - 8 && y < 8;
        const inBottomLeft = x < 8 && y >= size - 8;
        // Reserve center 5x5 for the lavender emblem badge
        const inCenter = x >= 8 && x <= 12 && y >= 8 && y <= 12;
        if (inTopLeft || inTopRight || inBottomLeft || inCenter) continue;

        // Deterministic pseudo-random bit with balanced visual density (~56%)
        const mix = Math.imul(hash ^ ((x + 1) * 374761393) ^ ((y + 1) * 668265263), 1274126177);
        const bit = ((mix >>> 16) ^ mix) & 0xff;
        if (bit < 142 || (x === 6 && y % 2 === 0) || (y === 6 && x % 2 === 0)) {
          cells.push({ x, y });
        }
      }
    }
    return cells;
  }, [seed]);

  const finderOrigins = [
    { x: 0, y: 0 },
    { x: 14, y: 0 },
    { x: 0, y: 14 },
  ];

  return (
    <div className="relative w-full aspect-square max-w-[236px] mx-auto select-none">
      <svg viewBox="0 0 21 21" className="w-full h-full" aria-hidden="true">
        {finderOrigins.map((origin) => (
          <g key={`${origin.x}-${origin.y}`} transform={`translate(${origin.x}, ${origin.y})`}>
            <rect x="0" y="0" width="7" height="7" rx="1.6" fill="#0F172A" />
            <rect x="1.15" y="1.15" width="4.7" height="4.7" rx="0.95" fill="#FFFFFF" />
            <rect x="2.15" y="2.15" width="2.7" height="2.7" rx="0.55" fill="#0F172A" />
          </g>
        ))}

        {modules.map((cell) => (
          <rect
            key={`${cell.x}-${cell.y}`}
            x={cell.x + 0.08}
            y={cell.y + 0.08}
            width="0.84"
            height="0.84"
            rx="0.24"
            fill="#0F172A"
          />
        ))}
      </svg>

      {/* Centered Cronium Logo Badge */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-11 h-11 rounded-2xl bg-white border-2 border-white shadow-[0_4px_12px_rgba(15,23,42,0.12)] flex items-center justify-center">
          <CroniumLogo size={28} className="dark:p-0 dark:rounded-none" />
        </div>
      </div>
    </div>
  );
}

export function ProfileView({
  profile: user,
  isOwnProfile,
  currentUserId,
  currentUserName,
  currentUserAvatar,
  darkMode,
  onSetDarkMode,
  nests,
  seeds,
  followedAuthorIds,
  claimedNestMissionIds,
  userCommentCount,
  messagedPeersCount,
  onBackToMyProfile,
  onOpenUserProfile,
  onMessageUser,
  onUpdateProfile,
  onSwitchPlan,
  onApplyCustomAddOns,
  onClaimNestMission,
  onSimulatePushNotification,
  onResetWorkspace,
  onOpenNest,
  onOpenNestsDirectory,
  onOpenSeeds,
  onToggleFollowAuthor,
  onReactSeed,
  onToggleSaveSeed,
  onRepostSeed,
  onAddSeedComment,
  onDeleteSeedComment,
  onDeleteSeed,
}: ProfileViewProps) {
  const [editing, setEditing] = useState(false);
  const highlightsSectionRef = useRef<HTMLElement | null>(null);
  const [editName, setEditName] = useState(user.name);
  const [editRole, setEditRole] = useState(user.role);
  const [editOrg, setEditOrg] = useState(user.organization);
  const [editLocation, setEditLocation] = useState(user.location);
  const [editBio, setEditBio] = useState(user.bio);

  const [insightsRange, setInsightsRange] = useState<'7d' | '30d'>('30d');
  const [boostPanelOpen, setBoostPanelOpen] = useState(false);
  const [earnNestsOpen, setEarnNestsOpen] = useState(false);
  const [editingLinks, setEditingLinks] = useState(false);
  const [editingHighlights, setEditingHighlights] = useState(false);
  const [showAllHighlights, setShowAllHighlights] = useState(false);
  const [postsSort, setPostsSort] = useState<'recent' | 'top'>('recent');
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [qrMode, setQrMode] = useState<'connect' | 'handshake'>('connect');
  const [qrMaxBrightness, setQrMaxBrightness] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const moreMenuRef = useRef<HTMLDivElement | null>(null);
  const [activeSettingsSheet, setActiveSettingsSheet] =
    useState<ProfileSettingsSheetKey>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [coverFailed, setCoverFailed] = useState(false);

  // Prototype parity modals
  const [communitiesModalOpen, setCommunitiesModalOpen] = useState(false);
  const [connectionsModalOpen, setConnectionsModalOpen] = useState(false);
  const [selectedHonor, setSelectedHonor] = useState<ProfileAchievement | null>(null);
  const [plansModalOpen, setPlansModalOpen] = useState(false);
  const [plansModalTab, setPlansModalTab] = useState<'plans' | 'addons' | 'pitch'>('plans');
  const [weeklyChallengeOpen, setWeeklyChallengeOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [photoFramesModalOpen, setPhotoFramesModalOpen] = useState(false);
  const [coverBackgroundModalOpen, setCoverBackgroundModalOpen] = useState(false);
  const [insightsModalOpen, setInsightsModalOpen] = useState(false);
  const [membershipTierOpen, setMembershipTierOpen] = useState(false);
  const [returnToInsights, setReturnToInsights] = useState(false);
  const [insightsSubUnlocked, setInsightsSubUnlocked] = useState(false);

  useEffect(() => {
    setCoverFailed(false);
    setEditing(false);
    setMoreMenuOpen(false);
  }, [user.id]);

  useEffect(() => {
    if (!moreMenuOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(event.target as Node)) {
        setMoreMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMoreMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [moreMenuOpen]);

  const joinedNests = isOwnProfile
    ? nests.filter((n) => n.joined)
    : nests.filter((n) => n.members.some((m) => m.id === user.id || m.name === user.name));

  const communitiesDisplayCount = isOwnProfile
    ? joinedNests.length
    : user.communitiesCount ?? Math.max(1, joinedNests.length);

  const mySeeds = useMemo(() => {
    const base = isOwnProfile
      ? seeds.filter((s) => s.authorId === user.id || s.repostedByUser)
      : seeds.filter((s) => s.authorId === user.id);
    if (postsSort === 'top') {
      return [...base].sort((a, b) => {
        const totalA =
          a.reactions.like + a.reactions.brilliant + a.reactions.insightful + a.reactions.celebrate;
        const totalB =
          b.reactions.like + b.reactions.brilliant + b.reactions.insightful + b.reactions.celebrate;
        return totalB - totalA;
      });
    }
    return base;
  }, [isOwnProfile, seeds, user.id, postsSort]);

  const tierMultiplier =
    user.tier === 'pro' ? 'Ultra 3x' : user.tier === 'plus' ? 'Pro 2x' : 'Standard 1x';

  const displayedViews =
    insightsRange === '30d'
      ? Math.max(1420, Math.round(user.impressionsCount * 0.3))
      : Math.max(380, Math.round(user.impressionsCount * 0.09));
  const displayedGrowth = insightsRange === '30d' ? '+42%' : '+18%';
  const sparkPoints =
    insightsRange === '30d'
      ? [
          { x: 6, y: 40 },
          { x: 30, y: 36 },
          { x: 54, y: 31 },
          { x: 78, y: 24 },
          { x: 102, y: 17 },
          { x: 126, y: 10 },
        ]
      : [
          { x: 6, y: 38 },
          { x: 30, y: 30 },
          { x: 54, y: 33 },
          { x: 78, y: 22 },
          { x: 102, y: 19 },
          { x: 126, y: 13 },
        ];

  const sparkLinePath = sparkPoints
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
    .join(' ');
  const sparkAreaPath = `${sparkLinePath} L 126 48 L 6 48 Z`;

  const handleCopy = (key: string, value: string) => {
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(value).catch(() => {});
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
  };

  const handleOpenEdit = () => {
    setEditName(user.name);
    setEditRole(user.role);
    setEditOrg(user.organization);
    setEditLocation(user.location);
    setEditBio(user.bio);
    setEditing(true);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      name: editName.trim() || user.name,
      role: editRole.trim() || user.role,
      organization: editOrg.trim() || user.organization,
      location: editLocation.trim() || user.location,
      bio: editBio.trim() || user.bio,
    });
    setEditing(false);
  };

  // Earn Nests 6 Missions (matching Images 4 & 5)
  const profileCompleteReady =
    user.bio.trim().length > 20 &&
    user.role.trim().length > 0 &&
    user.organization.trim().length > 0 &&
    user.email.trim().length > 0 &&
    user.verifiedLinks.length >= 2 &&
    user.achievements.length >= 1;

  const publishedInsightReady = seeds.some((s) => s.authorId === user.id);
  const discussionsReady = userCommentCount >= 10;
  const connectionsReady = messagedPeersCount >= 5;

  const starterAndCommunityIds = [
    'mission_complete_profile',
    'mission_technical_insight',
    'mission_peer_discussions',
    'mission_meaningful_connections',
  ];
  const advancedUnlocked = starterAndCommunityIds.every((id) =>
    claimedNestMissionIds.includes(id)
  );

  const completedMissionsCount = claimedNestMissionIds.length;
  const earnedFreeSlots = Math.min(3, user.bonusNestSlots);
  const missionsProgressPercent = Math.min(100, Math.round((completedMissionsCount / 6) * 100));

  const visibleAchievements = showAllHighlights
    ? user.achievements
    : user.achievements.slice(0, 2);

  return (
    <div className="view-enter w-full space-y-4">
      {/* 2-Column Profile Layout: Main Column + Right Sidebar inside Me */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-[22px] items-start">
        {/* LEFT/MAIN COLUMN (Hero, Verified Links, Highlights, Posts) */}
        <div className="xl:col-span-7 space-y-4 min-w-0">
          {/* 1. HERO PROFILE CARD */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs">
            {/* Unique Profile Cover Photo Banner (Clickable on own profile to open Profile Cover Background modal) */}
            <div className="relative h-40 sm:h-48 w-full group">
              <div className="absolute inset-0 bg-slate-900 rounded-t-[15px] overflow-hidden">
                {!coverFailed && user.coverImage ? (
                  <img
                    src={user.coverImage}
                    alt={`${user.name} cover banner`}
                    referrerPolicy="no-referrer"
                    onError={() => setCoverFailed(true)}
                    className={`w-full h-full object-cover transition-transform duration-300 ${
                      isOwnProfile ? 'group-hover:scale-[1.02]' : ''
                    }`}
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-indigo-900 via-slate-900 to-rose-950" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-slate-950/30 pointer-events-none" />

                {isOwnProfile && (
                  <button
                    type="button"
                    onClick={() => setCoverBackgroundModalOpen(true)}
                    aria-label="Edit profile cover background"
                    className="absolute inset-0 w-full h-full cursor-pointer focus:outline-none group/cover"
                  >
                    <span className="absolute bottom-3 right-3 px-3 py-1.5 rounded-full bg-slate-950/60 group-hover/cover:bg-slate-950/80 backdrop-blur-xs text-[11px] font-semibold text-white inline-flex items-center gap-1.5 opacity-0 group-hover/cover:opacity-100 transition-opacity">
                      <Camera className="w-3.5 h-3.5" />
                      <span>Edit Cover</span>
                    </span>
                  </button>
                )}
              </div>

              {/* Top-left floating circular Back button on Peer Profiles (Image 6) */}
              {!isOwnProfile && (
                <button
                  type="button"
                  onClick={onBackToMyProfile}
                  aria-label="Back to My Profile"
                  title="Back to My Profile"
                  className="absolute top-3.5 left-3.5 z-10 w-9 h-9 rounded-full bg-slate-950/55 hover:bg-slate-950/75 backdrop-blur-xs text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
              )}

              {/* Top-right Share (+ Settings/More on own profile) floating buttons */}
              <div className="absolute top-3.5 right-3.5 z-30 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleCopy('profile_share', `${window.location.origin}/#profile-${user.handle}`)
                  }
                  aria-label="Share profile link"
                  title={copiedKey === 'profile_share' ? 'Link copied' : 'Share profile'}
                  className="w-9 h-9 rounded-full bg-slate-950/55 hover:bg-slate-950/75 backdrop-blur-xs text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  {copiedKey === 'profile_share' ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Share2 className="w-4 h-4" />
                  )}
                </button>

                {isOwnProfile && (
                  <div ref={moreMenuRef} className="relative">
                    <button
                      type="button"
                      onClick={() => setMoreMenuOpen((o) => !o)}
                      aria-label="Profile settings"
                      aria-expanded={moreMenuOpen}
                      className="w-9 h-9 rounded-full bg-slate-950/55 hover:bg-slate-950/75 backdrop-blur-xs text-white flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </button>

                    {moreMenuOpen && (
                      <div
                        role="menu"
                        aria-label="Profile settings menu"
                        className="absolute right-0 top-12 z-40 w-[252px] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/85 dark:border-slate-700/80 shadow-[0_14px_38px_rgba(15,23,42,0.14)] py-2.5 px-2"
                      >
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setActiveSettingsSheet('blocked');
                            setMoreMenuOpen(false);
                          }}
                          className="w-full px-3 py-2.5 rounded-xl text-left text-[13.5px] font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 flex items-center gap-3 transition-colors cursor-pointer"
                        >
                          <Ban
                            className="w-[17px] h-[17px] text-slate-500 dark:text-slate-400 shrink-0"
                            strokeWidth={1.85}
                          />
                          <span>Blocked &amp; Muted Users</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setActiveSettingsSheet('export');
                            setMoreMenuOpen(false);
                          }}
                          className="w-full px-3 py-2.5 rounded-xl text-left text-[13.5px] font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 flex items-center gap-3 transition-colors cursor-pointer"
                        >
                          <Download
                            className="w-[17px] h-[17px] text-slate-500 dark:text-slate-400 shrink-0"
                            strokeWidth={1.85}
                          />
                          <span>Export My Data &amp; Archive</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setActiveSettingsSheet('language');
                            setMoreMenuOpen(false);
                          }}
                          className="w-full px-3 py-2.5 rounded-xl text-left text-[13.5px] font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 flex items-center gap-3 transition-colors cursor-pointer"
                        >
                          <Globe
                            className="w-[17px] h-[17px] text-slate-500 dark:text-slate-400 shrink-0"
                            strokeWidth={1.85}
                          />
                          <span>Language &amp; Region</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setActiveSettingsSheet('accessibility');
                            setMoreMenuOpen(false);
                          }}
                          className="w-full px-3 py-2.5 rounded-xl text-left text-[13.5px] font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 flex items-center gap-3 transition-colors cursor-pointer"
                        >
                          <Eye
                            className="w-[17px] h-[17px] text-slate-500 dark:text-slate-400 shrink-0"
                            strokeWidth={1.85}
                          />
                          <span>Accessibility &amp; Display</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setSettingsModalOpen(true);
                            setMoreMenuOpen(false);
                          }}
                          className="w-full px-3 py-2.5 rounded-xl text-left text-[13.5px] font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 flex items-center gap-3 transition-colors cursor-pointer"
                        >
                          <Lock
                            className="w-[17px] h-[17px] text-slate-500 dark:text-slate-400 shrink-0"
                            strokeWidth={1.85}
                          />
                          <span>Session &amp; Device Security</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setActiveSettingsSheet('help');
                            setMoreMenuOpen(false);
                          }}
                          className="w-full px-3 py-2.5 rounded-xl text-left text-[13.5px] font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 flex items-center gap-3 transition-colors cursor-pointer"
                        >
                          <HelpCircle
                            className="w-[17px] h-[17px] text-slate-500 dark:text-slate-400 shrink-0"
                            strokeWidth={1.85}
                          />
                          <span>Help Center &amp; Support</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Profile Identity Content */}
            <div className="px-5 pb-5">
              {/* Overlapping Circular Avatar + Action Buttons Row */}
              <div className="flex items-end justify-between gap-3 -mt-12 relative z-10">
                <div className="relative shrink-0">
                  {isOwnProfile ? (
                    <button
                      type="button"
                      onClick={() => setPhotoFramesModalOpen(true)}
                      aria-label="Edit professional photo and frames"
                      title="Edit Photo & Frames"
                      className="relative block rounded-full group/avatar cursor-pointer focus:outline-none"
                    >
                      <FramedAvatar
                        name={user.name}
                        src={user.avatar}
                        frame={user.avatarFrame ?? 'none'}
                        size="lg"
                      />
                      <span className="absolute inset-0 rounded-full bg-slate-950/40 opacity-0 group-hover/avatar:opacity-100 transition-opacity flex items-center justify-center">
                        <Camera className="w-5 h-5 text-white" />
                      </span>
                    </button>
                  ) : (
                    <FramedAvatar
                      name={user.name}
                      src={user.avatar}
                      frame={user.avatarFrame ?? 'none'}
                      size="lg"
                    />
                  )}
                  <span
                    title={user.status === 'online' ? 'Online' : 'Just Away'}
                    className={`absolute bottom-1 right-1 w-4 h-4 rounded-full ring-2 ring-white dark:ring-slate-900 pointer-events-none ${
                      user.status === 'online' ? 'bg-emerald-500' : 'bg-orange-500'
                    }`}
                  />
                </div>

                {/* Action Buttons: Own Profile vs Peer Profile (Image 6: Follow, Message, QR) */}
                <div className="flex items-center gap-2.5 pt-14 flex-wrap justify-end">
                  {isOwnProfile ? (
                    <>
                      <button
                        type="button"
                        onClick={handleOpenEdit}
                        className="h-10 px-5 rounded-full border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-[13.5px] font-bold text-slate-900 dark:text-white shadow-[0_2px_8px_rgba(15,23,42,0.04)] inline-flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4 text-slate-600 dark:text-slate-300" strokeWidth={1.9} />
                        <span>Edit Profile</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setQrModalOpen(true)}
                        aria-label="Show QR profile code"
                        title="QR Profile Card"
                        className="w-10 h-10 rounded-full border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 shadow-[0_2px_8px_rgba(15,23,42,0.04)] flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          className="w-[18px] h-[18px]"
                          aria-hidden="true"
                        >
                          <rect x="3" y="3" width="7" height="7" rx="1.2" stroke="currentColor" strokeWidth="1.8" />
                          <rect x="5.5" y="5.5" width="2" height="2" rx="0.4" fill="currentColor" />
                          <rect x="14" y="3" width="7" height="7" rx="1.2" stroke="currentColor" strokeWidth="1.8" />
                          <rect x="16.5" y="5.5" width="2" height="2" rx="0.4" fill="currentColor" />
                          <rect x="3" y="14" width="7" height="7" rx="1.2" stroke="currentColor" strokeWidth="1.8" />
                          <rect x="5.5" y="16.5" width="2" height="2" rx="0.4" fill="currentColor" />
                          <rect x="14" y="14" width="2.4" height="2.4" rx="0.4" fill="currentColor" />
                          <rect x="18.6" y="14" width="2.4" height="2.4" rx="0.4" fill="currentColor" />
                          <rect x="14" y="18.6" width="2.4" height="2.4" rx="0.4" fill="currentColor" />
                          <rect x="18.6" y="18.6" width="2.4" height="2.4" rx="0.4" fill="currentColor" />
                          <rect x="16.3" y="16.3" width="2.4" height="2.4" rx="0.4" fill="currentColor" />
                        </svg>
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => onMessageUser(user.id)}
                        className="h-9 px-5 rounded-full bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-[0_4px_14px_rgba(124,58,237,0.28)] transition-colors cursor-pointer"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Message</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setQrModalOpen(true)}
                        aria-label="Show QR profile code"
                        className="w-10 h-10 rounded-full border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 shadow-[0_2px_8px_rgba(15,23,42,0.04)] flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          className="w-[18px] h-[18px]"
                          aria-hidden="true"
                        >
                          <rect x="3" y="3" width="7" height="7" rx="1.2" stroke="currentColor" strokeWidth="1.8" />
                          <rect x="5.5" y="5.5" width="2" height="2" rx="0.4" fill="currentColor" />
                          <rect x="14" y="3" width="7" height="7" rx="1.2" stroke="currentColor" strokeWidth="1.8" />
                          <rect x="16.5" y="5.5" width="2" height="2" rx="0.4" fill="currentColor" />
                          <rect x="3" y="14" width="7" height="7" rx="1.2" stroke="currentColor" strokeWidth="1.8" />
                          <rect x="5.5" y="16.5" width="2" height="2" rx="0.4" fill="currentColor" />
                          <rect x="14" y="14" width="2.4" height="2.4" rx="0.4" fill="currentColor" />
                          <rect x="18.6" y="14" width="2.4" height="2.4" rx="0.4" fill="currentColor" />
                          <rect x="14" y="18.6" width="2.4" height="2.4" rx="0.4" fill="currentColor" />
                          <rect x="18.6" y="18.6" width="2.4" height="2.4" rx="0.4" fill="currentColor" />
                          <rect x="16.3" y="16.3" width="2.4" height="2.4" rx="0.4" fill="currentColor" />
                        </svg>
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Name, Verified Checkmark, Status Pill & Bio */}
              <div className="mt-3.5 space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h1 className="text-2xl leading-none font-extrabold tracking-tight text-slate-900 dark:text-white">
                        {user.name}
                      </h1>
                      <VerifiedBadge tier={user.tier} color={user.verifiedColor} />
                    </div>
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                      {user.handle}
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 shrink-0">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        user.status === 'online' ? 'bg-emerald-500' : 'bg-orange-500'
                      }`}
                    />
                    <span>{user.status === 'online' ? 'Online' : 'Just Away'}</span>
                  </span>
                </div>

                <div className="pt-1">
                  <p className="text-[14px] font-bold text-slate-900 dark:text-white">
                    {user.role}
                  </p>
                  <p className="text-[13.5px] text-slate-600 dark:text-slate-300 leading-relaxed mt-1">
                    {user.bio}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400 pt-0.5">
                  <span className="inline-flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-slate-400" />
                    <span>{user.organization}</span>
                  </span>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                    |
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{user.location}</span>
                  </span>
                </div>
              </div>

              {/* 3-Column Summary Stat Box */}
              <div className="mt-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-[#FAFBFD]/60 dark:bg-slate-950/40 grid grid-cols-3 divide-x divide-slate-200/90 dark:divide-slate-800">
                <button
                  type="button"
                  onClick={() => setCommunitiesModalOpen(true)}
                  className="py-3.5 px-2 text-center hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer first:rounded-l-2xl"
                >
                  <div className="text-lg font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                    {communitiesDisplayCount}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Communities
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setConnectionsModalOpen(true)}
                  className="py-3.5 px-2 text-center hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                >
                  <div className="text-lg font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                    {user.connectionsCount.toLocaleString()}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Connections
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowAllHighlights(true);
                    window.requestAnimationFrame(() => {
                      highlightsSectionRef.current?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start',
                      });
                    });
                  }}
                  className="py-3.5 px-2 text-center hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer last:rounded-r-2xl"
                >
                  <div className="text-lg font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                    {user.achievements.length}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Achievements
                  </div>
                </button>
              </div>
            </div>
          </section>

          {/* 2. VERIFIED LINKS CARD (Realistic Official Brand Icons) */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Building2 className="w-[18px] h-[18px] text-slate-500 dark:text-slate-400" />
                <h2 className="text-[15px] font-bold text-slate-900 dark:text-white">
                  Verified Links
                </h2>
              </div>

              {isOwnProfile && (
                <button
                  type="button"
                  onClick={() => setEditingLinks(true)}
                  className="h-8 px-3.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
              )}
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {/* Work Email Row */}
              <div className="px-5 py-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <MiniBrandIcon platform="email" size="md" />
                  <div className="min-w-0">
                    <div className="text-xs text-slate-500 dark:text-slate-400">Work Email</div>
                    <div className="text-[13.5px] font-semibold text-slate-900 dark:text-white truncate">
                      {user.email}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopy('email', user.email)}
                    aria-label="Copy work email"
                    className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    {copiedKey === 'email' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <a
                    href={`mailto:${user.email}`}
                    aria-label="Send email"
                    className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* Verified Social & Engineering Links */}
              {user.verifiedLinks.map((link) => {
                const cleanUrl = link.url.replace(/^https?:\/\//i, '');
                return (
                  <div
                    key={link.id}
                    className="px-5 py-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <MiniBrandIcon platform={link.platform} size="md" />
                      <div className="min-w-0">
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {link.label}
                        </div>
                        <div className="text-[13.5px] font-semibold text-slate-900 dark:text-white truncate">
                          {cleanUrl}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleCopy(link.id, link.url)}
                        aria-label={`Copy ${link.label}`}
                        className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        {copiedKey === link.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${link.label}`}
                        className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 3. HIGHLIGHTS CARD */}
          <section
            ref={highlightsSectionRef}
            className="scroll-mt-20 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs"
          >
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Trophy className="w-[18px] h-[18px] text-slate-500 dark:text-slate-400" />
                <h2 className="text-[15px] font-bold text-slate-900 dark:text-white">Highlights</h2>
              </div>

              {isOwnProfile && (
                <button
                  type="button"
                  onClick={() => setEditingHighlights(true)}
                  className="h-8 px-3.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
              )}
            </div>

            {/* 3-Column Highlights Metric Strip */}
            <div className="py-4 px-5 grid grid-cols-3 divide-x divide-slate-200/80 dark:divide-slate-800 border-b border-slate-100 dark:border-slate-800">
              <div className="text-center px-2">
                <div className="text-base font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                  {user.highlightsSummary?.honor ?? '1st'}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Honor</div>
              </div>
              <div className="text-center px-2">
                <div className="text-base font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                  {user.highlightsSummary?.projectsCount ?? user.achievements.length + 11}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Projects &amp; Works
                </div>
              </div>
              <div className="text-center px-2">
                <div className="text-base font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                  {user.highlightsSummary?.contributor ?? 'Top 0.1%'}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Contributor</div>
              </div>
            </div>

            {/* Highlights Items */}
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {visibleAchievements.map((ach, idx) => (
                <button
                  key={ach.id}
                  type="button"
                  onClick={() => setSelectedHonor(ach)}
                  className="w-full px-5 py-4 space-y-1.5 text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <HighlightIcon
                        iconKey={resolveHighlightIconKey(ach, idx)}
                        className="w-[18px] h-[18px] text-slate-400 shrink-0 mt-0.5"
                      />
                      <div className="min-w-0">
                        <div className="text-[14px] font-bold text-slate-900 dark:text-white leading-snug">
                          {ach.title}
                        </div>
                        <div className="text-xs font-medium text-[#5B43F6] dark:text-[#818CF8] mt-0.5">
                          {ach.organization}
                        </div>
                      </div>
                    </div>
                    <span className="font-mono tabular-nums text-xs text-slate-400 dark:text-slate-500 shrink-0">
                      {ach.year}
                    </span>
                  </div>
                  <p className="text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed pl-7">
                    {ach.summary}
                  </p>
                </button>
              ))}
            </div>

            {user.achievements.length > 2 && (
              <button
                type="button"
                onClick={() => setShowAllHighlights((o) => !o)}
                className="w-full py-3 border-t border-slate-100 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50/70 dark:hover:bg-slate-800/40 inline-flex items-center justify-center gap-1 transition-colors cursor-pointer"
              >
                <span>{showAllHighlights ? 'Show less' : 'See more'}</span>
                {showAllHighlights ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            )}
          </section>

          {/* 4. POSTS SECTION */}
          <section className="space-y-3.5 pt-1">
            <div className="flex items-center justify-between gap-3 px-0.5">
              <div className="flex items-baseline gap-2">
                <h2 className="text-[16px] font-extrabold text-slate-900 dark:text-white">Posts</h2>
                <span className="font-mono tabular-nums text-xs font-semibold text-slate-400">
                  {mySeeds.length}
                </span>
              </div>

              <div className="flex items-center p-0.5 rounded-full bg-slate-200/70 dark:bg-slate-800">
                {(['recent', 'top'] as const).map((sortMode) => (
                  <button
                    key={sortMode}
                    type="button"
                    onClick={() => setPostsSort(sortMode)}
                    className={`px-3.5 py-1 rounded-full text-xs font-semibold capitalize transition-colors cursor-pointer ${
                      postsSort === sortMode
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {sortMode}
                  </button>
                ))}
              </div>
            </div>

            {mySeeds.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-2">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  No Seeds published yet
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Posts and reposts shared by {user.name} will appear here.
                </p>
                {isOwnProfile && (
                  <button
                    type="button"
                    onClick={onOpenSeeds}
                    className="mt-2 h-8 px-4 rounded-xl bg-[#4F39F6] hover:bg-[#432DD7] text-white text-xs font-semibold cursor-pointer"
                  >
                    Publish in Seeds
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {mySeeds.map((seed) => (
                  <SeedCard
                    key={seed.id}
                    seed={seed}
                    currentUserId={currentUserId}
                    currentUserName={currentUserName}
                    currentUserAvatar={currentUserAvatar ?? (isOwnProfile ? user.avatar : undefined)}
                    isFollowingAuthor={followedAuthorIds.includes(seed.authorId)}
                    onToggleFollow={onToggleFollowAuthor}
                    onReact={onReactSeed}
                    onToggleSave={onToggleSaveSeed}
                    onRepost={onRepostSeed}
                    onAddComment={onAddSeedComment}
                    onDeleteComment={onDeleteSeedComment}
                    onDeleteSeed={onDeleteSeed}
                    onOpenNest={onOpenNest}
                    onClickAuthorProfile={onOpenUserProfile}
                  />
                ))}
              </div>
            )}
          </section>
        </div>

        {/* INNER RIGHT SIDEBAR INSIDE ME (Insights, Earn Nests [Images 4 & 5], Communities & Expertise) */}
        <aside className="xl:col-span-5 xl:sticky xl:top-20 space-y-4 min-w-0">
          {/* Profile Insights Card */}
          {isOwnProfile && (
            <section
              onClick={() => setInsightsModalOpen(true)}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#633BF5]/45 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xs transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setInsightsModalOpen(true);
                  }}
                  className="flex items-center gap-2 text-left group cursor-pointer"
                >
                  <Eye className="w-[18px] h-[18px] text-slate-500 dark:text-slate-400 group-hover:text-[#633BF5]" />
                  <h2 className="text-[14.5px] font-bold text-slate-900 dark:text-white group-hover:text-[#633BF5] transition-colors">
                    Profile Insights
                  </h2>
                </button>

                <div
                  onClick={(e) => e.stopPropagation()}
                  className="flex items-center p-0.5 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700"
                >
                  {(['7d', '30d'] as const).map((range) => (
                    <button
                      key={range}
                      type="button"
                      onClick={() => setInsightsRange(range)}
                      className={`px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold transition-colors cursor-pointer ${
                        insightsRange === range
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {range}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                      {displayedViews.toLocaleString()}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 text-[11px] font-bold font-mono tabular-nums">
                      <TrendingUp className="w-3 h-3" />
                      <span>{displayedGrowth}</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-[11.5px] text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold">
                      <Zap className="w-3 h-3 text-[#5B43F6] dark:text-[#818CF8]" />
                      <span>{tierMultiplier}</span>
                    </span>
                    <span>views</span>
                  </div>
                </div>

                {/* Inline SVG Sparkline Chart */}
                <svg
                  viewBox="0 0 132 52"
                  className="w-32 h-12 shrink-0 overflow-visible"
                  aria-label="Profile views trend"
                >
                  <defs>
                    <linearGradient id="croniumSparkGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#5B43F6" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#5B43F6" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>
                  <path d={sparkAreaPath} fill="url(#croniumSparkGrad)" />
                  <path
                    d={sparkLinePath}
                    fill="none"
                    stroke="#5B43F6"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {sparkPoints.map((pt, idx) => (
                    <circle
                      key={pt.x}
                      cx={pt.x}
                      cy={pt.y}
                      r={idx === sparkPoints.length - 1 ? 3.8 : 2.5}
                      fill={idx === sparkPoints.length - 1 ? '#5B43F6' : '#FFFFFF'}
                      stroke="#5B43F6"
                      strokeWidth="2"
                    />
                  ))}
                </svg>
              </div>

              {/* Visitors & Boost Footer Row */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setInsightsModalOpen(true);
                  }}
                  className="flex items-center gap-2 text-left cursor-pointer group min-w-0"
                >
                  <div className="flex items-center -space-x-2 shrink-0">
                    {user.recentVisitors.slice(0, 3).map((v) => (
                      <Avatar
                        key={v.id}
                        name={v.name}
                        src={v.avatar}
                        size="xs"
                        shape="circle"
                        className="w-6 h-6 ring-2 ring-white dark:ring-slate-900"
                      />
                    ))}
                  </div>
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 group-hover:text-[#4F39F6] truncate">
                    +{user.recentVisitors.length + 14} peers viewed
                  </span>
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setInsightsModalOpen(true);
                  }}
                  className="text-xs font-semibold text-[#5B43F6] dark:text-[#818CF8] hover:underline inline-flex items-center gap-0.5 shrink-0 cursor-pointer"
                >
                  <span>Insights &amp; Boost</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {boostPanelOpen && (
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
                      <Crown className="w-3.5 h-3.5 text-[#4F39F6] dark:text-[#818CF8]" />
                      <span>Cronium Plan</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setBoostPanelOpen(false)}
                      className="text-[11px] text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                  <div className="space-y-2">
                    {(['free', 'plus', 'pro'] as const).map((tierId) => {
                      const plan = PLAN_DEFINITIONS[tierId];
                      const active = user.tier === tierId;
                      return (
                        <div
                          key={tierId}
                          className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 ${
                            active
                              ? 'border-[#4F39F6] bg-indigo-50/50 dark:bg-indigo-950/30'
                              : 'border-slate-200 dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-950'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-slate-900 dark:text-white">
                              {plan.name}{' '}
                              <span className="font-mono tabular-nums text-[#4F39F6] dark:text-[#818CF8]">
                                {plan.price}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">
                              {plan.nestsLimit} Nests · {plan.seedsMinutesLimit}m / 6h
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={active}
                            onClick={() => onSwitchPlan(tierId)}
                            className={`h-7 px-2.5 rounded-lg text-[11px] font-semibold shrink-0 transition-colors ${
                              active
                                ? 'bg-emerald-600/15 text-emerald-700 dark:text-emerald-400 cursor-default'
                                : 'bg-[#4F39F6] hover:bg-[#432DD7] text-white cursor-pointer'
                            }`}
                          >
                            {active ? 'Active' : 'Select'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* EARN NESTS CARD (Matches Images 4 & 5 Completely) */}
          {isOwnProfile && (
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
              {/* Earn Nests Header */}
              <button
                type="button"
                onClick={() => setEarnNestsOpen((o) => !o)}
                className="w-full px-5 py-4 flex items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors text-left cursor-pointer border-b border-slate-100 dark:border-slate-800"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Gift className="w-5 h-5 text-slate-500 dark:text-slate-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[15px] font-extrabold text-slate-900 dark:text-white">
                      Earn Nests
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
                      <span>Complete missions, unlock rewards</span>
                      <Sparkles className="w-3.5 h-3.5 text-[#6338F6] dark:text-[#818CF8]" />
                    </div>
                  </div>
                </div>
                {earnNestsOpen ? (
                  <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                )}
              </button>

              {earnNestsOpen && (
                <>
                  <div className="p-4 sm:p-5 space-y-4">
                    {/* 0/6 Missions Completed Summary Card (Image 4) */}
                    <div className="p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-950/60 flex items-center gap-3.5">
                      <MissionStarShieldIcon />

                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="text-[14px] font-extrabold text-slate-900 dark:text-white">
                          {completedMissionsCount} / 6 Missions Completed
                        </div>
                        <p className="text-[11.5px] text-slate-500 dark:text-slate-400 leading-snug">
                          Earn up to 3 free nest slots · Unlock Cronium for more!
                        </p>
                        <div className="h-2 w-full rounded-full bg-[#EDE9FE] dark:bg-slate-800 overflow-hidden mt-1.5">
                          <div
                            className="h-full rounded-full bg-[#6338F6] transition-all duration-300"
                            style={{ width: `${Math.max(4, missionsProgressPercent)}%` }}
                          />
                        </div>
                      </div>

                      <div className="px-3 py-2.5 rounded-2xl bg-[#F1F4FA] dark:bg-slate-800/80 text-center shrink-0 min-w-[74px]">
                        <Gift className="w-4 h-4 text-slate-500 dark:text-slate-400 mx-auto" />
                        <div className="text-sm font-extrabold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
                          +{earnedFreeSlots}
                        </div>
                        <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                          Max 3 Free
                        </div>
                      </div>
                    </div>

                    {/* STARTER MISSIONS GROUP (Image 4) */}
                    <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-950/40">
                      <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#6338F6]" />
                        <span className="text-xs font-bold text-[#6338F6] dark:text-[#818CF8]">
                          Starter Missions
                        </span>
                      </div>

                      <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {/* Mission 1: Complete Your Profile */}
                        <div className="p-4 space-y-3">
                          <div className="flex items-start gap-3">
                            <User className="w-[18px] h-[18px] text-slate-500 dark:text-slate-400 shrink-0 mt-0.5" />
                            <div className="min-w-0">
                              <div className="text-[13.5px] font-bold text-slate-900 dark:text-white">
                                Complete Your Profile
                              </div>
                              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-0.5">
                                Add a bio, Title, organization, 1 email, 2 social media links, and 1
                                achievement.
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-end gap-2">
                            <span className="h-8 px-3 rounded-full bg-[#F1F4FA] dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1 font-mono tabular-nums">
                              <Zap className="w-3.5 h-3.5 text-[#6338F6] fill-[#6338F6]" />
                              <span>+1</span>
                            </span>

                            {claimedNestMissionIds.includes('mission_complete_profile') ? (
                              <span className="h-8 px-4 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 text-xs font-bold inline-flex items-center gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Completed</span>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  profileCompleteReady
                                    ? onClaimNestMission('mission_complete_profile', 1)
                                    : handleOpenEdit()
                                }
                                className="h-8 px-4 rounded-full bg-[#6338F6] hover:bg-[#5228E4] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                              >
                                <span>{profileCompleteReady ? 'Start' : 'Start'}</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Mission 2: Publish a Technical Insight */}
                        <div className="p-4 space-y-3">
                          <div className="flex items-start gap-3">
                            <FileText className="w-[18px] h-[18px] text-slate-500 dark:text-slate-400 shrink-0 mt-0.5" />
                            <div className="min-w-0">
                              <div className="text-[13.5px] font-bold text-slate-900 dark:text-white">
                                Publish a Technical Insight
                              </div>
                              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-0.5">
                                Share an original post with an explanation and reference.
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-end gap-2">
                            <span className="h-8 px-3 rounded-full bg-[#F1F4FA] dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1 font-mono tabular-nums">
                              <Zap className="w-3.5 h-3.5 text-[#6338F6] fill-[#6338F6]" />
                              <span>+1</span>
                            </span>

                            {claimedNestMissionIds.includes('mission_technical_insight') ? (
                              <span className="h-8 px-4 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 text-xs font-bold inline-flex items-center gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Completed</span>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  publishedInsightReady
                                    ? onClaimNestMission('mission_technical_insight', 1)
                                    : onOpenSeeds()
                                }
                                className="h-8 px-4 rounded-full bg-[#6338F6] hover:bg-[#5228E4] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                              >
                                <span>Start</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* COMMUNITY MISSIONS GROUP (Image 4 & Image 5) */}
                    <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-950/40">
                      <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#6338F6]" />
                        <span className="text-xs font-bold text-[#6338F6] dark:text-[#818CF8]">
                          Community Missions
                        </span>
                      </div>

                      <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {/* Mission 3: Contribute to Peer Discussions */}
                        <div className="p-4 space-y-3">
                          <div className="flex items-start gap-3">
                            <MessageCircle className="w-[18px] h-[18px] text-slate-500 dark:text-slate-400 shrink-0 mt-0.5" />
                            <div className="min-w-0">
                              <div className="text-[13.5px] font-bold text-slate-900 dark:text-white">
                                Contribute to Peer Discussions
                              </div>
                              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-0.5">
                                Write 10 comments and replies across 5 discussions.
                              </p>
                              {userCommentCount > 0 && (
                                <div className="text-[11.5px] font-semibold text-[#6338F6] dark:text-[#818CF8] mt-1 font-mono tabular-nums">
                                  {Math.min(10, userCommentCount)}/10 comments written
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center justify-end gap-2">
                            <span className="h-8 px-3 rounded-full bg-[#F1F4FA] dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1 font-mono tabular-nums">
                              <Zap className="w-3.5 h-3.5 text-[#6338F6] fill-[#6338F6]" />
                              <span>+1</span>
                            </span>

                            {claimedNestMissionIds.includes('mission_peer_discussions') ? (
                              <span className="h-8 px-4 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 text-xs font-bold inline-flex items-center gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Completed</span>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  discussionsReady
                                    ? onClaimNestMission('mission_peer_discussions', 1)
                                    : onOpenSeeds()
                                }
                                className="h-8 px-4 rounded-full bg-[#6338F6] hover:bg-[#5228E4] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                              >
                                <span>{discussionsReady ? 'Claim' : 'Continue'}</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Mission 4: Build Meaningful Connections */}
                        <div className="p-4 space-y-3">
                          <div className="flex items-start gap-3">
                            <Handshake className="w-[18px] h-[18px] text-slate-500 dark:text-slate-400 shrink-0 mt-0.5" />
                            <div className="min-w-0">
                              <div className="text-[13.5px] font-bold text-slate-900 dark:text-white">
                                Build Meaningful Connections
                              </div>
                              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-0.5">
                                Message 5 members who share your interests.
                              </p>
                              <div className="text-[11.5px] font-semibold text-[#6338F6] dark:text-[#818CF8] mt-1 font-mono tabular-nums">
                                {Math.min(5, messagedPeersCount)}/5 members messaged
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-end gap-2">
                            <span className="h-8 px-3 rounded-full bg-[#F1F4FA] dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1 font-mono tabular-nums">
                              <Zap className="w-3.5 h-3.5 text-[#6338F6] fill-[#6338F6]" />
                              <span>+1</span>
                            </span>

                            {claimedNestMissionIds.includes('mission_meaningful_connections') ? (
                              <span className="h-8 px-4 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 text-xs font-bold inline-flex items-center gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Completed</span>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  connectionsReady
                                    ? onClaimNestMission('mission_meaningful_connections', 1)
                                    : onOpenNestsDirectory()
                                }
                                className="h-8 px-4 rounded-full bg-[#6338F6] hover:bg-[#5228E4] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                              >
                                <span>{connectionsReady ? 'Claim' : 'Continue'}</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* ADVANCED MISSIONS GROUP (Image 5) */}
                    <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-950/40">
                      <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#6338F6]" />
                        <span className="text-xs font-bold text-[#6338F6] dark:text-[#818CF8]">
                          Advanced Missions
                        </span>
                      </div>

                      <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {/* Mission 5: Weekly Architecture Challenge */}
                        <div className="p-4 space-y-3">
                          <div className="flex items-start gap-3">
                            <Trophy className="w-[18px] h-[18px] text-slate-500 dark:text-slate-400 shrink-0 mt-0.5" />
                            <div className="min-w-0">
                              <div className="text-[13.5px] font-bold text-slate-900 dark:text-white">
                                Weekly Architecture Challenge
                              </div>
                              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-0.5">
                                Submit a solution with your approach and reasoning.
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-end gap-2 flex-wrap">
                            <span className="h-8 px-3 rounded-full bg-[#F1F4FA] dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1 font-mono tabular-nums">
                              <Zap className="w-3.5 h-3.5 text-[#6338F6] fill-[#6338F6]" />
                              <span>+2</span>
                            </span>

                            {claimedNestMissionIds.includes('mission_arch_challenge') ? (
                              <span className="h-8 px-4 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 text-xs font-bold inline-flex items-center gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Completed</span>
                              </span>
                            ) : advancedUnlocked ? (
                              <button
                                type="button"
                                onClick={() => setWeeklyChallengeOpen(true)}
                                className="h-8 px-4 rounded-full bg-[#6338F6] hover:bg-[#5228E4] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                              >
                                <span>Submit Solution</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setWeeklyChallengeOpen(true)}
                                title="Preview and submit the Weekly Challenge"
                                className="h-8 px-3.5 rounded-full bg-[#F1F4FA] dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 text-[11.5px] font-medium text-slate-600 dark:text-slate-300 inline-flex items-center gap-1 cursor-pointer"
                              >
                                <span>Unlocks after completing above</span>
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Mission 6: Maintain Community Engagement */}
                        <div className="p-4 space-y-3">
                          <div className="flex items-start gap-3">
                            <CalendarCheck className="w-[18px] h-[18px] text-slate-500 dark:text-slate-400 shrink-0 mt-0.5" />
                            <div className="min-w-0">
                              <div className="text-[13.5px] font-bold text-slate-900 dark:text-white">
                                Maintain Community Engagement
                              </div>
                              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-0.5">
                                Make meaningful contributions on 3 separate days this week.
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-end gap-2 flex-wrap">
                            <span className="h-8 px-3 rounded-full bg-[#F1F4FA] dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1 font-mono tabular-nums">
                              <Zap className="w-3.5 h-3.5 text-[#6338F6] fill-[#6338F6]" />
                              <span>+1</span>
                            </span>

                            {claimedNestMissionIds.includes('mission_weekly_engagement') ? (
                              <span className="h-8 px-4 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 text-xs font-bold inline-flex items-center gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Completed</span>
                              </span>
                            ) : advancedUnlocked ? (
                              <button
                                type="button"
                                onClick={() => onClaimNestMission('mission_weekly_engagement', 1)}
                                className="h-8 px-4 rounded-full bg-[#6338F6] hover:bg-[#5228E4] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                              >
                                <span>Claim +1</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            ) : (
                              <span className="h-8 px-3.5 rounded-full bg-[#F1F4FA] dark:bg-slate-800 text-[11.5px] font-medium text-slate-500 dark:text-slate-400 inline-flex items-center">
                                Unlocks after completing above
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* BOTTOM GIFT PROMO CARD (Image 5) */}
                    <div className="p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-950/60 space-y-3">
                      <div className="flex items-start gap-3.5">
                        <GiftPromoIllustration />
                        <div className="min-w-0">
                          <div className="text-[14.5px] font-extrabold text-slate-900 dark:text-white leading-snug">
                            Complete missions. Unlock more possibilities.
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-1">
                            Grow your presence and access more communities!
                          </p>
                        </div>
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            setPlansModalTab('addons');
                            setPlansModalOpen(true);
                          }}
                          className="h-9 px-4 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-[#6338F6] text-xs font-bold text-slate-900 dark:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <span>View Rewards</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* See less Footer Bar (Image 5) */}
                  <button
                    type="button"
                    onClick={() => setEarnNestsOpen(false)}
                    className="w-full py-3 border-t border-slate-100 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50/70 dark:hover:bg-slate-800/40 inline-flex items-center justify-center gap-1 transition-colors cursor-pointer"
                  >
                    <span>See less</span>
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
            </section>
          )}

          {/* Mutual Friends & Core Expertise Sidebar Card (replaces Communities) */}
          <MutualFriendsCard
            profile={user}
            isOwnProfile={isOwnProfile}
            nests={nests}
            skills={user.skills}
            onOpenUserProfile={onOpenUserProfile}
          />
        </aside>
      </div>

      {/* Edit Profile Top-Anchored Modal (Screenshot 1) */}
      {editing &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Edit Profile"
            className="fixed inset-0 z-50 flex items-start justify-center pt-8 sm:pt-14 p-4 bg-slate-950/55 backdrop-blur-[2px] overflow-y-auto"
            onClick={() => setEditing(false)}
          >
            <form
              onSubmit={handleSaveProfile}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[460px] bg-white dark:bg-slate-900 border border-slate-200/85 dark:border-slate-800 rounded-[28px] shadow-2xl overflow-hidden view-enter"
            >
              <div className="w-10 h-1 rounded-full bg-slate-200 dark:bg-slate-700 mx-auto mt-2.5" />

              {/* Modal Header */}
              <div className="px-5 pt-3 pb-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  aria-label="Close Edit Profile"
                  className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div className="min-w-0">
                  <h2 className="text-[18px] font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
                    Edit Profile
                  </h2>
                  <p className="text-[12.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Updates apply immediately to your card
                  </p>
                </div>
              </div>

              {/* Form Fields */}
              <div className="p-5 space-y-4">
                <div>
                  <label
                    htmlFor="edit-profile-name"
                    className="block text-[12.5px] font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    Display Name
                  </label>
                  <input
                    id="edit-profile-name"
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder="Display Name"
                    className="w-full h-12 px-4 rounded-2xl bg-[#F7F9FC] dark:bg-slate-950 border border-slate-200/85 dark:border-slate-800 text-[14.5px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#6B33FA] focus:ring-2 focus:ring-[#6B33FA]/15 transition-all"
                  />
                </div>

                <div>
                  <label
                    htmlFor="edit-profile-role"
                    className="block text-[12.5px] font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    Role &amp; Focus
                  </label>
                  <input
                    id="edit-profile-role"
                    type="text"
                    value={editRole}
                    onChange={(e) => setEditRole(e.target.value)}
                    placeholder="Role & Focus"
                    className="w-full h-12 px-4 rounded-2xl bg-[#F7F9FC] dark:bg-slate-950 border border-slate-200/85 dark:border-slate-800 text-[14.5px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#6B33FA] focus:ring-2 focus:ring-[#6B33FA]/15 transition-all"
                  />
                </div>

                <div>
                  <label
                    htmlFor="edit-profile-bio"
                    className="block text-[12.5px] font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    Bio
                  </label>
                  <textarea
                    id="edit-profile-bio"
                    rows={3}
                    value={editBio}
                    onChange={(e) => setEditBio(e.target.value)}
                    placeholder="Share what you build and care about..."
                    className="w-full px-4 py-3 rounded-2xl bg-[#F7F9FC] dark:bg-slate-950 border border-slate-200/85 dark:border-slate-800 text-[14.5px] leading-relaxed text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#6B33FA] focus:ring-2 focus:ring-[#6B33FA]/15 resize-none transition-all"
                  />
                </div>

                <div>
                  <span className="block text-[12.5px] font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    Organization &amp; Location
                  </span>
                  <div className="space-y-2.5">
                    <div className="relative flex items-center">
                      <Landmark className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                      <input
                        type="text"
                        aria-label="Organization"
                        value={editOrg}
                        onChange={(e) => setEditOrg(e.target.value)}
                        placeholder="Organization"
                        className="w-full h-12 pl-10 pr-4 rounded-2xl bg-[#F7F9FC] dark:bg-slate-950 border border-slate-200/85 dark:border-slate-800 text-[14.5px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#6B33FA] focus:ring-2 focus:ring-[#6B33FA]/15 transition-all"
                      />
                    </div>
                    <div className="relative flex items-center">
                      <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                      <input
                        type="text"
                        aria-label="Location"
                        value={editLocation}
                        onChange={(e) => setEditLocation(e.target.value)}
                        placeholder="Location"
                        className="w-full h-12 pl-10 pr-4 rounded-2xl bg-[#F7F9FC] dark:bg-slate-950 border border-slate-200/85 dark:border-slate-800 text-[14.5px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#6B33FA] focus:ring-2 focus:ring-[#6B33FA]/15 transition-all"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="px-5 py-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="h-10 px-6 rounded-full bg-[#F1F5F9] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[13.5px] font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-10 px-7 rounded-full bg-[#6B33FA] hover:bg-[#5A24E8] text-white text-[13.5px] font-bold shadow-[0_6px_18px_rgba(107,51,250,0.30)] active:scale-[0.98] transition-all cursor-pointer"
                >
                  Save
                </button>
              </div>
            </form>
          </div>,
          document.body
        )}

      {/* QR Profile Card Top-Anchored Modal (Screenshot 2) */}
      {qrModalOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Profile QR card"
            className={`fixed inset-0 z-50 flex items-start justify-center pt-8 sm:pt-14 p-4 overflow-y-auto transition-colors ${
              qrMaxBrightness ? 'bg-white' : 'bg-slate-950/55 backdrop-blur-[2px]'
            }`}
            onClick={() => {
              setQrMaxBrightness(false);
              setQrModalOpen(false);
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-[420px] bg-white dark:bg-slate-900 border rounded-[30px] overflow-hidden view-enter transition-all ${
                qrMaxBrightness
                  ? 'border-slate-200 shadow-[0_24px_60px_rgba(15,23,42,0.14)] brightness-105'
                  : 'border-slate-200/85 dark:border-slate-800 shadow-2xl'
              }`}
            >
              <div className="w-10 h-1 rounded-full bg-slate-200 dark:bg-slate-700 mx-auto mt-2.5" />

              {/* Top Bar: Back + Max Brightness */}
              <div className="px-5 pt-2.5 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setQrMaxBrightness(false);
                    setQrModalOpen(false);
                  }}
                  aria-label="Close QR modal"
                  className="w-9 h-9 rounded-full bg-[#F4F6FA] hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setQrMaxBrightness((prev) => !prev)}
                  className={`h-8.5 px-3.5 rounded-full border text-[12px] font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                    qrMaxBrightness
                      ? 'border-slate-300 dark:border-slate-200 bg-white text-slate-900 shadow-sm'
                      : 'border-slate-200/90 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/75 dark:hover:bg-slate-700'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  <span>{qrMaxBrightness ? 'Max Brightness On' : 'Max Brightness'}</span>
                </button>
              </div>

              {/* Centered Profile Identity */}
              <div className="mt-1 flex flex-col items-center text-center px-5">
                <div className="relative">
                  <Avatar
                    name={user.name}
                    src={user.avatar}
                    size="lg"
                    shape="circle"
                    className="w-16 h-16 ring-2 ring-white dark:ring-slate-900 shadow-sm"
                  />
                  <span
                    className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full ring-2 ring-white dark:ring-slate-900 ${
                      user.status === 'online' ? 'bg-emerald-500' : 'bg-orange-400'
                    }`}
                  />
                </div>

                <div className="mt-3 flex items-center justify-center gap-1.5">
                  <h2 className="text-[21px] font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
                    {user.name}
                  </h2>
                  <span
                    title="Verified Cronium Identity"
                    className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#8D9DB5] text-white shrink-0"
                  >
                    <Check className="w-3 h-3" strokeWidth={3} />
                  </span>
                </div>

                <p className="text-[12.5px] text-slate-500 dark:text-slate-400 mt-0.5 truncate max-w-full">
                  {user.handle} · {user.role.split('&')[0].trim()}
                </p>
              </div>

              {/* Inner Bordered QR Container */}
              <div className="mx-5 mt-5 rounded-[26px] border border-slate-200/85 dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-950/60 p-4 space-y-4">
                {/* Connect & Verify | Direct Handshake Segmented Control */}
                <div className="p-1 rounded-full bg-[#EEF1F7] dark:bg-slate-800 grid grid-cols-2 gap-1">
                  <button
                    type="button"
                    onClick={() => setQrMode('connect')}
                    className={`h-9 rounded-full text-[12.5px] transition-all cursor-pointer ${
                      qrMode === 'connect'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-bold shadow-xs'
                        : 'text-slate-500 dark:text-slate-400 font-medium hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    Connect &amp; Verify
                  </button>
                  <button
                    type="button"
                    onClick={() => setQrMode('handshake')}
                    className={`h-9 rounded-full text-[12.5px] transition-all cursor-pointer ${
                      qrMode === 'handshake'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-bold shadow-xs'
                        : 'text-slate-500 dark:text-slate-400 font-medium hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    Direct Handshake
                  </button>
                </div>

                {/* Elevated White QR Box */}
                <div className="mx-auto w-full max-w-[272px] rounded-[24px] bg-white p-5 shadow-[0_12px_30px_rgba(15,23,42,0.07)]">
                  <ProfileQrMatrixSvg seed={`${user.handle}:${qrMode}:${user.id}`} />
                </div>
              </div>

              {/* Bottom Action Pills: Share Pass + Copy Link */}
              <div className="px-5 pt-5 pb-6 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      'qr_share',
                      `${window.location.origin}/#pass-${user.handle}-${qrMode}`
                    )
                  }
                  className="h-11 px-4 rounded-full bg-gradient-to-r from-[#7342FA] to-[#5B35F2] hover:brightness-105 text-white text-[13.5px] font-bold shadow-[0_8px_20px_rgba(107,51,250,0.28)] inline-flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer"
                >
                  {copiedKey === 'qr_share' ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Pass Shared</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      <span>Share Pass</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleCopy('qr_link', `${window.location.origin}/#profile-${user.handle}`)
                  }
                  className="h-11 px-4 rounded-full bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200/90 dark:border-slate-700 text-slate-900 dark:text-white text-[13.5px] font-bold inline-flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer"
                >
                  {copiedKey === 'qr_link' ? (
                    <>
                      <Check className="w-4 h-4 text-[#6B33FA]" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Link2 className="w-4 h-4 text-slate-600 dark:text-slate-300" />
                      <span>Copy Link</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Prototype Parity Profile Modals */}
      <CommunitiesModal
        open={communitiesModalOpen}
        onClose={() => setCommunitiesModalOpen(false)}
        profile={user}
        isOwnProfile={isOwnProfile}
        joinedNests={joinedNests}
        onOpenNest={onOpenNest}
        onOpenUpgrade={() => {
          setCommunitiesModalOpen(false);
          setReturnToInsights(false);
          setMembershipTierOpen(true);
        }}
        onToggleHideCommunities={() =>
          onUpdateProfile({ hideCommunitiesOnProfile: !user.hideCommunitiesOnProfile })
        }
        onToggleHideConnections={() =>
          onUpdateProfile({ hideConnectionsOnProfile: !user.hideConnectionsOnProfile })
        }
        onMessageUser={onMessageUser}
        onOpenUserProfile={onOpenUserProfile}
      />

      <ConnectionsModal
        open={connectionsModalOpen}
        onClose={() => setConnectionsModalOpen(false)}
        profile={user}
        joinedNests={joinedNests}
        isOwnProfile={isOwnProfile}
        onOpenNest={onOpenNest}
        onOpenUpgrade={() => {
          setConnectionsModalOpen(false);
          setReturnToInsights(false);
          setMembershipTierOpen(true);
        }}
        onToggleHideCommunities={() =>
          onUpdateProfile({ hideCommunitiesOnProfile: !user.hideCommunitiesOnProfile })
        }
        onToggleHideConnections={() =>
          onUpdateProfile({ hideConnectionsOnProfile: !user.hideConnectionsOnProfile })
        }
        followedAuthorIds={followedAuthorIds}
        onToggleFollow={onToggleFollowAuthor}
        onMessageUser={onMessageUser}
        onOpenUserProfile={onOpenUserProfile}
      />

      <HonorDetailModal
        achievement={selectedHonor}
        ownerName={user.name}
        onClose={() => setSelectedHonor(null)}
      />

      <SubscriptionAndPitchModal
        open={plansModalOpen}
        initialTab={plansModalTab}
        onClose={() => setPlansModalOpen(false)}
        user={user}
        onSwitchPlan={onSwitchPlan}
        onApplyAddOns={onApplyCustomAddOns}
      />

      <WeeklyChallengeModal
        open={weeklyChallengeOpen}
        onClose={() => setWeeklyChallengeOpen(false)}
        onSubmitSolution={() => onClaimNestMission('mission_arch_challenge', 2)}
      />

      <SettingsAndLockModal
        open={settingsModalOpen}
        onClose={() => setSettingsModalOpen(false)}
        user={user}
        darkMode={darkMode}
        onSetDarkMode={onSetDarkMode}
        onUpdateProfile={onUpdateProfile}
        onSimulatePushNotification={onSimulatePushNotification}
        onResetDefaults={onResetWorkspace}
      />

      <ProfileSettingsSheetsModal
        activeSheet={activeSettingsSheet}
        onClose={() => setActiveSettingsSheet(null)}
        user={user}
        nests={nests}
        seeds={seeds}
        darkMode={darkMode}
        onSetDarkMode={onSetDarkMode}
      />

      <ProfilePhotoFramesModal
        open={photoFramesModalOpen}
        onClose={() => setPhotoFramesModalOpen(false)}
        user={user}
        onSave={onUpdateProfile}
      />

      <ProfileCoverBackgroundModal
        open={coverBackgroundModalOpen}
        onClose={() => setCoverBackgroundModalOpen(false)}
        currentCover={user.coverImage}
        onSelectCover={(newCoverUrl) => {
          setCoverFailed(false);
          onUpdateProfile({ coverImage: newCoverUrl });
        }}
      />

      <ProfileInsightsModal
        open={insightsModalOpen}
        onClose={() => setInsightsModalOpen(false)}
        user={user}
        followedAuthorIds={followedAuthorIds}
        onToggleFollow={onToggleFollowAuthor}
        onOpenUserProfile={onOpenUserProfile}
        insightsUnlocked={insightsSubUnlocked}
        onOpenPlansModal={() => {
          setInsightsModalOpen(false);
          setReturnToInsights(true);
          setMembershipTierOpen(true);
        }}
      />

      <MembershipTierModal
        open={membershipTierOpen}
        onClose={() => {
          setMembershipTierOpen(false);
          setReturnToInsights(false);
        }}
        onBack={
          returnToInsights
            ? () => {
                setMembershipTierOpen(false);
                setReturnToInsights(false);
                setInsightsModalOpen(true);
              }
            : undefined
        }
        user={user}
        onSwitchPlan={onSwitchPlan}
        onApplyAddOns={onApplyCustomAddOns}
        onSubscriptionActivated={() => setInsightsSubUnlocked(true)}
      />

      <EditVerifiedLinksModal
        open={editingLinks}
        user={user}
        onClose={() => setEditingLinks(false)}
        onSave={onUpdateProfile}
      />

      <EditHighlightsModal
        open={editingHighlights}
        user={user}
        onClose={() => setEditingHighlights(false)}
        onSave={onUpdateProfile}
      />
    </div>
  );
}
