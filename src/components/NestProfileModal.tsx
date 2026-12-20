import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  Image as ImageIcon,
  Link2,
  Pencil,
  Play,
  Search,
  Sparkles,
  UserPlus,
  X,
} from 'lucide-react';
import { PEER_PROFILES } from '../data/croniumData';
import type { Nest, UserProfile } from '../types/cronium';
import { AiPeoplePromptPanel } from './AiPeoplePromptPanel';
import { Avatar } from './Avatar';

import mediaDesk from '../assets/images/cover_design_desk_1797521384586.jpg';
import mediaCodeVideo from '../assets/images/seed_ebpf_probe_1797501607334.jpg';
import mediaAudioMic from '../assets/images/cover_audio_studio_1797521383711.jpg';
import mediaCitySkyline from '../assets/images/cover_tokyo_evening_1797521386857.jpg';
import mediaLakeVideo from '../assets/images/cover_vancouver_harbor_1797521383124.jpg';
import mediaNightSky from '../assets/images/photo_desert_observatory_1797521430397.jpg';
import mediaWhiteboard from '../assets/images/photo_meetup_whiteboard_1797521432448.jpg';
import mediaMakerBench from '../assets/images/photo_maker_bench_1797521433016.jpg';
import mediaWaterfront from '../assets/images/photo_waterfront_trail_1797521433028.jpg';
import mediaBotanical from '../assets/images/photo_botanical_walk_1797521431998.jpg';
import mediaRoboticsVideo from '../assets/images/seed_robotics_loop_1797501611879.jpg';

interface NestMediaItem {
  id: string;
  src: string;
  title: string;
  type: 'image' | 'video';
  duration?: string;
}

interface NestSharedLink {
  id: string;
  title: string;
  url: string;
  domain: string;
  sharedBy: string;
}

const BASE_NEST_MEDIA: NestMediaItem[] = [
  { id: 'nm_1', src: mediaDesk, title: 'Workspace setup & hardware notes', type: 'image' },
  { id: 'nm_2', src: mediaCodeVideo, title: 'Live profiling walkthrough', type: 'video', duration: '0:54' },
  { id: 'nm_3', src: mediaAudioMic, title: 'Community podcast recording', type: 'image' },
  { id: 'nm_4', src: mediaCitySkyline, title: 'Evening meetup skyline', type: 'image' },
  { id: 'nm_5', src: mediaLakeVideo, title: 'Weekend outdoor field demo', type: 'video', duration: '0:51' },
  { id: 'nm_6', src: mediaNightSky, title: 'Late-night observatory session', type: 'image' },
  { id: 'nm_7', src: mediaWhiteboard, title: 'Architecture whiteboard sketch', type: 'image' },
  { id: 'nm_8', src: mediaRoboticsVideo, title: 'Bench test replay', type: 'video', duration: '1:12' },
  { id: 'nm_9', src: mediaMakerBench, title: 'Prototype workbench build', type: 'image' },
  { id: 'nm_10', src: mediaWaterfront, title: 'Local coffee walk route', type: 'image' },
  { id: 'nm_11', src: mediaBotanical, title: 'Sunday group photo walk', type: 'image' },
];

function buildNestLinks(nest: Nest): NestSharedLink[] {
  const slug = nest.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const firstTag = nest.tags[0] || 'Systems';
  const secondTag = nest.tags[1] || 'Engineering';
  const m0 = nest.members[0]?.name || 'Marisol Delgado';
  const m1 = nest.members[1]?.name || 'Tobias Lindner';
  const m2 = nest.members[2]?.name || 'Aisha Kamara';

  return [
    {
      id: `${nest.id}_l1`,
      title: `${nest.name} — Starter Handbook & Guidelines`,
      url: `https://docs.cronium.app/${slug}/handbook`,
      domain: 'docs.cronium.app',
      sharedBy: m0,
    },
    {
      id: `${nest.id}_l2`,
      title: `Weekly ${firstTag} Benchmarks & Open Notes`,
      url: `https://github.com/cronium-community/${slug}-benchmarks`,
      domain: 'github.com',
      sharedBy: m1,
    },
    {
      id: `${nest.id}_l3`,
      title: `Curated Reading List: ${secondTag} Essentials`,
      url: `https://cronium.app/library/${slug}-reading`,
      domain: 'cronium.app',
      sharedBy: m2,
    },
    {
      id: `${nest.id}_l4`,
      title: 'Live Demo Recording & Slide Deck Archive',
      url: `https://notes.cronium.app/${slug}/demos`,
      domain: 'notes.cronium.app',
      sharedBy: m0,
    },
    {
      id: `${nest.id}_l5`,
      title: 'Community Office Hours & Pairing Sheet',
      url: `https://cal.cronium.app/${slug}-hours`,
      domain: 'cal.cronium.app',
      sharedBy: m1,
    },
    {
      id: `${nest.id}_l6`,
      title: 'Open RFCs & Project Collaboration Board',
      url: `https://rfc.cronium.app/${slug}`,
      domain: 'rfc.cronium.app',
      sharedBy: m2,
    },
  ];
}

interface NestProfileModalProps {
  open: boolean;
  nest: Nest;
  currentUser: UserProfile;
  followedAuthorIds: string[];
  onToggleFollow: (authorId: string, authorName: string) => void;
  onMessagePeer: (peerId: string) => void;
  onOpenUserProfile: (profileIdOrName: string) => void;
  initialFocus?: 'top' | 'invite';
  onClose: () => void;
  onUpdateNest: (
    nestId: string,
    patch: Partial<Pick<Nest, 'name' | 'description' | 'coverImage'>>
  ) => void;
  onInviteMemberToNest: (nestId: string, peerId: string) => void;
}

export function NestProfileModal({
  open,
  nest,
  currentUser,
  followedAuthorIds,
  onToggleFollow,
  onMessagePeer,
  onOpenUserProfile,
  initialFocus = 'top',
  onClose,
  onUpdateNest,
  onInviteMemberToNest,
}: NestProfileModalProps) {
  const [editName, setEditName] = useState(nest.name);
  const [editDesc, setEditDesc] = useState(nest.description);
  const [previewCover, setPreviewCover] = useState<string | undefined>(nest.coverImage);
  const [activeResourceTab, setActiveResourceTab] = useState<'media' | 'links'>('media');
  const [showAllMedia, setShowAllMedia] = useState(false);
  const [lightboxMedia, setLightboxMedia] = useState<NestMediaItem | null>(null);
  const [copiedInviteLink, setCopiedInviteLink] = useState(false);
  const [copiedSharedLinkId, setCopiedSharedLinkId] = useState<string | null>(null);
  const [inviteSearch, setInviteSearch] = useState('');
  const [aiPromptOpen, setAiPromptOpen] = useState(false);
  const [selectedPeerIds, setSelectedPeerIds] = useState<string[]>([]);
  const [inviteToast, setInviteToast] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const inviteSectionRef = useRef<HTMLDivElement | null>(null);
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setEditName(nest.name);
    setEditDesc(nest.description);
    setPreviewCover(nest.coverImage);
    setActiveResourceTab('media');
    setShowAllMedia(false);
    setLightboxMedia(null);
    setCopiedInviteLink(false);
    setInviteSearch('');
    setAiPromptOpen(false);
    setSelectedPeerIds([]);
    setInviteToast(null);

    if (initialFocus === 'invite') {
      window.setTimeout(() => {
        inviteSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }
  }, [open, nest.id, nest.name, nest.description, nest.coverImage, initialFocus]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxMedia) {
          setLightboxMedia(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, lightboxMedia, onClose]);

  const nestMedia = useMemo(() => {
    let hash = 0;
    for (let i = 0; i < nest.id.length; i++) {
      hash = (hash * 31 + nest.id.charCodeAt(i)) % BASE_NEST_MEDIA.length;
    }
    if (hash === 0) return BASE_NEST_MEDIA;
    return [...BASE_NEST_MEDIA.slice(hash), ...BASE_NEST_MEDIA.slice(0, hash)];
  }, [nest.id]);

  const nestLinks = useMemo(() => buildNestLinks(nest), [nest]);

  const inviteSlug = useMemo(() => {
    return (
      nest.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || nest.id
    );
  }, [nest.name, nest.id]);

  const inviteUrl = `https://cronium.app/invite/${inviteSlug}`;

  const invitablePeers = useMemo(() => {
    const existingIds = new Set(nest.members.map((m) => m.id));
    const q = inviteSearch.trim().toLowerCase();

    return Object.values(PEER_PROFILES).filter((p) => {
      if (existingIds.has(p.id)) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.handle.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q) ||
        p.organization.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q)
      );
    });
  }, [nest.members, inviteSearch]);

  if (!open) return null;

  const handleCoverFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPreviewCover(reader.result);
        onUpdateNest(nest.id, { coverImage: reader.result });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleCopyInvite = () => {
    try {
      void navigator.clipboard?.writeText(inviteUrl);
    } catch {
      // Clipboard fallback ignored
    }
    setCopiedInviteLink(true);
    window.setTimeout(() => setCopiedInviteLink(false), 2000);
  };

  const handleCopySharedLink = (link: NestSharedLink) => {
    try {
      void navigator.clipboard?.writeText(link.url);
    } catch {
      // Clipboard fallback ignored
    }
    setCopiedSharedLinkId(link.id);
    window.setTimeout(() => setCopiedSharedLinkId(null), 1800);
  };

  const togglePeerSelection = (peerId: string) => {
    setSelectedPeerIds((prev) =>
      prev.includes(peerId) ? prev.filter((id) => id !== peerId) : [...prev, peerId]
    );
  };

  const handleInviteSelected = () => {
    if (selectedPeerIds.length === 0) return;
    const count = selectedPeerIds.length;
    selectedPeerIds.forEach((id) => onInviteMemberToNest(nest.id, id));
    setSelectedPeerIds([]);
    setInviteToast(`Invited ${count} ${count === 1 ? 'person' : 'people'} to ${nest.name}`);
    window.setTimeout(() => setInviteToast(null), 2600);
  };

  const handleDone = () => {
    const trimmedName = editName.trim();
    const trimmedDesc = editDesc.trim();
    const patch: Partial<Pick<Nest, 'name' | 'description' | 'coverImage'>> = {};
    if (trimmedName && trimmedName !== nest.name) patch.name = trimmedName;
    if (trimmedDesc && trimmedDesc !== nest.description) patch.description = trimmedDesc;
    if (previewCover && previewCover !== nest.coverImage) patch.coverImage = previewCover;
    if (Object.keys(patch).length > 0) {
      onUpdateNest(nest.id, patch);
    }
    onClose();
  };

  const visibleMedia = showAllMedia ? nestMedia : nestMedia.slice(0, 6);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${nest.name} profile`}
      className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-[2px] flex items-start justify-center pt-5 sm:pt-8 px-3 pb-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[432px] max-h-[calc(100vh-3.25rem)] flex flex-col bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-[28px] shadow-[0_24px_64px_rgba(15,23,42,0.22)] overflow-hidden"
      >
        {/* Top Sticky Header */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0 bg-white dark:bg-slate-900">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Change Nest photo"
              className="relative w-12 h-12 rounded-full shrink-0 group cursor-pointer focus:outline-none"
            >
              <div className="w-12 h-12 rounded-full overflow-hidden bg-slate-900 ring-1 ring-slate-200 dark:ring-slate-700">
                {previewCover ? (
                  <img
                    src={previewCover}
                    alt={nest.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:opacity-90 transition-opacity"
                  />
                ) : (
                  <div
                    className="w-full h-full flex items-center justify-center text-white text-xs font-bold"
                    style={{ backgroundColor: nest.accentHex }}
                  >
                    {nest.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs flex items-center justify-center text-slate-700 dark:text-slate-200 group-hover:border-[#5B43F6] group-hover:text-[#5B43F6] transition-colors">
                <Pencil className="w-2.5 h-2.5" />
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleCoverFileChange}
                className="hidden"
              />
            </button>

            <div className="min-w-0">
              <h2 className="text-[16px] font-extrabold text-slate-900 dark:text-white leading-tight truncate">
                {editName.trim() || nest.name}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1 flex-wrap">
                <span className="tabular-nums font-semibold text-slate-600 dark:text-slate-300">
                  {nest.activeMembers}
                </span>
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                  Online
                </span>
                <span className="text-slate-300 dark:text-slate-600">·</span>
                <span className="tabular-nums">{nest.members.length} members</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Nest profile"
            className="w-9 h-9 rounded-full bg-[#F3F4F6] dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div
          ref={scrollBodyRef}
          className="flex-1 overflow-y-auto px-5 py-4 space-y-5"
        >
          {/* Nest Name */}
          <div className="space-y-1.5">
            <label
              htmlFor="nest-profile-name"
              className="block text-[13px] font-bold text-slate-900 dark:text-white"
            >
              Nest Name
            </label>
            <input
              id="nest-profile-name"
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              maxLength={80}
              className="w-full h-11 px-3.5 rounded-2xl bg-[#F8FAFC] dark:bg-slate-950 border border-slate-200/85 dark:border-slate-800 text-[13.5px] font-medium text-slate-900 dark:text-white focus:outline-none focus:border-[#5B43F6] focus:bg-white dark:focus:bg-slate-900 transition-colors"
            />
          </div>

          {/* About */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="nest-profile-about"
                className="text-[13px] font-bold text-slate-900 dark:text-white"
              >
                About
              </label>
              <span className="text-xs font-medium text-slate-400 tabular-nums">
                {editDesc.length}/240
              </span>
            </div>
            <textarea
              id="nest-profile-about"
              rows={3}
              maxLength={240}
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              className="w-full p-3.5 rounded-2xl bg-[#F8FAFC] dark:bg-slate-950 border border-slate-200/85 dark:border-slate-800 text-[13.5px] leading-relaxed text-slate-800 dark:text-slate-100 resize-none focus:outline-none focus:border-[#5B43F6] focus:bg-white dark:focus:bg-slate-900 transition-colors"
            />
          </div>

          {/* Segmented Media / Links Bar + Grid */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3.5">
            <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80">
              <button
                type="button"
                onClick={() => setActiveResourceTab('media')}
                className={`py-2 px-3 rounded-xl text-[13px] flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeResourceTab === 'media'
                    ? 'bg-white dark:bg-slate-900 text-[#5B43F6] dark:text-[#818CF8] font-bold shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 font-semibold hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <ImageIcon className="w-4 h-4" />
                <span>Media</span>
                <span className="text-[11px] font-extrabold tabular-nums">
                  {nestMedia.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveResourceTab('links')}
                className={`py-2 px-3 rounded-xl text-[13px] flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeResourceTab === 'links'
                    ? 'bg-white dark:bg-slate-900 text-[#5B43F6] dark:text-[#818CF8] font-bold shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 font-semibold hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Link2 className="w-4 h-4" />
                <span>Links</span>
                <span className="text-[11px] font-bold tabular-nums">
                  {nestLinks.length}
                </span>
              </button>
            </div>

            {activeResourceTab === 'media' ? (
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  {visibleMedia.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setLightboxMedia(item)}
                      className="relative aspect-square rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 group cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#5B43F6]"
                    >
                      <img
                        src={item.src}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      {item.type === 'video' && (
                        <>
                          <div className="absolute inset-0 bg-slate-950/20 flex items-center justify-center">
                            <span className="w-9 h-9 rounded-full bg-slate-950/60 backdrop-blur-[2px] text-white flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                              <Play className="w-4 h-4 fill-white ml-0.5" />
                            </span>
                          </div>
                          {item.duration && (
                            <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-slate-950/75 text-[10px] font-bold text-white tabular-nums">
                              {item.duration}
                            </span>
                          )}
                        </>
                      )}
                    </button>
                  ))}
                </div>

                {nestMedia.length > 6 && (
                  <button
                    type="button"
                    onClick={() => setShowAllMedia((s) => !s)}
                    className="w-full h-10 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-[13px] font-semibold text-slate-600 dark:text-slate-300 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>{showAllMedia ? 'See less' : 'See more'}</span>
                    {showAllMedia ? (
                      <ChevronUp className="w-4 h-4 text-slate-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    )}
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                {nestLinks.map((link) => {
                  const isCopied = copiedSharedLinkId === link.id;
                  return (
                    <div
                      key={link.id}
                      className="p-3 rounded-2xl border border-slate-200/85 dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-950/70 flex items-center justify-between gap-2.5"
                    >
                      <div className="min-w-0">
                        <div className="text-[13px] font-bold text-slate-900 dark:text-white truncate">
                          {link.title}
                        </div>
                        <div className="text-[11.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5 flex items-center gap-1.5">
                          <ExternalLink className="w-3 h-3 shrink-0 text-[#5B43F6]" />
                          <span className="truncate">{link.domain}</span>
                          <span>·</span>
                          <span className="truncate">{link.sharedBy}</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopySharedLink(link)}
                        className={`h-8 px-2.5 rounded-xl text-[11.5px] font-semibold flex items-center gap-1 shrink-0 transition-colors cursor-pointer ${
                          isCopied
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#5B43F6]/40 hover:text-[#5B43F6]'
                        }`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Copy Link */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
            <div className="flex items-center gap-1.5">
              <Link2 className="w-4 h-4 text-[#5B43F6]" />
              <span className="text-[13.5px] font-bold text-slate-900 dark:text-white">
                Copy Link
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 pl-3.5 pr-1.5 py-1.5 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200/90 dark:border-slate-800">
              <span className="text-[13px] text-slate-600 dark:text-slate-300 truncate select-all">
                {inviteUrl}
              </span>
              <button
                type="button"
                onClick={handleCopyInvite}
                className={`h-8 px-3 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer ${
                  copiedInviteLink
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                    : 'bg-[#F3F4F6] dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100'
                }`}
              >
                {copiedInviteLink ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-500 dark:text-slate-300" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Invite People */}
          <div
            ref={inviteSectionRef}
            className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3"
          >
            <div>
              <div className="flex items-center gap-1.5">
                <UserPlus className="w-4 h-4 text-[#5B43F6]" />
                <span className="text-[13.5px] font-bold text-slate-900 dark:text-white">
                  Invite People
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Add anyone to this nest, even outside shared interests.
              </p>
            </div>

            {inviteToast && (
              <div className="px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 shrink-0" />
                <span>{inviteToast}</span>
              </div>
            )}

            {aiPromptOpen ? (
              <AiPeoplePromptPanel
                initialQuery={inviteSearch}
                currentUser={currentUser}
                followedAuthorIds={followedAuthorIds}
                onToggleFollow={onToggleFollow}
                onMessagePeer={(peerId) => {
                  onClose();
                  onMessagePeer(peerId);
                }}
                onOpenUserProfile={(profileIdOrName) => {
                  onClose();
                  onOpenUserProfile(profileIdOrName);
                }}
                onBack={() => setAiPromptOpen(false)}
              />
            ) : (
              <>
                {/* Search Input + AI Star Button */}
                <div className="relative flex items-center">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                  <input
                    type="text"
                    value={inviteSearch}
                    onChange={(e) => setInviteSearch(e.target.value)}
                    placeholder="Name, @handle, or email..."
                    className="w-full h-11 pl-10 pr-12 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200/90 dark:border-slate-800 text-[13px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#5B43F6]"
                  />
                  <button
                    type="button"
                    onClick={() => setAiPromptOpen(true)}
                    title="Find people with AI prompt"
                    aria-label="Open AI people prompt"
                    className="absolute right-1.5 w-8 h-8 rounded-xl bg-[#F3EFFF] dark:bg-indigo-950/70 text-[#5B43F6] dark:text-[#818CF8] hover:bg-[#E7DFFF] flex items-center justify-center transition-all cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                  </button>
                </div>

                {/* Candidate People Stack */}
                <div className="space-y-2">
                  {invitablePeers.length === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
                      Everyone matching this search is already in this nest.
                    </p>
                  ) : (
                    invitablePeers.slice(0, 6).map((peer) => {
                      const isSelected = selectedPeerIds.includes(peer.id);
                      return (
                        <div
                          key={peer.id}
                          className={`px-3 py-2.5 rounded-2xl border flex items-center justify-between gap-2.5 transition-colors ${
                            isSelected
                              ? 'border-[#5B43F6]/45 bg-[#F8F6FF] dark:bg-indigo-950/25'
                              : 'border-slate-200/85 dark:border-slate-800 bg-white dark:bg-slate-900'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Avatar
                              name={peer.name}
                              src={peer.avatar}
                              size="md"
                              shape="circle"
                            />
                            <div className="min-w-0">
                              <div className="text-[13.5px] font-bold text-slate-900 dark:text-white truncate">
                                {peer.name}
                              </div>
                              <div className="text-[12px] text-slate-500 dark:text-slate-400 truncate">
                                {peer.role} · {peer.organization}
                              </div>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => togglePeerSelection(peer.id)}
                            className={`h-8 px-3 rounded-full text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-[#5B43F6] text-white'
                                : 'bg-[#F3F4F6] dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            {isSelected ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>Added</span>
                              </>
                            ) : (
                              <>
                                <UserPlus className="w-3.5 h-3.5" />
                                <span>Add</span>
                              </>
                            )}
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Full-Width Invite Button */}
                <button
                  type="button"
                  onClick={handleInviteSelected}
                  disabled={selectedPeerIds.length === 0}
                  className={`w-full h-11 rounded-2xl text-[13.5px] font-bold flex items-center justify-center gap-2 transition-all ${
                    selectedPeerIds.length > 0
                      ? 'bg-[#5B43F6] hover:bg-[#4A32E5] text-white shadow-xs cursor-pointer'
                      : 'bg-[#F3F4F6] dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-default'
                  }`}
                >
                  <UserPlus className="w-4 h-4" />
                  <span>
                    {selectedPeerIds.length > 0
                      ? `Invite (${selectedPeerIds.length})`
                      : 'Invite'}
                  </span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Sticky Bottom Done Footer */}
        <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
          <button
            type="button"
            onClick={handleDone}
            className="w-full h-11 rounded-full bg-[#6333FF] hover:bg-[#5224EB] text-white text-sm font-bold shadow-[0_6px_20px_rgba(99,51,255,0.28)] transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>

      {/* Media Lightbox Preview */}
      {lightboxMedia && (
        <div
          className="fixed inset-0 z-[60] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxMedia(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-lg w-full bg-slate-900 rounded-3xl overflow-hidden border border-slate-700/80 shadow-2xl"
          >
            <div className="relative aspect-[4/3] bg-black">
              <img
                src={lightboxMedia.src}
                alt={lightboxMedia.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              {lightboxMedia.type === 'video' && (
                <div className="absolute inset-0 bg-slate-950/25 flex flex-col items-center justify-center gap-2">
                  <span className="w-14 h-14 rounded-full bg-white/90 text-slate-900 flex items-center justify-center shadow-lg">
                    <Play className="w-6 h-6 fill-slate-900 ml-0.5" />
                  </span>
                  {lightboxMedia.duration && (
                    <span className="px-2.5 py-1 rounded-full bg-slate-950/75 text-xs font-bold text-white tabular-nums">
                      Clip · {lightboxMedia.duration}
                    </span>
                  )}
                </div>
              )}
              <button
                type="button"
                onClick={() => setLightboxMedia(null)}
                aria-label="Close media preview"
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-slate-950/70 hover:bg-slate-950 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="px-4 py-3 flex items-center justify-between gap-2 text-white">
              <span className="text-sm font-bold truncate">{lightboxMedia.title}</span>
              <span className="text-xs text-slate-400 shrink-0">{nest.name}</span>
            </div>
          </div>
        </div>
      )}
    </div>,
    document.body
  );
}
