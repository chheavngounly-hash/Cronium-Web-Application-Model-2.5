import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  Award,
  Bot,
  Briefcase,
  Building2,
  Check,
  Coffee,
  Globe,
  GraduationCap,
  Lightbulb,
  Link2,
  Pencil,
  Plus,
  Rocket,
  ScrollText,
  Shield,
  Sprout,
  Sun,
  Trash2,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import type {
  ProfileAchievement,
  ProfileHighlightsSummary,
  UserProfile,
  VerifiedLink,
} from '../types/cronium';

/* -------------------------------------------------------------------------- */
/* Shared Highlight Icons & Defaults                                          */
/* -------------------------------------------------------------------------- */

export const HIGHLIGHT_ICON_OPTIONS = [
  { id: 'award', label: 'Award', Icon: Award },
  { id: 'sun', label: 'Spotlight', Icon: Sun },
  { id: 'sprout', label: 'Growth', Icon: Sprout },
  { id: 'coffee', label: 'Side Project', Icon: Coffee },
  { id: 'scroll', label: 'Publication', Icon: ScrollText },
  { id: 'rocket', label: 'Launch', Icon: Rocket },
  { id: 'graduation', label: 'Academic', Icon: GraduationCap },
  { id: 'globe', label: 'Global', Icon: Globe },
  { id: 'zap', label: 'Impact', Icon: Zap },
  { id: 'lightbulb', label: 'Innovation', Icon: Lightbulb },
  { id: 'bot', label: 'AI & Robotics', Icon: Bot },
  { id: 'shield', label: 'Security', Icon: Shield },
] as const;

const DEFAULT_ICON_CYCLE = ['award', 'sun', 'sprout', 'coffee', 'scroll', 'rocket'];
const DEFAULT_TAG_CYCLE = ['Top Award', 'Top 35', 'Side Project', 'Weekend Project', 'Milestone'];

export function resolveHighlightIconKey(ach: ProfileAchievement, index: number): string {
  if (ach.icon) return ach.icon;
  return DEFAULT_ICON_CYCLE[index % DEFAULT_ICON_CYCLE.length];
}

export function resolveHighlightCategoryTag(ach: ProfileAchievement, index: number): string {
  if (ach.categoryTag && ach.categoryTag.trim()) return ach.categoryTag.trim();
  return DEFAULT_TAG_CYCLE[index % DEFAULT_TAG_CYCLE.length];
}

export function HighlightIcon({
  iconKey,
  className = 'w-[18px] h-[18px] text-slate-500',
}: {
  iconKey: string;
  className?: string;
}) {
  const found =
    HIGHLIGHT_ICON_OPTIONS.find((item) => item.id === iconKey) ?? HIGHLIGHT_ICON_OPTIONS[0];
  const IconComp = found.Icon;
  return <IconComp className={className} />;
}

/* -------------------------------------------------------------------------- */
/* Mini Brand Badges for Verified Links Modal                                 */
/* -------------------------------------------------------------------------- */

export interface SocialPlatformOption {
  id: string;
  label: string;
  placeholder: string;
}

const SOCIAL_PLATFORMS: SocialPlatformOption[] = [
  { id: 'x', label: 'X / Twitter', placeholder: 'x.com/yourhandle' },
  { id: 'instagram', label: 'Instagram', placeholder: 'instagram.com/yourhandle' },
  { id: 'youtube', label: 'YouTube', placeholder: 'youtube.com/@yourchannel' },
  { id: 'tiktok', label: 'TikTok', placeholder: 'tiktok.com/@yourhandle' },
  { id: 'discord', label: 'Discord', placeholder: 'discord.gg/yourserver' },
  { id: 'website', label: 'Website', placeholder: 'yourwebsite.com' },
  { id: 'portfolio', label: 'Portfolio', placeholder: 'portfolio.yourdomain.com' },
  { id: 'substack', label: 'Substack', placeholder: 'yourname.substack.com' },
  { id: 'other', label: 'Other Link', placeholder: 'https://example.com' },
];

export function MiniBrandIcon({
  platform,
  size = 'sm',
}: {
  platform: string;
  size?: 'sm' | 'md';
}) {
  const lower = platform.toLowerCase();
  const boxCls =
    size === 'md'
      ? 'w-10 h-10 rounded-xl flex items-center justify-center shrink-0'
      : 'w-5 h-5 rounded-md flex items-center justify-center shrink-0';
  const svgCls = size === 'md' ? 'w-5 h-5' : 'w-3.5 h-3.5';

  if (lower.includes('mail')) {
    return (
      <span
        className={`${boxCls} bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700 shadow-2xs`}
      >
        <svg viewBox="0 0 48 48" className={size === 'md' ? 'w-6 h-6' : 'w-3.5 h-3.5'} aria-hidden="true">
          <path fill="#4285F4" d="M6 15.5V36a3 3 0 0 0 3 3h5V22.4L6 15.5Z" />
          <path fill="#34A853" d="M42 15.5V36a3 3 0 0 1-3 3h-5V22.4l8-6.9Z" />
          <path fill="#FBBC05" d="M34 22.4V11.8l5.1-3.8A3.2 3.2 0 0 1 44 10.6v4.9l-10 6.9Z" />
          <path fill="#EA4335" d="M14 22.4V11.8L24 19.3l10-7.5v10.6L24 29.8 14 22.4Z" />
          <path fill="#C5221F" d="M4 10.6A3.2 3.2 0 0 1 8.9 8L14 11.8v10.6L4 15.5v-4.9Z" />
        </svg>
      </span>
    );
  }

  if (lower.includes('linkedin')) {
    return (
      <span className={`${boxCls} bg-[#0A66C2] text-white shadow-2xs`}>
        <svg viewBox="0 0 24 24" className={svgCls} fill="currentColor" aria-hidden="true">
          <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.45 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.61V19.5H20.44V13.02Z" />
        </svg>
      </span>
    );
  }

  if (lower.includes('github')) {
    return (
      <span className={`${boxCls} bg-[#181717] text-white shadow-2xs`}>
        <svg viewBox="0 0 24 24" className={size === 'md' ? 'w-6 h-6' : 'w-3.5 h-3.5'} fill="currentColor" aria-hidden="true">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
          />
        </svg>
      </span>
    );
  }

  if (lower === 'x' || lower.includes('twitter')) {
    return (
      <span className={`${boxCls} bg-[#0F172A] text-white`}>
        <svg viewBox="0 0 24 24" className={svgCls} fill="currentColor" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      </span>
    );
  }

  if (lower.includes('instagram')) {
    return (
      <span
        className={`${boxCls} bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white`}
      >
        <svg viewBox="0 0 24 24" className={svgCls} fill="none" stroke="currentColor" strokeWidth="2.1" aria-hidden="true">
          <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none" />
        </svg>
      </span>
    );
  }

  if (lower.includes('youtube')) {
    return (
      <span className={`${boxCls} bg-[#FF0000] text-white`}>
        <svg viewBox="0 0 24 24" className={svgCls} fill="currentColor" aria-hidden="true">
          <path d="M10 8.5v7l6-3.5-6-3.5z" />
        </svg>
      </span>
    );
  }

  if (lower.includes('tiktok')) {
    return (
      <span className={`${boxCls} bg-[#111111] text-white`}>
        <svg viewBox="0 0 24 24" className={svgCls} fill="currentColor" aria-hidden="true">
          <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z" />
        </svg>
      </span>
    );
  }

  if (lower.includes('discord')) {
    return (
      <span className={`${boxCls} bg-[#5865F2] text-white`}>
        <svg viewBox="0 0 24 24" className={svgCls} fill="currentColor" aria-hidden="true">
          <path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
        </svg>
      </span>
    );
  }

  if (lower.includes('website')) {
    return (
      <span className={`${boxCls} bg-[#0EA5E9] text-white`}>
        <Globe className={svgCls} />
      </span>
    );
  }

  if (lower.includes('portfolio')) {
    return (
      <span className={`${boxCls} bg-[#6B33FA] text-white`}>
        <Briefcase className={svgCls} />
      </span>
    );
  }

  if (lower.includes('substack')) {
    return (
      <span className={`${boxCls} bg-[#FF6719] text-white`}>
        <svg viewBox="0 0 24 24" className={svgCls} fill="currentColor" aria-hidden="true">
          <path d="M4 4h16v2.5H4V4zm0 4.5h16V11H4V8.5zM4 13h16v7l-8-4.5L4 20v-7z" />
        </svg>
      </span>
    );
  }

  return (
    <span className={`${boxCls} bg-[#06B6D4] text-white`}>
      <Link2 className={svgCls} />
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* 1. Edit Verified Links Modal (Screenshot 1)                                */
/* -------------------------------------------------------------------------- */

function stripProtocol(url: string): string {
  return url.replace(/^https?:\/\//i, '').trim();
}

function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function matchSocialPlatformId(link: VerifiedLink): string {
  const p = `${link.platform} ${link.label}`.toLowerCase();
  if (p.includes('twitter') || p === 'x' || p.includes('x /')) return 'x';
  if (p.includes('instagram')) return 'instagram';
  if (p.includes('youtube')) return 'youtube';
  if (p.includes('tiktok')) return 'tiktok';
  if (p.includes('discord')) return 'discord';
  if (p.includes('portfolio')) return 'portfolio';
  if (p.includes('substack')) return 'substack';
  if (p.includes('website') || p.includes('web')) return 'website';
  return 'other';
}

export function EditVerifiedLinksModal({
  open,
  user,
  onClose,
  onSave,
}: {
  open: boolean;
  user: UserProfile;
  onClose: () => void;
  onSave: (patch: Partial<UserProfile>) => void;
}) {
  const [workEmail, setWorkEmail] = useState(user.email);
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [extraValues, setExtraValues] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    setWorkEmail(user.email);

    const existingLinkedin = user.verifiedLinks.find((l) =>
      l.platform.toLowerCase().includes('linkedin')
    );
    const existingGithub = user.verifiedLinks.find((l) =>
      l.platform.toLowerCase().includes('github')
    );

    setLinkedinUrl(existingLinkedin ? stripProtocol(existingLinkedin.url) : '');
    setGithubUrl(existingGithub ? stripProtocol(existingGithub.url) : '');

    const others = user.verifiedLinks.filter(
      (l) =>
        !l.platform.toLowerCase().includes('linkedin') &&
        !l.platform.toLowerCase().includes('github')
    );

    const nextSelected: string[] = [];
    const nextMap: Record<string, string> = {};
    others.forEach((item) => {
      const pid = matchSocialPlatformId(item);
      if (!nextSelected.includes(pid)) {
        nextSelected.push(pid);
      }
      nextMap[pid] = stripProtocol(item.url);
    });
    setSelectedPlatforms(nextSelected);
    setExtraValues(nextMap);
  }, [open, user]);

  if (!open || typeof document === 'undefined') return null;

  const togglePlatform = (platformId: string) => {
    setSelectedPlatforms((prev) =>
      prev.includes(platformId)
        ? prev.filter((id) => id !== platformId)
        : [...prev, platformId]
    );
  };

  const handleSave = () => {
    const nextLinks: VerifiedLink[] = [];

    if (linkedinUrl.trim()) {
      const existing = user.verifiedLinks.find((l) =>
        l.platform.toLowerCase().includes('linkedin')
      );
      nextLinks.push({
        id: existing?.id ?? 'link_linkedin',
        label: existing?.label ?? 'LinkedIn Profile',
        url: normalizeUrl(linkedinUrl),
        platform: 'LinkedIn',
      });
    }

    if (githubUrl.trim()) {
      const existing = user.verifiedLinks.find((l) =>
        l.platform.toLowerCase().includes('github')
      );
      nextLinks.push({
        id: existing?.id ?? 'link_github',
        label: existing?.label ?? 'GitHub Profile',
        url: normalizeUrl(githubUrl),
        platform: 'GitHub',
      });
    }

    selectedPlatforms.forEach((pid) => {
      const raw = (extraValues[pid] ?? '').trim();
      if (!raw) return;
      const meta = SOCIAL_PLATFORMS.find((p) => p.id === pid);
      const label = meta?.label ?? 'Other Link';
      nextLinks.push({
        id: `link_${pid}`,
        label,
        url: normalizeUrl(raw),
        platform: label,
      });
    });

    onSave({
      email: workEmail.trim() || user.email,
      verifiedLinks: nextLinks,
    });
    onClose();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[95] bg-slate-950/55 backdrop-blur-xs flex items-start justify-center pt-6 sm:pt-10 px-4 pb-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[440px] rounded-[28px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            aria-label="Back"
            className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-[18px] h-[18px]" />
          </button>
          <span className="w-10 h-10 rounded-2xl bg-[#F3EFFF] dark:bg-violet-950/60 flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5 text-[#6B33FA] dark:text-violet-400" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-[17px] font-bold text-slate-900 dark:text-white leading-tight">
              Edit Verified Links
            </h2>
            <p className="text-[12.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
              Update credentials and add unique social or custom links
            </p>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 space-y-5 overflow-y-auto flex-1">
          {/* Verified credentials */}
          <div className="space-y-4">
            <h3 className="text-[13.5px] font-bold text-slate-900 dark:text-white">
              Verified credentials
            </h3>

            {/* Work Email */}
            <div className="space-y-1.5">
              <label className="flex items-center gap-2 text-[12.5px] font-medium text-slate-500 dark:text-slate-400">
                <MiniBrandIcon platform="email" />
                <span>Work Email</span>
              </label>
              <input
                type="email"
                value={workEmail}
                onChange={(e) => setWorkEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full h-12 px-4 rounded-2xl bg-[#F7F9FC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 text-[13.5px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#6B33FA] focus:bg-white dark:focus:bg-slate-800 transition-colors"
              />
            </div>

            {/* LinkedIn Profile */}
            <div className="space-y-1.5">
              <label className="flex items-center gap-2 text-[12.5px] font-medium text-slate-500 dark:text-slate-400">
                <MiniBrandIcon platform="linkedin" />
                <span>LinkedIn Profile</span>
              </label>
              <input
                type="text"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                placeholder="linkedin.com/in/your-name"
                className="w-full h-12 px-4 rounded-2xl bg-[#F7F9FC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 text-[13.5px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#6B33FA] focus:bg-white dark:focus:bg-slate-800 transition-colors"
              />
            </div>

            {/* GitHub Profile */}
            <div className="space-y-1.5">
              <label className="flex items-center gap-2 text-[12.5px] font-medium text-slate-500 dark:text-slate-400">
                <MiniBrandIcon platform="github" />
                <span>GitHub Profile</span>
              </label>
              <input
                type="text"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="github.com/your-handle"
                className="w-full h-12 px-4 rounded-2xl bg-[#F7F9FC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 text-[13.5px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#6B33FA] focus:bg-white dark:focus:bg-slate-800 transition-colors"
              />
            </div>
          </div>

          <div className="border-t border-slate-100 dark:border-slate-800" />

          {/* Add social media or other links */}
          <div className="space-y-3">
            <h3 className="text-[13.5px] font-bold text-slate-900 dark:text-white">
              Add social media or other links
            </h3>

            <div className="flex flex-wrap gap-2">
              {SOCIAL_PLATFORMS.map((platform) => {
                const isSelected = selectedPlatforms.includes(platform.id);
                return (
                  <button
                    key={platform.id}
                    type="button"
                    onClick={() => togglePlatform(platform.id)}
                    className={`h-10 px-3 rounded-xl border text-[13px] font-medium inline-flex items-center gap-2 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#F5F2FF] dark:bg-violet-950/50 border-[#6B33FA] text-[#5B27E5] dark:text-violet-300 ring-1 ring-[#6B33FA]/20'
                        : 'bg-[#FAFBFD] dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <MiniBrandIcon platform={platform.id} />
                    <span>{platform.label}</span>
                  </button>
                );
              })}
            </div>

            {selectedPlatforms.length > 0 && (
              <div className="space-y-3 pt-1">
                {selectedPlatforms.map((pid) => {
                  const meta = SOCIAL_PLATFORMS.find((p) => p.id === pid);
                  if (!meta) return null;
                  return (
                    <div key={pid} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <label className="flex items-center gap-2 text-[12.5px] font-medium text-slate-500 dark:text-slate-400">
                          <MiniBrandIcon platform={pid} />
                          <span>{meta.label}</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => togglePlatform(pid)}
                          aria-label={`Remove ${meta.label}`}
                          className="text-slate-400 hover:text-rose-500 p-1 rounded-md cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={extraValues[pid] ?? ''}
                        onChange={(e) =>
                          setExtraValues((prev) => ({ ...prev, [pid]: e.target.value }))
                        }
                        placeholder={meta.placeholder}
                        className="w-full h-11 px-4 rounded-2xl bg-[#F7F9FC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 text-[13.5px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#6B33FA] focus:bg-white dark:focus:bg-slate-800 transition-colors"
                      />
                    </div>
                  );
                })}
              </div>
            )}

            <p className="text-[12px] text-slate-400 dark:text-slate-500 leading-relaxed">
              Select one or more platforms above to enter their links and add them to Identity
              &amp; Credentials.
            </p>
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="px-5 py-4 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 grid grid-cols-2 gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="h-11 rounded-2xl bg-[#F1F5F9] dark:bg-slate-800 hover:bg-[#E2E8F0] dark:hover:bg-slate-700 text-[14px] font-semibold text-slate-800 dark:text-slate-200 transition-colors cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="h-11 rounded-2xl bg-[#6B33FA] hover:bg-[#5B27E5] text-white text-[14px] font-semibold inline-flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>Save Changes</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Edit Highlights Modal & Single Highlight Editor (Screenshots 2 & 3)     */
/* -------------------------------------------------------------------------- */

interface HighlightDraft {
  id: string | null; // null when creating a new highlight
  icon: string;
  title: string;
  organization: string;
  year: string;
  categoryTag: string;
  summary: string;
}

export function EditHighlightsModal({
  open,
  user,
  onClose,
  onSave,
}: {
  open: boolean;
  user: UserProfile;
  onClose: () => void;
  onSave: (patch: Partial<UserProfile>) => void;
}) {
  const [honor, setHonor] = useState('1st');
  const [projectsCount, setProjectsCount] = useState('14');
  const [contributor, setContributor] = useState('Top 0.1%');
  const [items, setItems] = useState<ProfileAchievement[]>([]);
  const [editingItem, setEditingItem] = useState<HighlightDraft | null>(null);

  useEffect(() => {
    if (!open) return;
    setHonor(user.highlightsSummary?.honor ?? '1st');
    setProjectsCount(
      user.highlightsSummary?.projectsCount ?? String(user.achievements.length + 11)
    );
    setContributor(user.highlightsSummary?.contributor ?? 'Top 0.1%');
    setItems(user.achievements);
    setEditingItem(null);
  }, [open, user]);

  if (!open || typeof document === 'undefined') return null;

  const commitAll = (
    nextItems: ProfileAchievement[],
    nextSummary?: ProfileHighlightsSummary
  ) => {
    onSave({
      achievements: nextItems,
      highlightsSummary: nextSummary ?? {
        honor: honor.trim() || '1st',
        projectsCount: projectsCount.trim() || String(nextItems.length + 11),
        contributor: contributor.trim() || 'Top 0.1%',
      },
    });
  };

  const handleOpenEditItem = (ach: ProfileAchievement, index: number) => {
    setEditingItem({
      id: ach.id,
      icon: resolveHighlightIconKey(ach, index),
      title: ach.title,
      organization: ach.organization,
      year: ach.year,
      categoryTag: resolveHighlightCategoryTag(ach, index),
      summary: ach.summary,
    });
  };

  const handleOpenAddItem = () => {
    setEditingItem({
      id: null,
      icon: 'award',
      title: '',
      organization: '',
      year: '2026',
      categoryTag: 'Top Award',
      summary: '',
    });
  };

  const handleDeleteItem = (id: string) => {
    const next = items.filter((item) => item.id !== id);
    setItems(next);
    commitAll(next);
  };

  const handleSaveSingleItem = () => {
    if (!editingItem) return;
    const title = editingItem.title.trim();
    if (!title) return;

    const built: ProfileAchievement = {
      id: editingItem.id ?? `ach_${Date.now()}`,
      title,
      organization: editingItem.organization.trim() || user.organization,
      year: editingItem.year.trim() || '2026',
      categoryTag: editingItem.categoryTag.trim() || 'Milestone',
      icon: editingItem.icon,
      summary:
        editingItem.summary.trim() ||
        'Verified highlight published on Cronium Executive Profile.',
    };

    const next = editingItem.id
      ? items.map((item) => (item.id === editingItem.id ? built : item))
      : [built, ...items];

    setItems(next);
    commitAll(next);
    setEditingItem(null);
  };

  const handleSaveAllAndClose = () => {
    if (editingItem && editingItem.title.trim()) {
      const built: ProfileAchievement = {
        id: editingItem.id ?? `ach_${Date.now()}`,
        title: editingItem.title.trim(),
        organization: editingItem.organization.trim() || user.organization,
        year: editingItem.year.trim() || '2026',
        categoryTag: editingItem.categoryTag.trim() || 'Milestone',
        icon: editingItem.icon,
        summary:
          editingItem.summary.trim() ||
          'Verified highlight published on Cronium Executive Profile.',
      };
      const next = editingItem.id
        ? items.map((item) => (item.id === editingItem.id ? built : item))
        : [built, ...items];
      commitAll(next);
    } else {
      commitAll(items);
    }
    onClose();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[95] bg-slate-950/55 backdrop-blur-xs flex items-start justify-center pt-6 sm:pt-10 px-4 pb-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[440px] rounded-[28px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => (editingItem ? setEditingItem(null) : onClose())}
            aria-label="Back"
            className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-[18px] h-[18px]" />
          </button>
          <Trophy className="w-5 h-5 text-slate-500 dark:text-slate-400 shrink-0" />
          <div className="min-w-0 flex-1">
            <h2 className="text-[17px] font-bold text-slate-900 dark:text-white leading-tight">
              Edit Highlights
            </h2>
            <p className="text-[12.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
              Changes update your profile immediately
            </p>
          </div>
        </div>

        {/* Body: List View (Image 2) OR Single Highlight Editor (Image 3) */}
        {editingItem ? (
          <div className="p-5 space-y-4 overflow-y-auto flex-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[14px] font-bold text-slate-900 dark:text-white">
                {editingItem.id ? 'Edit Highlight' : 'Add Highlight'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="text-[12.5px] font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors cursor-pointer"
              >
                Back to list
              </button>
            </div>

            {/* 12-Icon Picker */}
            <div className="space-y-2">
              <label className="block text-[12px] font-medium text-slate-500 dark:text-slate-400">
                Icon
              </label>
              <div className="flex flex-wrap items-center gap-1.5">
                {HIGHLIGHT_ICON_OPTIONS.map(({ id, label, Icon }) => {
                  const active = editingItem.icon === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      title={label}
                      aria-label={label}
                      onClick={() =>
                        setEditingItem((prev) => (prev ? { ...prev, icon: id } : prev))
                      }
                      className={`w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                        active
                          ? 'border-2 border-[#6B33FA] bg-[#F5F2FF] dark:bg-violet-950/60 text-slate-800 dark:text-white shadow-2xs'
                          : 'border-2 border-transparent text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-white'
                      }`}
                    >
                      <Icon className="w-[18px] h-[18px]" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Highlight Title */}
            <div className="space-y-1.5">
              <label className="block text-[12px] font-medium text-slate-500 dark:text-slate-400">
                Highlight Title
              </label>
              <input
                type="text"
                value={editingItem.title}
                onChange={(e) =>
                  setEditingItem((prev) => (prev ? { ...prev, title: e.target.value } : prev))
                }
                placeholder="e.g. Best Fast & Private Sync Award"
                className="w-full h-12 px-4 rounded-2xl bg-[#F7F9FC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 text-[13.5px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#6B33FA] focus:bg-white dark:focus:bg-slate-800 transition-colors"
              />
            </div>

            {/* Group or Event */}
            <div className="space-y-1.5">
              <label className="block text-[12px] font-medium text-slate-500 dark:text-slate-400">
                Group or Event
              </label>
              <input
                type="text"
                value={editingItem.organization}
                onChange={(e) =>
                  setEditingItem((prev) =>
                    prev ? { ...prev, organization: e.target.value } : prev
                  )
                }
                placeholder="e.g. Global Tech Forum · Private Messaging"
                className="w-full h-12 px-4 rounded-2xl bg-[#F7F9FC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 text-[13.5px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#6B33FA] focus:bg-white dark:focus:bg-slate-800 transition-colors"
              />
            </div>

            {/* Year / Period & Category Tag */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-[12px] font-medium text-slate-500 dark:text-slate-400">
                  Year / Period
                </label>
                <input
                  type="text"
                  value={editingItem.year}
                  onChange={(e) =>
                    setEditingItem((prev) => (prev ? { ...prev, year: e.target.value } : prev))
                  }
                  placeholder="2025"
                  className="w-full h-12 px-4 rounded-2xl bg-[#F7F9FC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 text-[13.5px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#6B33FA] focus:bg-white dark:focus:bg-slate-800 transition-colors"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-[12px] font-medium text-slate-500 dark:text-slate-400">
                  Category Tag
                </label>
                <input
                  type="text"
                  value={editingItem.categoryTag}
                  onChange={(e) =>
                    setEditingItem((prev) =>
                      prev ? { ...prev, categoryTag: e.target.value } : prev
                    )
                  }
                  placeholder="Top Award"
                  className="w-full h-12 px-4 rounded-2xl bg-[#F7F9FC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 text-[13.5px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#6B33FA] focus:bg-white dark:focus:bg-slate-800 transition-colors"
                />
              </div>
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <label className="block text-[12px] font-medium text-slate-500 dark:text-slate-400">
                Description
              </label>
              <textarea
                rows={3}
                value={editingItem.summary}
                onChange={(e) =>
                  setEditingItem((prev) => (prev ? { ...prev, summary: e.target.value } : prev))
                }
                placeholder="Describe what you built or achieved..."
                className="w-full p-4 rounded-2xl bg-[#F7F9FC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 text-[13.5px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#6B33FA] focus:bg-white dark:focus:bg-slate-800 transition-colors resize-none leading-relaxed"
              />
            </div>

            {/* Save Highlight button */}
            <button
              type="button"
              disabled={!editingItem.title.trim()}
              onClick={handleSaveSingleItem}
              className="w-full h-11 rounded-2xl bg-[#6B33FA] hover:bg-[#5B27E5] disabled:opacity-45 text-white text-[14px] font-semibold inline-flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Save Highlight</span>
            </button>
          </div>
        ) : (
          <div className="p-5 space-y-4 overflow-y-auto flex-1">
            {/* Highlights Summary */}
            <div className="space-y-2.5">
              <h3 className="text-[13.5px] font-bold text-slate-900 dark:text-white">
                Highlights Summary
              </h3>
              <div className="grid grid-cols-3 gap-2.5">
                <div className="space-y-1">
                  <label className="block text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
                    Honor
                  </label>
                  <input
                    type="text"
                    value={honor}
                    onChange={(e) => setHonor(e.target.value)}
                    className="w-full h-11 px-2.5 rounded-2xl bg-[#F7F9FC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 text-center text-[13.5px] font-bold text-slate-900 dark:text-white focus:outline-none focus:border-[#6B33FA] focus:bg-white dark:focus:bg-slate-800 transition-colors"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[11.5px] font-medium text-slate-500 dark:text-slate-400 truncate">
                    Projects &amp; Works
                  </label>
                  <input
                    type="text"
                    value={projectsCount}
                    onChange={(e) => setProjectsCount(e.target.value)}
                    className="w-full h-11 px-2.5 rounded-2xl bg-[#F7F9FC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 text-center text-[13.5px] font-bold text-slate-900 dark:text-white focus:outline-none focus:border-[#6B33FA] focus:bg-white dark:focus:bg-slate-800 transition-colors"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
                    Contributor
                  </label>
                  <input
                    type="text"
                    value={contributor}
                    onChange={(e) => setContributor(e.target.value)}
                    className="w-full h-11 px-2.5 rounded-2xl bg-[#F7F9FC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 text-center text-[13.5px] font-bold text-slate-900 dark:text-white focus:outline-none focus:border-[#6B33FA] focus:bg-white dark:focus:bg-slate-800 transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* + Add Highlight */}
            <button
              type="button"
              onClick={handleOpenAddItem}
              className="w-full h-11 rounded-2xl bg-[#EEF1F7] dark:bg-slate-800 hover:bg-[#E4E9F2] dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Highlight</span>
            </button>

            {/* Highlights List */}
            <div className="space-y-3">
              {items.map((ach, idx) => {
                const iconKey = resolveHighlightIconKey(ach, idx);
                const categoryTag = resolveHighlightCategoryTag(ach, idx);
                return (
                  <div
                    key={ach.id}
                    className="rounded-2xl border border-slate-200/85 dark:border-slate-800 bg-white dark:bg-slate-900/90 px-4 py-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <HighlightIcon
                        iconKey={iconKey}
                        className="w-[18px] h-[18px] text-slate-500 dark:text-slate-400 shrink-0 mt-0.5"
                      />
                      <div className="min-w-0">
                        <div className="text-[14px] font-bold text-slate-900 dark:text-white leading-snug">
                          {ach.title}
                        </div>
                        <div className="text-[12.5px] font-medium text-[#5B43F6] dark:text-indigo-400 mt-0.5 leading-snug">
                          {ach.organization}
                        </div>
                        <div className="text-[12px] text-slate-500 dark:text-slate-400 mt-1">
                          {ach.year} · {categoryTag}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenEditItem(ach, idx)}
                        aria-label={`Edit ${ach.title}`}
                        className="w-8 h-8 rounded-lg text-slate-400 hover:text-[#6B33FA] hover:bg-[#F5F2FF] dark:hover:bg-violet-950/50 flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteItem(ach.id)}
                        aria-label={`Delete ${ach.title}`}
                        className="w-8 h-8 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}

              {items.length === 0 && (
                <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-6 text-center text-[13px] text-slate-500">
                  No highlights yet. Tap <span className="font-semibold">Add Highlight</span> to
                  add your first milestone.
                </div>
              )}
            </div>
          </div>
        )}

        {/* Sticky Footer */}
        <div className="px-5 py-4 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 grid grid-cols-2 gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="h-11 rounded-2xl bg-[#F1F5F9] dark:bg-slate-800 hover:bg-[#E2E8F0] dark:hover:bg-slate-700 text-[14px] font-semibold text-slate-800 dark:text-slate-200 transition-colors cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleSaveAllAndClose}
            className="h-11 rounded-2xl bg-[#6B33FA] hover:bg-[#5B27E5] text-white text-[14px] font-semibold inline-flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>Save Changes</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
