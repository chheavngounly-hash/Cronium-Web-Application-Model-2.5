import { useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  CornerDownRight,
  CornerUpLeft,
  MessageSquare,
  Send,
  Smile,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { CURRENT_USER, PEER_PROFILES } from '../data/croniumData';
import type { SeedPost } from '../types/cronium';
import { Avatar } from './Avatar';

interface CommentEmojiCount {
  emoji: string;
  count: number;
  userReacted?: boolean;
}

interface ThreadedReplyItem {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: string;
  authorAvatar?: string;
  timestamp: string;
  mentionName?: string;
  content: string;
  isCreator: boolean;
  isOwn?: boolean;
  reactions: CommentEmojiCount[];
}

interface ThreadedCommentItem {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: string;
  authorAvatar?: string;
  timestamp: string;
  content: string;
  isCreator: boolean;
  isOwn?: boolean;
  isRealSeedComment?: boolean;
  reactions: CommentEmojiCount[];
  replies: ThreadedReplyItem[];
}

const COMMENT_EMOJI_BAR = ['👍', '💡', '🚀', '❤️', '👏', '🧠'];
const QUICK_INSERT_EMOJIS = ['👏', '🔥', '💡', '🚀', '❤️', '🙌', '✨', '🎯'];

function hashStr(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

const QUESTION_TEMPLATES = [
  (topic: string) =>
    `How easy is it to keep this ${topic} routine going once a busy week kicks in?`,
  (topic: string) =>
    `Seeing this ${topic} story in action is genuinely inspiring—what was the trickiest choice to make?`,
  (topic: string) =>
    `Love how clear and practical this ${topic} approach feels. Are you planning to share a quick checklist for folks trying it?`,
  (topic: string) =>
    `Curious how this ${topic} idea holds up on hectic everyday days compared to quiet test runs.`,
  (topic: string) =>
    `This lines up closely with what our group noticed on ${topic} last month. Keeping things simple made a night-and-day difference.`,
  (topic: string) =>
    `Huge milestone for the team! That detail on ${topic} is going straight into our Friday catch-up notes.`,
  (topic: string) =>
    `Did you have to tweak anything special for first-time newcomers picking up this ${topic} idea?`,
  (topic: string) =>
    `Really appreciate seeing honest work-in-progress notes on ${topic} instead of just the polished finish.`,
  (topic: string) =>
    `The clarity here stands out right away. How long did it take from first sketch to this working ${topic} version?`,
  (topic: string) =>
    `Bookmarking this for our local group—this ${topic} framing makes it so easy for anyone to follow.`,
  (topic: string) =>
    `One small question on ${topic}: does it still work smoothly when you are offline or running low on battery?`,
  (topic: string) =>
    `That balance between being dependable and staying simple in ${topic} is so hard to nail. Well done!`,
  (topic: string) =>
    `We tried a rough version of this ${topic} idea last spring and got stuck halfway—your notes just got us moving again!`,
  (topic: string) =>
    `Would love to see a short 60-second before-and-after peek at this ${topic} project.`,
  (topic: string) =>
    `Sharing this with two friends right now. Everything about how you shaped ${topic} feels calm and thoughtful.`,
  (topic: string) =>
    `How do you usually tell when this ${topic} change is really making everyday life easier?`,
];

const CREATOR_REPLY_TEMPLATES = [
  (topic: string) =>
    `Super light and easy—it runs quietly in the background without getting in the way of our ${topic} routine.`,
  (topic: string) =>
    `Great question! The biggest win was cutting two extra steps early on, which kept ${topic} smooth even on busy days.`,
  (topic: string) =>
    `Yes! I’m tidying up our one-page ${topic} guide this weekend and will share it in the Nest right after.`,
  (topic: string) =>
    `We tested it out in noisy everyday settings first to catch surprises—it stayed surprisingly steady once we kept things simple.`,
];

const PEER_REPLY_TEMPLATES = [
  (topic: string) =>
    `Seconding this—we saw almost identical wins when we tried the same ${topic} habit last month.`,
  (topic: string) =>
    `That’s a great point to highlight. Keeping ${topic} simple makes welcoming new folks way easier too.`,
  (topic: string) =>
    `Totally agree! Even a small weekend tryout makes the ${topic} benefits obvious right away.`,
  (topic: string) =>
    `Glad you asked that—I was wondering the exact same thing about ${topic}.`,
];

const RELATIVE_TIMES = [
  '2m ago',
  '6m ago',
  '12m ago',
  '18m ago',
  '27m ago',
  '41m ago',
  '1h ago',
  '2h ago',
  '3h ago',
  '5h ago',
  '8h ago',
  '1d ago',
];

function formatTopicLabel(seed: SeedPost): string {
  const firstTag = seed.tags[0];
  if (firstTag) {
    return firstTag
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
      .toLowerCase();
  }
  return seed.nestName.toLowerCase();
}

export function getParallelCommentCounts(seed: SeedPost): {
  topLevelCount: number;
  repliesCount: number;
  totalDiscussionCount: number;
} {
  const totalEmojis =
    seed.reactions.like +
    seed.reactions.brilliant +
    seed.reactions.insightful +
    seed.reactions.celebrate;

  // Keep total comments + replies parallel to the post's total emoji reactions
  const targetTotal = Math.max(seed.comments.length + 4, totalEmojis);
  const baseTopLevel = Math.max(
    seed.comments.length,
    Math.min(42, Math.max(6, Math.round(targetTotal * 0.34)))
  );
  const repliesCount = Math.max(2, targetTotal - baseTopLevel);

  return {
    topLevelCount: baseTopLevel,
    repliesCount,
    totalDiscussionCount: baseTopLevel + repliesCount,
  };
}

function buildParallelThreads(
  seed: SeedPost,
  currentUserId: string,
  currentUserName: string
): ThreadedCommentItem[] {
  const peers = Object.values(PEER_PROFILES);
  const seedHash = hashStr(seed.id);
  const topic = formatTopicLabel(seed);
  const { topLevelCount, repliesCount } = getParallelCommentCounts(seed);

  const threads: ThreadedCommentItem[] = [];

  // 1. Include all real comments from seed.comments first
  seed.comments.forEach((c, idx) => {
    const matchedPeer = peers.find((p) => p.name === c.authorName);
    const isCreator = c.authorName === seed.authorName;
    const isOwn = c.authorName === currentUserName;
    const likeCount = 7 + ((seedHash + idx * 5) % 16);
    const heartCount = 1 + ((seedHash + idx) % 4);

    threads.push({
      id: c.id,
      authorId: matchedPeer?.id ?? (isOwn ? currentUserId : c.authorName),
      authorName: c.authorName,
      authorRole: matchedPeer
        ? `${matchedPeer.role} @ ${matchedPeer.organization}`
        : isCreator
          ? seed.authorRole
          : 'Community Member · Cronium',
      authorAvatar: c.authorAvatar || (isOwn ? CURRENT_USER.avatar : matchedPeer?.avatar),
      timestamp: c.timestamp,
      content: c.content,
      isCreator,
      isOwn,
      isRealSeedComment: true,
      reactions: [
        { emoji: '👍', count: likeCount },
        { emoji: '❤️', count: heartCount },
      ],
      replies: [],
    });
  });

  // 2. Generate parallel community comments using our 18 unique PEER_PROFILES
  const extraNeeded = Math.max(0, topLevelCount - threads.length);
  for (let i = 0; i < extraNeeded; i += 1) {
    const peer = peers[(seedHash + i * 7) % peers.length];
    const template = QUESTION_TEMPLATES[(seedHash + i * 3) % QUESTION_TEMPLATES.length];
    const timeLabel = RELATIVE_TIMES[i % RELATIVE_TIMES.length];
    const likeCount = Math.max(2, 22 - Math.floor(i * 0.7) + ((seedHash + i) % 5));
    const hasHeart = (seedHash + i) % 2 === 0;
    const reactions: CommentEmojiCount[] = [{ emoji: '👍', count: likeCount }];
    if (hasHeart) {
      reactions.push({ emoji: '❤️', count: 1 + ((seedHash + i) % 4) });
    }

    threads.push({
      id: `gen-c-${seed.id}-${i}`,
      authorId: peer.id,
      authorName: peer.name,
      authorRole: `${peer.role} @ ${peer.organization}`,
      authorAvatar: peer.avatar,
      timestamp: timeLabel,
      content: template(topic),
      isCreator: peer.name === seed.authorName,
      isOwn: peer.id === currentUserId,
      reactions,
      replies: [],
    });
  }

  // 3. Distribute repliesCount cleanly across threads, prioritizing creator replies near the top
  let remainingReplies = repliesCount;
  let replyIdx = 0;
  while (remainingReplies > 0 && threads.length > 0) {
    const targetThread = threads[replyIdx % threads.length];
    const isFirstReplyOnThread = targetThread.replies.length === 0;
    const useCreatorReply = isFirstReplyOnThread && replyIdx % 2 === 0 && !targetThread.isCreator;

    if (useCreatorReply) {
      const creatorTemplate =
        CREATOR_REPLY_TEMPLATES[(seedHash + replyIdx) % CREATOR_REPLY_TEMPLATES.length];
      targetThread.replies.push({
        id: `gen-r-${seed.id}-${replyIdx}`,
        authorId: seed.authorId,
        authorName: seed.authorName,
        authorRole: seed.authorRole,
        authorAvatar: seed.authorAvatar,
        timestamp: RELATIVE_TIMES[Math.max(0, (replyIdx % 5) - 1)],
        mentionName: targetThread.authorName,
        content: creatorTemplate(topic),
        isCreator: true,
        reactions: [{ emoji: '👍', count: 6 + ((seedHash + replyIdx * 3) % 12) }],
      });
    } else {
      const replier = peers[(seedHash + replyIdx * 5 + 3) % peers.length];
      const peerTemplate =
        PEER_REPLY_TEMPLATES[(seedHash + replyIdx) % PEER_REPLY_TEMPLATES.length];
      targetThread.replies.push({
        id: `gen-r-${seed.id}-${replyIdx}`,
        authorId: replier.id,
        authorName: replier.name,
        authorRole: `${replier.role} @ ${replier.organization}`,
        authorAvatar: replier.avatar,
        timestamp: RELATIVE_TIMES[(replyIdx + 1) % RELATIVE_TIMES.length],
        mentionName: targetThread.authorName,
        content: peerTemplate(topic),
        isCreator: replier.name === seed.authorName,
        reactions: [{ emoji: '👍', count: 2 + ((seedHash + replyIdx) % 9) }],
      });
    }

    remainingReplies -= 1;
    replyIdx += 1;
  }

  return threads;
}

interface SeedCommentsModalProps {
  open: boolean;
  seed: SeedPost;
  currentUserId: string;
  currentUserName: string;
  currentUserAvatar?: string;
  currentUserRole?: string;
  onClose: () => void;
  onAddComment: (seedId: string, content: string) => void;
  onDeleteComment?: (seedId: string, commentId: string) => void;
  onClickAuthorProfile?: (authorIdOrName: string) => void;
}

export function SeedCommentsModal({
  open,
  seed,
  currentUserId,
  currentUserName,
  currentUserAvatar,
  currentUserRole = 'Product Builder · Cronium',
  onClose,
  onAddComment,
  onDeleteComment,
  onClickAuthorProfile,
}: SeedCommentsModalProps) {
  const baseThreads = useMemo(
    () => buildParallelThreads(seed, currentUserId, currentUserName),
    [seed, currentUserId, currentUserName]
  );

  const resolvedUserAvatar = currentUserAvatar || CURRENT_USER.avatar;

  // Track user-added nested replies, per-comment emoji toggles, collapsed reply threads, visible reply limits, and deleted local items
  const [addedRepliesByThread, setAddedRepliesByThread] = useState<
    Record<string, ThreadedReplyItem[]>
  >({});
  const [hiddenCommentIds, setHiddenCommentIds] = useState<string[]>([]);
  const [expandedReplyIds, setExpandedReplyIds] = useState<Record<string, boolean>>({});
  const [visibleReplyLimits, setVisibleReplyLimits] = useState<Record<string, number>>({});
  const [reactionOverrides, setReactionOverrides] = useState<
    Record<string, CommentEmojiCount[]>
  >({});
  const [openPickerId, setOpenPickerId] = useState<string | null>(null);
  const [replyTarget, setReplyTarget] = useState<{
    threadId: string;
    authorName: string;
  } | null>(null);
  const [draft, setDraft] = useState('');
  const [insertEmojiOpen, setInsertEmojiOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const visibleThreads = baseThreads
    .filter((t) => !hiddenCommentIds.includes(t.id))
    .map((t) => ({
      ...t,
      replies: [...t.replies, ...(addedRepliesByThread[t.id] ?? [])],
    }));

  const totalComments = visibleThreads.length;
  const totalReplies = visibleThreads.reduce((acc, t) => acc + t.replies.length, 0);

  const getItemReactions = (itemId: string, initial: CommentEmojiCount[]) =>
    reactionOverrides[itemId] ?? initial;

  const handleToggleItemEmoji = (
    itemId: string,
    initial: CommentEmojiCount[],
    emoji: string
  ) => {
    setReactionOverrides((prev) => {
      const current = prev[itemId] ?? initial;
      const existing = current.find((r) => r.emoji === emoji);

      // Clicking the same emoji the user already reacted with removes it
      if (existing?.userReacted) {
        const next = current
          .map((r) =>
            r.emoji === emoji
              ? { ...r, count: Math.max(0, r.count - 1), userReacted: false }
              : r
          )
          .filter((r) => r.count > 0);
        return { ...prev, [itemId]: next };
      }

      // Remove any previous user reaction on another emoji, then apply the new emoji
      const clearedPrev = current
        .map((r) =>
          r.userReacted
            ? { ...r, count: Math.max(0, r.count - 1), userReacted: false }
            : r
        )
        .filter((r) => r.count > 0);

      const hasTarget = clearedPrev.some((r) => r.emoji === emoji);
      const next = hasTarget
        ? clearedPrev.map((r) =>
            r.emoji === emoji ? { ...r, count: r.count + 1, userReacted: true } : r
          )
        : [...clearedPrev, { emoji, count: 1, userReacted: true }];

      return { ...prev, [itemId]: next };
    });
    setOpenPickerId(null);
  };

  const handleStartReply = (threadId: string, authorName: string) => {
    setReplyTarget({ threadId, authorName });
    setExpandedReplyIds((prev) => ({ ...prev, [threadId]: true }));
    window.setTimeout(() => inputRef.current?.focus(), 20);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;

    if (replyTarget) {
      const targetThread = visibleThreads.find((t) => t.id === replyTarget.threadId);
      const newReply: ThreadedReplyItem = {
        id: `user-reply-${Date.now()}`,
        authorId: currentUserId,
        authorName: currentUserName,
        authorRole: currentUserRole,
        authorAvatar: resolvedUserAvatar,
        timestamp: 'Just now',
        mentionName: replyTarget.authorName,
        content: trimmed,
        isCreator: currentUserName === seed.authorName,
        isOwn: true,
        reactions: [{ emoji: '👍', count: 1, userReacted: true }],
      };
      setAddedRepliesByThread((prev) => ({
        ...prev,
        [replyTarget.threadId]: [...(prev[replyTarget.threadId] ?? []), newReply],
      }));
      setExpandedReplyIds((prev) => ({ ...prev, [replyTarget.threadId]: true }));
      if (targetThread) {
        setVisibleReplyLimits((prev) => ({
          ...prev,
          [replyTarget.threadId]: targetThread.replies.length + 1,
        }));
      }
      setReplyTarget(null);
      setDraft('');
      setInsertEmojiOpen(false);
      return;
    }

    onAddComment(seed.id, trimmed);
    setDraft('');
    setInsertEmojiOpen(false);
  };

  const handleDeleteOwnComment = (thread: ThreadedCommentItem) => {
    if (thread.isRealSeedComment && onDeleteComment) {
      onDeleteComment(seed.id, thread.id);
    } else {
      setHiddenCommentIds((prev) => [...prev, thread.id]);
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Post comments"
      className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-start justify-center pt-8 sm:pt-14 px-4 pb-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[480px] max-h-[84vh] bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-[28px] shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Top Header matching Screenshot 4 */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3 shrink-0 bg-white dark:bg-slate-900">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comments"
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-[18px] h-[18px]" />
          </button>
          <div className="min-w-0">
            <h2 className="text-[16px] font-extrabold text-slate-900 dark:text-white leading-tight">
              Comments
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {totalComments} comments · {totalReplies} replies
            </p>
          </div>
        </div>

        {/* Scrollable Threaded Comments List */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-4">
          {visibleThreads.map((thread, idx) => {
            const isRepliesOpen =
              expandedReplyIds[thread.id] ?? (idx === 0 && thread.replies.length > 0);
            const threadReactions = getItemReactions(thread.id, thread.reactions);

            return (
              <div key={thread.id} className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onClickAuthorProfile?.(thread.authorId);
                  }}
                  aria-label={`View ${thread.authorName}'s profile`}
                  className="shrink-0 mt-0.5 rounded-full cursor-pointer"
                >
                  <Avatar
                    name={thread.authorName}
                    src={thread.authorAvatar}
                    size="sm"
                    shape="circle"
                    className="w-9 h-9"
                  />
                </button>

                <div className="min-w-0 flex-1">
                  {/* Comment Card Bubble */}
                  <div className="rounded-[20px] border border-slate-200/80 dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-950/60 px-4 py-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onClickAuthorProfile?.(thread.authorId);
                          }}
                          className="text-[13.5px] font-extrabold text-slate-900 dark:text-white hover:text-[#6B33FA] dark:hover:text-[#A5B4FC] truncate cursor-pointer"
                        >
                          {thread.authorName}
                        </button>
                        {thread.isCreator && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-200/80 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-[10.5px] font-bold">
                            <Sparkles className="w-2.5 h-2.5 text-slate-900 dark:text-slate-100" />
                            <span>Creator</span>
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] font-mono tabular-nums text-slate-400 shrink-0">
                        {thread.timestamp}
                      </span>
                    </div>

                    <div className="text-[11.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {thread.authorRole}
                    </div>

                    <p className="mt-2 text-[13.5px] text-slate-800 dark:text-slate-100 leading-relaxed">
                      {thread.content}
                    </p>
                  </div>

                  {/* Action Strip Underneath Comment */}
                  <div className="mt-2 px-1 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[12px] text-slate-500 dark:text-slate-400">
                    {/* React Trigger with Floating Mini Emoji Bar */}
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenPickerId((prev) => (prev === thread.id ? null : thread.id))
                        }
                        className="inline-flex items-center gap-1 font-medium hover:text-[#6B33FA] dark:hover:text-[#A5B4FC] cursor-pointer"
                      >
                        <Smile className="w-3.5 h-3.5" />
                        <span>React</span>
                      </button>

                      {openPickerId === thread.id && (
                        <div className="absolute bottom-full left-0 mb-1.5 z-20 px-2 py-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-lg flex items-center gap-1">
                          {COMMENT_EMOJI_BAR.map((emoji) => (
                            <button
                              key={emoji}
                              type="button"
                              onClick={() =>
                                handleToggleItemEmoji(thread.id, thread.reactions, emoji)
                              }
                              className="w-7 h-7 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 hover:scale-125 transition-transform flex items-center justify-center text-sm cursor-pointer"
                            >
                              {emoji}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Emoji Reaction Count Pills */}
                    {threadReactions.map((rx) => (
                      <button
                        key={rx.emoji}
                        type="button"
                        onClick={() =>
                          handleToggleItemEmoji(thread.id, thread.reactions, rx.emoji)
                        }
                        className={`h-6 px-2 rounded-full border text-[11.5px] font-bold inline-flex items-center gap-1 tabular-nums transition-colors cursor-pointer ${
                          rx.userReacted
                            ? 'border-[#6B33FA]/40 bg-[#F3EFFF] dark:bg-indigo-950/70 text-[#6B33FA] dark:text-[#A5B4FC]'
                            : 'border-slate-200/90 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:border-[#6B33FA]/40'
                        }`}
                      >
                        <span>{rx.emoji}</span>
                        <span>{rx.count}</span>
                      </button>
                    ))}

                    {/* Hide / View Replies Toggle */}
                    {thread.replies.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setExpandedReplyIds((prev) => ({
                            ...prev,
                            [thread.id]: !isRepliesOpen,
                          }));
                          if (isRepliesOpen) {
                            setVisibleReplyLimits((prev) => {
                              const next = { ...prev };
                              delete next[thread.id];
                              return next;
                            });
                          }
                        }}
                        className="inline-flex items-center gap-1 font-medium text-slate-600 dark:text-slate-300 hover:text-[#6B33FA] dark:hover:text-[#A5B4FC] cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>
                          {isRepliesOpen
                            ? 'Hide replies'
                            : `View ${thread.replies.length} ${
                                thread.replies.length === 1 ? 'reply' : 'replies'
                              }`}
                        </span>
                        {isRepliesOpen ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}

                    {/* Reply */}
                    <button
                      type="button"
                      onClick={() => handleStartReply(thread.id, thread.authorName)}
                      className="inline-flex items-center gap-1 font-medium hover:text-[#6B33FA] dark:hover:text-[#A5B4FC] cursor-pointer"
                    >
                      <CornerUpLeft className="w-3.5 h-3.5" />
                      <span>Reply</span>
                    </button>

                    {/* Delete (Own Comment) */}
                    {thread.isOwn && (
                      <button
                        type="button"
                        onClick={() => handleDeleteOwnComment(thread)}
                        className="inline-flex items-center gap-1 font-medium text-slate-400 hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>

                  {/* Nested Threaded Replies (shows 2 initially, with View more for remaining) */}
                  {isRepliesOpen && thread.replies.length > 0 && (() => {
                    const replyLimit = visibleReplyLimits[thread.id] ?? 2;
                    const displayedReplies = thread.replies.slice(0, replyLimit);
                    const remainingReplies = Math.max(
                      0,
                      thread.replies.length - displayedReplies.length
                    );
                    return (
                      <div className="mt-3 pl-3 border-l-2 border-slate-200/80 dark:border-slate-800 space-y-3">
                        {displayedReplies.map((reply) => {
                          const replyReactions = getItemReactions(reply.id, reply.reactions);
                          return (
                            <div key={reply.id} className="flex items-start gap-2.5">
                              <button
                                type="button"
                                onClick={() => {
                                  onClose();
                                  onClickAuthorProfile?.(reply.authorId);
                                }}
                                aria-label={`View ${reply.authorName}'s profile`}
                                className="shrink-0 mt-0.5 rounded-full cursor-pointer"
                              >
                                <Avatar
                                  name={reply.authorName}
                                  src={reply.authorAvatar}
                                  size="xs"
                                  shape="circle"
                                  className="w-7 h-7"
                                />
                              </button>

                              <div className="min-w-0 flex-1">
                                <div
                                  role="button"
                                  tabIndex={0}
                                  onClick={() => handleStartReply(thread.id, reply.authorName)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                      e.preventDefault();
                                      handleStartReply(thread.id, reply.authorName);
                                    }
                                  }}
                                  className="rounded-[18px] bg-[#F3F5FA]/90 dark:bg-slate-800/70 border border-slate-200/60 dark:border-slate-700/60 hover:border-[#6B33FA]/35 px-3.5 py-2.5 transition-colors cursor-pointer"
                                >
                                  <div className="flex items-baseline justify-between gap-2">
                                    <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          onClose();
                                          onClickAuthorProfile?.(reply.authorId);
                                        }}
                                        className="text-[13px] font-extrabold text-slate-900 dark:text-white hover:text-[#6B33FA] dark:hover:text-[#A5B4FC] truncate cursor-pointer"
                                      >
                                        {reply.authorName}
                                      </button>
                                      {reply.isCreator && (
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white dark:bg-slate-900 border border-slate-300/80 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-[10.5px] font-bold">
                                          <Sparkles className="w-2.5 h-2.5 text-slate-900 dark:text-slate-100" />
                                          <span>Creator</span>
                                        </span>
                                      )}
                                    </div>
                                    <span className="text-[10.5px] font-mono tabular-nums text-slate-400 shrink-0">
                                      {reply.timestamp}
                                    </span>
                                  </div>

                                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                                    {reply.authorRole}
                                  </div>

                                  <p className="mt-1.5 text-[13px] text-slate-800 dark:text-slate-100 leading-relaxed">
                                    {reply.mentionName && (
                                      <span className="font-bold text-[#6B33FA] dark:text-[#A5B4FC] mr-1">
                                        @{reply.mentionName}
                                      </span>
                                    )}
                                    {reply.content}
                                  </p>
                                </div>

                                <div className="mt-1.5 px-1 flex flex-wrap items-center gap-2 text-[11.5px] text-slate-500 dark:text-slate-400">
                                  <div className="relative">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setOpenPickerId((prev) =>
                                          prev === reply.id ? null : reply.id
                                        )
                                      }
                                      aria-label="React to reply"
                                      className="inline-flex items-center hover:text-[#6B33FA] dark:hover:text-[#A5B4FC] cursor-pointer"
                                    >
                                      <Smile className="w-3.5 h-3.5" />
                                    </button>

                                    {openPickerId === reply.id && (
                                      <div className="absolute bottom-full left-0 mb-1.5 z-20 px-2 py-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-lg flex items-center gap-1">
                                        {COMMENT_EMOJI_BAR.map((emoji) => (
                                          <button
                                            key={emoji}
                                            type="button"
                                            onClick={() =>
                                              handleToggleItemEmoji(
                                                reply.id,
                                                reply.reactions,
                                                emoji
                                              )
                                            }
                                            className="w-7 h-7 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 hover:scale-125 transition-transform flex items-center justify-center text-sm cursor-pointer"
                                          >
                                            {emoji}
                                          </button>
                                        ))}
                                      </div>
                                    )}
                                  </div>

                                  {replyReactions.map((rx) => (
                                    <button
                                      key={rx.emoji}
                                      type="button"
                                      onClick={() =>
                                        handleToggleItemEmoji(
                                          reply.id,
                                          reply.reactions,
                                          rx.emoji
                                        )
                                      }
                                      className={`h-5 px-2 rounded-full border text-[11px] font-bold inline-flex items-center gap-1 tabular-nums transition-colors cursor-pointer ${
                                        rx.userReacted
                                          ? 'border-[#6B33FA]/40 bg-[#F3EFFF] dark:bg-indigo-950/70 text-[#6B33FA] dark:text-[#A5B4FC]'
                                          : 'border-slate-200/90 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200'
                                      }`}
                                    >
                                      <span>{rx.emoji}</span>
                                      <span>{rx.count}</span>
                                    </button>
                                  ))}

                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleStartReply(thread.id, reply.authorName)
                                    }
                                    className="font-medium hover:text-[#6B33FA] dark:hover:text-[#A5B4FC] cursor-pointer"
                                  >
                                    Reply
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}

                        {remainingReplies > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              setVisibleReplyLimits((prev) => ({
                                ...prev,
                                [thread.id]: (prev[thread.id] ?? 2) + 4,
                              }))
                            }
                            className="inline-flex items-center gap-1.5 pl-1 pt-0.5 text-[12px] font-semibold text-slate-500 dark:text-slate-400 hover:text-[#6B33FA] dark:hover:text-[#A5B4FC] transition-colors cursor-pointer"
                          >
                            <ChevronDown className="w-3.5 h-3.5" />
                            <span>
                              View more ({remainingReplies}{' '}
                              {remainingReplies === 1 ? 'reply' : 'replies'})
                            </span>
                          </button>
                        )}
                      </div>
                    );
                  })()}
                </div>
              </div>
            );
          })}
        </div>

        {/* Sticky Bottom Comment / Reply Bar matching Screenshot 2 */}
        <div className="border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
          {replyTarget && (
            <div className="px-4 py-2.5 bg-[#F8FAFC] dark:bg-slate-800/70 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0 text-[12.5px]">
                <CornerDownRight className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
                <span className="text-slate-600 dark:text-slate-300 font-medium shrink-0">
                  Replying to
                </span>
                <span className="font-bold text-[#6B33FA] dark:text-[#A5B4FC] truncate">
                  @{replyTarget.authorName}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setReplyTarget(null)}
                aria-label="Cancel reply"
                className="p-1 rounded-full text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-700 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div className="px-4 py-3 space-y-2">
            {insertEmojiOpen && (
              <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-[#FAFBFD] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 overflow-x-auto">
                {QUICK_INSERT_EMOJIS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => {
                      setDraft((prev) => `${prev}${em}`);
                      inputRef.current?.focus();
                    }}
                    className="w-7 h-7 rounded-full hover:bg-slate-200/70 dark:hover:bg-slate-800 flex items-center justify-center text-sm shrink-0 cursor-pointer"
                  >
                    {em}
                  </button>
                ))}
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex items-center gap-2.5">
              <Avatar
                name={currentUserName}
                src={resolvedUserAvatar}
                size="sm"
                shape="circle"
                className="w-9 h-9 shrink-0"
              />

              <div
                className={`flex-1 min-w-0 h-11 px-4 rounded-full bg-[#F4F6FA] dark:bg-slate-950 flex items-center gap-2 transition-colors ${
                  replyTarget
                    ? 'border-[1.5px] border-[#8B5CF6]/75 focus-within:border-[#6B33FA] focus-within:ring-2 focus-within:ring-[#6B33FA]/15'
                    : 'border border-slate-200/80 dark:border-slate-800 focus-within:border-[#6B33FA]'
                }`}
              >
                <input
                  ref={inputRef}
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={
                    replyTarget
                      ? `Reply to @${replyTarget.authorName}...`
                      : 'Add a thoughtful comment (1-3 sentences)...'
                  }
                  className="flex-1 min-w-0 bg-transparent text-[13px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setInsertEmojiOpen((o) => !o)}
                  aria-label="Insert emoji"
                  className="text-slate-400 hover:text-[#6B33FA] dark:hover:text-[#A5B4FC] transition-colors shrink-0 cursor-pointer"
                >
                  <Smile className="w-[18px] h-[18px]" />
                </button>
              </div>

              <button
                type="submit"
                disabled={!draft.trim()}
                aria-label="Send comment"
                className="w-10 h-10 rounded-full bg-[#6B33FA] hover:bg-[#5A24E8] disabled:bg-[#C4B5FD] dark:disabled:bg-indigo-900/60 text-white flex items-center justify-center shrink-0 shadow-[0_4px_12px_rgba(107,51,250,0.24)] transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
