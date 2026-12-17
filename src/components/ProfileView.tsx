import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Bot,
  Building2,
  CalendarCheck,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Crown,
  Edit3,
  ExternalLink,
  Eye,
  FileText,
  Gift,
  Handshake,
  Layers,
  Link2,
  Loader2,
  MapPin,
  MessageCircle,
  MoreHorizontal,
  Plus,
  QrCode,
  Settings,
  Share2,
  Sparkles,
  Sun,
  Trash2,
  TrendingUp,
  Trophy,
  User,
  UserCheck,
  UserPlus,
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
  VerifiedLink,
} from '../types/cronium';
import { Avatar } from './Avatar';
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
import { SeedCard } from './SeedCard';

interface ProfileViewProps {
  profile: UserProfile;
  isOwnProfile: boolean;
  currentUserId: string;
  currentUserName: string;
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

function VerifiedBadge({ color }: { color: UserProfile['verifiedColor'] }) {
  const styles =
    color === 'emerald'
      ? 'bg-emerald-500 text-white'
      : color === 'amber'
        ? 'bg-amber-500 text-white'
        : 'bg-slate-400 dark:bg-slate-500 text-white';

  return (
    <span
      className={`w-5 h-5 rounded-full inline-flex items-center justify-center shrink-0 ${styles}`}
      title="Verified Cronium Profile"
    >
      <Check className="w-3 h-3 stroke-[3.2]" />
    </span>
  );
}

/** Realistic official-style brand SVG icons for Verified Links */
function PlatformIcon({ platform }: { platform: string }) {
  const lower = platform.toLowerCase();

  // Official-style Gmail multicolor M logo
  if (lower.includes('mail')) {
    return (
      <span className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700 shadow-2xs flex items-center justify-center shrink-0">
        <svg viewBox="0 0 48 48" className="w-6 h-6" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M6 15.5V36a3 3 0 0 0 3 3h5V22.4L6 15.5Z"
          />
          <path
            fill="#34A853"
            d="M42 15.5V36a3 3 0 0 1-3 3h-5V22.4l8-6.9Z"
          />
          <path
            fill="#FBBC05"
            d="M34 22.4V11.8l5.1-3.8A3.2 3.2 0 0 1 44 10.6v4.9l-10 6.9Z"
          />
          <path
            fill="#EA4335"
            d="M14 22.4V11.8L24 19.3l10-7.5v10.6L24 29.8 14 22.4Z"
          />
          <path
            fill="#C5221F"
            d="M4 10.6A3.2 3.2 0 0 1 8.9 8L14 11.8v10.6L4 15.5v-4.9Z"
          />
        </svg>
      </span>
    );
  }

  // Official-style LinkedIn blue badge with crisp "in" glyph
  if (lower.includes('linkedin')) {
    return (
      <span className="w-10 h-10 rounded-xl bg-[#0A66C2] shadow-2xs flex items-center justify-center shrink-0">
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="white" aria-hidden="true">
          <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.45 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.61V19.5H20.44V13.02Z" />
        </svg>
      </span>
    );
  }

  // Official-style GitHub dark tile with authentic Octocat silhouette
  if (lower.includes('github')) {
    return (
      <span className="w-10 h-10 rounded-xl bg-[#181717] dark:bg-[#0D1117] border border-slate-800 shadow-2xs flex items-center justify-center shrink-0">
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="white" aria-hidden="true">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
          />
        </svg>
      </span>
    );
  }

  // Detailed Website / Research Globe icon
  return (
    <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#EEF2FF] to-[#E0E7FF] dark:from-indigo-950 dark:to-slate-800 border border-indigo-200/80 dark:border-indigo-800/70 shadow-2xs flex items-center justify-center shrink-0">
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9.25" fill="#4F46E5" fillOpacity="0.14" stroke="#4F46E5" strokeWidth="1.7" />
        <ellipse cx="12" cy="12" rx="4.2" ry="9.25" stroke="#4F46E5" strokeWidth="1.5" />
        <path d="M3.3 9h17.4M3.3 15h17.4" stroke="#4F46E5" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </span>
  );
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

export function ProfileView({
  profile: user,
  isOwnProfile,
  currentUserId,
  currentUserName,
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
  const [editName, setEditName] = useState(user.name);
  const [editRole, setEditRole] = useState(user.role);
  const [editOrg, setEditOrg] = useState(user.organization);
  const [editLocation, setEditLocation] = useState(user.location);
  const [editEmail, setEditEmail] = useState(user.email);
  const [editBio, setEditBio] = useState(user.bio);

  const [insightsRange, setInsightsRange] = useState<'7d' | '30d'>('30d');
  const [visitorsOpen, setVisitorsOpen] = useState(true);
  const [boostPanelOpen, setBoostPanelOpen] = useState(false);
  const [earnNestsOpen, setEarnNestsOpen] = useState(false);
  const [editingLinks, setEditingLinks] = useState(false);
  const [editingHighlights, setEditingHighlights] = useState(false);
  const [showAllHighlights, setShowAllHighlights] = useState(false);
  const [postsSort, setPostsSort] = useState<'recent' | 'top'>('recent');
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [qrMaxBrightness, setQrMaxBrightness] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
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

  // AI Bio Synthesis
  const [synthesizingBio, setSynthesizingBio] = useState(false);
  const [bioError, setBioError] = useState<string | null>(null);

  // Add Link
  const [newLinkLabel, setNewLinkLabel] = useState('');
  const [newLinkUrl, setNewLinkUrl] = useState('');
  const [newLinkPlatform, setNewLinkPlatform] = useState('Website');

  // Add Achievement
  const [newAchTitle, setNewAchTitle] = useState('');
  const [newAchOrg, setNewAchOrg] = useState('');
  const [newAchYear, setNewAchYear] = useState('2026');
  const [newAchSummary, setNewAchSummary] = useState('');

  useEffect(() => {
    setCoverFailed(false);
    setEditing(false);
    setMoreMenuOpen(false);
  }, [user.id]);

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

  const isFollowingPeer = followedAuthorIds.includes(user.id);
  const tierMultiplier =
    user.tier === 'pro' ? 'Pro 3x' : user.tier === 'plus' ? 'Plus 2x' : 'Standard 1x';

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
    setEditEmail(user.email);
    setEditBio(user.bio);
    setEditing((prev) => !prev);
  };

  const handleImageFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'avatar' | 'coverImage'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateProfile({ [field]: reader.result });
        if (field === 'coverImage') setCoverFailed(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      name: editName.trim() || user.name,
      role: editRole.trim() || user.role,
      organization: editOrg.trim() || user.organization,
      location: editLocation.trim() || user.location,
      email: editEmail.trim() || user.email,
      bio: editBio.trim() || user.bio,
    });
    setEditing(false);
  };

  const handleSynthesizeBio = async () => {
    setSynthesizingBio(true);
    setBioError(null);
    try {
      const res = await fetch('/api/rust/polish-bio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: user.name,
          role: user.role,
          organization: user.organization,
          currentBio: editBio || user.bio,
          achievements: user.achievements.map((a) => `${a.title} (${a.organization})`),
          skills: user.skills,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not polish bio.');
      }
      if (data.bio) {
        onUpdateProfile({ bio: data.bio });
        setEditBio(data.bio);
      }
    } catch (err: unknown) {
      setBioError(err instanceof Error ? err.message : 'Unable to reach Rust.');
    } finally {
      setSynthesizingBio(false);
    }
  };

  const handleAddLink = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newLinkLabel.trim();
    const rawUrl = newLinkUrl.trim();
    if (!label || !rawUrl) return;
    const normalizedUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
    const created: VerifiedLink = {
      id: `link_${Date.now()}`,
      label,
      url: normalizedUrl,
      platform: newLinkPlatform,
    };
    onUpdateProfile({ verifiedLinks: [...user.verifiedLinks, created] });
    setNewLinkLabel('');
    setNewLinkUrl('');
  };

  const handleRemoveLink = (id: string) => {
    onUpdateProfile({
      verifiedLinks: user.verifiedLinks.filter((l) => l.id !== id),
    });
  };

  const handleAddAchievement = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newAchTitle.trim();
    if (!title) return;
    const created: ProfileAchievement = {
      id: `ach_${Date.now()}`,
      title,
      organization: newAchOrg.trim() || user.organization,
      year: newAchYear.trim() || '2026',
      summary: newAchSummary.trim() || 'Verified milestone published on Cronium Executive Profile.',
    };
    onUpdateProfile({ achievements: [created, ...user.achievements] });
    setNewAchTitle('');
    setNewAchOrg('');
    setNewAchSummary('');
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
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* LEFT/MAIN COLUMN (Hero, Verified Links, Highlights, Posts) */}
        <div className="xl:col-span-7 space-y-4 min-w-0">
          {/* 1. HERO PROFILE CARD (Unique Cover + Image 6 Peer Layout) */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
            {/* Unique Profile Cover Photo Banner (Clickable on own profile to open Profile Cover Background modal) */}
            <div className="relative h-40 sm:h-48 w-full bg-slate-900 overflow-hidden group">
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

              {/* Top-right Share (+ More on own profile) floating buttons */}
              <div className="absolute top-3.5 right-3.5 z-10 flex items-center gap-2">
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
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setMoreMenuOpen((o) => !o)}
                      aria-label="Profile options"
                      className="w-9 h-9 rounded-full bg-slate-950/55 hover:bg-slate-950/75 backdrop-blur-xs text-white flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </button>

                    {moreMenuOpen && (
                      <div className="absolute right-0 top-11 z-20 w-56 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-lg py-1.5 text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            setSettingsModalOpen(true);
                            setMoreMenuOpen(false);
                          }}
                          className="w-full px-3.5 py-2 text-left text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold flex items-center gap-2 cursor-pointer"
                        >
                          <Settings className="w-3.5 h-3.5 text-slate-400" />
                          <span>Settings &amp; Security</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setQrModalOpen(true);
                            setMoreMenuOpen(false);
                          }}
                          className="w-full px-3.5 py-2 text-left text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium cursor-pointer"
                        >
                          Show QR Profile Card
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setPlansModalTab('pitch');
                            setPlansModalOpen(true);
                            setMoreMenuOpen(false);
                          }}
                          className="w-full px-3.5 py-2 text-left text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium cursor-pointer"
                        >
                          AI Verified Pitch Generator
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateProfile({
                              hideCommunitiesOnProfile: !user.hideCommunitiesOnProfile,
                            });
                            setMoreMenuOpen(false);
                          }}
                          className="w-full px-3.5 py-2 text-left text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium cursor-pointer"
                        >
                          {user.hideCommunitiesOnProfile
                            ? 'Show Communities on Profile'
                            : 'Hide Communities on Profile'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setPlansModalTab('plans');
                            setPlansModalOpen(true);
                            setMoreMenuOpen(false);
                          }}
                          className="w-full px-3.5 py-2 text-left text-[#4F39F6] dark:text-[#818CF8] hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold cursor-pointer"
                        >
                          Manage Plans &amp; Add-Ons ({user.tier.toUpperCase()})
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
                <div className="flex items-center gap-2 pt-14 flex-wrap justify-end">
                  {isOwnProfile ? (
                    <>
                      <button
                        type="button"
                        onClick={handleOpenEdit}
                        className="h-9 px-4 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>{editing ? 'Close Editor' : 'Edit Profile'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setQrModalOpen(true)}
                        aria-label="Show QR profile code"
                        title="QR Profile Card"
                        className="w-9 h-9 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <QrCode className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => onToggleFollowAuthor(user.id, user.name)}
                        className={`h-9 px-4 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                          isFollowingPeer
                            ? 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700'
                            : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white hover:border-[#5B43F6]'
                        }`}
                      >
                        {isFollowingPeer ? (
                          <>
                            <UserCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                            <span>Following</span>
                          </>
                        ) : (
                          <>
                            <UserPlus className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                            <span>Follow</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => onMessageUser(user.id)}
                        className="h-9 px-4 rounded-full bg-[#6338F6] hover:bg-[#5228E4] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Message</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setQrModalOpen(true)}
                        aria-label="Show QR profile code"
                        className="w-9 h-9 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <QrCode className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Name, Verified Checkmark, Status Pill & Bio */}
              {!editing ? (
                <div className="mt-3.5 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                          {user.name}
                        </h1>
                        <VerifiedBadge color={user.verifiedColor} />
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
              ) : (
                <form onSubmit={handleSaveProfile} className="mt-4 space-y-3">
                  {/* Profile & Cover Photo Uploaders */}
                  <div className="flex flex-wrap items-center gap-2 pb-1">
                    <label className="h-8 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer">
                      <Camera className="w-3.5 h-3.5 text-[#4F39F6] dark:text-[#818CF8]" />
                      <span>Upload Avatar</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageFileUpload(e, 'avatar')}
                        className="hidden"
                      />
                    </label>
                    <label className="h-8 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer">
                      <Camera className="w-3.5 h-3.5 text-[#4F39F6] dark:text-[#818CF8]" />
                      <span>Upload Cover Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageFileUpload(e, 'coverImage')}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      placeholder="Full Name"
                      className="h-9 px-3 rounded-xl bg-[#FAFBFD] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
                    />
                    <input
                      type="text"
                      value={editRole}
                      onChange={(e) => setEditRole(e.target.value)}
                      placeholder="Headline / Role"
                      className="h-9 px-3 rounded-xl bg-[#FAFBFD] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
                    />
                    <input
                      type="text"
                      value={editOrg}
                      onChange={(e) => setEditOrg(e.target.value)}
                      placeholder="Organization"
                      className="h-9 px-3 rounded-xl bg-[#FAFBFD] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
                    />
                    <input
                      type="text"
                      value={editLocation}
                      onChange={(e) => setEditLocation(e.target.value)}
                      placeholder="Location"
                      className="h-9 px-3 rounded-xl bg-[#FAFBFD] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
                    />
                    <input
                      type="email"
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
                      placeholder="Work Email"
                      className="sm:col-span-2 h-9 px-3 rounded-xl bg-[#FAFBFD] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                  <textarea
                    rows={3}
                    value={editBio}
                    onChange={(e) => setEditBio(e.target.value)}
                    placeholder="Executive bio..."
                    className="w-full p-3 rounded-xl bg-[#FAFBFD] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white resize-none"
                  />
                  {bioError && <p className="text-xs text-red-600 dark:text-red-400">{bioError}</p>}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={handleSynthesizeBio}
                      disabled={synthesizingBio}
                      className="h-8 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {synthesizingBio ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-[#4F39F6]" />
                      ) : (
                        <Bot className="w-3.5 h-3.5 text-[#4F39F6] dark:text-[#818CF8]" />
                      )}
                      <span>Polish Bio with Rust</span>
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditing(false)}
                        className="h-8 px-3 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="h-8 px-4 rounded-xl bg-[#4F39F6] hover:bg-[#432DD7] text-white text-xs font-semibold cursor-pointer"
                      >
                        Save Changes
                      </button>
                    </div>
                  </div>
                </form>
              )}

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
                  onClick={() => setShowAllHighlights(true)}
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
                  onClick={() => setEditingLinks((prev) => !prev)}
                  className="h-8 px-3.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{editingLinks ? 'Done' : 'Edit'}</span>
                </button>
              )}
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {/* Work Email Row */}
              <div className="px-5 py-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <PlatformIcon platform="email" />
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
                      <PlatformIcon platform={link.platform} />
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
                      {isOwnProfile && editingLinks && (
                        <button
                          type="button"
                          onClick={() => handleRemoveLink(link.id)}
                          aria-label={`Remove ${link.label}`}
                          className="w-8 h-8 rounded-full border border-red-200 dark:border-red-900/60 flex items-center justify-center text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Inline Add Verified Link Form */}
            {isOwnProfile && editingLinks && (
              <form
                onSubmit={handleAddLink}
                className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-950/60 flex flex-wrap items-center gap-2"
              >
                <select
                  value={newLinkPlatform}
                  onChange={(e) => setNewLinkPlatform(e.target.value)}
                  className="h-8 px-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200"
                >
                  <option value="LinkedIn">LinkedIn</option>
                  <option value="GitHub">GitHub</option>
                  <option value="Website">Website</option>
                </select>
                <input
                  type="text"
                  value={newLinkLabel}
                  onChange={(e) => setNewLinkLabel(e.target.value)}
                  placeholder="Label (e.g. Personal Website)"
                  className="h-8 px-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white flex-1 min-w-[120px]"
                />
                <input
                  type="text"
                  value={newLinkUrl}
                  onChange={(e) => setNewLinkUrl(e.target.value)}
                  placeholder="https://..."
                  className="h-8 px-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white flex-1 min-w-[140px]"
                />
                <button
                  type="submit"
                  disabled={!newLinkLabel.trim() || !newLinkUrl.trim()}
                  className="h-8 px-3 rounded-lg bg-[#4F39F6] hover:bg-[#432DD7] disabled:opacity-45 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </form>
            )}
          </section>

          {/* 3. HIGHLIGHTS CARD */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Trophy className="w-[18px] h-[18px] text-slate-500 dark:text-slate-400" />
                <h2 className="text-[15px] font-bold text-slate-900 dark:text-white">Highlights</h2>
              </div>

              {isOwnProfile && (
                <button
                  type="button"
                  onClick={() => setEditingHighlights((prev) => !prev)}
                  className="h-8 px-3.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{editingHighlights ? 'Done' : 'Edit'}</span>
                </button>
              )}
            </div>

            {/* 3-Column Highlights Metric Strip */}
            <div className="py-4 px-5 grid grid-cols-3 divide-x divide-slate-200/80 dark:divide-slate-800 border-b border-slate-100 dark:border-slate-800">
              <div className="text-center px-2">
                <div className="text-base font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                  1st
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Honor</div>
              </div>
              <div className="text-center px-2">
                <div className="text-base font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                  {user.achievements.length + 11}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Projects &amp; Works
                </div>
              </div>
              <div className="text-center px-2">
                <div className="text-base font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                  Top 0.1%
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Contributor</div>
              </div>
            </div>

            {/* Inline Add Highlight Form */}
            {isOwnProfile && editingHighlights && (
              <form
                onSubmit={handleAddAchievement}
                className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-950/60 space-y-2.5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={newAchTitle}
                    onChange={(e) => setNewAchTitle(e.target.value)}
                    placeholder="Award or milestone title"
                    className="sm:col-span-2 h-8 px-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    value={newAchYear}
                    onChange={(e) => setNewAchYear(e.target.value)}
                    placeholder="Year"
                    className="h-8 px-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                  />
                </div>
                <input
                  type="text"
                  value={newAchOrg}
                  onChange={(e) => setNewAchOrg(e.target.value)}
                  placeholder="Organization & focus area"
                  className="w-full h-8 px-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                />
                <textarea
                  rows={2}
                  value={newAchSummary}
                  onChange={(e) => setNewAchSummary(e.target.value)}
                  placeholder="Short summary..."
                  className="w-full p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white resize-none"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={!newAchTitle.trim()}
                    className="h-8 px-3.5 rounded-lg bg-[#4F39F6] hover:bg-[#432DD7] disabled:opacity-45 text-white text-xs font-semibold cursor-pointer"
                  >
                    Add Highlight
                  </button>
                </div>
              </form>
            )}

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
                      {idx % 2 === 0 ? (
                        <Award className="w-[18px] h-[18px] text-slate-400 shrink-0 mt-0.5" />
                      ) : (
                        <Sparkles className="w-[18px] h-[18px] text-slate-400 shrink-0 mt-0.5" />
                      )}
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
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Eye className="w-[18px] h-[18px] text-slate-500 dark:text-slate-400" />
                  <h2 className="text-[14.5px] font-bold text-slate-900 dark:text-white">
                    Profile Insights
                  </h2>
                </div>

                <div className="flex items-center p-0.5 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700">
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
                  onClick={() => setVisitorsOpen((o) => !o)}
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
                    +{user.recentVisitors.length + 10} peers viewed
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPlansModalTab('plans');
                    setPlansModalOpen(true);
                  }}
                  className="text-xs font-semibold text-[#5B43F6] dark:text-[#818CF8] hover:underline inline-flex items-center gap-0.5 shrink-0 cursor-pointer"
                >
                  <span>Insights &amp; Boost</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {visitorsOpen && user.recentVisitors.length > 0 && (
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    Recent Visitors
                  </div>
                  <div className="space-y-1.5">
                    {user.recentVisitors.map((v) => {
                      const visitorProfileId = v.name.includes('Elena')
                        ? 'u_elena'
                        : v.name.includes('Hiroshi')
                          ? 'u_hiroshi'
                          : v.name.includes('Benoit')
                            ? 'u_benoit'
                            : v.name.includes('Chloe')
                              ? 'u_chloe'
                              : null;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => visitorProfileId && onOpenUserProfile(visitorProfileId)}
                          className={`w-full p-2 rounded-xl bg-[#FAFBFD] dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 flex items-center gap-2.5 text-left transition-colors ${
                            visitorProfileId
                              ? 'hover:border-[#4F39F6] cursor-pointer'
                              : 'cursor-default'
                          }`}
                        >
                          <Avatar name={v.name} src={v.avatar} size="sm" shape="circle" />
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                              {v.name}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              {v.role} · {v.visitedAt}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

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

          {/* Communities & Core Expertise Sidebar Card */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xs">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[14px] font-bold text-slate-900 dark:text-white inline-flex items-center gap-2">
                  <Layers className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                  <span>Communities</span>
                </span>
                <span className="font-mono tabular-nums text-xs text-slate-400">
                  {communitiesDisplayCount}
                </span>
              </div>

              {!isOwnProfile && user.hideCommunitiesOnProfile ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Communities are kept private on this profile.
                </p>
              ) : joinedNests.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  No active communities listed yet.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {joinedNests.map((nest) => (
                    <button
                      key={nest.id}
                      type="button"
                      onClick={() => onOpenNest(nest.id)}
                      className="w-full p-2 rounded-xl bg-[#FAFBFD] dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 hover:border-[#4F39F6] flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-7 h-7 rounded-lg text-[10px] font-bold text-white flex items-center justify-center shrink-0"
                          style={{ backgroundColor: nest.accentHex }}
                        >
                          {nest.name
                            .split(' ')
                            .slice(0, 2)
                            .map((w) => w[0])
                            .join('')}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-xs font-bold text-slate-900 dark:text-white truncate">
                            {nest.name}
                          </span>
                          <span className="block text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {nest.category}
                          </span>
                        </span>
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {user.skills.length > 0 && (
              <div className="pt-3.5 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  Core Expertise
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300 flex flex-wrap items-center gap-x-2 gap-y-1 leading-relaxed">
                  {user.skills.map((skill, idx) => (
                    <span key={skill} className="inline-flex items-center gap-2">
                      <span>{skill}</span>
                      {idx < user.skills.length - 1 && (
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                          ·
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>
        </aside>
      </div>

      {/* QR Profile Card Modal with Max Brightness Toggle */}
      {qrModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Profile QR card"
          className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-colors ${
            qrMaxBrightness ? 'bg-white' : 'bg-slate-950/60 backdrop-blur-xs'
          }`}
          onClick={() => {
            setQrMaxBrightness(false);
            setQrModalOpen(false);
          }}
        >
          <div
            className="w-full max-w-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 text-center shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                Cronium Profile Pass
              </span>
              <button
                type="button"
                onClick={() => {
                  setQrMaxBrightness(false);
                  setQrModalOpen(false);
                }}
                aria-label="Close QR modal"
                className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col items-center gap-2">
              <Avatar name={user.name} src={user.avatar} size="md" shape="circle" />
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">{user.name}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{user.handle}</div>
              </div>
            </div>

            <div className="mx-auto w-44 h-44 p-3.5 rounded-2xl bg-white border-2 border-slate-200 flex items-center justify-center shadow-xs">
              <QrCode className="w-36 h-36 text-slate-900" strokeWidth={1.5} />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setQrMaxBrightness((prev) => !prev)}
                className={`h-9 px-3 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                  qrMaxBrightness
                    ? 'border-amber-400 bg-amber-50 text-amber-800'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>{qrMaxBrightness ? 'Normal' : 'Max Brightness'}</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  handleCopy('qr_link', `${window.location.origin}/#profile-${user.handle}`)
                }
                className="h-9 px-3 rounded-xl bg-[#4F39F6] hover:bg-[#432DD7] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {copiedKey === 'qr_link' ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Link2 className="w-3.5 h-3.5" />
                    <span>Share Pass</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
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
          setPlansModalTab('plans');
          setPlansModalOpen(true);
        }}
      />

      <ConnectionsModal
        open={connectionsModalOpen}
        onClose={() => setConnectionsModalOpen(false)}
        profile={user}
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
    </div>
  );
}
