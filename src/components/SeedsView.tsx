import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Bot,
  Camera,
  CheckCircle2,
  Clock,
  FileText,
  Image as ImageIcon,
  ImagePlus,
  Loader2,
  Play,
  Search,
  Send,
  Sparkles,
  Video,
  X,
} from 'lucide-react';
import { SEED_MEDIA_PRESETS } from '../data/croniumData';
import type {
  Nest,
  ReactionType,
  SeedAudience,
  SeedPost,
  UserProfile,
} from '../types/cronium';
import { Avatar } from './Avatar';
import { SeedCard } from './SeedCard';

interface SeedsMilestoneTracker {
  dailyCheckInDone: boolean;
  reactedSeedIds: string[];
  savedOrSharedIds: string[];
  followedCount: number;
  claimedIds: string[];
}

interface SeedsViewProps {
  seeds: SeedPost[];
  nests: Nest[];
  user: UserProfile;
  followedAuthorIds: string[];
  searchQuery: string;
  highlightedSeedId?: string | null;
  milestoneTracker: SeedsMilestoneTracker;
  onDailyCheckIn: () => void;
  onClaimSeedsBonus: (milestoneId: string, minutes: number) => void;
  onToggleFollowAuthor: (authorId: string, authorName: string) => void;
  onReactSeed: (seedId: string, reaction: ReactionType) => void;
  onToggleSaveSeed: (seedId: string) => void;
  onRepostSeed: (seedId: string, commentary?: string) => void;
  onAddSeedComment: (seedId: string, content: string) => void;
  onDeleteSeedComment?: (seedId: string, commentId: string) => void;
  onDeleteSeed?: (seedId: string) => void;
  onPublishSeed: (payload: {
    nestId: string;
    content: string;
    tags: string[];
    audience: SeedAudience;
    mediaImage: string;
    mediaCaption: string;
    mediaType?: 'image' | 'video';
    mediaDuration?: string;
  }) => void;
  onOpenNest: (nestId: string) => void;
  onOpenUserProfile: (profileId: string) => void;
}

type FeedFilterTab = 'for-you' | 'following' | 'joined' | 'saved';
type ComposerMode = 'post' | 'photo' | 'video' | 'story';

export function SeedsView({
  seeds,
  nests,
  user,
  followedAuthorIds,
  searchQuery,
  highlightedSeedId,
  milestoneTracker,
  onDailyCheckIn,
  onClaimSeedsBonus,
  onToggleFollowAuthor,
  onReactSeed,
  onToggleSaveSeed,
  onRepostSeed,
  onAddSeedComment,
  onDeleteSeedComment,
  onDeleteSeed,
  onPublishSeed,
  onOpenNest,
  onOpenUserProfile,
}: SeedsViewProps) {
  const [filterTab, setFilterTab] = useState<FeedFilterTab>('for-you');
  const [selectedNestFilter, setSelectedNestFilter] = useState<string>('all');
  const [selectedTagFilter, setSelectedTagFilter] = useState<string | null>(null);
  const [localSearch, setLocalSearch] = useState('');
  const [searchToolsOpen, setSearchToolsOpen] = useState(false);

  // Expandable Composer Modal / Drawer triggered from compact Image 4 bar
  const [composerOpen, setComposerOpen] = useState(false);
  const [composerMode, setComposerMode] = useState<ComposerMode>('post');
  const [composerContent, setComposerContent] = useState('');
  const [composerNestId, setComposerNestId] = useState<string>(
    nests.find((n) => n.joined)?.id ?? nests[0]?.id ?? ''
  );
  const [composerAudience, setComposerAudience] = useState<SeedAudience>('anyone');
  const [composerTags, setComposerTags] = useState('');
  const [selectedPresetIdx, setSelectedPresetIdx] = useState<number>(0);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  const [mediaCaption, setMediaCaption] = useState('');
  const [draftingWithRust, setDraftingWithRust] = useState(false);
  const [draftError, setDraftError] = useState<string | null>(null);

  // Earn Seeds Time milestones & Sponsored Ad reward countdown
  const [earnPanelOpen, setEarnPanelOpen] = useState(false);
  const [adSecondsLeft, setAdSecondsLeft] = useState<number | null>(null);
  const [adRewardClaimed, setAdRewardClaimed] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (adSecondsLeft === null) return;
    if (adSecondsLeft <= 0) {
      setAdSecondsLeft(null);
      if (!adRewardClaimed) {
        setAdRewardClaimed(true);
        onClaimSeedsBonus('sponsored_partner_ad', 10);
      }
      return;
    }
    const timer = window.setTimeout(() => {
      setAdSecondsLeft((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [adSecondsLeft, adRewardClaimed, onClaimSeedsBonus]);

  const totalCycleLimit = user.seedsMinutesLimit + user.bonusSeedsMinutes;
  const remainingMinutes = Math.max(0, totalCycleLimit - user.seedsMinutesUsed);

  const joinedNestIds = useMemo(
    () => new Set(nests.filter((n) => n.joined).map((n) => n.id)),
    [nests]
  );

  const combinedQuery = (localSearch.trim() || searchQuery.trim()).toLowerCase();

  const filteredSeeds = useMemo(() => {
    return seeds.filter((seed) => {
      if (filterTab === 'following') {
        if (seed.authorId !== user.id && !followedAuthorIds.includes(seed.authorId)) {
          return false;
        }
      }
      if (filterTab === 'joined' && !joinedNestIds.has(seed.nestId)) return false;
      if (filterTab === 'saved' && !seed.saved) return false;
      if (selectedNestFilter !== 'all' && seed.nestId !== selectedNestFilter) return false;
      if (
        selectedTagFilter &&
        !seed.tags.some((t) => t.toLowerCase() === selectedTagFilter.toLowerCase())
      ) {
        return false;
      }
      if (!combinedQuery) return true;
      return (
        seed.content.toLowerCase().includes(combinedQuery) ||
        seed.authorName.toLowerCase().includes(combinedQuery) ||
        seed.nestName.toLowerCase().includes(combinedQuery) ||
        seed.tags.some((t) => t.toLowerCase().includes(combinedQuery))
      );
    });
  }, [
    seeds,
    filterTab,
    selectedNestFilter,
    selectedTagFilter,
    joinedNestIds,
    followedAuthorIds,
    user.id,
    combinedQuery,
  ]);

  const openComposerInMode = (mode: ComposerMode) => {
    setComposerMode(mode);
    setComposerOpen(true);
  };

  const handleFileAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedImageUrl(reader.result);
        if (!mediaCaption.trim()) {
          setMediaCaption(file.name.replace(/\.[^.]+$/, ''));
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = composerContent.trim();
    if (!trimmed || !composerNestId) return;
    const parsedTags = composerTags
      .split(',')
      .map((t) => t.trim().replace(/^#/, ''))
      .filter(Boolean);
    const preset = SEED_MEDIA_PRESETS[selectedPresetIdx] ?? SEED_MEDIA_PRESETS[0];

    const modeDefaultTag =
      composerMode === 'photo'
        ? 'PhotoShare'
        : composerMode === 'video'
          ? 'VideoClip'
          : composerMode === 'story'
            ? 'CommunityStory'
            : 'CommunityUpdate';

    onPublishSeed({
      nestId: composerNestId,
      content: trimmed,
      tags: parsedTags.length > 0 ? parsedTags : [modeDefaultTag],
      audience: composerAudience,
      mediaImage: uploadedImageUrl || preset.url,
      mediaType: composerMode === 'video' ? 'video' : 'image',
      mediaDuration: composerMode === 'video' ? '0:45' : undefined,
      mediaCaption:
        mediaCaption.trim() ||
        (composerMode === 'video'
          ? `Video clip · ${preset.caption}`
          : composerMode === 'story'
            ? `Story highlight · ${preset.caption}`
            : preset.caption),
    });
    setComposerContent('');
    setComposerTags('');
    setUploadedImageUrl(null);
    setMediaCaption('');
    setSelectedPresetIdx((prev) => (prev + 1) % SEED_MEDIA_PRESETS.length);
    setDraftError(null);
    setComposerOpen(false);
  };

  const handleDraftWithRust = async () => {
    const topic = composerContent.trim() || 'helpful community tips and everyday wins';
    const nest = nests.find((n) => n.id === composerNestId);
    setDraftingWithRust(true);
    setDraftError(null);
    try {
      const response = await fetch('/api/rust/draft-seed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, nestName: nest?.name || 'General' }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not draft Seed.');
      }
      if (data.content) setComposerContent(data.content);
      if (Array.isArray(data.tags) && data.tags.length > 0) {
        setComposerTags(data.tags.join(', '));
      }
    } catch (err: unknown) {
      setDraftError(err instanceof Error ? err.message : 'Unable to reach Rust.');
    } finally {
      setDraftingWithRust(false);
    }
  };

  const milestones = [
    {
      id: 'feed_daily_checkin',
      title: 'Daily Reader Check-In',
      detail: 'Log today’s reading session to add extra Seeds time.',
      rewardMinutes: 5,
      ready: milestoneTracker.dailyCheckInDone,
      claimed: milestoneTracker.claimedIds.includes('feed_daily_checkin'),
      progressText: milestoneTracker.dailyCheckInDone ? '1 / 1 done' : '0 / 1',
      actionLabel: 'Check In',
      onAction: onDailyCheckIn,
    },
    {
      id: 'feed_quick_reactions',
      title: 'React to 3 Seeds Posts',
      detail: 'Use Like, Brilliant, Insightful, or Celebrate across Seeds.',
      rewardMinutes: 5,
      ready: milestoneTracker.reactedSeedIds.length >= 3,
      claimed: milestoneTracker.claimedIds.includes('feed_quick_reactions'),
      progressText: `${Math.min(3, milestoneTracker.reactedSeedIds.length)} / 3 reacted`,
    },
    {
      id: 'feed_save_share',
      title: 'Save or Repost 2 Helpful Posts',
      detail: 'Bookmark or share stories worth keeping.',
      rewardMinutes: 10,
      ready: milestoneTracker.savedOrSharedIds.length >= 2,
      claimed: milestoneTracker.claimedIds.includes('feed_save_share'),
      progressText: `${Math.min(2, milestoneTracker.savedOrSharedIds.length)} / 2 completed`,
    },
    {
      id: 'feed_say_hi',
      title: 'Follow 2 Network Peers',
      detail: 'Follow contributors across Nests to sharpen your Following feed.',
      rewardMinutes: 5,
      ready: milestoneTracker.followedCount >= 2,
      claimed: milestoneTracker.claimedIds.includes('feed_say_hi'),
      progressText: `${Math.min(2, milestoneTracker.followedCount)} / 2 followed`,
    },
  ];

  const activePreviewImage =
    uploadedImageUrl || SEED_MEDIA_PRESETS[selectedPresetIdx]?.url || SEED_MEDIA_PRESETS[0].url;

  const composerCopy: Record<ComposerMode, { placeholder: string; cta: string }> = {
    post: {
      placeholder: 'Share a win, topic, or story... (or enter a topic and click Draft with Rust)',
      cta: 'Post',
    },
    photo: {
      placeholder: 'Add a caption for your snapshot and share with your community...',
      cta: 'Post Photo',
    },
    video: {
      placeholder: 'Describe your clip or walkthrough so members know what to watch for...',
      cta: 'Post Video',
    },
    story: {
      placeholder: 'Share a quick milestone, behind-the-scenes moment, or weekend win...',
      cta: 'Post Story',
    },
  };

  return (
    <div className="view-enter w-full max-w-[600px] space-y-4">
      {/* Compact Seeds Header & Quick Composer Bar (Matches Image 4) */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
        {/* Top Row: Sparkle Badge + Seeds + Circular Search Button */}
        <div className="px-4 sm:px-5 pt-4 pb-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#5B43F6] text-white flex items-center justify-center shadow-xs shrink-0">
              <Sparkles className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Seeds
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setSearchToolsOpen((prev) => !prev)}
            aria-label="Search and filter Seeds"
            title="Search, filter & Seeds cycle"
            className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
              searchToolsOpen || filterTab !== 'for-you' || selectedNestFilter !== 'all'
                ? 'border-[#6338F6] bg-[#F5F3FF] dark:bg-indigo-950/60 text-[#6338F6] dark:text-[#A5B4FC]'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Search className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Second Row: Avatar with Online Dot + Pill Prompt + Photo & Video Icons */}
        <div className="px-4 sm:px-5 pb-4 flex items-center gap-3">
          <button
            type="button"
            onClick={() => onOpenUserProfile(user.id)}
            aria-label="Open your profile"
            className="relative shrink-0 rounded-full cursor-pointer"
          >
            <Avatar name={user.name} src={user.avatar} size="md" shape="circle" />
            <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900" />
          </button>

          <button
            type="button"
            onClick={() => openComposerInMode('post')}
            className="flex-1 min-w-0 h-11 px-4 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 hover:border-[#6338F6]/50 text-left text-sm text-slate-400 dark:text-slate-400 truncate transition-colors cursor-pointer"
          >
            Share a win, topic, or story...
          </button>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => openComposerInMode('photo')}
              aria-label="Share a photo"
              title="Share a photo"
              className="w-9 h-9 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-[#6338F6] dark:hover:text-[#A5B4FC] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ImageIcon className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => openComposerInMode('video')}
              aria-label="Share a video"
              title="Share a video"
              className="w-9 h-9 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-[#6338F6] dark:hover:text-[#A5B4FC] flex items-center justify-center transition-colors cursor-pointer"
            >
              <Video className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Optional Expandable Search, Filters & Seeds Time Panel (Only when user clicks Search icon) */}
        {searchToolsOpen && (
          <div className="px-4 sm:px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-950/60 space-y-3 view-enter">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Search posts, people, or #tags..."
                className="w-full h-9 pl-9 pr-8 rounded-xl bg-[#ECEEF3] dark:bg-slate-800/90 border border-slate-200/90 dark:border-slate-700/80 text-xs text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4F39F6]/30"
              />
              {localSearch && (
                <button
                  type="button"
                  onClick={() => setLocalSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800/80 overflow-x-auto">
                {([
                  { id: 'for-you', label: 'For You' },
                  { id: 'following', label: 'Following' },
                  { id: 'joined', label: 'My Nests' },
                  { id: 'saved', label: 'Saved' },
                ] as const).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilterTab(tab.id)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      filterTab === tab.id
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <select
                  aria-label="Filter Seeds by Nest"
                  value={selectedNestFilter}
                  onChange={(e) => setSelectedNestFilter(e.target.value)}
                  className="h-8 px-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  <option value="all">All Nests</option>
                  {nests.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.name}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => setEarnPanelOpen((o) => !o)}
                  className={`h-8 px-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer ${
                    earnPanelOpen
                      ? 'bg-[#4F39F6] text-white'
                      : 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>{remainingMinutes}m · +10m</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Earn Seeds Time Milestones + Sponsored Partner Ad Panel */}
      {earnPanelOpen && (
        <section
          aria-label="Earn Seeds Time milestones"
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4 view-enter"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Earn Extra Seeds Time
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {remainingMinutes}m left / {totalCycleLimit}m cycle · Complete milestones or preview a
                partner card to extend your cycle.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono tabular-nums text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                +{user.bonusSeedsMinutes}m earned
              </span>
              <button
                type="button"
                onClick={() => setEarnPanelOpen(false)}
                aria-label="Close earn panel"
                className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Sponsored Partner Ad · +10 Mins Reward */}
          <div className="p-3.5 rounded-xl bg-gradient-to-r from-[#F5F3FF] to-[#EEF2FF] dark:from-indigo-950/50 dark:to-slate-900 border border-indigo-200/80 dark:border-indigo-800/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-extrabold text-[#4F39F6] dark:text-[#818CF8]">
                Sponsored Partner Preview · +10 Mins Reward
              </div>
              <div className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">
                Cronium Cloud Sync — Faster Private Workspace Backup
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                {adSecondsLeft !== null
                  ? `Watching preview... reward unlocks automatically in ${adSecondsLeft}s`
                  : adRewardClaimed
                    ? 'Reward unlocked and added to your current 6-hour Seeds cycle.'
                    : 'Preview for 5 seconds to unlock +10 minutes instantly.'}
              </p>
            </div>
            {adRewardClaimed ? (
              <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1 shrink-0">
                <CheckCircle2 className="w-4 h-4" />
                <span>Claimed</span>
              </span>
            ) : adSecondsLeft !== null ? (
              <span className="h-8 px-3 rounded-lg bg-[#4F39F6] text-white font-mono tabular-nums text-xs font-bold inline-flex items-center justify-center shrink-0">
                {adSecondsLeft}s
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setAdSecondsLeft(5)}
                className="h-8 px-3.5 rounded-lg bg-[#4F39F6] hover:bg-[#432DD7] text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Watch (+10m)</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {milestones.map((m) => (
              <div
                key={m.id}
                className="p-3.5 rounded-xl bg-[#FAFBFD] dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    {m.title}
                  </div>
                  <p className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {m.detail}
                  </p>
                  <div className="mt-1.5 text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-300">
                    {m.progressText} · +{m.rewardMinutes}m reward
                  </div>
                </div>

                {m.claimed ? (
                  <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1 shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Claimed</span>
                  </span>
                ) : m.ready ? (
                  <button
                    type="button"
                    onClick={() => onClaimSeedsBonus(m.id, m.rewardMinutes)}
                    className="h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Claim +{m.rewardMinutes}m
                  </button>
                ) : m.onAction ? (
                  <button
                    type="button"
                    onClick={m.onAction}
                    className="h-8 px-3 rounded-lg bg-[#4F39F6] hover:bg-[#432DD7] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {m.actionLabel}
                  </button>
                ) : (
                  <span className="text-[11px] font-medium text-slate-400 shrink-0">
                    In progress
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Expandable Composer Panel (Opens cleanly when user clicks input or Photo/Video icons) */}
      {composerOpen && (
        <form
          onSubmit={handlePublish}
          className="bg-white dark:bg-slate-900 border border-[#6338F6]/30 dark:border-indigo-800/70 rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-md view-enter"
        >
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {([
                { id: 'post', label: 'Create a Post', icon: FileText },
                { id: 'photo', label: 'Photo', icon: Camera },
                { id: 'video', label: 'Video', icon: Video },
                { id: 'story', label: 'Story', icon: BookOpen },
              ] as const).map((item) => {
                const Icon = item.icon;
                const active = composerMode === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setComposerMode(item.id)}
                    className={`h-8 px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-indigo-50 dark:bg-indigo-950/70 text-[#4F39F6] dark:text-[#818CF8]'
                        : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setComposerOpen(false)}
              aria-label="Close composer"
              className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3">
            <textarea
              rows={3}
              autoFocus
              value={composerContent}
              onChange={(e) => setComposerContent(e.target.value)}
              placeholder={composerCopy[composerMode].placeholder}
              className="w-full p-3 rounded-xl bg-[#FAFBFD] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4F39F6]/30 focus:border-[#4F39F6] resize-none"
            />

            {/* Media Preview & Preset Selector */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-2.5 rounded-xl bg-[#FAFBFD] dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800">
              <div className="relative w-24 h-14 rounded-lg overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700">
                <img
                  src={activePreviewImage}
                  alt="Selected Seed visual preview"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                {composerMode === 'video' && (
                  <span className="absolute inset-0 bg-slate-950/35 flex items-center justify-center">
                    <Play className="w-4 h-4 text-white fill-white" />
                  </span>
                )}
              </div>
              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="Choose visual cover"
                    value={uploadedImageUrl ? 'custom' : String(selectedPresetIdx)}
                    onChange={(e) => {
                      if (e.target.value !== 'custom') {
                        setUploadedImageUrl(null);
                        setSelectedPresetIdx(Number(e.target.value));
                      }
                    }}
                    className="h-8 px-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200"
                  >
                    {uploadedImageUrl && <option value="custom">Uploaded media</option>}
                    {SEED_MEDIA_PRESETS.map((preset, i) => (
                      <option key={preset.label} value={String(i)}>
                        Gallery: {preset.label}
                      </option>
                    ))}
                  </select>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileAttach}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <ImagePlus className="w-3.5 h-3.5" />
                    <span>Upload from device</span>
                  </button>
                </div>

                <input
                  type="text"
                  value={mediaCaption}
                  onChange={(e) => setMediaCaption(e.target.value)}
                  placeholder="Optional caption..."
                  className="w-full h-7 px-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:border-[#4F39F6]"
                />
              </div>
            </div>

            {draftError && (
              <p className="text-xs text-red-600 dark:text-red-400">{draftError}</p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[220px]">
                <select
                  aria-label="Target Nest"
                  value={composerNestId}
                  onChange={(e) => setComposerNestId(e.target.value)}
                  className="h-9 px-3 rounded-xl bg-[#FAFBFD] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#4F39F6]"
                >
                  {nests.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.name}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Seed visibility audience"
                  value={composerAudience}
                  onChange={(e) => setComposerAudience(e.target.value as SeedAudience)}
                  className="h-9 px-3 rounded-xl bg-[#FAFBFD] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#4F39F6]"
                >
                  <option value="anyone">Anyone on Cronium</option>
                  <option value="community">Community Members</option>
                  <option value="connections">Connections Only</option>
                </select>

                <input
                  type="text"
                  value={composerTags}
                  onChange={(e) => setComposerTags(e.target.value)}
                  placeholder="Tags (Design, Meetup)"
                  className="h-9 px-3 rounded-xl bg-[#FAFBFD] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#4F39F6] flex-1 min-w-[130px]"
                />
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleDraftWithRust}
                  disabled={draftingWithRust}
                  className="h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
                >
                  {draftingWithRust ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#4F39F6]" />
                  ) : (
                    <Bot className="w-3.5 h-3.5 text-[#4F39F6] dark:text-[#7C86FF]" />
                  )}
                  <span>Draft with Rust</span>
                </button>
                <button
                  type="submit"
                  disabled={!composerContent.trim()}
                  className="h-9 px-4 rounded-xl bg-[#4F39F6] hover:bg-[#432DD7] disabled:opacity-45 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{composerCopy[composerMode].cta}</span>
                </button>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* Active Hashtag Filter Banner */}
      {selectedTagFilter && (
        <div className="px-4 py-2.5 rounded-xl bg-indigo-50/80 dark:bg-indigo-950/50 border border-indigo-200/80 dark:border-indigo-800 flex items-center justify-between gap-3 text-xs">
          <span className="font-semibold text-[#4F39F6] dark:text-[#818CF8]">
            Filtered #{selectedTagFilter} posts ({filteredSeeds.length})
          </span>
          <button
            type="button"
            onClick={() => setSelectedTagFilter(null)}
            className="inline-flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            <span>Back to For You</span>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Seeds Stream */}
      <div className="space-y-4">
        {filteredSeeds.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              No matching posts found
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Try adjusting your search terms or filter selection.
            </p>
            <button
              type="button"
              onClick={() => {
                setFilterTab('for-you');
                setSelectedNestFilter('all');
                setSelectedTagFilter(null);
                setLocalSearch('');
              }}
              className="mt-2 h-8 px-3.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              Back to For You
            </button>
          </div>
        ) : (
          filteredSeeds.map((seed) => (
            <SeedCard
              key={seed.id}
              seed={seed}
              currentUserId={user.id}
              currentUserName={user.name}
              isFollowingAuthor={followedAuthorIds.includes(seed.authorId)}
              highlighted={highlightedSeedId === seed.id}
              defaultCommentsOpen={highlightedSeedId === seed.id}
              onToggleFollow={onToggleFollowAuthor}
              onReact={onReactSeed}
              onToggleSave={onToggleSaveSeed}
              onRepost={onRepostSeed}
              onAddComment={onAddSeedComment}
              onDeleteComment={onDeleteSeedComment}
              onDeleteSeed={onDeleteSeed}
              onSelectTag={(tag) => setSelectedTagFilter(tag)}
              onOpenNest={onOpenNest}
              onClickAuthorProfile={onOpenUserProfile}
            />
          ))
        )}
      </div>
    </div>
  );
}
