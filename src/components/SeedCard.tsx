import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Bookmark,
  Copy,
  Lightbulb,
  Link2,
  MessageSquare,
  MoreHorizontal,
  PartyPopper,
  Pause,
  Play,
  Plus,
  Share2,
  Smile,
  ThumbsUp,
  Trash2,
  Video,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { CURRENT_USER } from '../data/croniumData';
import type { ReactionType, SeedPost } from '../types/cronium';
import { Avatar } from './Avatar';
import { getParallelCommentCounts, SeedCommentsModal } from './SeedCommentsModal';
import { ShareToNetworkModal } from './SeedModals';

interface SeedCardProps {
  seed: SeedPost;
  currentUserId: string;
  currentUserName?: string;
  currentUserAvatar?: string;
  currentUserRole?: string;
  isFollowingAuthor: boolean;
  highlighted?: boolean;
  defaultCommentsOpen?: boolean;
  onToggleFollow: (authorId: string, authorName: string) => void;
  onReact: (seedId: string, reaction: ReactionType) => void;
  onToggleSave: (seedId: string) => void;
  onRepost: (seedId: string, commentary?: string) => void;
  onAddComment: (seedId: string, content: string) => void;
  onDeleteComment?: (seedId: string, commentId: string) => void;
  onDeleteSeed?: (seedId: string) => void;
  onSelectTag?: (tag: string) => void;
  onOpenNest: (nestId: string) => void;
  onClickAuthorProfile?: (authorId: string) => void;
}

const HOVER_EMOJIS: Array<{
  emoji: string;
  label: string;
  reactionType: ReactionType;
}> = [
  { emoji: '👍', label: 'Like', reactionType: 'like' },
  { emoji: '💡', label: 'Insightful', reactionType: 'insightful' },
  { emoji: '🚀', label: 'Brilliant', reactionType: 'brilliant' },
  { emoji: '❤️', label: 'Love', reactionType: 'celebrate' },
  { emoji: '👏', label: 'Applause', reactionType: 'celebrate' },
  { emoji: '🧠', label: 'Thoughtful', reactionType: 'insightful' },
];

const EXTRA_EMOJIS: Array<{
  emoji: string;
  label: string;
  reactionType: ReactionType;
}> = [
  { emoji: '🔥', label: 'Fire', reactionType: 'brilliant' },
  { emoji: '✨', label: 'Spark', reactionType: 'brilliant' },
  { emoji: '🎯', label: 'Spot on', reactionType: 'insightful' },
  { emoji: '🙌', label: 'Celebrate', reactionType: 'celebrate' },
  { emoji: '💯', label: '100%', reactionType: 'like' },
  { emoji: '🌱', label: 'Growing', reactionType: 'like' },
];

const DEFAULT_EMOJI_FOR_REACTION: Record<ReactionType, { emoji: string; label: string }> = {
  like: { emoji: '👍', label: 'Like' },
  insightful: { emoji: '💡', label: 'Insightful' },
  brilliant: { emoji: '🚀', label: 'Brilliant' },
  celebrate: { emoji: '❤️', label: 'Love' },
};

export function SeedCard({
  seed,
  currentUserId,
  currentUserName,
  currentUserAvatar,
  currentUserRole,
  highlighted = false,
  defaultCommentsOpen = false,
  onReact,
  onToggleSave,
  onRepost,
  onAddComment,
  onDeleteComment,
  onDeleteSeed,
  onSelectTag,
  onOpenNest,
  onClickAuthorProfile,
}: SeedCardProps) {
  const [expandedText, setExpandedText] = useState(false);
  const [reactionPickerOpen, setReactionPickerOpen] = useState(false);
  const [extraEmojisOpen, setExtraEmojisOpen] = useState(false);
  const [chosenEmojiBadge, setChosenEmojiBadge] = useState<{
    emoji: string;
    label: string;
  } | null>(null);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(defaultCommentsOpen);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [videoMuted, setVideoMuted] = useState(true);
  const [videoProgress, setVideoProgress] = useState(0);
  const reactCloseTimerRef = useRef<number | null>(null);

  const isVideoPost = seed.mediaType === 'video';

  useEffect(() => {
    return () => {
      if (reactCloseTimerRef.current !== null) {
        window.clearTimeout(reactCloseTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!videoPlaying) return;
    const timer = window.setInterval(() => {
      setVideoProgress((prev) => {
        if (prev >= 100) {
          setVideoPlaying(false);
          return 0;
        }
        return prev + 2.5;
      });
    }, 250);
    return () => window.clearInterval(timer);
  }, [videoPlaying]);

  const isSelf = seed.authorId === currentUserId;
  const shouldTruncate = seed.content.length > 135;
  const displayedContent =
    shouldTruncate && !expandedText
      ? `${seed.content.slice(0, 132).trimEnd()}`
      : seed.content;

  const totalReactions =
    seed.reactions.like +
    seed.reactions.brilliant +
    seed.reactions.insightful +
    seed.reactions.celebrate;

  const parallelComments = getParallelCommentCounts(seed);

  const activeEmojiDisplay = seed.userReaction
    ? chosenEmojiBadge ?? DEFAULT_EMOJI_FOR_REACTION[seed.userReaction]
    : null;

  const handleOpenReactBar = () => {
    if (reactCloseTimerRef.current !== null) {
      window.clearTimeout(reactCloseTimerRef.current);
      reactCloseTimerRef.current = null;
    }
    setReactionPickerOpen(true);
  };

  const handleScheduleCloseReactBar = () => {
    if (reactCloseTimerRef.current !== null) {
      window.clearTimeout(reactCloseTimerRef.current);
    }
    reactCloseTimerRef.current = window.setTimeout(() => {
      setReactionPickerOpen(false);
      setExtraEmojisOpen(false);
    }, 180);
  };

  const handlePickEmoji = (emoji: string, label: string, reactionType: ReactionType) => {
    const isSameExactEmoji =
      seed.userReaction === reactionType && activeEmojiDisplay?.emoji === emoji;

    if (isSameExactEmoji) {
      setChosenEmojiBadge(null);
      onReact(seed.id, reactionType);
    } else if (seed.userReaction === reactionType) {
      setChosenEmojiBadge({ emoji, label });
    } else {
      setChosenEmojiBadge({ emoji, label });
      onReact(seed.id, reactionType);
    }
    setReactionPickerOpen(false);
    setExtraEmojisOpen(false);
  };

  const handleCopyLink = () => {
    const shareUrl = `${window.location.origin}/#seed-${seed.id}`;
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    setCopiedLink(true);
    setMoreMenuOpen(false);
    window.setTimeout(() => setCopiedLink(false), 1800);
  };

  const handleCopyPostText = () => {
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(`${seed.authorName}: ${seed.content}`).catch(() => {});
    }
    setCopiedText(true);
    setMoreMenuOpen(false);
    window.setTimeout(() => setCopiedText(false), 1800);
  };

  return (
    <>
      <article
        className={`bg-white dark:bg-slate-900 border rounded-2xl shadow-xs transition-colors ${
          highlighted
            ? 'border-[#4F39F6] ring-2 ring-[#4F39F6]/15'
            : 'border-slate-200 dark:border-slate-800'
        }`}
      >
        {/* Top Header */}
        <div className="px-4 sm:px-5 pt-4 pb-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <button
                type="button"
                onClick={() => onClickAuthorProfile?.(seed.authorId)}
                className="shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F39F6] cursor-pointer mt-0.5"
                aria-label={`View ${seed.authorName}'s profile`}
              >
                <Avatar
                  name={seed.authorName}
                  src={seed.authorAvatar}
                  size="md"
                  shape="circle"
                />
              </button>

              <div className="min-w-0">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => onClickAuthorProfile?.(seed.authorId)}
                    className="text-[15px] font-bold text-slate-900 dark:text-white hover:text-[#4F39F6] dark:hover:text-[#7C86FF] transition-colors cursor-pointer leading-snug"
                  >
                    {seed.authorName}
                  </button>
                </div>

                <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {seed.authorRole}
                </div>

                <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                  <span className="text-xs text-slate-400 dark:text-slate-500 font-mono tabular-nums">
                    {seed.timestamp}
                  </span>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                    ·
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenNest(seed.nestId)}
                    className="inline-flex items-center px-2.5 py-0.5 rounded-lg border border-slate-200/90 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/70 text-[11.5px] font-medium text-slate-500 dark:text-slate-300 hover:border-[#6B33FA]/45 hover:text-[#6B33FA] dark:hover:text-[#A5B4FC] transition-colors cursor-pointer"
                  >
                    #{seed.nestName}
                  </button>
                </div>
              </div>
            </div>

            {/* Right Icons: Bookmark + More Menu */}
            <div className="relative flex items-center gap-1 shrink-0">
              {copiedText && (
                <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 mr-1">
                  Copied!
                </span>
              )}
              <button
                type="button"
                onClick={() => onToggleSave(seed.id)}
                aria-label={seed.saved ? 'Remove bookmark' : 'Save Seed'}
                title={seed.saved ? 'Saved' : 'Save Seed'}
                className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                  seed.saved
                    ? 'text-[#5B43F6] dark:text-[#818CF8] hover:bg-indigo-50 dark:hover:bg-indigo-950/60'
                    : 'text-slate-400 hover:text-[#5B43F6] hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Bookmark className={`w-[18px] h-[18px] ${seed.saved ? 'fill-current' : ''}`} />
              </button>

              <button
                type="button"
                onClick={() => setMoreMenuOpen((o) => !o)}
                aria-label="More post options"
                className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                  moreMenuOpen
                    ? 'bg-[#EFF3F8] dark:bg-slate-800 text-slate-800 dark:text-white'
                    : 'text-slate-400 hover:text-slate-800 hover:bg-slate-100 dark:hover:text-white dark:hover:bg-slate-800'
                }`}
              >
                <MoreHorizontal className="w-[18px] h-[18px]" />
              </button>

              {moreMenuOpen && (
                <div className="absolute right-0 top-9 z-20 w-52 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-lg py-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      onToggleSave(seed.id);
                      setMoreMenuOpen(false);
                    }}
                    className="w-full px-3.5 py-2 text-left text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium cursor-pointer"
                  >
                    {seed.saved ? 'Remove from Saved' : 'Save Seed'}
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyPostText}
                    className="w-full px-3.5 py-2 text-left text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium flex items-center gap-2 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5 text-slate-400" />
                    <span>Copy Post Text</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="w-full px-3.5 py-2 text-left text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium flex items-center gap-2 cursor-pointer"
                  >
                    <Link2 className="w-3.5 h-3.5 text-slate-400" />
                    <span>Copy Link</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShareModalOpen(true);
                      setMoreMenuOpen(false);
                    }}
                    className="w-full px-3.5 py-2 text-left text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium cursor-pointer"
                  >
                    Share / Repost
                  </button>
                  {isSelf && onDeleteSeed && (
                    <>
                      <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteConfirmOpen(true);
                          setMoreMenuOpen(false);
                        }}
                        className="w-full px-3.5 py-2 text-left text-red-600 dark:text-red-400 hover:bg-red-50/70 dark:hover:bg-red-950/30 font-semibold flex items-center gap-2 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete Post</span>
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Post Prose with ...See more */}
          <p className="mt-3 text-[14.5px] text-slate-900 dark:text-slate-100 leading-relaxed whitespace-pre-line">
            {displayedContent}
            {shouldTruncate && (
              <button
                type="button"
                onClick={() => setExpandedText((prev) => !prev)}
                className="ml-1 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 font-medium cursor-pointer"
              >
                {expandedText ? ' Show less' : '...See more'}
              </button>
            )}
          </p>

          {/* Clickable Indigo Hashtags */}
          {seed.tags.length > 0 && (
            <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] font-medium text-[#5B43F6] dark:text-[#818CF8]">
              {seed.tags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => onSelectTag?.(tag)}
                  className="hover:underline cursor-pointer"
                >
                  #{tag}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Full-Bleed Edge-to-Edge Visual Media (Image or Interactive Video Clip) */}
        {seed.mediaImage && (
          <div className="w-full bg-slate-950 border-y border-slate-100 dark:border-slate-800/80 relative overflow-hidden">
            {!imgFailed ? (
              isVideoPost ? (
                <div className="relative aspect-[16/9] w-full overflow-hidden group select-none">
                  <img
                    src={seed.mediaImage}
                    alt={seed.mediaCaption || seed.nestName}
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className={`w-full h-full object-cover transition-transform duration-700 ${
                      videoPlaying ? 'scale-[1.04] brightness-95' : 'brightness-[0.86] group-hover:scale-[1.015]'
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-slate-950/25 pointer-events-none" />

                  {/* Top-Left Video Badge */}
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-slate-950/70 backdrop-blur-sm text-white text-[11px] font-bold inline-flex items-center gap-1.5">
                    <Video className="w-3.5 h-3.5 text-[#A5B4FC]" />
                    <span>{videoPlaying ? 'Playing' : 'Video'}</span>
                    {seed.mediaDuration && (
                      <span className="font-mono tabular-nums text-white/80">
                        · {seed.mediaDuration}
                      </span>
                    )}
                  </div>

                  {/* Centered Play / Pause Toggle */}
                  <button
                    type="button"
                    onClick={() => setVideoPlaying((p) => !p)}
                    aria-label={videoPlaying ? 'Pause video clip' : 'Play video clip'}
                    className={`absolute inset-0 m-auto w-14 h-14 rounded-full bg-white/90 hover:bg-white text-slate-900 shadow-[0_10px_30px_rgba(15,23,42,0.45)] flex items-center justify-center transition-all cursor-pointer ${
                      videoPlaying ? 'opacity-0 group-hover:opacity-100 scale-95' : 'opacity-100 hover:scale-105'
                    }`}
                  >
                    {videoPlaying ? (
                      <Pause className="w-6 h-6 fill-current" />
                    ) : (
                      <Play className="w-6 h-6 fill-current ml-0.5" />
                    )}
                  </button>

                  {/* Bottom Video Scrubber & Controls */}
                  <div className="absolute inset-x-0 bottom-0 px-3.5 py-2.5 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setVideoPlaying((p) => !p)}
                      aria-label={videoPlaying ? 'Pause' : 'Play'}
                      className="w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-xs text-white flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      {videoPlaying ? (
                        <Pause className="w-3.5 h-3.5 fill-current" />
                      ) : (
                        <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                      )}
                    </button>

                    <div className="flex-1 h-1.5 rounded-full bg-white/25 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#8B6DFF] transition-all duration-200"
                        style={{ width: `${videoPlaying ? Math.max(8, videoProgress) : videoProgress}%` }}
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => setVideoMuted((m) => !m)}
                      aria-label={videoMuted ? 'Unmute video' : 'Mute video'}
                      className="w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-xs text-white flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      {videoMuted ? (
                        <VolumeX className="w-3.5 h-3.5" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="block w-full text-left group cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#4F39F6]"
                  aria-label={`Inspect image: ${seed.mediaCaption || seed.nestName}`}
                >
                  <div className="aspect-[16/9] w-full overflow-hidden">
                    <img
                      src={seed.mediaImage}
                      alt={seed.mediaCaption || seed.nestName}
                      referrerPolicy="no-referrer"
                      onError={() => setImgFailed(true)}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.015]"
                    />
                  </div>
                </button>
              )
            ) : (
              <div className="aspect-[16/9] w-full bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-800 flex flex-col items-center justify-center p-6 text-center">
                <span className="text-sm font-bold text-white">{seed.nestName}</span>
                {seed.mediaCaption && (
                  <span className="text-xs text-slate-300 mt-1">{seed.mediaCaption}</span>
                )}
              </div>
            )}
          </div>
        )}

        {/* Engagement Summary Bar: Reactions Left · Total Comments Top-Centre · Reposts Right */}
        <div className="px-4 sm:px-5 py-2.5 grid grid-cols-3 items-center gap-2">
          <div className="flex items-center justify-start">
            <button
              type="button"
              onClick={() => setReactionPickerOpen((o) => !o)}
              className="inline-flex items-center gap-2 cursor-pointer group"
            >
              <span className="flex items-center -space-x-1.5">
                <span className="w-5 h-5 rounded-full bg-[#5B43F6] text-white flex items-center justify-center ring-2 ring-white dark:ring-slate-900">
                  <ThumbsUp className="w-2.5 h-2.5 fill-current" />
                </span>
                <span className="w-5 h-5 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center ring-2 ring-white dark:ring-slate-900">
                  <Lightbulb className="w-2.5 h-2.5" />
                </span>
                <span className="w-5 h-5 rounded-full bg-rose-500 text-white flex items-center justify-center ring-2 ring-white dark:ring-slate-900">
                  <PartyPopper className="w-2.5 h-2.5" />
                </span>
              </span>
              <span className="font-mono tabular-nums text-[13px] font-bold text-slate-800 dark:text-slate-100 group-hover:text-[#4F39F6] dark:group-hover:text-[#818CF8]">
                {totalReactions}
              </span>
            </button>
          </div>

          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={() => setCommentsOpen(true)}
              className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-mono tabular-nums cursor-pointer"
            >
              {parallelComments.totalDiscussionCount}{' '}
              {parallelComments.totalDiscussionCount === 1 ? 'comment' : 'comments'}
            </button>
          </div>

          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={() => setShareModalOpen(true)}
              className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-mono tabular-nums cursor-pointer"
            >
              {seed.repostsCount} {seed.repostsCount === 1 ? 'repost' : 'reposts'}
            </button>
          </div>
        </div>

        {/* Bottom 3-Button Action Bar: React (Hover Emoji Bar) · Comment · Share */}
        <div className="px-3 py-1.5 border-t border-slate-100 dark:border-slate-800 grid grid-cols-3 gap-1">
          <div
            className="relative"
            onMouseEnter={handleOpenReactBar}
            onMouseLeave={handleScheduleCloseReactBar}
          >
            {/* Floating Hover Emoji Bar matching Screenshot 3 */}
            {reactionPickerOpen && (
              <div
                className="absolute bottom-full left-0 pb-2 z-30"
                onMouseEnter={handleOpenReactBar}
                onMouseLeave={handleScheduleCloseReactBar}
              >
                {extraEmojisOpen && (
                  <div className="mb-1.5 px-2.5 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700 shadow-[0_10px_28px_rgba(15,23,42,0.16)] flex items-center gap-1 w-max">
                    {EXTRA_EMOJIS.map((item) => (
                      <button
                        key={item.emoji}
                        type="button"
                        title={item.label}
                        aria-label={item.label}
                        onClick={() =>
                          handlePickEmoji(item.emoji, item.label, item.reactionType)
                        }
                        className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 hover:scale-125 hover:-translate-y-0.5 transition-all flex items-center justify-center text-[18px] cursor-pointer"
                      >
                        {item.emoji}
                      </button>
                    ))}
                  </div>
                )}

                <div className="px-2.5 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700 shadow-[0_12px_32px_rgba(15,23,42,0.16)] flex items-center gap-1 w-max">
                  {HOVER_EMOJIS.map((item) => {
                    const isPicked =
                      seed.userReaction === item.reactionType &&
                      activeEmojiDisplay?.emoji === item.emoji;
                    return (
                      <button
                        key={item.emoji}
                        type="button"
                        title={item.label}
                        aria-label={item.label}
                        onClick={() =>
                          handlePickEmoji(item.emoji, item.label, item.reactionType)
                        }
                        className={`w-9 h-9 rounded-full flex items-center justify-center text-[20px] transition-all hover:scale-125 hover:-translate-y-1 cursor-pointer ${
                          isPicked
                            ? 'bg-[#F3EFFF] dark:bg-indigo-950/80 ring-2 ring-[#6B33FA]/40'
                            : 'hover:bg-slate-100/80 dark:hover:bg-slate-800'
                        }`}
                      >
                        {item.emoji}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => setExtraEmojisOpen((prev) => !prev)}
                    aria-label="More reactions"
                    title="More reactions"
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                      extraEmojisOpen
                        ? 'bg-[#6B33FA] text-white'
                        : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <Plus className="w-4 h-4 stroke-[2.25]" />
                  </button>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setReactionPickerOpen((o) => !o)}
              className={`w-full py-2 rounded-xl text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
                seed.userReaction
                  ? 'text-[#5B43F6] dark:text-[#818CF8] bg-indigo-50/70 dark:bg-indigo-950/40'
                  : reactionPickerOpen
                    ? 'text-slate-900 dark:text-white bg-slate-100/90 dark:bg-slate-800'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {activeEmojiDisplay ? (
                <span className="text-[16px] leading-none">{activeEmojiDisplay.emoji}</span>
              ) : (
                <Smile className="w-[17px] h-[17px]" />
              )}
              <span>{activeEmojiDisplay ? activeEmojiDisplay.label : 'React'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setCommentsOpen(true)}
            className={`py-2 rounded-xl text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
              commentsOpen
                ? 'text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <MessageSquare className="w-[17px] h-[17px]" />
            <span>Comment</span>
          </button>

          <button
            type="button"
            onClick={() => setShareModalOpen(true)}
            className={`py-2 rounded-xl text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
              seed.repostedByUser || shareModalOpen
                ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/40'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Share2 className="w-[17px] h-[17px]" />
            <span>{copiedLink ? 'Copied' : seed.repostedByUser ? 'Shared' : 'Share'}</span>
          </button>
        </div>
      </article>

      {/* Share to Network Modal matching Screenshot 3 */}
      <ShareToNetworkModal
        open={shareModalOpen}
        seed={seed}
        currentUserName={currentUserName ?? 'You'}
        currentUserAvatar={currentUserAvatar || CURRENT_USER.avatar}
        onClose={() => setShareModalOpen(false)}
        onRepost={(commentary) => onRepost(seed.id, commentary)}
        onCopyLink={handleCopyLink}
        copiedLink={copiedLink}
      />

      {/* Threaded Comments Modal matching Screenshot 4 */}
      <SeedCommentsModal
        open={commentsOpen}
        seed={seed}
        currentUserId={currentUserId}
        currentUserName={currentUserName ?? 'You'}
        currentUserAvatar={currentUserAvatar || CURRENT_USER.avatar}
        currentUserRole={currentUserRole}
        onClose={() => setCommentsOpen(false)}
        onAddComment={onAddComment}
        onDeleteComment={onDeleteComment}
        onClickAuthorProfile={onClickAuthorProfile}
      />

      {/* Delete Post Confirmation Modal (matching Prototype) */}
      {deleteConfirmOpen && onDeleteSeed && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Delete this post?"
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setDeleteConfirmOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl"
          >
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Delete this post?
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                This post will be permanently removed from your network feed.
              </p>
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmOpen(false)}
                className="h-9 px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteSeed(seed.id);
                  setDeleteConfirmOpen(false);
                }}
                className="h-9 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top-Anchored Portaled Full-Image Lightbox (similar to Profile Insights) */}
      {lightboxOpen &&
        !imgFailed &&
        seed.mediaImage &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={seed.mediaCaption || seed.nestName}
            className="fixed inset-0 z-[95] bg-slate-950/80 backdrop-blur-xs flex items-start justify-center pt-6 sm:pt-10 px-4 pb-8 overflow-y-auto"
            onClick={() => setLightboxOpen(false)}
          >
            <div
              className="w-full max-w-4xl rounded-[26px] bg-slate-950/95 border border-white/15 shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-3 text-white">
                <div className="text-xs sm:text-sm font-semibold truncate pr-4">
                  {seed.authorName}
                  {seed.mediaCaption ? ` · ${seed.mediaCaption}` : ''}
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  aria-label="Close image preview"
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer shrink-0 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-3 sm:p-4 bg-slate-950 flex items-center justify-center">
                <img
                  src={seed.mediaImage}
                  alt={seed.mediaCaption || seed.nestName}
                  referrerPolicy="no-referrer"
                  className="w-full max-h-[78vh] object-contain rounded-xl"
                />
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
