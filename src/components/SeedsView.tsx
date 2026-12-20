import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Image as ImageIcon,
  Play,
  Search,
  Sparkles,
  Video,
  X,
} from 'lucide-react';
import type {
  Nest,
  ReactionType,
  SeedAudience,
  SeedPost,
  UserProfile,
} from '../types/cronium';
import { Avatar } from './Avatar';
import { HashtagTopicView } from './HashtagTopicView';
import { SeedCard } from './SeedCard';
import { CreatePostModal } from './SeedModals';
import { ShareMediaModal } from './ShareMediaModal';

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
  const [tagHistory, setTagHistory] = useState<string[]>([]);
  const [followedTopics, setFollowedTopics] = useState<string[]>([]);
  const [followedPageIds, setFollowedPageIds] = useState<string[]>([]);
  const [localSearch, setLocalSearch] = useState('');
  const [searchToolsOpen, setSearchToolsOpen] = useState(false);
  const [searchFiltersOpen, setSearchFiltersOpen] = useState(false);

  const activeHashtag = tagHistory.length > 0 ? tagHistory[tagHistory.length - 1] : null;

  // Create Post & Share Photo / Video Modals
  const [composerOpen, setComposerOpen] = useState(false);
  const [composerInitialTag, setComposerInitialTag] = useState('');
  const [mediaModalMode, setMediaModalMode] = useState<'photo' | 'video' | null>(null);

  // Earn Seeds Time milestones & Sponsored Ad reward countdown
  const [earnPanelOpen, setEarnPanelOpen] = useState(false);
  const [adSecondsLeft, setAdSecondsLeft] = useState<number | null>(null);
  const [adRewardClaimed, setAdRewardClaimed] = useState(false);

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
    joinedNestIds,
    followedAuthorIds,
    user.id,
    combinedQuery,
  ]);

  const handleOpenHashtag = (rawTag: string) => {
    const clean = rawTag.replace(/^#/, '').trim();
    if (!clean) return;
    setTagHistory((prev) => {
      if (prev.length > 0 && prev[prev.length - 1].toLowerCase() === clean.toLowerCase()) {
        return prev;
      }
      return [...prev, clean];
    });
    setComposerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackFromHashtag = () => {
    setTagHistory((prev) => prev.slice(0, -1));
    setComposerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleFollowTopic = (tag: string) => {
    setFollowedTopics((prev) =>
      prev.some((t) => t.toLowerCase() === tag.toLowerCase())
        ? prev.filter((t) => t.toLowerCase() !== tag.toLowerCase())
        : [...prev, tag]
    );
  };

  const handleToggleFollowPage = (pageId: string) => {
    setFollowedPageIds((prev) =>
      prev.includes(pageId) ? prev.filter((id) => id !== pageId) : [...prev, pageId]
    );
  };

  const handleStartPostWithTag = (tag: string) => {
    setComposerInitialTag(tag);
    setComposerOpen(true);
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

  return (
    <div className="view-enter w-full max-w-[600px] space-y-4">
      {/* Compact Seeds Header & Quick Composer Bar (Hidden when inspecting a Hashtag Topic Page) */}
      {!activeHashtag && (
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
            onClick={() => {
              setSearchToolsOpen((prev) => {
                const next = !prev;
                if (!next) setSearchFiltersOpen(false);
                return next;
              });
            }}
            aria-label="Search posts, topics, or people"
            title="Search posts, topics, or people"
            className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
              searchToolsOpen || filterTab !== 'for-you' || selectedNestFilter !== 'all'
                ? 'border-[#DDD0FF] dark:border-indigo-700 bg-[#F3EFFF] dark:bg-indigo-950/60 text-[#6B33FA] dark:text-[#A5B4FC]'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Search className="w-[18px] h-[18px]" />
          </button>
        </div>

        {/* Expanded Purple-Bordered Search Bar directly under Seeds header (Screenshot 4) */}
        {searchToolsOpen && (
          <div className="px-4 sm:px-5 pb-3 space-y-2.5 view-enter">
            <div className="h-11 pl-3.5 pr-1.5 rounded-full bg-white dark:bg-slate-950 border-[1.5px] border-[#6B33FA] flex items-center gap-2.5 shadow-[0_2px_10px_rgba(107,51,250,0.08)]">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                autoFocus
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Search posts, topics, or people..."
                className="flex-1 min-w-0 bg-transparent text-[13.5px] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  if (localSearch) {
                    setLocalSearch('');
                  } else {
                    setSearchToolsOpen(false);
                    setSearchFiltersOpen(false);
                  }
                }}
                aria-label={localSearch ? 'Clear search' : 'Close search'}
                className="w-7 h-7 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setSearchFiltersOpen((prev) => !prev)}
                aria-label="Filter Seeds and cycle time"
                title="Filter Seeds and cycle time"
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                  searchFiltersOpen
                    ? 'bg-[#6B33FA] text-white'
                    : 'bg-[#F3EFFF] dark:bg-violet-950/60 hover:bg-[#E7DFFF] text-[#6B33FA] dark:text-violet-400'
                }`}
              >
                <Sparkles className="w-4 h-4" />
              </button>
            </div>

            {searchFiltersOpen && (
              <div className="pt-1 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 overflow-x-auto">
                  {([
                    { id: 'for-you', label: 'For You' },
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
            )}
          </div>
        )}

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
            onClick={() => {
              setComposerInitialTag('');
              setComposerOpen(true);
            }}
            className="flex-1 min-w-0 h-11 px-4 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 hover:border-[#6338F6]/50 text-left text-sm text-slate-400 dark:text-slate-400 truncate transition-colors cursor-pointer"
          >
            Share a win, topic, or story...
          </button>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setMediaModalMode('photo')}
              aria-label="Share a photo"
              title="Share a photo"
              className="w-9 h-9 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-[#6338F6] dark:hover:text-[#A5B4FC] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ImageIcon className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setMediaModalMode('video')}
              aria-label="Share a video"
              title="Share a video"
              className="w-9 h-9 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-[#6338F6] dark:hover:text-[#A5B4FC] flex items-center justify-center transition-colors cursor-pointer"
            >
              <Video className="w-5 h-5" />
            </button>
          </div>
        </div>
      </section>
      )}

      {/* Earn Seeds Time Milestones + Sponsored Partner Ad Panel */}
      {!activeHashtag && earnPanelOpen && (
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

      {/* Hashtag Topic Page or Main Seeds Stream */}
      {activeHashtag ? (
        <HashtagTopicView
          tag={activeHashtag}
          allSeeds={seeds}
          currentUserId={user.id}
          currentUserName={user.name}
          currentUserAvatar={user.avatar}
          currentUserRole={`${user.role} @ ${user.organization}`}
          followedAuthorIds={followedAuthorIds}
          followedTopics={followedTopics}
          followedPageIds={followedPageIds}
          onBack={handleBackFromHashtag}
          onSelectTag={handleOpenHashtag}
          onToggleFollowTopic={handleToggleFollowTopic}
          onToggleFollowPage={handleToggleFollowPage}
          onStartPostWithTag={handleStartPostWithTag}
          onToggleFollowAuthor={onToggleFollowAuthor}
          onReactSeed={onReactSeed}
          onToggleSaveSeed={onToggleSaveSeed}
          onRepostSeed={onRepostSeed}
          onAddSeedComment={onAddSeedComment}
          onDeleteSeedComment={onDeleteSeedComment}
          onDeleteSeed={onDeleteSeed}
          onOpenNest={onOpenNest}
          onOpenUserProfile={onOpenUserProfile}
        />
      ) : (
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
                  setTagHistory([]);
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
                currentUserAvatar={user.avatar}
                currentUserRole={`${user.role} @ ${user.organization}`}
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
                onSelectTag={handleOpenHashtag}
                onOpenNest={onOpenNest}
                onClickAuthorProfile={onOpenUserProfile}
              />
            ))
          )}
        </div>
      )}

      {/* Create a Post Modal matching Screenshot 1 */}
      <CreatePostModal
        open={composerOpen}
        user={user}
        nests={nests}
        initialTag={composerInitialTag || activeHashtag || ''}
        onClose={() => setComposerOpen(false)}
        onSwitchToPhoto={() => setMediaModalMode('photo')}
        onSwitchToVideo={() => setMediaModalMode('video')}
        onPublish={onPublishSeed}
      />

      {/* Share a Photo / Share a Video Modal matching Screenshots 1 & 2 */}
      <ShareMediaModal
        open={mediaModalMode !== null}
        mode={mediaModalMode ?? 'photo'}
        nests={nests}
        initialTag={activeHashtag ?? ''}
        onClose={() => setMediaModalMode(null)}
        onPublish={onPublishSeed}
      />
    </div>
  );
}
