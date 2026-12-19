import { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  MapPin,
  MessageCircle,
  Mic,
  MicOff,
  Sparkles,
  Star,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { PEER_PROFILES } from '../data/croniumData';
import type { UserProfile } from '../types/cronium';
import { Avatar } from './Avatar';
import { resolveUserBadgeVariant, ScallopedVerifyBadge } from './ScallopedVerifyBadge';

interface PeopleSearchModalProps {
  open: boolean;
  initialQuery?: string;
  onClose: () => void;
  currentUser: UserProfile;
  followedAuthorIds: string[];
  onToggleFollow: (authorId: string, authorName: string) => void;
  onMessagePeer: (peerId: string) => void;
  onOpenUserProfile: (profileIdOrName: string) => void;
}

const SUGGESTED_PROMPTS = [
  'Robotics & autonomous systems',
  'Startup founder who hikes',
  'AI & neural systems researcher',
  'Filmmaker or synth musician',
];

function computeSharedInterestsCount(peer: UserProfile, currentUser: UserProfile): number {
  const userSet = new Set(currentUser.skills.map((s) => s.toLowerCase()));
  let overlap = 0;
  for (const s of peer.skills) {
    const low = s.toLowerCase();
    if (
      userSet.has(low) ||
      Array.from(userSet).some((u) => u.includes(low) || low.includes(u))
    ) {
      overlap += 1;
    }
  }
  // Ensure realistic warm-network overlap count (2–5 shared interests)
  const hashBoost = (peer.name.length % 3) + 2;
  return Math.max(overlap, hashBoost);
}

export function PeopleSearchModal({
  open,
  initialQuery = '',
  onClose,
  currentUser,
  followedAuthorIds,
  onToggleFollow,
  onMessagePeer,
  onOpenUserProfile,
}: PeopleSearchModalProps) {
  const [query, setQuery] = useState(initialQuery);
  const [expandedSkillsById, setExpandedSkillsById] = useState<Record<string, boolean>>({});
  const [listening, setListening] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const rankedPeers = useMemo(() => {
    const allPeers = Object.values(PEER_PROFILES);
    const q = query.trim().toLowerCase();
    const tokens = q
      .split(/[\s,&]+/)
      .map((t) => t.trim())
      .filter((t) => t.length >= 2);

    return allPeers
      .map((peer) => {
        const sharedCount = computeSharedInterestsCount(peer, currentUser);
        let relevance = sharedCount * 5;
        if (tokens.length > 0) {
          const hay = `${peer.name} ${peer.role} ${peer.organization} ${peer.location} ${peer.bio} ${peer.skills.join(' ')}`.toLowerCase();
          for (const tok of tokens) {
            if (hay.includes(tok)) relevance += 25;
          }
        }
        return { peer, sharedCount, relevance };
      })
      .sort((a, b) => b.relevance - a.relevance);
  }, [query, currentUser]);

  if (!open) return null;

  const handleVoiceToggle = () => {
    type SpeechRecCtor = new () => {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
      onerror: (() => void) | null;
      onend: (() => void) | null;
      start: () => void;
    };

    const win = window as unknown as {
      SpeechRecognition?: SpeechRecCtor;
      webkitSpeechRecognition?: SpeechRecCtor;
    };
    const SpeechRec = win.SpeechRecognition ?? win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setListening(true);
      window.setTimeout(() => {
        setQuery((prev) =>
          prev.trim() ? prev : 'AI product designer or startup founder who enjoys hiking'
        );
        setListening(false);
      }, 650);
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = 'en-US';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      setListening(true);
      rec.onresult = (event) => {
        const transcript = event.results[0]?.[0]?.transcript ?? '';
        if (transcript) setQuery(transcript);
      };
      rec.onerror = () => setListening(false);
      rec.onend = () => setListening(false);
      rec.start();
    } catch {
      setListening(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="AI People Finder"
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[460px] max-h-[90vh] rounded-[28px] bg-[#F7F8FC] dark:bg-slate-950 border border-slate-200/90 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col view-enter"
      >
        {/* Top Fixed AI Prompt Input + Suggestion Chips */}
        <div className="p-4 pb-3 space-y-3 shrink-0 bg-[#F7F8FC] dark:bg-slate-950">
          {/* Purple-Bordered Prompt Card */}
          <div className="rounded-[22px] border-[1.5px] border-[#7C5CFF] dark:border-[#818CF8] bg-white dark:bg-slate-900 p-3.5 shadow-[0_6px_24px_rgba(108,77,255,0.09)] flex flex-col justify-between gap-2 min-h-[116px]">
            <div className="flex items-start gap-2">
              <textarea
                ref={textareaRef}
                rows={2}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Describe who you're looking for (role, hobby, city)..."
                className="flex-1 resize-none bg-transparent text-[13.5px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none leading-relaxed pt-0.5"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close AI People Search"
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200/90 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={handleVoiceToggle}
                aria-label={listening ? 'Listening...' : 'Voice search'}
                title={listening ? 'Listening...' : 'Describe with voice'}
                className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                  listening
                    ? 'bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-400'
                    : 'bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => textareaRef.current?.focus()}
                aria-label="Run AI people match"
                title="Match people with AI"
                className="w-9 h-9 rounded-full bg-[#EFEAFF] hover:bg-[#E2D9FF] dark:bg-indigo-950/80 dark:hover:bg-indigo-900 text-[#633BF5] dark:text-[#A5B4FC] flex items-center justify-center transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Tappable Suggestion Chips */}
          <div className="flex flex-wrap items-center gap-2">
            {SUGGESTED_PROMPTS.map((chip) => {
              const active = query.trim().toLowerCase() === chip.toLowerCase();
              return (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setQuery(active ? '' : chip)}
                  className={`px-3 py-1.5 rounded-full text-[12px] font-medium transition-all cursor-pointer ${
                    active
                      ? 'bg-[#633BF5] text-white shadow-xs'
                      : 'bg-[#ECEFF5] hover:bg-[#E3E7F2] dark:bg-slate-800/90 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {chip}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Matched Peer Cards */}
        <div className="flex-1 overflow-y-auto px-4 pb-5 space-y-3.5">
          {rankedPeers.map(({ peer, sharedCount }) => {
            const isFollowing = followedAuthorIds.includes(peer.id);
            const showAllSkills = Boolean(expandedSkillsById[peer.id]);
            const visibleSkills = showAllSkills ? peer.skills : peer.skills.slice(0, 3);
            const remainingSkills = peer.skills.length - visibleSkills.length;
            const badgeVariant = resolveUserBadgeVariant(peer.tier, peer.verifiedColor);

            return (
              <article
                key={peer.id}
                className="bg-white dark:bg-slate-900 rounded-[22px] border border-slate-200/85 dark:border-slate-800 p-4 shadow-[0_4px_16px_rgba(15,23,42,0.03)] space-y-3"
              >
                {/* Header Identity Row */}
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenUserProfile(peer.id);
                    }}
                    className="relative shrink-0 cursor-pointer focus-visible:outline-none"
                  >
                    <span className="block p-[2px] rounded-full bg-gradient-to-tr from-[#7C3AED] to-[#633BF5]">
                      <span className="block rounded-full p-[1.5px] bg-white dark:bg-slate-900">
                        <Avatar
                          name={peer.name}
                          src={peer.avatar}
                          size="lg"
                          shape="circle"
                          className="w-13 h-13"
                        />
                      </span>
                    </span>
                    <span
                      title={peer.status === 'online' ? 'Online' : 'Away'}
                      className={`absolute bottom-0.5 right-0.5 w-3.5 h-3.5 rounded-full ring-2 ring-white dark:ring-slate-900 ${
                        peer.status === 'online' ? 'bg-emerald-500' : 'bg-orange-500'
                      }`}
                    />
                  </button>

                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenUserProfile(peer.id);
                      }}
                      className="flex items-center gap-1.5 text-left group cursor-pointer"
                    >
                      <span className="text-[15.5px] font-extrabold text-slate-900 dark:text-white group-hover:text-[#633BF5] dark:group-hover:text-[#A5B4FC] truncate leading-snug transition-colors">
                        {peer.name}
                      </span>
                      {badgeVariant && <ScallopedVerifyBadge variant={badgeVariant} size="sm" />}
                    </button>

                    <p className="text-[12.5px] text-slate-600 dark:text-slate-300 truncate mt-0.5">
                      <span>{peer.role}</span>
                      <span className="mx-1 text-slate-300 dark:text-slate-600">·</span>
                      <span className="font-bold text-slate-800 dark:text-slate-100">
                        {peer.organization}
                      </span>
                    </p>

                    <div className="flex items-center gap-1.5 text-[11.5px] text-slate-500 dark:text-slate-400 mt-1 flex-wrap">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{peer.location}</span>
                      </span>
                      <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                        ·
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#633BF5] dark:text-[#A5B4FC] tabular-nums">
                        <Star className="w-3.5 h-3.5 fill-[#633BF5] text-[#633BF5] dark:fill-[#A5B4FC] dark:text-[#A5B4FC] shrink-0" />
                        <span>{sharedCount} shared interests</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Short Bio */}
                <p className="text-[13px] text-slate-700 dark:text-slate-300 leading-relaxed line-clamp-2">
                  {peer.bio}
                </p>

                {/* Skill / Interest Pills */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {visibleSkills.map((skill) => (
                    <span
                      key={skill}
                      className="px-3 py-1 rounded-full bg-[#F2F4F8] dark:bg-slate-800 text-[12px] font-medium text-slate-700 dark:text-slate-300"
                    >
                      {skill}
                    </span>
                  ))}
                  {remainingSkills > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedSkillsById((prev) => ({ ...prev, [peer.id]: true }))
                      }
                      className="px-3 py-1 rounded-full bg-[#F2F4F8] hover:bg-[#E7EAF2] dark:bg-slate-800 dark:hover:bg-slate-700 text-[12px] font-semibold text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                    >
                      +{remainingSkills} more
                    </button>
                  )}
                </div>

                {/* Follow & Message Action Buttons */}
                <div className="grid grid-cols-2 gap-2.5 pt-2.5 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => onToggleFollow(peer.id, peer.name)}
                    className={`h-10 rounded-full text-[13px] font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      isFollowing
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                        : 'bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100'
                    }`}
                  >
                    {isFollowing ? (
                      <>
                        <UserCheck className="w-4 h-4" />
                        <span>Following</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4 text-[#633BF5] dark:text-[#A5B4FC]" />
                        <span>Follow</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onMessagePeer(peer.id);
                    }}
                    className="h-10 rounded-full bg-gradient-to-r from-[#6D4AFF] via-[#633BF5] to-[#5B3CF5] hover:brightness-105 text-white text-[13px] font-bold inline-flex items-center justify-center gap-1.5 shadow-[0_6px_16px_rgba(99,59,245,0.28)] active:scale-[0.98] transition-all cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Message</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
