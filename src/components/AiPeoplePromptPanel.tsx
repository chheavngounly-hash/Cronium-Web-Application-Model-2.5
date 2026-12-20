import { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  MapPin,
  MessageCircle,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Star,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { PEER_PROFILES } from '../data/croniumData';
import type { UserProfile } from '../types/cronium';
import { Avatar } from './Avatar';

export const AI_PEOPLE_SUGGESTED_PROMPTS = [
  'Robotics & autonomous systems',
  'Startup founder who hikes',
  'AI & neural systems researcher',
  'Filmmaker or synth musician',
];

export function computeSharedInterestsCount(peer: UserProfile, currentUser: UserProfile): number {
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
  const hashBoost = (peer.name.length % 3) + 2;
  return Math.max(overlap, hashBoost);
}

interface AiPeoplePromptPanelProps {
  initialQuery?: string;
  currentUser: UserProfile;
  followedAuthorIds: string[];
  onToggleFollow: (authorId: string, authorName: string) => void;
  onMessagePeer: (peerId: string) => void;
  onOpenUserProfile: (profileIdOrName: string) => void;
  onBack: () => void;
  excludeIds?: string[];
  maxResults?: number;
  scrollable?: boolean;
  className?: string;
}

export function AiPeoplePromptPanel({
  initialQuery = '',
  currentUser,
  followedAuthorIds,
  onToggleFollow,
  onMessagePeer,
  onOpenUserProfile,
  onBack,
  excludeIds,
  maxResults,
  scrollable = false,
  className = '',
}: AiPeoplePromptPanelProps) {
  const [query, setQuery] = useState(initialQuery);
  const [submittedQuery, setSubmittedQuery] = useState(initialQuery);
  const [expandedSkillsById, setExpandedSkillsById] = useState<Record<string, boolean>>({});
  const [listening, setListening] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const resultsScrollRef = useRef<HTMLDivElement | null>(null);

  const hasInput = query.trim().length > 0;
  const activeSearchText = (submittedQuery || query).trim();

  const rankedPeers = useMemo(() => {
    const excluded = new Set(excludeIds ?? []);
    const allPeers = Object.values(PEER_PROFILES).filter(
      (p) => p.id !== currentUser.id && !excluded.has(p.id)
    );
    const q = (query.trim() || submittedQuery.trim()).toLowerCase();
    const tokens = q
      .split(/[\s,&]+/)
      .map((t) => t.trim())
      .filter((t) => t.length >= 2);

    const ranked = allPeers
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

    return typeof maxResults === 'number' ? ranked.slice(0, maxResults) : ranked;
  }, [query, submittedQuery, currentUser, excludeIds, maxResults]);

  const handleSendSearch = () => {
    const trimmed = query.trim();
    if (!trimmed) {
      textareaRef.current?.focus();
      return;
    }
    setSubmittedQuery(trimmed);
    resultsScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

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
        const sample = 'AI product designer or startup founder who enjoys hiking';
        setQuery((prev) => (prev.trim() ? prev : sample));
        setSubmittedQuery((prev) => (prev.trim() ? prev : sample));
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
        if (transcript) {
          setQuery(transcript);
          setSubmittedQuery(transcript);
        }
      };
      rec.onerror = () => setListening(false);
      rec.onend = () => setListening(false);
      rec.start();
    } catch {
      setListening(false);
    }
  };

  return (
    <div className={`flex flex-col ${scrollable ? 'min-h-0 flex-1' : 'space-y-3.5'} ${className}`}>
      {/* Purple-Bordered Prompt Card + Suggestion Chips */}
      <div className={scrollable ? 'p-4 pb-3 space-y-3 shrink-0' : 'space-y-3'}>
        <div className="rounded-[22px] border-[1.5px] border-[#7C5CFF] dark:border-[#818CF8] bg-white dark:bg-slate-900 p-3.5 shadow-[0_6px_24px_rgba(108,77,255,0.09)] flex flex-col justify-between gap-2 min-h-[112px]">
          <div className="flex items-start gap-2">
            <textarea
              ref={textareaRef}
              rows={2}
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendSearch();
                }
              }}
              placeholder="Describe who you're looking for (role, hobby, city)..."
              className="flex-1 resize-none bg-transparent text-[13.5px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none leading-relaxed pt-0.5"
            />
            <button
              type="button"
              onClick={onBack}
              aria-label="Close AI prompt search"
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

            {hasInput ? (
              <button
                type="button"
                onClick={handleSendSearch}
                aria-label="Send people search prompt"
                title={`Search "${activeSearchText}"`}
                className="w-9 h-9 rounded-full bg-[#6B33FA] hover:bg-[#5A24E8] text-white shadow-[0_6px_16px_rgba(107,51,250,0.34)] flex items-center justify-center active:scale-95 transition-all cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => textareaRef.current?.focus()}
                aria-label="Run AI people match"
                title="Match people with AI"
                className="w-9 h-9 rounded-full bg-[#EFEAFF] hover:bg-[#E2D9FF] dark:bg-indigo-950/80 dark:hover:bg-indigo-900 text-[#6B33FA] dark:text-[#A5B4FC] flex items-center justify-center transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Tappable Suggestion Chips */}
        <div className="flex flex-wrap items-center gap-2">
          {AI_PEOPLE_SUGGESTED_PROMPTS.map((chip) => {
            const active = query.trim().toLowerCase() === chip.toLowerCase();
            return (
              <button
                key={chip}
                type="button"
                onClick={() => {
                  const nextVal = active ? '' : chip;
                  setQuery(nextVal);
                  setSubmittedQuery(nextVal);
                }}
                className={`px-3 py-1.5 rounded-full text-[12px] font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-[#6B33FA] text-white shadow-xs'
                    : 'bg-[#ECEFF5] hover:bg-[#E3E7F2] dark:bg-slate-800/90 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
                }`}
              >
                {chip}
              </button>
            );
          })}
        </div>
      </div>

      {/* Matched Profile Cards with Follow + Message (Image 2) */}
      <div
        ref={resultsScrollRef}
        className={scrollable ? 'flex-1 overflow-y-auto px-4 pb-5 space-y-3.5' : 'space-y-3.5'}
      >
        {rankedPeers.map(({ peer, sharedCount }) => {
          const isFollowing = followedAuthorIds.includes(peer.id);
          const showAllSkills = Boolean(expandedSkillsById[peer.id]);
          const visibleSkills = showAllSkills ? peer.skills : peer.skills.slice(0, 3);
          const remainingSkills = peer.skills.length - visibleSkills.length;
          const badgeBg = peer.verifiedColor === 'amber' ? 'bg-amber-500' : 'bg-emerald-500';

          return (
            <article
              key={peer.id}
              className="bg-white dark:bg-slate-900 rounded-[24px] border border-[#E5DDFE] hover:border-[#7C3AED]/55 dark:border-slate-800 dark:hover:border-[#818CF8]/45 p-4 shadow-[0_4px_16px_rgba(15,23,42,0.03)] space-y-3.5 transition-colors"
            >
              {/* Header Identity Row */}
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => onOpenUserProfile(peer.id)}
                  className="relative shrink-0 cursor-pointer focus-visible:outline-none"
                  aria-label={`View ${peer.name}'s profile`}
                >
                  <span className="block p-[2px] rounded-full bg-gradient-to-tr from-[#6B33FA] via-[#8B5CF6] to-[#5B43F6]">
                    <span className="block rounded-full p-[1.5px] bg-white dark:bg-slate-900">
                      <Avatar
                        name={peer.name}
                        src={peer.avatar}
                        size="lg"
                        shape="circle"
                        className="w-[50px] h-[50px]"
                      />
                    </span>
                  </span>
                  <span
                    title={peer.status === 'online' ? 'Online' : 'Away'}
                    className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full ring-2 ring-white dark:ring-slate-900 ${
                      peer.status === 'online' ? 'bg-emerald-500' : 'bg-orange-400'
                    }`}
                  />
                </button>

                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => onOpenUserProfile(peer.id)}
                    className="flex items-center gap-1.5 text-left group cursor-pointer"
                  >
                    <span className="text-[15.5px] font-extrabold text-slate-900 dark:text-white group-hover:text-[#6B33FA] dark:group-hover:text-[#A5B4FC] truncate leading-snug transition-colors">
                      {peer.name}
                    </span>
                    <span
                      title={peer.verifiedColor === 'amber' ? 'Pro Verified' : 'Verified Member'}
                      className={`inline-flex items-center justify-center w-[18px] h-[18px] rounded-full text-white shrink-0 ${badgeBg}`}
                    >
                      <Check className="w-3 h-3" strokeWidth={3} />
                    </span>
                  </button>

                  <p className="text-[12.5px] text-slate-600 dark:text-slate-300 truncate mt-0.5">
                    <span>{peer.role}</span>
                    <span className="mx-1 text-slate-300 dark:text-slate-600">·</span>
                    <span className="font-bold text-slate-900 dark:text-white">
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
                    <span className="inline-flex items-center gap-1 font-semibold text-[#6B33FA] dark:text-[#A5B4FC] tabular-nums">
                      <Star className="w-3.5 h-3.5 fill-current shrink-0" />
                      <span>{sharedCount} shared interests</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Bio */}
              <p className="text-[13px] text-slate-700 dark:text-slate-200 leading-relaxed line-clamp-2">
                {peer.bio}
              </p>

              {/* Skill Pills */}
              <div className="flex flex-wrap items-center gap-1.5">
                {visibleSkills.map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1 rounded-full bg-[#F1F5F9] dark:bg-slate-800 text-[12px] font-medium text-slate-700 dark:text-slate-200"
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
                    className="px-3 py-1 rounded-full bg-[#F1F5F9] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 text-[12px] font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                  >
                    +{remainingSkills} more
                  </button>
                )}
              </div>

              {/* Side-by-Side Follow + Message Pill Buttons */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => onToggleFollow(peer.id, peer.name)}
                  className={`h-10.5 rounded-full text-[13px] font-bold inline-flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer ${
                    isFollowing
                      ? 'border border-[#6B33FA]/35 bg-[#F5F2FF] dark:bg-indigo-950/60 text-[#6B33FA] dark:text-[#A5B4FC]'
                      : 'border border-slate-200/95 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-900 dark:text-white'
                  }`}
                >
                  {isFollowing ? (
                    <>
                      <UserCheck className="w-4 h-4 text-[#6B33FA] dark:text-[#A5B4FC]" />
                      <span>Following</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4 text-[#6B33FA] dark:text-[#A5B4FC]" />
                      <span>Follow</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onMessagePeer(peer.id)}
                  className="h-10.5 rounded-full bg-[#6B33FA] hover:bg-[#5A24E8] text-white text-[13px] font-bold inline-flex items-center justify-center gap-1.5 shadow-[0_6px_16px_rgba(107,51,250,0.26)] active:scale-[0.98] transition-all cursor-pointer"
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
  );
}
