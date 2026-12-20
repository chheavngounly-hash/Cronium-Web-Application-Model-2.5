import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  Camera,
  Check,
  Loader2,
  Sparkles,
  Upload,
  Wand2,
  X,
  ZoomIn,
} from 'lucide-react';
import { VERIFIED_COVER_BACKDROPS } from '../data/croniumData';
import type { UserProfile } from '../types/cronium';
import { Avatar } from './Avatar';

export type AvatarFrameId = NonNullable<UserProfile['avatarFrame']>;

export const AVATAR_FRAME_OPTIONS: Array<{
  id: AvatarFrameId;
  title: string;
  subtitle: string;
  badgeText?: string;
  ringClass: string;
  badgeBg: string;
}> = [
  {
    id: 'none',
    title: 'No Frame',
    subtitle: 'Clean executive portrait',
    ringClass: 'ring-white dark:ring-slate-900',
    badgeBg: '',
  },
  {
    id: 'collab',
    title: '#OPEN TO COLLAB',
    subtitle: 'Signal readiness for research & build sprints',
    badgeText: '#COLLAB',
    ringClass: 'ring-[#2563EB]',
    badgeBg: 'bg-gradient-to-r from-[#2563EB] to-[#4F39F6]',
  },
  {
    id: 'founder',
    title: '#FOUNDER',
    subtitle: 'Highlight venture leadership & product building',
    badgeText: '#FOUNDER',
    ringClass: 'ring-[#7C3AED]',
    badgeBg: 'bg-gradient-to-r from-[#6D28D9] to-[#9333EA]',
  },
  {
    id: 'hiring',
    title: '#HIRING',
    subtitle: 'Let peers know your team is welcoming builders',
    badgeText: '#HIRING',
    ringClass: 'ring-emerald-500',
    badgeBg: 'bg-gradient-to-r from-emerald-600 to-teal-500',
  },
  {
    id: 'mentoring',
    title: '#MENTORING',
    subtitle: 'Open for friendly peer advice & coffee chats',
    badgeText: '#MENTOR',
    ringClass: 'ring-amber-500',
    badgeBg: 'bg-gradient-to-r from-amber-500 to-orange-500',
  },
];

/** Reusable framed avatar renderer so the chosen frame appears both in modal previews and on the Profile hero */
export function FramedAvatar({
  name,
  src,
  frame = 'none',
  size = 'lg',
}: {
  name: string;
  src: string;
  frame?: AvatarFrameId;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}) {
  const frameMeta =
    AVATAR_FRAME_OPTIONS.find((f) => f.id === frame) ?? AVATAR_FRAME_OPTIONS[0];

  const boxSize =
    size === 'xl'
      ? 'w-28 h-28'
      : size === 'lg'
        ? 'w-24 h-24'
        : size === 'md'
          ? 'w-12 h-12'
          : 'w-10 h-10';

  const ringWidth = size === 'xl' || size === 'lg' ? 'ring-[3.5px]' : 'ring-[2.5px]';
  const badgeTextSize =
    size === 'xl' || size === 'lg'
      ? 'text-[9.5px] py-0.5 tracking-wider'
      : 'text-[6px] py-[1px] tracking-tight';

  return (
    <div
      className={`relative ${boxSize} rounded-full overflow-hidden shrink-0 bg-white dark:bg-slate-900 ${
        frame === 'none'
          ? 'ring-4 ring-white dark:ring-slate-900 shadow-sm'
          : `${ringWidth} ${frameMeta.ringClass} shadow-sm`
      }`}
    >
      <Avatar
        name={name}
        src={src}
        size="lg"
        shape="circle"
        className="w-full h-full border-0"
      />
      {frame !== 'none' && frameMeta.badgeText && (
        <span
          className={`absolute inset-x-0 bottom-0 text-center font-extrabold text-white uppercase leading-tight ${frameMeta.badgeBg} ${badgeTextSize}`}
        >
          {frameMeta.badgeText}
        </span>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 1. Professional Photo & Frames Modal (Image 1)                             */
/* -------------------------------------------------------------------------- */
export function ProfilePhotoFramesModal({
  open,
  onClose,
  user,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  user: UserProfile;
  onSave: (patch: Partial<UserProfile>) => void;
}) {
  const [draftAvatar, setDraftAvatar] = useState(user.avatar);
  const [draftFrame, setDraftFrame] = useState<AvatarFrameId>(user.avatarFrame ?? 'none');
  const [draftRole, setDraftRole] = useState<string | null>(null);
  const [draftBio, setDraftBio] = useState<string | null>(null);
  const [draftCover, setDraftCover] = useState<string | null>(null);

  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiStatusNote, setAiStatusNote] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setDraftAvatar(user.avatar);
      setDraftFrame(user.avatarFrame ?? 'none');
      setDraftRole(null);
      setDraftBio(null);
      setDraftCover(null);
      setAiPrompt('');
      setAiStatusNote(null);
    }
  }, [open, user.avatar, user.avatarFrame]);

  if (!open) return null;

  const handleUploadPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraftAvatar(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCustomizeWithAI = async () => {
    const prompt = aiPrompt.trim();
    if (!prompt || aiLoading) return;
    setAiLoading(true);
    setAiStatusNote(null);

    const lower = prompt.toLowerCase();
    let nextFrame: AvatarFrameId = draftFrame;
    if (lower.includes('founder')) nextFrame = 'founder';
    else if (lower.includes('collab') || lower.includes('sprint')) nextFrame = 'collab';
    else if (lower.includes('hiring') || lower.includes('recruit')) nextFrame = 'hiring';
    else if (lower.includes('mentor') || lower.includes('coach')) nextFrame = 'mentoring';
    else if (lower.includes('no frame') || lower.includes('clean')) nextFrame = 'none';
    setDraftFrame(nextFrame);

    let nextCover: string | null = draftCover;
    if (lower.includes('alpine') || lower.includes('mountain') || lower.includes('sunrise')) {
      nextCover = VERIFIED_COVER_BACKDROPS[1].url;
    } else if (lower.includes('tokyo') || lower.includes('lantern')) {
      nextCover = VERIFIED_COVER_BACKDROPS[3].url;
    } else if (lower.includes('studio') || lower.includes('minimal')) {
      nextCover = VERIFIED_COVER_BACKDROPS[5].url;
    } else if (lower.includes('sakura') || lower.includes('kyoto')) {
      nextCover = VERIFIED_COVER_BACKDROPS[0].url;
    }
    if (nextCover) setDraftCover(nextCover);

    const nextRole =
      lower.includes('robotics founder')
        ? 'Founder & Product Lead · Everyday AI & Robotics'
        : lower.includes('founder')
          ? 'Founder & Community Product Builder'
          : lower.includes('designer')
            ? 'Creative Product Designer & Community Host'
            : lower.includes('mentor')
              ? 'Product Advisor & Community Mentor'
              : null;
    if (nextRole) setDraftRole(nextRole);

    try {
      const res = await fetch('/api/rust/polish-bio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: user.name,
          role: nextRole ?? user.role,
          organization: user.organization,
          currentBio: `${user.bio}\nCustomization style requested: ${prompt}`,
          achievements: user.achievements.map((a) => `${a.title} (${a.organization})`),
          skills: user.skills,
        }),
      });
      const data = await res.json();
      if (res.ok && data.bio) {
        setDraftBio(data.bio);
      } else {
        setDraftBio(
          `${nextRole ? `${nextRole} focused on ` : 'Building '}thoughtful human-first products, friendly local chapters, and practical AI tools inspired by "${prompt}".`
        );
      }
    } catch {
      setDraftBio(
        `${nextRole ? `${nextRole} focused on ` : 'Building '}thoughtful human-first products, welcoming communities, and everyday creative tools.`
      );
    } finally {
      setAiLoading(false);
      setAiStatusNote(
        `Applied ${nextFrame === 'none' ? 'Clean portrait' : `#${nextFrame.toUpperCase()} frame`} and refreshed your bio preview — click Save to confirm.`
      );
    }
  };

  const handleSave = () => {
    const patch: Partial<UserProfile> = {
      avatar: draftAvatar,
      avatarFrame: draftFrame,
    };
    if (draftRole) patch.role = draftRole;
    if (draftBio) patch.bio = draftBio;
    if (draftCover) patch.coverImage = draftCover;
    onSave(patch);
    onClose();
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Professional Photo & Frames"
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-start justify-center pt-10 sm:pt-16 px-4 pb-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[460px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[28px] shadow-2xl overflow-hidden flex flex-col max-h-[84vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Handle Pill */}
        <div className="pt-2.5 pb-1 flex justify-center">
          <span className="w-10 h-1 rounded-full bg-slate-200 dark:bg-slate-700" />
        </div>

        {/* Header */}
        <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            aria-label="Back"
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4.5 h-4.5" />
          </button>
          <div className="min-w-0">
            <h3 className="text-[17px] font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
              Professional Photo &amp; Frames
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Upload a new photo, choose a frame, or customize with AI
            </p>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {/* Avatar Preview + Upload New Photo Button */}
          <div className="flex flex-col items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
            <FramedAvatar
              name={user.name}
              src={draftAvatar}
              frame={draftFrame}
              size="xl"
            />
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleUploadPhoto}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="h-10 px-5 rounded-full bg-[#6338F6] hover:bg-[#5228E4] text-white text-xs font-bold inline-flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Upload New Photo</span>
            </button>
          </div>

          {/* AI Profile Customizer Card */}
          <div className="rounded-2xl border border-[#DDD6FE] dark:border-indigo-900/70 bg-[#F7F4FF] dark:bg-indigo-950/30 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-[#6338F6] text-white flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" />
                </span>
                <span className="text-[13.5px] font-extrabold text-slate-900 dark:text-white">
                  AI Profile Customizer
                </span>
              </div>
              <span className="text-[11px] font-semibold text-[#6338F6] dark:text-[#A5B4FC]">
                Prompt-powered
              </span>
            </div>

            <textarea
              rows={2}
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="Describe how you want to customize your profile (role, tone, bio, frame, or backdrop)..."
              className="w-full p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6338F6]/30 resize-none"
            />

            <button
              type="button"
              onClick={() =>
                setAiPrompt('Make me sound like an AI robotics founder with a Founder frame')
              }
              className="w-full text-left px-3 py-1.5 rounded-full bg-[#EDE9FE] dark:bg-indigo-950/70 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-[11px] font-semibold text-[#5B21B6] dark:text-[#C4B5FD] transition-colors truncate cursor-pointer"
            >
              Try: &ldquo;Make me sound like an AI robotics founder with a Founder frame&rdquo;
            </button>

            <button
              type="button"
              onClick={() => void handleCustomizeWithAI()}
              disabled={aiLoading || !aiPrompt.trim()}
              className="w-full h-10 rounded-full bg-gradient-to-r from-[#6D28D9] to-[#6338F6] hover:opacity-95 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center justify-center gap-2 shadow-xs transition-opacity cursor-pointer"
            >
              {aiLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Wand2 className="w-4 h-4" />
              )}
              <span>{aiLoading ? 'Customizing Profile...' : 'Customize with AI'}</span>
            </button>

            {aiStatusNote && (
              <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 text-[11.5px] font-medium text-emerald-700 dark:text-emerald-300">
                {aiStatusNote}
              </div>
            )}
          </div>

          {/* Frame Options List */}
          <div className="space-y-2.5">
            {AVATAR_FRAME_OPTIONS.map((option) => {
              const selected = draftFrame === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setDraftFrame(option.id)}
                  className={`w-full p-3 rounded-2xl border flex items-center justify-between gap-3 text-left transition-all cursor-pointer ${
                    selected
                      ? 'border-[#7C3AED] bg-[#F8F5FF] dark:bg-indigo-950/35 ring-1 ring-[#7C3AED]/30'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <FramedAvatar
                      name={user.name}
                      src={draftAvatar}
                      frame={option.id}
                      size="md"
                    />
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-extrabold text-slate-900 dark:text-white truncate">
                        {option.title}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {option.subtitle}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ${
                      selected
                        ? 'border-[#6338F6] text-[#6338F6] dark:text-[#A5B4FC] bg-white dark:bg-slate-900'
                        : 'border-slate-300 dark:border-slate-700 text-transparent'
                    }`}
                  >
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="h-10 px-6 rounded-full bg-[#6338F6] hover:bg-[#5228E4] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            Save
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Profile Cover Background Modal (Image 2)                                */
/* -------------------------------------------------------------------------- */
export function ProfileCoverBackgroundModal({
  open,
  onClose,
  currentCover,
  onSelectCover,
}: {
  open: boolean;
  onClose: () => void;
  currentCover: string;
  onSelectCover: (newCoverUrl: string) => void;
}) {
  const [zoomOpen, setZoomOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const handleUploadCover = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onSelectCover(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return createPortal(
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Profile Cover Background"
        className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-start justify-center pt-10 sm:pt-16 px-4 pb-6 overflow-y-auto"
        onClick={onClose}
      >
        <div
          className="w-full max-w-[460px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[28px] shadow-2xl overflow-hidden flex flex-col max-h-[84vh]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Top Handle Pill */}
          <div className="pt-2.5 pb-1 flex justify-center">
            <span className="w-10 h-1 rounded-full bg-slate-200 dark:bg-slate-700" />
          </div>

          {/* Header */}
          <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back"
              className="w-8 h-8 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4.5 h-4.5" />
            </button>
            <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
              <Camera className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-[16px] font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
                Profile Cover Background
              </h3>
              <p className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                Upload your own image or pick a verified backdrop
              </p>
            </div>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3.5">
            {/* Current Background Large Preview Card */}
            <div className="relative h-44 w-full rounded-2xl overflow-hidden bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
              <img
                src={currentCover}
                alt="Current profile cover background"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-transparent" />
              <span className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-slate-950/65 backdrop-blur-xs text-[10px] font-extrabold tracking-wider text-white uppercase">
                Current Background
              </span>
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-slate-950/65 hover:bg-slate-950/85 backdrop-blur-xs text-[11px] font-semibold text-white inline-flex items-center gap-1 transition-colors cursor-pointer"
              >
                <ZoomIn className="w-3 h-3" />
                <span>Tap to Zoom</span>
              </button>
            </div>

            {/* Dashed Upload Background Image Card */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleUploadCover}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full p-3.5 rounded-2xl border-2 border-dashed border-[#C4B5FD] dark:border-indigo-700/80 bg-[#F8F6FF] dark:bg-indigo-950/25 hover:bg-[#F3EEFF] dark:hover:bg-indigo-950/45 flex items-center gap-3.5 text-left transition-colors cursor-pointer"
            >
              <span className="w-12 h-11 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xs flex items-center justify-center text-slate-700 dark:text-slate-200 shrink-0">
                <Upload className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <div className="text-[13.5px] font-extrabold text-[#6338F6] dark:text-[#A5B4FC]">
                  Upload Background Image
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  Choose a JPG, PNG, or WebP from your device
                </div>
              </div>
            </button>

            {/* Verified Backdrop List */}
            <div className="space-y-2.5">
              {VERIFIED_COVER_BACKDROPS.map((backdrop) => {
                const selected = currentCover === backdrop.url;
                return (
                  <button
                    key={backdrop.id}
                    type="button"
                    onClick={() => onSelectCover(backdrop.url)}
                    className={`w-full p-2.5 rounded-2xl border flex items-center justify-between gap-3 text-left transition-all cursor-pointer ${
                      selected
                        ? 'border-[#6338F6] bg-[#F8F5FF] dark:bg-indigo-950/35 ring-1 ring-[#6338F6]/25'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={backdrop.url}
                        alt={backdrop.title}
                        referrerPolicy="no-referrer"
                        className="w-16 h-11 rounded-xl object-cover shrink-0 border border-slate-200/80 dark:border-slate-700"
                      />
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-bold text-slate-900 dark:text-white truncate">
                          {backdrop.title}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {backdrop.subtitle}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ${
                        selected
                          ? 'border-[#6338F6] text-[#6338F6] dark:text-[#A5B4FC] bg-white dark:bg-slate-900'
                          : 'border-slate-300 dark:border-slate-700 text-transparent'
                      }`}
                    >
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom Full-Width Cancel / Done Bar */}
          <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
            <button
              type="button"
              onClick={onClose}
              className="w-full h-11 rounded-2xl bg-[#F1F5F9] dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-sm font-bold text-slate-900 dark:text-white transition-colors cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>

      {/* Tap to Zoom Lightbox Overlay */}
      {zoomOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed cover background"
          className="fixed inset-0 z-[70] bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label="Close zoom preview"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={currentCover}
            alt="Full size profile cover"
            referrerPolicy="no-referrer"
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl max-h-[82vh] w-full object-contain rounded-2xl shadow-2xl"
          />
        </div>
      )}
    </>,
    document.body
  );
}
