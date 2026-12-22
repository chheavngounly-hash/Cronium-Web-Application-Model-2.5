import { useMemo, useState } from 'react';
import {
  Check,
  ChevronRight,
  MessageSquare,
  Send,
  Sparkles,
} from 'lucide-react';
import type { HomeOnboardingPrompts, Nest, RustNestMatchResult } from '../types/cronium';

interface HomeMatchedResultsProps {
  nests: Nest[];
  prompts: HomeOnboardingPrompts;
  aiMatches: RustNestMatchResult[];
  aiSummary?: string | null;
  aiLoading?: boolean;
  homeJoinedIds: string[];
  slotsUsed: number;
  slotsTotal: number;
  onToggleJoinMatchedNest: (nestId: string) => void;
  onOpenNest: (nestId: string, channelName?: string) => void;
  onOpenSlotsModal: () => void;
}

interface FeedbackItem {
  id: string;
  text: string;
  timestamp: string;
}

const FEEDBACK_STORAGE_KEY = 'cronium_home_feedback_v1';

function loadFeedbackItems(): FeedbackItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(FEEDBACK_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as FeedbackItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function extractTerms(prompts: HomeOnboardingPrompts): string[] {
  return `${prompts.rightNow}, ${prompts.topics}, ${prompts.offlineFun}`
    .split(/[,;\n]+/)
    .map((t) => t.trim().toLowerCase())
    .filter((t) => t.length >= 2);
}

function scoreNestAgainstPrompts(
  nest: Nest,
  prompts: HomeOnboardingPrompts,
  aiMatch?: RustNestMatchResult
): { score: number; channel: string } {
  const terms = extractTerms(prompts);
  const haystack = `${nest.name} ${nest.category} ${nest.description} ${nest.tags.join(' ')}`.toLowerCase();

  let matchedCount = 0;
  for (const term of terms) {
    const words = term.split(/\s+/).filter((w) => w.length > 2);
    if (haystack.includes(term) || words.some((w) => haystack.includes(w))) {
      matchedCount += 1;
    }
  }

  const baseScore =
    aiMatch?.matchPercent ??
    Math.min(99, Math.max(76, nest.matchPercent - 4 + matchedCount * 4));
  const defaultChannel = aiMatch?.recommendedChannel ?? nest.channels[0]?.name ?? 'general';

  return {
    score: baseScore,
    channel: defaultChannel,
  };
}

export function HomeMatchedResults({
  nests,
  prompts,
  aiMatches,
  aiLoading = false,
  homeJoinedIds,
  slotsUsed,
  slotsTotal,
  onToggleJoinMatchedNest,
  onOpenNest,
  onOpenSlotsModal,
}: HomeMatchedResultsProps) {
  const [showMoreCommunities, setShowMoreCommunities] = useState(false);
  const [feedbackDraft, setFeedbackDraft] = useState('');
  const [feedbackItems, setFeedbackItems] = useState<FeedbackItem[]>(() => loadFeedbackItems());
  const [feedbackSentNotice, setFeedbackSentNotice] = useState(false);

  const rankedNests = useMemo(() => {
    const aiMap = new Map(aiMatches.map((m) => [m.nestId, m]));
    return nests
      .map((nest) => {
        const result = scoreNestAgainstPrompts(nest, prompts, aiMap.get(nest.id));
        return { nest, ...result };
      })
      .sort((a, b) => b.score - a.score);
  }, [nests, prompts, aiMatches]);

  const topMatches = rankedNests.slice(0, 5);
  const moreMatches = rankedNests.slice(5);

  const handleSubmitFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = feedbackDraft.trim();
    if (!trimmed) return;
    const nextItem: FeedbackItem = {
      id: `fb_${Date.now()}`,
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setFeedbackItems((prev) => {
      const next = [nextItem, ...prev].slice(0, 10);
      try {
        window.localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
    setFeedbackDraft('');
    setFeedbackSentNotice(true);
    window.setTimeout(() => setFeedbackSentNotice(false), 2600);
  };

  const renderJoinCard = (nest: Nest, channel: string, isHighlighted = false) => {
    const isJoinedHere = homeJoinedIds.includes(nest.id);
    const atCapacity = !isJoinedHere && slotsUsed >= slotsTotal;

    return (
      <article
        key={nest.id}
        className={`bg-white dark:bg-slate-900 rounded-[24px] border shadow-[0_3px_14px_rgba(15,23,42,0.03)] transition-all duration-200 p-4 ${
          isHighlighted
            ? 'border-[#C4B5FD] dark:border-indigo-500/60 shadow-[0_4px_18px_rgba(99,59,245,0.08)]'
            : 'border-slate-200/85 dark:border-slate-800 hover:border-[#8B7BFF]/65 dark:hover:border-[#818CF8]/45'
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          {/* Left Thumbnail + Community Name + Active Members */}
          <button
            type="button"
            onClick={() => onOpenNest(nest.id, channel)}
            className="flex items-center gap-3.5 min-w-0 flex-1 text-left group cursor-pointer focus-visible:outline-none"
          >
            <div className="w-[52px] h-[52px] rounded-[16px] overflow-hidden shrink-0 ring-1 ring-slate-200/80 dark:ring-slate-700 bg-slate-900">
              {nest.coverImage ? (
                <img
                  src={nest.coverImage}
                  alt={nest.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                />
              ) : (
                <div
                  className="w-full h-full flex items-center justify-center text-white text-sm font-extrabold"
                  style={{ backgroundColor: nest.accentHex }}
                >
                  {nest.name.slice(0, 2).toUpperCase()}
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-[15.5px] font-extrabold text-slate-900 dark:text-white group-hover:text-[#633BF5] dark:group-hover:text-[#A5B4FC] truncate leading-snug transition-colors">
                {nest.name}
              </h3>
              <div className="flex items-center gap-1.5 mt-1 text-[12.5px] text-slate-500 dark:text-slate-400 tabular-nums">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                <span>{nest.activeMembers} active members</span>
              </div>
            </div>
          </button>

          {/* Right Rounded-Full Purple Join Pill */}
          <button
            type="button"
            onClick={() => onToggleJoinMatchedNest(nest.id)}
            className={`h-10 px-5 rounded-full text-[13.5px] font-bold inline-flex items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-all active:scale-[0.97] cursor-pointer ${
              isJoinedHere
                ? 'bg-[#E7F9F0] hover:bg-[#D5F5E5] dark:bg-emerald-950/60 text-[#0F9D58] dark:text-emerald-400'
                : atCapacity
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90'
                  : 'bg-gradient-to-r from-[#6D4AFF] via-[#633BF5] to-[#5B3CF5] hover:brightness-105 text-white shadow-[0_6px_18px_rgba(99,59,245,0.3)]'
            }`}
          >
            {isJoinedHere ? (
              <>
                <Check className="w-4 h-4 stroke-[2.5]" />
                <span>Joined</span>
              </>
            ) : atCapacity ? (
              <>
                <span>Unlock</span>
                <ChevronRight className="w-4 h-4 stroke-[2.5]" />
              </>
            ) : (
              <>
                <span>Join</span>
                <ChevronRight className="w-4 h-4 stroke-[2.5]" />
              </>
            )}
          </button>
        </div>

        {/* Bottom Soft Rounded Tag Pills */}
        {nest.tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 mt-3.5">
            {nest.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 rounded-full bg-[#F2F4F8] dark:bg-slate-800/90 border border-slate-200/70 dark:border-slate-700/80 text-[12px] font-medium text-slate-600 dark:text-slate-300"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </article>
    );
  };

  return (
    <div className="space-y-3.5">
      {/* Matched Communities Section Header Row matching Images 4 & 5 */}
      <div className="flex items-center justify-between gap-2 px-0.5 pt-1">
        <div className="flex items-center gap-2 min-w-0">
          <Sparkles className="w-4.5 h-4.5 text-[#633BF5] dark:text-[#A5B4FC] shrink-0" />
          <h2 className="text-[16px] sm:text-[17px] font-extrabold tracking-tight text-slate-900 dark:text-white truncate">
            Matched Communities for you
          </h2>
          {aiLoading && (
            <span className="text-[11px] font-semibold text-[#633BF5] dark:text-[#A5B4FC] shrink-0">
              Updating...
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenSlotsModal}
          className="h-8 px-3.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700 hover:border-[#633BF5]/50 text-[12.5px] font-semibold text-slate-700 dark:text-slate-200 tabular-nums whitespace-nowrap shrink-0 transition-colors cursor-pointer"
        >
          {slotsUsed}/{slotsTotal} Nests
        </button>
      </div>

      {/* Top 5 Matched Community Cards matching Images 5 & 6 */}
      <div className="space-y-3">
        {topMatches.map(({ nest, channel }, idx) =>
          renderJoinCard(nest, channel, idx === topMatches.length - 1)
        )}
      </div>

      {/* Centered Divider: — More communities for you — */}
      {moreMatches.length > 0 && (
        <div className="pt-1">
          <button
            type="button"
            onClick={() => setShowMoreCommunities((prev) => !prev)}
            className="w-full flex items-center justify-center gap-2.5 py-2 text-[12.5px] font-medium text-slate-500 dark:text-slate-400 hover:text-[#633BF5] dark:hover:text-[#A5B4FC] transition-colors cursor-pointer"
          >
            <span className="w-3.5 h-[1.5px] rounded-full bg-slate-400/75 dark:bg-slate-600" />
            <span>
              {showMoreCommunities
                ? 'Hide extra communities'
                : 'More communities for you'}
            </span>
            <span className="w-3.5 h-[1.5px] rounded-full bg-slate-400/75 dark:bg-slate-600" />
          </button>

          {showMoreCommunities && (
            <div className="space-y-3 pt-2 view-enter">
              {moreMatches.map(({ nest, channel }) => renderJoinCard(nest, channel))}
            </div>
          )}
        </div>
      )}

      {/* Feedback & Comments Card matching Images 5 & 6 */}
      <section className="bg-white dark:bg-slate-900 rounded-[24px] border border-slate-200/85 dark:border-slate-800 p-4 sm:p-5 space-y-3.5 shadow-[0_3px_14px_rgba(15,23,42,0.03)]">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-[#F2F4F8] dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
            <MessageSquare className="w-4.5 h-4.5" />
          </span>
          <div className="min-w-0">
            <h3 className="text-[15px] font-extrabold text-slate-900 dark:text-white leading-snug">
              Feedback &amp; Comments
            </h3>
            <p className="text-[12.5px] text-slate-500 dark:text-slate-400 mt-0.5">
              Share your feedback or comments
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmitFeedback} className="flex items-center gap-2.5">
          <input
            type="text"
            value={feedbackDraft}
            onChange={(e) => setFeedbackDraft(e.target.value)}
            placeholder="Write your feedback or comments..."
            aria-label="Write your feedback or comments"
            className="flex-1 min-w-0 h-11 px-4 rounded-full bg-[#F8FAFC] dark:bg-slate-950 border border-slate-200/90 dark:border-slate-700 text-[13px] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#633BF5] transition-colors"
          />
          <button
            type="submit"
            className="h-11 px-5 rounded-full bg-gradient-to-r from-[#6D4AFF] via-[#633BF5] to-[#5B3CF5] hover:brightness-105 text-white text-[13.5px] font-bold inline-flex items-center justify-center gap-1.5 shadow-[0_6px_16px_rgba(99,59,245,0.28)] whitespace-nowrap shrink-0 active:scale-[0.97] transition-all cursor-pointer"
          >
            <Send className="w-3.5 h-3.5 shrink-0" />
            <span>Send</span>
          </button>
        </form>

        {feedbackSentNotice && (
          <p className="text-[12px] font-semibold text-emerald-600 dark:text-emerald-400">
            Thanks for sharing your feedback!
          </p>
        )}

        {feedbackItems.length > 0 && (
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
            {feedbackItems.slice(0, 3).map((item) => (
              <div
                key={item.id}
                className="px-3.5 py-2 rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70 flex items-baseline justify-between gap-3"
              >
                <p className="text-[12.5px] text-slate-700 dark:text-slate-200 leading-snug">
                  {item.text}
                </p>
                <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                  {item.timestamp}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
