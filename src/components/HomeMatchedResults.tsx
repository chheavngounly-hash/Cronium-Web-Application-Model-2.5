import { useMemo, useState } from 'react';
import {
  Check,
  ChevronRight,
  Edit3,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type { HomeOnboardingPrompts, Nest, RustNestMatchResult } from '../types/cronium';

interface HomeMatchedResultsProps {
  nests: Nest[];
  prompts: HomeOnboardingPrompts;
  aiMatches: RustNestMatchResult[];
  aiSummary: string | null;
  aiLoading: boolean;
  homeJoinedIds: string[];
  slotsUsed: number;
  slotsTotal: number;
  onToggleJoinMatchedNest: (nestId: string) => void;
  onOpenNest: (nestId: string, channelName?: string) => void;
  onRefinePrompts: () => void;
  onStartOver: () => void;
  onAskCroniumAI: (prefill?: string) => void;
}

const FILTER_TABS = [
  'All topics',
  'AI & Startups',
  'Robotics & Space',
  'Creative & Audio',
  'Outdoors & Fun',
] as const;

type FilterTab = (typeof FILTER_TABS)[number];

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
  aiSummary,
  aiLoading,
  homeJoinedIds,
  slotsUsed,
  slotsTotal,
  onToggleJoinMatchedNest,
  onOpenNest,
  onRefinePrompts,
  onStartOver,
  onAskCroniumAI,
}: HomeMatchedResultsProps) {
  const [activeFilter, setActiveFilter] = useState<FilterTab>('All topics');

  const rankedNests = useMemo(() => {
    const aiMap = new Map(aiMatches.map((m) => [m.nestId, m]));
    return nests
      .map((nest) => {
        const result = scoreNestAgainstPrompts(nest, prompts, aiMap.get(nest.id));
        return { nest, ...result };
      })
      .sort((a, b) => b.score - a.score);
  }, [nests, prompts, aiMatches]);

  const filteredNests = useMemo(() => {
    if (activeFilter === 'All topics') return rankedNests;
    return rankedNests.filter(({ nest }) => {
      const hay = `${nest.name} ${nest.category} ${nest.tags.join(' ')}`.toLowerCase();
      if (activeFilter === 'AI & Startups') {
        return /ai|startup|ml|open-source|mvp|founder|hackathon|quantum|research/.test(hay);
      }
      if (activeFilter === 'Robotics & Space') {
        return /robot|space|hardware|physics|quantum/.test(hay);
      }
      if (activeFilter === 'Creative & Audio') {
        return /art|design|music|audio|photo|creative|podcast/.test(hay);
      }
      if (activeFilter === 'Outdoors & Fun') {
        return /hik|coffee|trail|chess|outdoor|travel|local|photo/.test(hay);
      }
      return true;
    });
  }, [rankedNests, activeFilter]);

  const topMatches = filteredNests.slice(0, 5);
  const moreMatches = filteredNests.slice(5);

  const summaryItems = [
    prompts.rightNow.trim() && { label: 'Right Now', value: prompts.rightNow.trim() },
    prompts.topics.trim() && { label: 'Topics', value: prompts.topics.trim() },
    prompts.offlineFun.trim() && { label: 'Offline & Fun', value: prompts.offlineFun.trim() },
  ].filter((x): x is { label: string; value: string } => Boolean(x));

  const renderJoinCard = (nest: Nest, channel: string) => {
    const isJoinedHere = homeJoinedIds.includes(nest.id);
    const atCapacity = !isJoinedHere && slotsUsed >= slotsTotal;

    return (
      <article
        key={nest.id}
        className="bg-white dark:bg-slate-900 rounded-[24px] border border-slate-200/85 dark:border-slate-800 hover:border-[#6C4DFF]/40 dark:hover:border-[#818CF8]/40 shadow-[0_4px_18px_rgba(15,23,42,0.03)] transition-all duration-200 p-4"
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
    <div className="space-y-4">
      {/* Matched Results Header Card */}
      <div className="bg-white dark:bg-slate-900 rounded-[26px] border border-slate-200/90 dark:border-slate-800 shadow-[0_8px_30px_rgba(15,23,42,0.04)] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-[21px] sm:text-[23px] font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
              Explore your matched communities
            </h2>
            <p className="text-[13.5px] text-slate-600 dark:text-slate-400 leading-relaxed">
              {aiSummary
                ? aiSummary
                : aiLoading
                  ? 'Refining community rankings with Cronium AI based on your 3-step profile...'
                  : `Ranked ${rankedNests.length} curated Nests tailored to what you want to build, discuss, and enjoy offline.`}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onRefinePrompts}
              className="h-9 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Answers</span>
            </button>
            <button
              type="button"
              onClick={onStartOver}
              className="h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              title="Restart the 3-step onboarding flow"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          </div>
        </div>

        {/* Summary of user's 3-step inputs */}
        {summaryItems.length > 0 && (
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
            {summaryItems.map((item, idx) => (
              <div key={item.label} className="inline-flex items-center gap-1.5 max-w-full">
                {idx > 0 && (
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                    ·
                  </span>
                )}
                <span className="font-semibold text-slate-700 dark:text-slate-300 shrink-0">
                  {item.label}:
                </span>
                <span className="truncate max-w-[240px] sm:max-w-[300px] text-slate-600 dark:text-slate-400">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Interactive Topic Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter matched communities"
          className="flex items-center gap-1.5 overflow-x-auto pb-0.5 pt-1"
        >
          {FILTER_TABS.map((tab) => {
            const active = activeFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveFilter(tab)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#633BF5] text-white shadow-xs'
                    : 'bg-slate-100/90 dark:bg-slate-800/90 text-slate-600 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-700'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      {/* Matched Communities Join Bars matching Image 2 */}
      <div className="space-y-3">
        {topMatches.map(({ nest, channel }) => renderJoinCard(nest, channel))}

        {moreMatches.length > 0 && (
          <>
            <div className="flex items-center gap-3 py-2 px-4">
              <div className="flex-1 h-px bg-slate-200/80 dark:bg-slate-800" />
              <span className="text-[12.5px] font-medium text-slate-400 dark:text-slate-500 whitespace-nowrap">
                More communities for you
              </span>
              <div className="flex-1 h-px bg-slate-200/80 dark:bg-slate-800" />
            </div>

            {moreMatches.map(({ nest, channel }) => renderJoinCard(nest, channel))}
          </>
        )}
      </div>

      {/* Ask Cronium AI Follow-up Footer Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <p className="text-sm font-bold text-slate-900 dark:text-white">
            Want deeper introductions or a custom Nest recommendation?
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Ask Cronium AI to compare channels or write your first hello in #general.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            onAskCroniumAI(
              `Based on my goals (${prompts.rightNow || 'building and learning'}), topics (${prompts.topics || 'tech and design'}), and hobbies (${prompts.offlineFun || 'coffee and hiking'}), which 2 Cronium Nests should I join first and why?`
            )
          }
          className="h-10 px-4 rounded-xl bg-gradient-to-r from-[#5B3CF5] via-[#633BF5] to-[#7C3AED] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 shadow-xs hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Ask Cronium AI</span>
        </button>
      </div>
    </div>
  );
}
