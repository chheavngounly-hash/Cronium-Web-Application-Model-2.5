import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Copy,
  Globe,
  Hash,
  Image as ImageIcon,
  Repeat2,
  Send,
  Sparkles,
  Users,
  Video,
} from 'lucide-react';
import { CURRENT_USER } from '../data/croniumData';
import type { Nest, SeedAudience, SeedPost, UserProfile } from '../types/cronium';
import { Avatar } from './Avatar';

/* -------------------------------------------------------------------------- */
/* 1. Create a Post Modal (Matches Screenshot 1)                              */
/* -------------------------------------------------------------------------- */

export function CreatePostModal({
  open,
  user,
  nests,
  initialTag = '',
  onClose,
  onSwitchToPhoto,
  onSwitchToVideo,
  onPublish,
}: {
  open: boolean;
  user: UserProfile;
  nests: Nest[];
  initialTag?: string;
  onClose: () => void;
  onSwitchToPhoto: () => void;
  onSwitchToVideo: () => void;
  onPublish: (payload: {
    nestId: string;
    content: string;
    tags: string[];
    audience: SeedAudience;
    mediaImage: string;
    mediaCaption: string;
    mediaType?: 'image' | 'video';
    mediaDuration?: string;
  }) => void;
}) {
  const defaultNestId =
    nests.find((n) => n.name.toLowerCase().includes('artificial intelligence'))?.id ??
    nests.find((n) => n.joined)?.id ??
    nests[0]?.id ??
    '';

  const [nestId, setNestId] = useState(defaultNestId);
  const [content, setContent] = useState('');
  const [tagsText, setTagsText] = useState(initialTag);

  useEffect(() => {
    if (!open) return;
    setNestId(defaultNestId);
    setContent('');
    setTagsText(initialTag);
  }, [open, defaultNestId, initialTag]);

  if (!open || typeof document === 'undefined') return null;

  const canPublish = content.trim().length > 0 && Boolean(nestId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed || !nestId) return;
    const parsedTags = tagsText
      .split(',')
      .map((t) => t.trim().replace(/^#/, ''))
      .filter(Boolean);

    onPublish({
      nestId,
      content: trimmed,
      tags: parsedTags.length > 0 ? parsedTags : ['AI', 'Engineering', 'Systems'],
      audience: 'anyone',
      mediaImage: '',
      mediaCaption: '',
    });
    onClose();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[95] bg-slate-950/55 backdrop-blur-xs flex items-start justify-center pt-8 sm:pt-14 px-4 pb-6 overflow-y-auto"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[460px] rounded-[28px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            aria-label="Back"
            className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-[18px] h-[18px]" />
          </button>
          <span className="w-9 h-9 rounded-full bg-[#F3EFFF] dark:bg-violet-950/60 text-[#6B33FA] dark:text-violet-400 flex items-center justify-center shrink-0">
            <Sparkles className="w-[18px] h-[18px]" />
          </span>
          <h2 className="text-[17px] font-bold text-slate-900 dark:text-white tracking-tight">
            Create a Post
          </h2>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          {/* Author & Nest Selector */}
          <div className="flex items-center gap-3">
            <Avatar name={user.name} src={user.avatar} size="md" shape="circle" />
            <div className="min-w-0">
              <div className="text-[14.5px] font-bold text-slate-900 dark:text-white leading-tight">
                {user.name}
              </div>
              <div className="mt-1 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <div className="relative inline-flex items-center">
                  <select
                    aria-label="Choose community Nest"
                    value={nestId}
                    onChange={(e) => setNestId(e.target.value)}
                    className="appearance-none h-7 pl-2.5 pr-7 rounded-lg bg-[#F1F5F9] dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-[12.5px] font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#6B33FA] cursor-pointer max-w-[230px] truncate"
                  >
                    {nests.map((nest) => (
                      <option key={nest.id} value={nest.id}>
                        {nest.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-500 pointer-events-none absolute right-2" />
                </div>
              </div>
            </div>
          </div>

          {/* Purple-bordered Post Textarea */}
          <textarea
            rows={4}
            autoFocus
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What's happening in your engineering orbit? Share insights, architecture patterns, or quick updates..."
            className="w-full min-h-[124px] p-4 rounded-2xl bg-white dark:bg-slate-950 border-[1.5px] border-[#6B33FA] text-[14px] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#6B33FA]/20 resize-none leading-relaxed"
          />

          {/* Hashtags Input */}
          <div className="flex items-center gap-2.5 px-1">
            <Hash className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="AI, Engineering, Systems"
              className="w-full bg-transparent text-[13.5px] text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
            />
          </div>

          <div className="border-t border-slate-100 dark:border-slate-800" />

          {/* Bottom Bar: Photo / Video + Cancel / Publish */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSwitchToPhoto();
                }}
                className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-slate-700 dark:text-slate-200 hover:text-[#0EA5E9] transition-colors cursor-pointer"
              >
                <ImageIcon className="w-[18px] h-[18px] text-[#0EA5E9]" />
                <span>Photo</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSwitchToVideo();
                }}
                className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-slate-700 dark:text-slate-200 hover:text-[#10B981] transition-colors cursor-pointer"
              >
                <Video className="w-[18px] h-[18px] text-[#10B981]" />
                <span>Video</span>
              </button>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-2 py-1.5 text-[13.5px] font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!canPublish}
                className={`h-10 px-5 rounded-full text-[13.5px] font-semibold inline-flex items-center gap-2 transition-all ${
                  canPublish
                    ? 'bg-[#6B33FA] hover:bg-[#5B27E5] text-white shadow-[0_6px_18px_rgba(107,51,250,0.28)] cursor-pointer'
                    : 'bg-[#A78BFA]/75 text-white cursor-not-allowed'
                }`}
              >
                <Send className="w-4 h-4" />
                <span>Publish</span>
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>,
    document.body
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Share to Network Modal (Matches Screenshot 3)                           */
/* -------------------------------------------------------------------------- */

export function ShareToNetworkModal({
  open,
  seed,
  currentUserName,
  currentUserAvatar,
  onClose,
  onRepost,
  onCopyLink,
  copiedLink,
}: {
  open: boolean;
  seed: SeedPost;
  currentUserName: string;
  currentUserAvatar?: string;
  onClose: () => void;
  onRepost: (commentary?: string) => void;
  onCopyLink: () => void;
  copiedLink: boolean;
}) {
  const [commentary, setCommentary] = useState('');
  const [audience, setAudience] = useState<SeedAudience>('anyone');

  useEffect(() => {
    if (!open) return;
    setCommentary('');
    setAudience('anyone');
  }, [open, seed.id]);

  if (!open || typeof document === 'undefined') return null;

  const authorFirstName = seed.authorName.trim().split(/\s+/)[0] || seed.authorName;
  const primaryTopic = (seed.tags[0] || seed.nestName.split('&')[0] || 'this topic')
    .replace(/^#/, '')
    .trim()
    .toLowerCase();

  const quickSuggestions = [
    `Great milestone, ${authorFirstName}!`,
    `Key insight on ${primaryTopic}:`,
  ];

  const handlePickSuggestion = (text: string) => {
    setCommentary((prev) => {
      const trimmed = prev.trim();
      const next = trimmed ? `${trimmed} ${text}` : text;
      return next.slice(0, 280);
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onRepost(commentary.trim() || undefined);
    onClose();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[95] bg-slate-950/55 backdrop-blur-xs flex items-start justify-center pt-6 sm:pt-12 px-4 pb-6 overflow-y-auto"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[440px] rounded-[28px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xl overflow-hidden"
      >
        {/* Top Handle Bar */}
        <div className="pt-2.5 flex justify-center">
          <span className="w-10 h-1 rounded-full bg-slate-200 dark:bg-slate-700" />
        </div>

        {/* Header */}
        <div className="px-5 pt-2.5 pb-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            aria-label="Back"
            className="w-9 h-9 rounded-full bg-[#F1F5F9] dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 shrink-0 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-[18px] h-[18px]" />
          </button>

          <Avatar
            name={currentUserName}
            src={currentUserAvatar || CURRENT_USER.avatar}
            size="md"
            shape="circle"
          />

          <div className="min-w-0 flex-1">
            <h2 className="text-[16px] font-bold text-slate-900 dark:text-white leading-tight">
              Share to Network
            </h2>
            <div className="mt-1.5 relative inline-flex items-center">
              <Globe className="w-3.5 h-3.5 text-[#6B33FA] dark:text-violet-400 pointer-events-none absolute left-2.5" />
              <select
                aria-label="Share visibility"
                value={audience}
                onChange={(e) => setAudience(e.target.value as SeedAudience)}
                className="appearance-none h-8 pl-8 pr-7 rounded-full bg-[#F7F9FC] dark:bg-slate-800 border border-slate-200/85 dark:border-slate-700 text-[12.5px] font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:border-[#6B33FA] cursor-pointer"
              >
                <option value="anyone">Anyone on Cronium</option>
                <option value="community">Community Members</option>
                <option value="connections">Connections Only</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 pointer-events-none absolute right-2.5" />
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          <textarea
            rows={4}
            autoFocus
            maxLength={280}
            value={commentary}
            onChange={(e) => setCommentary(e.target.value)}
            placeholder="Add commentary to this post... (optional)"
            className="w-full min-h-[96px] bg-transparent text-[14px] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none resize-none leading-relaxed"
          />

          {/* Quick Suggestion Chips + Counter */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              {quickSuggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => handlePickSuggestion(suggestion)}
                  className="px-3.5 py-1.5 rounded-full border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-[#6B33FA]/50 hover:text-[#6B33FA] dark:hover:text-violet-300 text-[12px] font-medium text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                >
                  {suggestion}
                </button>
              ))}
            </div>
            <span className="text-[11.5px] font-mono tabular-nums text-slate-400 shrink-0">
              {commentary.length} / 280
            </span>
          </div>

          {/* Quoted Post Preview Card */}
          <div className="rounded-2xl border border-slate-200/85 dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-950/60 p-4 space-y-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <Avatar
                name={seed.authorName}
                src={seed.authorAvatar}
                size="sm"
                shape="circle"
              />
              <div className="min-w-0 text-[12.5px] truncate">
                <span className="font-bold text-slate-900 dark:text-white">
                  {seed.authorName}
                </span>
                <span className="text-slate-500 dark:text-slate-400">
                  {' '}
                  · {seed.authorRole} · {seed.timestamp}
                </span>
              </div>
            </div>

            <p className="text-[13px] text-slate-700 dark:text-slate-300 leading-relaxed line-clamp-2">
              {seed.content}
            </p>

            {seed.tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] font-medium text-[#5B43F6] dark:text-[#818CF8]">
                {seed.tags.map((tag) => (
                  <span key={tag}>#{tag}</span>
                ))}
              </div>
            )}
          </div>

          {/* Footer Action Buttons */}
          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onCopyLink}
              className="h-11 px-5 rounded-full border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-[13.5px] font-semibold text-slate-900 dark:text-white inline-flex items-center justify-center gap-2 shrink-0 transition-colors cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span className="text-emerald-700 dark:text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-slate-600 dark:text-slate-300" />
                  <span>Copy Link</span>
                </>
              )}
            </button>

            <button
              type="submit"
              className="flex-1 h-11 rounded-full bg-[#6B33FA] hover:bg-[#5B27E5] text-white text-[14px] font-semibold inline-flex items-center justify-center gap-2 shadow-[0_6px_18px_rgba(107,51,250,0.28)] transition-all cursor-pointer"
            >
              <Repeat2 className="w-4 h-4" />
              <span>Repost Now</span>
            </button>
          </div>
        </div>
      </form>
    </div>,
    document.body
  );
}
