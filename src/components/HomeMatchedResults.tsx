import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Edit3,
  Plus,
  RotateCcw,
  Sparkles,
  Users,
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
): { score: number; matchedKeywords: string[]; reason: string; channel: string } {
  const terms = extractTerms(prompts);
  const haystack = `${nest.name} ${nest.category} ${nest.description} ${nest.tags.join(' ')}`.toLowerCase();

  const matchedKeywords: string[] = [];
  for (const term of terms) {
    const words = term.split(/\s+/).filter((w) => w.length > 2);
    if (haystack.includes(term) || words.some((w) => haystack.includes(w))) {
      matchedKeywords.push(term);
    }
  }

  const baseScore = aiMatch?.matchPercent ?? Math.min(99, Math.max(76, nest.matchPercent - 4 + matchedKeywords.length * 4));
  const defaultChannel = aiMatch?.recommendedChannel ?? nest.channels[0]?.name ?? 'general';

  const fallbackReason =
    matchedKeywords.length > 0
      ? `Matches your interests in ${matchedKeywords
          .slice(0, 3)
          .map((k) => k.replace(/\b\w/g, (c) => c.toUpperCase()))
          .join(', ')} with active weekly conversations.`
      : `High-fit ${nest.category.toLowerCase()} circle curated around your Cronium profile and starter goals.`;

  return {
    score: baseScore,
    matchedKeywords,
    reason: aiMatch?.reason || fallbackReason,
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

  const summaryItems = [
    prompts.rightNow.trim() && { label: 'Right Now', value: prompts.rightNow.trim() },
    prompts.topics.trim() && { label: 'Topics', value: prompts.topics.trim() },
    prompts.offlineFun.trim() && { label: 'Offline & Fun', value: prompts.offlineFun.trim() },
  ].filter((x): x is { label: string; value: string } => Boolean(x));

  return (
    <div className="space-y-5">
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

        {/* Clean unboxed summary of user's 3-step inputs */}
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
                    ? 'bg-[#4F39F6] text-white shadow-xs'
                    : 'bg-slate-100/90 dark:bg-slate-800/90 text-slate-600 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-700'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      {/* Matched Communities Stack (sized cleanly for Me middle column) */}
      <div className="grid grid-cols-1 gap-3.5">
        {filteredNests.map(({ nest, score, reason, channel }) => {
          const isJoinedHere = homeJoinedIds.includes(nest.id);
          const atCapacity = !isJoinedHere && slotsUsed >= slotsTotal;

          return (
            <article
              key={nest.id}
              className="bg-white dark:bg-slate-900 rounded-[24px] border border-slate-200/90 dark:border-slate-800 hover:border-[#4F46E5]/40 dark:hover:border-[#818CF8]/40 shadow-[0_6px_22px_rgba(15,23,42,0.03)] transition-all duration-200 overflow-hidden flex flex-col"
            >
              {/* Cover Banner */}
              <div className="relative h-32 w-full bg-slate-900 overflow-hidden">
                {nest.coverImage ? (
                  <img
                    src={nest.coverImage}
                    alt={nest.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div
                    className="w-full h-full flex items-center justify-center text-white text-xl font-extrabold"
                    style={{ backgroundColor: nest.accentHex }}
                  >
                    {nest.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent" />
                <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-white/80 truncate">
                      {nest.category}
                    </p>
                    <h3 className="text-[16px] font-bold text-white truncate leading-snug">
                      {nest.name}
                    </h3>
                  </div>
                  <span className="font-mono tabular-nums text-[12px] font-bold text-white shrink-0">
                    {score}% match
                  </span>
                </div>
              </div>

              {/* Card Content */}
              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300 tabular-nums">
                      <Users className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#818CF8]" />
                      {nest.activeMembers} active
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{nest.totalMembers.toLocaleString()} members</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-[11.5px] text-[#4F46E5] dark:text-[#818CF8]">
                      #{channel}
                    </span>
                  </div>

                  <p className="text-[13.5px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    {reason}
                  </p>

                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {nest.tags.slice(0, 4).join(' · ')}
                  </p>
                </div>

                {/* Action Row */}
                <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => onToggleJoinMatchedNest(nest.id)}
                    className={`flex-1 h-10 px-4 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-all active:scale-[0.98] cursor-pointer ${
                      isJoinedHere
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/80 hover:bg-emerald-100/70'
                        : atCapacity
                          ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90'
                          : 'bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] hover:from-[#5233E6] hover:to-[#6030E8] text-white shadow-xs'
                    }`}
                  >
                    {isJoinedHere ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Joined</span>
                      </>
                    ) : atCapacity ? (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Unlock Slot to Join</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Join Community</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenNest(nest.id, channel)}
                    className="h-10 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  >
                    <span>Open</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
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
          className="h-10 px-4 rounded-xl bg-gradient-to-r from-[#5B3CF5] via-[#4F6AF5] to-[#0EA5E9] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 shadow-xs hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Ask Cronium AI</span>
        </button>
      </div>
    </div>
  );
}
