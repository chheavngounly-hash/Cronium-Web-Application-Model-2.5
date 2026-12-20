import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Check,
  ChevronRight,
  Clock,
  Compass,
  Copy,
  Info,
  Lightbulb,
  Loader2,
  Menu,
  MoreHorizontal,
  Paperclip,
  Plus,
  RefreshCw,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  Trash2,
  Users,
  X,
  Zap,
} from 'lucide-react';
import type {
  Nest,
  RustChatMessage,
  RustMode,
  RustNestMatchResult,
  SeedPost,
} from '../types/cronium';

interface RustAgentPanelProps {
  compact?: boolean;
  userName?: string;
  messages: RustChatMessage[];
  mode: RustMode;
  onModeChange: (mode: RustMode) => void;
  onSendMessage: (text: string, modeOverride?: RustMode) => Promise<void>;
  onStopStreaming: () => void;
  onResetChat: () => void;
  isStreaming: boolean;
  nests: Nest[];
  seeds: SeedPost[];
  onJoinNest: (nestId: string) => void;
  onOpenNest: (nestId: string, channelName?: string) => void;
  onPostIcebreakerToNest?: (nestId: string, channelName: string, content: string) => void;
  onBack?: () => void;
  onExpandFull?: () => void;
}

interface PromptHistoryEntry {
  id: string;
  prompt: string;
  mode: RustMode;
  timestamp: string;
}

const TRY_ASKING_CARDS = [
  {
    id: 'fit_nests',
    icon: Users,
    text: 'Which Nests best fit my current goals and interests?',
  },
  {
    id: 'join_events',
    icon: Calendar,
    text: 'How do I join upcoming events on Cronium?',
  },
  {
    id: 'trending',
    icon: Compass,
    text: "What's trending in the community?",
  },
  {
    id: 'new_nests',
    icon: Lightbulb,
    text: 'What are some new Nests?',
  },
] as const;

const ICEBREAKER_TEMPLATES: Record<'warm' | 'local' | 'showcase', string[]> = {
  warm: [
    'Hey everyone! Quick warm-up from Rust AI: What is one small everyday tool, habit, or shortcut that saved you time this week?',
    'Welcome in! Friendly AI icebreaker: What is something new you learned recently that made you smile or sparked a fresh idea?',
    'Mid-week check-in from Rust AI: If you could pair up with someone in this Nest for a relaxed 30-minute brainstorm, what topic would you pick?',
  ],
  local: [
    'Hey neighbors! Quick local icebreaker from Rust AI: Any favorite quiet café, park trail, or coworking spot in your city you’d recommend for a weekend meetup?',
    'Weekend check-in from Rust AI: Anyone nearby up for a casual Saturday coffee chat or a 30-minute walk-and-talk this week?',
    'Local hello from Rust AI: What’s one neighborhood hangout or community event you’re looking forward to this month?',
  ],
  showcase: [
    'Show & Tell icebreaker from Rust AI: Drop a quick snapshot or one-sentence update on a fun project or creative sketch you’re tinkering with right now!',
    'Community spotlight from Rust AI: Share one helpful resource, guide, or article that beginners in this Nest would genuinely love.',
    'Friday wins from Rust AI: Big or small, what’s one milestone you’re proud of wrapping up this week?',
  ],
};

const STEP1_TOPIC_CHIPS = [
  'AI & Everyday Tools',
  'Open-Source Projects',
  'Design & Product Craft',
  'Space & Robotics',
  'Climate & Clean Tech',
  'Digital Art & Visuals',
  'Local Founders & Makers',
  'Privacy & Trustworthy Tech',
];

const STEP2_OFFLINE_CHIPS = [
  'Weekend Coffee Chats',
  'Hiking & Nature Walks',
  'Book Clubs & Podcasts',
  'Running & Cycling',
  'Food & Local Markets',
  'Photography Walks',
  'Board Games & Trivia',
  'Mentoring & Volunteering',
];

const STEP3_GOAL_CHIPS = [
  'Meet Neighbors Locally',
  'Find Project Collaborators',
  'Learn Practical New Skills',
  'Share Weekly Progress',
  'Join a Peer Feedback Circle',
  'Launch a Side Project',
];

function computeLocalFallbackMatches(prompt: string, nests: Nest[]): RustNestMatchResult[] {
  const lower = prompt.toLowerCase();
  const tokens = lower
    .split(/[^a-z0-9]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 3);

  const scored = nests.map((nest, idx) => {
    const haystack = `${nest.name} ${nest.category} ${nest.description} ${nest.tags.join(' ')}`.toLowerCase();
    let hits = 0;
    for (const token of tokens) {
      if (haystack.includes(token)) hits += 1;
    }
    const baseScore = nest.matchPercent || 82;
    const matchPercent = Math.min(99, Math.max(76, baseScore + hits * 4 - idx * 2));
    const preferredChannel =
      lower.includes('local') || lower.includes('coffee') || lower.includes('neighbor') || lower.includes('walk')
        ? nest.channels.find((c) => c.name === 'local-conversation')?.name ?? nest.channels[0]?.name ?? 'general'
        : nest.channels[0]?.name ?? 'general';

    const matchedTags = nest.tags.filter((t) =>
      tokens.some((tok) => t.toLowerCase().includes(tok) || tok.includes(t.toLowerCase()))
    );

    const reason =
      matchedTags.length > 0
        ? `Strong overlap with ${matchedTags.slice(0, 2).join(' & ')} plus active weekly conversations and local meetups.`
        : `Great community fit for your interests in ${nest.tags.slice(0, 2).join(' and ')} with welcoming members.`;

    return {
      nestId: nest.id,
      matchPercent,
      reason,
      recommendedChannel: preferredChannel,
    };
  });

  return scored.sort((a, b) => b.matchPercent - a.matchPercent).slice(0, 3);
}

/** Crisp glowing purple Sparkle Orb matching the header */
function RustOrbIcon({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const dim =
    size === 'lg' ? 'w-16 h-16' : size === 'sm' ? 'w-10 h-10' : 'w-11 h-11';
  const iconDim =
    size === 'lg' ? 'w-8 h-8' : size === 'sm' ? 'w-5 h-5' : 'w-5.5 h-5.5';
  const shadow =
    size === 'lg'
      ? 'shadow-[0_10px_32px_rgba(99,56,246,0.38)]'
      : 'shadow-[0_6px_18px_rgba(99,56,246,0.3)]';

  return (
    <span
      className={`${dim} rounded-full bg-gradient-to-br from-[#7C3AED] via-[#6338F6] to-[#4F39F6] ${shadow} flex items-center justify-center text-white shrink-0`}
    >
      <Sparkles className={iconDim} strokeWidth={2} />
    </span>
  );
}

/** Glossy 3D-style smiling white robot mascot with glowing purple orbital halo */
function RustRobotMascot() {
  return (
    <div className="relative w-44 h-36 flex items-center justify-center select-none">
      {/* Ambient pastel lavender/periwinkle glow */}
      <div
        aria-hidden="true"
        className="absolute inset-x-4 top-3 bottom-2 rounded-full bg-gradient-to-b from-[#DDD6FE]/65 via-[#C4B5FD]/40 to-transparent dark:from-[#6338F6]/25 dark:via-[#4F46E5]/15 blur-xl pointer-events-none"
      />
      <svg
        viewBox="0 0 220 176"
        className="relative w-full h-full drop-shadow-[0_14px_26px_rgba(99,56,246,0.18)]"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="robotBodyGrad" cx="40%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="68%" stopColor="#F1F5FF" />
            <stop offset="100%" stopColor="#D8D4FE" />
          </radialGradient>
          <radialGradient id="robotTorsoGrad" cx="50%" cy="20%" r="80%">
            <stop offset="0%" stopColor="#F5F3FF" />
            <stop offset="100%" stopColor="#C4B5FD" />
          </radialGradient>
          <linearGradient id="visorGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1E1B4B" />
            <stop offset="55%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#1E1B4B" />
          </linearGradient>
          <linearGradient id="haloGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#C4B5FD" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#818CF8" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#A78BFA" stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id="antennaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#7C3AED" />
            <stop offset="100%" stopColor="#C4B5FD" />
          </linearGradient>
        </defs>

        {/* Back half of orbital halo */}
        <path
          d="M 28 100 C 20 68, 185 40, 194 74"
          fill="none"
          stroke="url(#haloGrad)"
          strokeWidth="7"
          strokeLinecap="round"
          opacity="0.45"
        />

        {/* Soft bottom shadow ellipse */}
        <ellipse cx="110" cy="152" rx="44" ry="8" fill="#8B5CF6" opacity="0.14" />

        {/* Antenna */}
        <line
          x1="126"
          y1="42"
          x2="134"
          y2="24"
          stroke="url(#antennaGrad)"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <circle cx="136" cy="21" r="6" fill="#6338F6" />
        <circle cx="134" cy="19" r="2" fill="#E0E7FF" />

        {/* Mini rounded shoulders/torso */}
        <path
          d="M 76 124 C 76 112, 144 112, 144 124 L 140 140 C 138 147, 82 147, 80 140 Z"
          fill="url(#robotTorsoGrad)"
        />
        <ellipse cx="110" cy="133" rx="16" ry="5" fill="#FFFFFF" opacity="0.65" />

        {/* Side ear pods */}
        <rect x="46" y="72" width="14" height="30" rx="7" fill="#C4B5FD" />
        <rect x="160" y="72" width="14" height="30" rx="7" fill="#C4B5FD" />

        {/* Main glossy white rounded robot head */}
        <rect
          x="56"
          y="40"
          width="108"
          height="84"
          rx="40"
          fill="url(#robotBodyGrad)"
          stroke="#E9E7FF"
          strokeWidth="2"
        />
        {/* Top glossy head highlight */}
        <ellipse cx="102" cy="51" rx="28" ry="6.5" fill="#FFFFFF" opacity="0.88" />

        {/* Deep rounded visor screen */}
        <rect
          x="70"
          y="58"
          width="80"
          height="50"
          rx="22"
          fill="url(#visorGrad)"
          stroke="#4338CA"
          strokeWidth="1.5"
          strokeOpacity="0.45"
        />
        {/* Subtle visor gloss */}
        <path
          d="M 84 64 C 98 61, 122 61, 136 64"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.18"
        />

        {/* Happy smiling glowing eyes (^ ^) */}
        <path
          d="M 85 86 C 89 77, 98 77, 102 86"
          fill="none"
          stroke="#93C5FD"
          strokeWidth="5.5"
          strokeLinecap="round"
          opacity="0.45"
        />
        <path
          d="M 85 86 C 89 77, 98 77, 102 86"
          fill="none"
          stroke="#E0F2FE"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M 118 86 C 122 77, 131 77, 135 86"
          fill="none"
          stroke="#93C5FD"
          strokeWidth="5.5"
          strokeLinecap="round"
          opacity="0.45"
        />
        <path
          d="M 118 86 C 122 77, 131 77, 135 86"
          fill="none"
          stroke="#E0F2FE"
          strokeWidth="3.5"
          strokeLinecap="round"
        />

        {/* Front half of orbital halo */}
        <path
          d="M 28 100 C 38 134, 198 106, 194 74"
          fill="none"
          stroke="url(#haloGrad)"
          strokeWidth="7.5"
          strokeLinecap="round"
          opacity="0.85"
        />

        {/* Floating sparkles */}
        <path
          d="M 38 44 L 41 51 L 48 54 L 41 57 L 38 64 L 35 57 L 28 54 L 35 51 Z"
          fill="#8B5CF6"
          opacity="0.85"
        />
        <path
          d="M 184 114 L 186.5 120 L 192.5 122.5 L 186.5 125 L 184 131 L 181.5 125 L 175.5 122.5 L 181.5 120 Z"
          fill="#6338F6"
          opacity="0.9"
        />
        <circle cx="174" cy="40" r="3" fill="#A78BFA" opacity="0.8" />
        <circle cx="48" cy="126" r="2.5" fill="#818CF8" opacity="0.7" />
        <circle cx="195" cy="100" r="2" fill="#C4B5FD" opacity="0.9" />
      </svg>
    </div>
  );
}

export function RustAgentPanel({
  compact = false,
  userName = 'Jennies Vance',
  messages,
  mode,
  onModeChange,
  onSendMessage,
  onStopStreaming,
  onResetChat,
  isStreaming,
  nests,
  onJoinNest,
  onOpenNest,
  onPostIcebreakerToNest,
  onBack,
  onExpandFull,
}: RustAgentPanelProps) {
  const [input, setInput] = useState('');
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [attachedFileName, setAttachedFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Header Menus, History Drawer & Plugins
  const [historyOpen, setHistoryOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [pluginsOpen, setPluginsOpen] = useState(false);
  const [icebreakerStudioOpen, setIcebreakerStudioOpen] = useState(false);
  const [icebreakerNestId, setIcebreakerNestId] = useState<string>(
    nests.find((n) => n.joined)?.id ?? nests[0]?.id ?? ''
  );
  const [icebreakerChannel, setIcebreakerChannel] = useState<'general' | 'local-conversation'>(
    'general'
  );
  const [icebreakerTone, setIcebreakerTone] = useState<'warm' | 'local' | 'showcase'>('warm');
  const [icebreakerIdx, setIcebreakerIdx] = useState(0);
  const [icebreakerPostedNotice, setIcebreakerPostedNotice] = useState<string | null>(null);
  const [enabledPlugins, setEnabledPlugins] = useState<Record<string, boolean>>({
    nest_matcher: true,
    ai_icebreakers: true,
    seeds_drafter: true,
    events_lookup: true,
  });

  // Prompt History
  const [promptHistory, setPromptHistory] = useState<PromptHistoryEntry[]>([
    {
      id: 'hist_seed_1',
      prompt: 'Which Nests best fit my current goals and interests?',
      mode: 'general',
      timestamp: 'Today',
    },
    {
      id: 'hist_seed_2',
      prompt: 'Help me brainstorm a creative weekend plan',
      mode: 'general',
      timestamp: 'Yesterday',
    },
  ]);

  // 3-Step AI Community Matchmaker State
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3 | 'results'>(1);
  const [selectedTopics, setSelectedTopics] = useState<string[]>(['AI & Everyday Tools']);
  const [customTopics, setCustomTopics] = useState('');
  const [selectedOffline, setSelectedOffline] = useState<string[]>(['Weekend Coffee Chats']);
  const [customOffline, setCustomOffline] = useState('');
  const [selectedGoals, setSelectedGoals] = useState<string[]>(['Find Project Collaborators']);
  const [customGoals, setCustomGoals] = useState('');
  const [matchLoading, setMatchLoading] = useState(false);
  const [matchError, setMatchError] = useState<string | null>(null);
  const [matchSummary, setMatchSummary] = useState<string | null>(null);
  const [matchResults, setMatchResults] = useState<RustNestMatchResult[]>([]);

  const scrollEndRef = useRef<HTMLDivElement>(null);

  const rawFirstName = userName.trim().split(/\s+/)[0] || 'Jennies';
  const firstNameDisplay =
    rawFirstName.charAt(0).toUpperCase() + rawFirstName.slice(1).toLowerCase();
  const hasConversation = messages.some((m) => m.role === 'user');

  useEffect(() => {
    if (hasConversation) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, isStreaming, hasConversation]);

  const recordPromptHistory = (promptText: string, promptMode: RustMode) => {
    const trimmed = promptText.trim();
    if (!trimmed) return;
    const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setPromptHistory((prev) => [
      {
        id: `hist_${Date.now()}`,
        prompt: trimmed,
        mode: promptMode,
        timestamp: nowLabel,
      },
      ...prev.filter((item) => item.prompt !== trimmed).slice(0, 14),
    ]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if ((!trimmed && !attachedFileName) || isStreaming) return;
    const payloadText = attachedFileName
      ? `${trimmed || 'Please help me analyze this file.'} [Attached: ${attachedFileName}]`
      : trimmed;
    setInput('');
    setAttachedFileName(null);
    if (mode === 'matcher') onModeChange('general');
    recordPromptHistory(payloadText, mode === 'matcher' ? 'general' : mode);
    await onSendMessage(payloadText, mode === 'matcher' ? 'general' : mode);
  };

  const handleStarterPromptClick = async (promptText: string) => {
    if (isStreaming) return;
    setHistoryOpen(false);
    setMenuOpen(false);
    setPluginsOpen(false);
    if (mode === 'matcher') onModeChange('general');
    recordPromptHistory(promptText, 'general');
    await onSendMessage(promptText, 'general');
  };

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAttachedFileName(file.name);
    e.target.value = '';
  };

  const handleCopyMessage = (msgId: string, content: string) => {
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(content).catch(() => {});
    }
    setCopiedMsgId(msgId);
    window.setTimeout(() => {
      setCopiedMsgId((prev) => (prev === msgId ? null : prev));
    }, 1800);
  };

  const handleRetryAssistantMessage = (index: number) => {
    if (isStreaming) return;
    for (let i = index - 1; i >= 0; i -= 1) {
      if (messages[i].role === 'user') {
        const promptToRetry = messages[i].content;
        const modeToRetry = messages[i].mode ?? mode;
        recordPromptHistory(promptToRetry, modeToRetry);
        void onSendMessage(promptToRetry, modeToRetry);
        return;
      }
    }
  };

  const toggleChip = (
    item: string,
    list: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    setter(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  };

  const buildCombinedMatchPrompt = () => {
    const parts: string[] = [];
    const topicText = [...selectedTopics, customTopics.trim()].filter(Boolean).join(', ');
    const offlineText = [...selectedOffline, customOffline.trim()].filter(Boolean).join(', ');
    const goalText = [...selectedGoals, customGoals.trim()].filter(Boolean).join(', ');
    if (topicText) parts.push(`Topics I love: ${topicText}`);
    if (offlineText) parts.push(`Free time & vibe: ${offlineText}`);
    if (goalText) parts.push(`Goals: ${goalText}`);
    return (
      parts.join(' | ') ||
      'Friendly creative builders, open-source tools, and local community chats'
    );
  };

  const handleRunNestMatch = async () => {
    if (matchLoading) return;
    const combinedPrompt = buildCombinedMatchPrompt();
    recordPromptHistory(combinedPrompt, 'matcher');
    setMatchLoading(true);
    setMatchError(null);
    try {
      const response = await fetch('/api/rust/match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: combinedPrompt,
          nests: nests.map((n) => ({
            id: n.id,
            name: n.name,
            description: n.description,
            tags: n.tags,
            channels: n.channels.map((c) => ({ name: c.name })),
          })),
        }),
      });
      const data = await response.json();
      if (!response.ok || !Array.isArray(data.matches) || data.matches.length === 0) {
        throw new Error(data.error || 'Using smart local matching');
      }
      setMatchSummary(
        data.summary || 'Ranked communities based on your topics, hobbies, and goals.'
      );
      setMatchResults(data.matches);
      setWizardStep('results');
    } catch {
      const localMatches = computeLocalFallbackMatches(combinedPrompt, nests);
      setMatchSummary(
        'Matched communities ranked by your favorite topics, weekend vibe, and personal goals.'
      );
      setMatchResults(localMatches);
      setWizardStep('results');
    } finally {
      setMatchLoading(false);
    }
  };

  const handleHeaderBack = () => {
    if (icebreakerStudioOpen) {
      setIcebreakerStudioOpen(false);
      return;
    }
    if (mode === 'matcher') {
      onModeChange('general');
      return;
    }
    if (hasConversation) {
      onResetChat();
      return;
    }
    onBack?.();
  };

  const selectedIcebreakerNest =
    nests.find((n) => n.id === icebreakerNestId) ?? nests.find((n) => n.joined) ?? nests[0];
  const currentIcebreakerPool = ICEBREAKER_TEMPLATES[icebreakerTone];
  const activeIcebreakerText =
    currentIcebreakerPool[icebreakerIdx % currentIcebreakerPool.length];

  const handleShuffleIcebreaker = () => {
    setIcebreakerIdx((prev) => prev + 1);
    setIcebreakerPostedNotice(null);
  };

  const handlePostGeneratedIcebreaker = () => {
    if (!selectedIcebreakerNest) return;
    if (onPostIcebreakerToNest) {
      onPostIcebreakerToNest(
        selectedIcebreakerNest.id,
        icebreakerChannel,
        activeIcebreakerText
      );
      setIcebreakerPostedNotice(
        `Posted to ${selectedIcebreakerNest.name} (#${icebreakerChannel})`
      );
    } else {
      void handleStarterPromptClick(
        `Customize this icebreaker for ${selectedIcebreakerNest.name} (#${icebreakerChannel}): "${activeIcebreakerText}"`
      );
      setIcebreakerStudioOpen(false);
    }
  };

  return (
    <section
      aria-label="Rust AI Assistant"
      className={`bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-[28px] flex flex-col overflow-hidden shadow-[0_12px_40px_rgba(91,67,246,0.06)] relative ${
        compact ? 'h-[540px]' : 'h-[calc(100vh-6.75rem)] min-h-[660px] max-h-[820px]'
      }`}
    >
      {/* Top Header Bar: Purple Sparkle Orb + Rust AI + AI Agent pill + (i) & ... */}
      <div className="px-5 sm:px-6 pt-4 pb-3 border-b border-slate-100 dark:border-slate-800 shrink-0 bg-white dark:bg-slate-900">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            {(hasConversation || mode === 'matcher' || icebreakerStudioOpen) && (
              <button
                type="button"
                onClick={handleHeaderBack}
                aria-label="Back to welcome"
                title="Back to welcome"
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}

            <RustOrbIcon size="md" />

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-[16px] font-extrabold text-slate-900 dark:text-white leading-tight truncate">
                  Rust AI
                </h2>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                Your intelligent companion for finding the right communities
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {(hasConversation || mode === 'matcher') && (
              <button
                type="button"
                onClick={() => {
                  onModeChange('general');
                  onResetChat();
                }}
                title="New conversation"
                className="h-8 px-2.5 rounded-full text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">New Chat</span>
              </button>
            )}
            {compact && onExpandFull && (
              <button
                type="button"
                onClick={onExpandFull}
                className="px-2.5 py-1.5 rounded-full text-xs font-semibold text-[#6338F6] dark:text-[#A5B4FC] hover:bg-indigo-50 dark:hover:bg-indigo-950/60 transition-colors inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Expand</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setPluginsOpen((o) => !o);
                setMenuOpen(false);
                setHistoryOpen(false);
              }}
              aria-label="Rust AI capabilities and plugins"
              title="Capabilities & plugins"
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                pluginsOpen
                  ? 'bg-[#F1EEFF] dark:bg-indigo-950/70 text-[#6338F6] dark:text-[#A5B4FC]'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Info className="w-[18px] h-[18px]" />
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen((o) => !o);
                setPluginsOpen(false);
                setHistoryOpen(false);
              }}
              aria-label="Rust AI modes"
              title="Modes & tools"
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                menuOpen
                  ? 'bg-[#F1EEFF] dark:bg-indigo-950/70 text-[#6338F6] dark:text-[#A5B4FC]'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <MoreHorizontal className="w-[18px] h-[18px]" />
            </button>
          </div>
        </div>

        {/* Three Horizontal Bars directly below the Rust AI Icon for History */}
        <div className="mt-2.5 flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setHistoryOpen((o) => !o);
              setMenuOpen(false);
              setPluginsOpen(false);
            }}
            aria-label="Toggle Rust AI history"
            aria-expanded={historyOpen}
            title="Chat history"
            className={`w-11 h-8 rounded-xl inline-flex items-center justify-center transition-colors cursor-pointer ${
              historyOpen
                ? 'bg-[#F1EEFF] dark:bg-indigo-950/70 text-[#6338F6] dark:text-[#A5B4FC]'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Menu className="w-[19px] h-[19px]" strokeWidth={2.1} />
          </button>
          {historyOpen && (
            <span className="text-xs font-semibold text-[#6338F6] dark:text-[#A5B4FC]">
              History ({promptHistory.length})
            </span>
          )}
        </div>
      </div>

      {/* Dedicated History Panel (Triggered by the 3 horizontal bars below the Rust AI icon) */}
      {historyOpen && (
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-950/85 space-y-3 shrink-0 view-enter">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
              <Clock className="w-3.5 h-3.5 text-[#6338F6] dark:text-[#A5B4FC]" />
              <span>Conversation History</span>
            </span>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onModeChange('general');
                  onResetChat();
                  setHistoryOpen(false);
                }}
                className="text-[11px] font-semibold text-[#6338F6] dark:text-[#A5B4FC] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>New chat</span>
              </button>
              {promptHistory.length > 0 && (
                <button
                  type="button"
                  onClick={() => setPromptHistory([])}
                  className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Clear all</span>
                </button>
              )}
            </div>
          </div>

          {promptHistory.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-2">
              No saved chats yet. Ask Rust AI anything to build your history.
            </p>
          ) : (
            <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
              {promptHistory.map((item) => (
                <div
                  key={item.id}
                  className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 hover:border-[#6338F6]/50 flex items-center justify-between gap-2.5 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setHistoryOpen(false);
                      void handleStarterPromptClick(item.prompt);
                    }}
                    className="min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                      {item.prompt}
                    </p>
                    <span className="text-[10.5px] text-slate-400">
                      {item.timestamp} · {item.mode === 'matcher' ? 'Nest Match' : 'Assistant'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setInput(item.prompt);
                      setHistoryOpen(false);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#EEF2FF] dark:bg-indigo-950/70 hover:bg-indigo-100 dark:hover:bg-indigo-900 text-[#6338F6] dark:text-[#A5B4FC] text-[11px] font-semibold shrink-0 cursor-pointer"
                  >
                    Reuse
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Collapsible Menu & Modes Panel (Triggered by ...) */}
      {menuOpen && (
        <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-950/80 space-y-3.5 shrink-0 view-enter">
          <div className="flex flex-wrap items-center gap-1.5">
            {([
              { id: 'general', label: 'Assistant' },
              { id: 'matcher', label: '3-Step Nest Match' },
              { id: 'composer', label: 'Seed Draft' },
              { id: 'digest', label: 'Digest' },
            ] as const).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setIcebreakerStudioOpen(false);
                  onModeChange(item.id);
                  setMenuOpen(false);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  !icebreakerStudioOpen && mode === item.id
                    ? 'bg-[#6338F6] text-white'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-[#6338F6]/50'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setIcebreakerStudioOpen(true);
                setMenuOpen(false);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                icebreakerStudioOpen
                  ? 'bg-[#6338F6] text-white'
                  : 'bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-[#6338F6] dark:text-[#A5B4FC] hover:border-[#6338F6]'
              }`}
            >
              <Sparkles className="w-3 h-3" />
              <span>AI Icebreakers</span>
            </button>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-100">
                <Clock className="w-3.5 h-3.5 text-[#6338F6] dark:text-[#A5B4FC]" />
                <span>Prompt History</span>
              </span>
              {promptHistory.length > 0 && (
                <button
                  type="button"
                  onClick={() => setPromptHistory([])}
                  className="text-[11px] font-semibold text-red-600 dark:text-red-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Clear all</span>
                </button>
              )}
            </div>

            {promptHistory.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No recent prompts saved yet.
              </p>
            ) : (
              <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                {promptHistory.map((item) => (
                  <div
                    key={item.id}
                    className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-800 dark:text-slate-100 truncate">
                        {item.prompt}
                      </p>
                      <span className="text-[10px] text-slate-400">{item.timestamp}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setInput(item.prompt);
                        setMenuOpen(false);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[#EEF2FF] dark:bg-indigo-950/70 text-[#6338F6] dark:text-[#A5B4FC] text-[11px] font-semibold shrink-0 cursor-pointer"
                    >
                      Restore
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Collapsible Plugins Panel (Triggered by 🧩 3 plugins) */}
      {pluginsOpen && (
        <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-950/80 space-y-2.5 shrink-0 view-enter">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900 dark:text-white">
              Active Cronium Plugins
            </span>
            <button
              type="button"
              onClick={() => {
                onModeChange('matcher');
                setPluginsOpen(false);
              }}
              className="text-xs font-semibold text-[#6338F6] dark:text-[#A5B4FC] hover:underline cursor-pointer"
            >
              Open 3-Step Matchmaker →
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {[
              {
                id: 'nest_matcher',
                name: 'Nest Matchmaker',
                desc: 'Ranks communities & local chapters',
              },
              {
                id: 'ai_icebreakers',
                name: 'AI Icebreakers',
                desc: 'Generates warm conversation starters for Nests',
              },
              {
                id: 'seeds_drafter',
                name: 'Seeds Post Drafter',
                desc: 'Writes warm posts & photo captions',
              },
              {
                id: 'events_lookup',
                name: 'Events & Live Rooms',
                desc: 'Finds upcoming meetups & talks',
              },
            ].map((plugin) => (
              <label
                key={plugin.id}
                className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-2 cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {plugin.name}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                    {plugin.desc}
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={enabledPlugins[plugin.id]}
                  onChange={(e) =>
                    setEnabledPlugins((prev) => ({ ...prev, [plugin.id]: e.target.checked }))
                  }
                  className="mt-0.5 w-4 h-4 accent-[#6338F6] cursor-pointer"
                />
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Main Content Area: AI Icebreakers Studio OR 3-Step Matchmaker OR Welcome Screen OR Chat Stream */}
      <div className="flex-1 overflow-y-auto px-5 py-6">
        {icebreakerStudioOpen ? (
          <div className="max-w-lg mx-auto space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EEF2FF] dark:bg-indigo-950 text-[#6338F6] dark:text-[#A5B4FC] text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Icebreakers Studio</span>
              </span>
              <button
                type="button"
                onClick={() => setIcebreakerStudioOpen(false)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                Back to Rust AI
              </button>
            </div>

            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Spark a friendly Nest conversation
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Pick a community, choose the vibe, and post an AI icebreaker directly into your Nest chat.
              </p>
            </div>

            {/* Select Target Nest */}
            <div className="space-y-2">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Choose Nest
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {nests.map((nest) => {
                  const selected = selectedIcebreakerNest?.id === nest.id;
                  return (
                    <button
                      key={nest.id}
                      type="button"
                      onClick={() => {
                        setIcebreakerNestId(nest.id);
                        setIcebreakerPostedNotice(null);
                      }}
                      className={`p-2.5 rounded-xl border flex items-center gap-2.5 text-left transition-all cursor-pointer ${
                        selected
                          ? 'border-[#6338F6] bg-[#F5F3FF] dark:bg-indigo-950/50'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300'
                      }`}
                    >
                      <div className="w-8 h-8 rounded-lg overflow-hidden bg-slate-900 shrink-0">
                        {nest.coverImage ? (
                          <img
                            src={nest.coverImage}
                            alt={nest.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div
                            className="w-full h-full flex items-center justify-center text-white text-[10px] font-bold"
                            style={{ backgroundColor: nest.accentHex }}
                          >
                            {nest.name.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {nest.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Channel & Tone */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {(['general', 'local-conversation'] as const).map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => {
                      setIcebreakerChannel(ch);
                      setIcebreakerTone(ch === 'local-conversation' ? 'local' : 'warm');
                      setIcebreakerPostedNotice(null);
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                      icebreakerChannel === ch
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    #{ch}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                {([
                  { id: 'warm', label: 'Warm' },
                  { id: 'local', label: 'Local Meetup' },
                  { id: 'showcase', label: 'Show & Tell' },
                ] as const).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setIcebreakerTone(t.id);
                      setIcebreakerPostedNotice(null);
                    }}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer ${
                      icebreakerTone === t.id
                        ? 'border-[#6338F6] bg-[#EEF2FF] dark:bg-indigo-950/60 text-[#6338F6] dark:text-[#A5B4FC]'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Generated Icebreaker Preview Card */}
            <div className="p-4 rounded-2xl bg-[#F8FAFF] dark:bg-slate-950/70 border border-indigo-200/80 dark:border-indigo-900/60 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#6338F6] dark:text-[#A5B4FC]">
                  Ready-to-Post AI Icebreaker
                </span>
                <button
                  type="button"
                  onClick={handleShuffleIcebreaker}
                  className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#6338F6] inline-flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Shuffle</span>
                </button>
              </div>
              <p className="text-[13.5px] text-slate-800 dark:text-slate-100 leading-relaxed">
                {activeIcebreakerText}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setIcebreakerStudioOpen(false);
                    void handleStarterPromptClick(
                      `Write 3 fresh, friendly AI icebreakers for "${selectedIcebreakerNest?.name ?? 'my Nest'}" (#${icebreakerChannel}) with a ${icebreakerTone} tone.`
                    );
                  }}
                  className="text-xs font-semibold text-[#6338F6] dark:text-[#A5B4FC] hover:underline cursor-pointer"
                >
                  Ask Rust to write 3 custom ideas →
                </button>
                <button
                  type="button"
                  onClick={handlePostGeneratedIcebreaker}
                  className="h-9 px-4 rounded-xl bg-[#6338F6] hover:bg-[#5228E4] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Post to Nest</span>
                </button>
              </div>
              {icebreakerPostedNotice && (
                <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  {icebreakerPostedNotice}
                </p>
              )}
            </div>
          </div>
        ) : mode === 'matcher' ? (
          <div className="max-w-lg mx-auto space-y-4">
            {wizardStep !== 'results' ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EEF2FF] dark:bg-indigo-950 text-[#6338F6] dark:text-[#A5B4FC] text-xs font-bold">
                    <Compass className="w-3.5 h-3.5" />
                    <span>AI Community Matchmaker · Step {wizardStep} of 3</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => onModeChange('general')}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    Close
                  </button>
                </div>

                {wizardStep === 1 && (
                  <div className="space-y-3.5">
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                        What topics could you talk about for hours?
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        Pick a few favorites or type your own so Rust AI can find your best communities.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {STEP1_TOPIC_CHIPS.map((chip) => {
                        const active = selectedTopics.includes(chip);
                        return (
                          <button
                            key={chip}
                            type="button"
                            onClick={() => toggleChip(chip, selectedTopics, setSelectedTopics)}
                            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#6338F6] border-[#6338F6] text-white'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-[#6338F6]/50'
                            }`}
                          >
                            {chip}
                          </button>
                        );
                      })}
                    </div>
                    <input
                      type="text"
                      value={customTopics}
                      onChange={(e) => setCustomTopics(e.target.value)}
                      placeholder="Add anything else (e.g. indie publishing, smart homes, solar)..."
                      className="w-full h-10 px-3.5 rounded-xl bg-[#FAFBFD] dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                    />
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => void handleRunNestMatch()}
                        disabled={matchLoading}
                        className="text-xs font-semibold text-slate-500 hover:text-[#6338F6] cursor-pointer"
                      >
                        Skip &amp; Find my communities
                      </button>
                      <button
                        type="button"
                        onClick={() => setWizardStep(2)}
                        className="h-9 px-4 rounded-xl bg-[#6338F6] hover:bg-[#5228E4] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>Next: Offline &amp; Fun</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {wizardStep === 2 && (
                  <div className="space-y-3.5">
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                        How do you spend your free time?
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        Helps match you with friendly local chapters and weekend meetups.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {STEP2_OFFLINE_CHIPS.map((chip) => {
                        const active = selectedOffline.includes(chip);
                        return (
                          <button
                            key={chip}
                            type="button"
                            onClick={() => toggleChip(chip, selectedOffline, setSelectedOffline)}
                            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#6338F6] border-[#6338F6] text-white'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-[#6338F6]/50'
                            }`}
                          >
                            {chip}
                          </button>
                        );
                      })}
                    </div>
                    <input
                      type="text"
                      value={customOffline}
                      onChange={(e) => setCustomOffline(e.target.value)}
                      placeholder="Other hobbies or weekend routines..."
                      className="w-full h-10 px-3.5 rounded-xl bg-[#FAFBFD] dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                    />
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setWizardStep(1)}
                        className="text-xs font-semibold text-slate-600 dark:text-slate-300 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Back</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setWizardStep(3)}
                        className="h-9 px-4 rounded-xl bg-[#6338F6] hover:bg-[#5228E4] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>Next: Goals</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {wizardStep === 3 && (
                  <div className="space-y-3.5">
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                        What are you hoping to build, learn, or find here?
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        Tell Rust AI what makes a community genuinely valuable for you right now.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {STEP3_GOAL_CHIPS.map((chip) => {
                        const active = selectedGoals.includes(chip);
                        return (
                          <button
                            key={chip}
                            type="button"
                            onClick={() => toggleChip(chip, selectedGoals, setSelectedGoals)}
                            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#6338F6] border-[#6338F6] text-white'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-[#6338F6]/50'
                            }`}
                          >
                            {chip}
                          </button>
                        );
                      })}
                    </div>
                    <input
                      type="text"
                      value={customGoals}
                      onChange={(e) => setCustomGoals(e.target.value)}
                      placeholder="Anything specific you are working toward..."
                      className="w-full h-10 px-3.5 rounded-xl bg-[#FAFBFD] dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                    />
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setWizardStep(2)}
                        className="text-xs font-semibold text-slate-600 dark:text-slate-300 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Back</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleRunNestMatch()}
                        disabled={matchLoading}
                        className="h-9 px-4 rounded-xl bg-[#6338F6] hover:bg-[#5228E4] disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        {matchLoading ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Sparkles className="w-3.5 h-3.5" />
                        )}
                        <span>Complete &amp; Discover Communities</span>
                      </button>
                    </div>
                  </div>
                )}

                {matchError && (
                  <p className="text-xs text-red-600 dark:text-red-400">{matchError}</p>
                )}
              </>
            ) : (
              <div className="space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                      Matched Communities for you
                    </h3>
                    {matchSummary && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {matchSummary}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setWizardStep(1)}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#6338F6] dark:text-[#A5B4FC] hover:bg-indigo-50 dark:hover:bg-indigo-950/50 cursor-pointer"
                  >
                    Refine Prompt for Fresh Communities
                  </button>
                </div>

                <div className="space-y-2.5">
                  {matchResults.map((res) => {
                    const nest = nests.find((n) => n.id === res.nestId);
                    if (!nest) return null;
                    return (
                      <div
                        key={res.nestId}
                        className="p-3.5 rounded-2xl bg-[#FAFBFD] dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-xl overflow-hidden bg-slate-900 shrink-0 mt-0.5 ring-1 ring-slate-200/70 dark:ring-slate-700">
                            {nest.coverImage ? (
                              <img
                                src={nest.coverImage}
                                alt={nest.name}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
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
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 text-sm">
                              <span className="font-bold text-slate-900 dark:text-white truncate">
                                {nest.name}
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-[#EEF2FF] dark:bg-indigo-950/70 font-mono tabular-nums text-xs font-bold text-[#6338F6] dark:text-[#A5B4FC] shrink-0">
                                {res.matchPercent}% match
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                              {res.reason}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => onJoinNest(nest.id)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                              nest.joined
                                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900'
                                : 'bg-[#6338F6] hover:bg-[#5228E4] text-white'
                            }`}
                          >
                            {nest.joined ? 'Joined' : 'Join'}
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenNest(nest.id, res.recommendedChannel)}
                            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 whitespace-nowrap cursor-pointer"
                          >
                            View in Nests
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ) : !hasConversation ? (
          /* Centered Welcome Canvas matching Screenshot */
          <div className="h-full max-w-[560px] mx-auto py-4 flex flex-col items-center justify-center">
            <RustRobotMascot />

            <h1 className="mt-2 text-[26px] sm:text-[28px] font-extrabold tracking-tight text-slate-900 dark:text-white text-center leading-tight">
              <span>Ask me anything, </span>
              <span className="text-[#6338F6] dark:text-[#818CF8]">{firstNameDisplay}</span>
            </h1>

            <p className="mt-2.5 max-w-md text-[14px] leading-relaxed text-slate-500 dark:text-slate-400 text-center">
              I&apos;m here to help you find the best communities, get smart recommendations, and
              connect with like-minded people.
            </p>

            {/* "Try asking..." Interest-Bar Pill + 2x2 Suggestion Grid */}
            <div className="w-full mt-7">
              <div className="inline-flex items-center gap-1.5 min-h-[34px] px-3.5 py-1.5 rounded-full bg-[#EFF3F8] dark:bg-slate-800 text-[12.5px] font-medium text-slate-800 dark:text-slate-100 leading-snug mb-2.5">
                <Zap className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
                <span>Try asking...</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {TRY_ASKING_CARDS.map((card) => {
                  const Icon = card.icon;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => void handleStarterPromptClick(card.text)}
                      className="group w-full px-4 py-3.5 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/85 dark:border-slate-800 hover:border-[#6338F6]/50 hover:bg-[#FAF9FF] dark:hover:bg-indigo-950/35 shadow-[0_2px_10px_rgba(15,23,42,0.03)] flex items-center justify-between gap-3 text-left transition-all cursor-pointer"
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <Icon className="w-[18px] h-[18px] text-slate-500 dark:text-slate-400 shrink-0" />
                        <span className="text-[12.5px] font-medium text-slate-800 dark:text-slate-100 leading-snug">
                          {card.text}
                        </span>
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#6338F6] dark:group-hover:text-[#A5B4FC] shrink-0 transition-colors" />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* Active Conversation Stream */
          <div className="max-w-2xl mx-auto space-y-4">
            {messages
              .filter((m) => m.id !== 'rust_welcome')
              .map((msg, idx, filteredList) => {
                const isUser = msg.role === 'user';
                const canRetry =
                  !isUser && filteredList.slice(0, idx).some((m) => m.role === 'user');
                const originalIndex = messages.findIndex((m) => m.id === msg.id);

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    <div className="flex items-center gap-2 mb-1 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {isUser ? 'You' : 'Rust AI'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{msg.timestamp}</span>
                    </div>

                    <div
                      className={`max-w-[90%] rounded-2xl px-4 py-3 text-[13.5px] leading-relaxed whitespace-pre-wrap ${
                        isUser
                          ? 'bg-[#6338F6] text-white'
                          : msg.isError
                            ? 'bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900'
                            : 'bg-[#F5F8FF] dark:bg-slate-800/75 text-slate-800 dark:text-slate-100 border border-slate-200/80 dark:border-slate-700/70'
                      }`}
                    >
                      {msg.content ? (
                        msg.content
                      ) : isStreaming && !isUser ? (
                        <span
                          className="inline-flex items-center gap-1.5 py-1 px-0.5"
                          aria-label="Rust AI is drafting a reply"
                        >
                          <span className="typing-dot typing-dot-1 bg-[#6338F6] dark:bg-[#A5B4FC]" />
                          <span className="typing-dot typing-dot-2 bg-[#6338F6] dark:bg-[#A5B4FC]" />
                          <span className="typing-dot typing-dot-3 bg-[#6338F6] dark:bg-[#A5B4FC]" />
                        </span>
                      ) : (
                        ''
                      )}
                    </div>

                    {!isUser && msg.content && !isStreaming && (
                      <div className="flex items-center gap-3 mt-1.5 pl-1">
                        <button
                          type="button"
                          onClick={() => handleCopyMessage(msg.id, msg.content)}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                        >
                          {copiedMsgId === msg.id ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-600" />
                              <span className="text-emerald-600 dark:text-emerald-400">
                                Copied
                              </span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                        {canRetry && (
                          <button
                            type="button"
                            onClick={() => handleRetryAssistantMessage(originalIndex)}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400 hover:text-[#6338F6] dark:hover:text-[#A5B4FC] transition-colors cursor-pointer"
                          >
                            <RefreshCw className="w-3 h-3" />
                            <span>Retry</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            <div ref={scrollEndRef} />
          </div>
        )}
      </div>

      {/* Bottom Floating Pill Composer matching Screenshot */}
      <form
        onSubmit={handleSubmit}
        className="px-5 sm:px-6 pb-5 pt-2 bg-white dark:bg-slate-900 shrink-0 space-y-2"
      >
        {attachedFileName && (
          <div className="max-w-2xl mx-auto flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-[#EEF2FF] dark:bg-indigo-950/60 text-xs font-semibold text-[#6338F6] dark:text-[#A5B4FC]">
            <span className="inline-flex items-center gap-1.5 truncate">
              <Paperclip className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{attachedFileName}</span>
            </span>
            <button
              type="button"
              onClick={() => setAttachedFileName(null)}
              aria-label="Remove attachment"
              className="text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="max-w-2xl mx-auto h-14 px-2.5 rounded-full bg-white dark:bg-slate-950 border border-slate-200/90 dark:border-slate-800 shadow-[0_6px_24px_rgba(91,67,246,0.08)] flex items-center gap-3 focus-within:border-[#6338F6]/60 focus-within:ring-2 focus-within:ring-[#6338F6]/15 transition-all">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*,.pdf,.txt,.md,.csv"
            onChange={handleFilePick}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            aria-label="Attach photo, video, or file"
            title="Attach photo, video, or file"
            className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            <Plus className="w-[18px] h-[18px]" />
          </button>

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about Cronium or anything else..."
            disabled={isStreaming}
            className="flex-1 min-w-0 bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
          />

          {isStreaming ? (
            <button
              type="button"
              onClick={onStopStreaming}
              aria-label="Stop response"
              className="w-10 h-10 rounded-full bg-slate-900 dark:bg-slate-700 text-white flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!input.trim() && !attachedFileName}
              aria-label="Send message to Rust AI"
              className={`w-10 h-10 rounded-full flex items-center justify-center text-white shrink-0 transition-all ${
                input.trim() || attachedFileName
                  ? 'bg-gradient-to-br from-[#7C3AED] to-[#5B3CF5] hover:brightness-105 shadow-[0_6px_16px_rgba(91,60,245,0.32)] cursor-pointer'
                  : 'bg-gradient-to-br from-[#7C3AED]/85 to-[#5B3CF5]/85 opacity-85 cursor-default'
              }`}
            >
              <Send className="w-4 h-4 -ml-0.5" />
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
