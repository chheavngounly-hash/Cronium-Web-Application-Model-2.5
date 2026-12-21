import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Check,
  ChevronRight,
  Compass,
  Copy,
  History,
  Lightbulb,
  Loader2,
  Menu,
  MessageSquare,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Paperclip,
  Plus,
  Puzzle,
  RefreshCw,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  SquarePen,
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
  historyOpen?: boolean;
  onHistoryOpenChange?: (open: boolean) => void;
  onOpenHomeMatcher?: () => void;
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
  historyOpen: historyOpenProp,
  onHistoryOpenChange,
  onOpenHomeMatcher,
  onBack,
  onExpandFull,
}: RustAgentPanelProps) {
  const [input, setInput] = useState('');
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [attachedFileName, setAttachedFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const rustPaneRef = useRef<HTMLDivElement>(null);

  // Resizable Grey History Sidebar, Menus & Plugins
  const [internalHistoryOpen, setInternalHistoryOpen] = useState(false);
  const historyOpen = historyOpenProp ?? internalHistoryOpen;
  const setHistoryOpen = (next: boolean | ((prev: boolean) => boolean)) => {
    const resolved = typeof next === 'function' ? next(historyOpen) : next;
    if (onHistoryOpenChange) {
      onHistoryOpenChange(resolved);
    } else {
      setInternalHistoryOpen(resolved);
    }
  };
  const [historyShrunk, setHistoryShrunk] = useState(false);
  const [historyWidth, setHistoryWidth] = useState(264);
  const [isResizing, setIsResizing] = useState(false);
  const [rustPaneWidth, setRustPaneWidth] = useState(760);
  const [menuOpen, setMenuOpen] = useState(false);
  const [pluginsOpen, setPluginsOpen] = useState(false);
  const [enabledPlugins, setEnabledPlugins] = useState<Record<string, boolean>>({
    nest_matcher: true,
    events_lookup: true,
    community_insights: true,
    smart_summaries: true,
  });

  // Historical Conversations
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
    {
      id: 'hist_seed_3',
      prompt: 'How do I join upcoming events on Cronium?',
      mode: 'general',
      timestamp: '2 days ago',
    },
    {
      id: 'hist_seed_4',
      prompt: 'Best communities for calm UI design & sketching',
      mode: 'general',
      timestamp: '4 days ago',
    },
    {
      id: 'hist_seed_5',
      prompt: 'Local coffee & coworking meetups in Austin',
      mode: 'general',
      timestamp: 'Last week',
    },
    {
      id: 'hist_seed_6',
      prompt: 'Tips for hosting a friendly neighborhood workshop',
      mode: 'general',
      timestamp: 'Last week',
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

  const handleStartNewChat = () => {
    onModeChange('general');
    onResetChat();
    setMenuOpen(false);
    setPluginsOpen(false);
  };

  const handleDeleteHistoryItem = (id: string) => {
    setPromptHistory((prev) => prev.filter((entry) => entry.id !== id));
  };

  // Track Rust AI workspace width so both layouts adapt smoothly during left/right dragging
  useEffect(() => {
    const el = rustPaneRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setRustPaneWidth(entry.contentRect.width);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [historyOpen]);

  useEffect(() => {
    if (!isResizing) return;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = sectionRef.current?.getBoundingClientRect();
      if (!rect) return;
      const rawWidth = e.clientX - rect.left;
      if (rawWidth < 118) {
        setHistoryShrunk(true);
        return;
      }
      setHistoryShrunk(false);
      const maxWidth = Math.max(220, Math.min(480, rect.width - 280));
      const clamped = Math.max(176, Math.min(maxWidth, Math.round(rawWidth)));
      setHistoryWidth(clamped);
    };

    const handlePointerUp = () => {
      setIsResizing(false);
    };

    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [isResizing]);

  const handleResizeKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const rect = sectionRef.current?.getBoundingClientRect();
    const maxWidth = rect ? Math.max(220, Math.min(480, rect.width - 280)) : 440;
    const delta = e.key === 'ArrowRight' ? 24 : -24;
    if (historyShrunk && delta > 0) {
      setHistoryShrunk(false);
      setHistoryWidth(196);
      return;
    }
    const next = historyWidth + delta;
    if (next < 140) {
      setHistoryShrunk(true);
    } else {
      setHistoryShrunk(false);
      setHistoryWidth(Math.max(176, Math.min(maxWidth, next)));
    }
  };

  const isHistoryWide = !historyShrunk && historyWidth >= 336;
  const isHistoryTight = !historyShrunk && historyWidth < 216;
  const isCompactRustPane = rustPaneWidth < 540;
  const isNarrowRustPane = rustPaneWidth < 430;

  return (
    <section
      ref={sectionRef}
      aria-label="Rust AI Assistant"
      className={`bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-[28px] flex flex-row overflow-hidden shadow-[0_12px_40px_rgba(91,67,246,0.06)] relative ${
        compact ? 'h-[540px]' : 'h-[calc(100vh-6.75rem)] min-h-[660px] max-h-[820px]'
      }`}
    >
      {/* Resizable Grey History Sidebar Layout (same grey surface as interest bar, dark text) */}
      {historyOpen && (
        <>
          <aside
            aria-label="Historical conversations"
            style={{ width: historyShrunk ? 68 : historyWidth }}
            className={`bg-[#EFF3F8] dark:bg-slate-800/95 text-[#334155] dark:text-slate-100 flex flex-col shrink-0 overflow-hidden ${
              isResizing ? 'transition-none' : 'transition-[width] duration-200 ease-out'
            }`}
          >
            {/* Grey Sidebar Top Header with Shrink / Expand Controls */}
            <div
              className={`px-3 pt-3.5 pb-2.5 border-b border-slate-200/90 dark:border-slate-700/80 flex items-center ${
                historyShrunk ? 'justify-center' : 'justify-between gap-2'
              }`}
            >
              {!historyShrunk && (
                <div className="flex items-center gap-2 min-w-0 pl-1">
                  <History className="w-4 h-4 text-slate-600 dark:text-slate-300 shrink-0" />
                  <span className="text-[13px] font-bold tracking-tight text-slate-900 dark:text-white truncate">
                    History
                  </span>
                </div>
              )}

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setHistoryShrunk((prev) => !prev)}
                  aria-label={historyShrunk ? 'Expand history layout' : 'Shrink history layout'}
                  title={historyShrunk ? 'Expand history' : 'Shrink history'}
                  className="w-8 h-8 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/80 dark:hover:bg-slate-700 flex items-center justify-center transition-colors cursor-pointer"
                >
                  {historyShrunk ? (
                    <PanelLeftOpen className="w-4 h-4" />
                  ) : (
                    <PanelLeftClose className="w-4 h-4" />
                  )}
                </button>
                {!historyShrunk && (
                  <button
                    type="button"
                    onClick={() => {
                      setHistoryOpen(false);
                      setHistoryShrunk(false);
                    }}
                    aria-label="Close history"
                    title="Close history"
                    className="w-8 h-8 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/80 dark:hover:bg-slate-700 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Action Bars Above Historical Conversations: Plugin, More, New chat */}
            <div
              className={`py-2.5 border-b border-slate-200/90 dark:border-slate-700/80 shrink-0 ${
                isHistoryTight ? 'px-2 space-y-1.5' : isHistoryWide ? 'px-3 grid grid-cols-3 gap-1.5' : 'px-2.5 space-y-1.5'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  setPluginsOpen((o) => !o);
                  setMenuOpen(false);
                }}
                title="Plugin"
                className={`w-full rounded-xl text-[12.5px] font-semibold flex items-center border transition-colors cursor-pointer ${
                  historyShrunk
                    ? 'h-10 justify-center px-0'
                    : isHistoryWide
                      ? 'h-9 justify-center px-2 gap-1.5'
                      : 'h-9 px-3 gap-2.5'
                } ${
                  pluginsOpen
                    ? 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white shadow-2xs'
                    : 'bg-white/65 hover:bg-white dark:bg-slate-900/50 dark:hover:bg-slate-900 border-slate-200/70 dark:border-slate-700/70 text-[#334155] dark:text-slate-100'
                }`}
              >
                <Puzzle className="w-4 h-4 text-slate-600 dark:text-slate-300 shrink-0" />
                {!historyShrunk && <span className="truncate">Plugin</span>}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen((o) => !o);
                  setPluginsOpen(false);
                }}
                title="More"
                className={`w-full rounded-xl text-[12.5px] font-semibold flex items-center border transition-colors cursor-pointer ${
                  historyShrunk
                    ? 'h-10 justify-center px-0'
                    : isHistoryWide
                      ? 'h-9 justify-center px-2 gap-1.5'
                      : 'h-9 px-3 gap-2.5'
                } ${
                  menuOpen
                    ? 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white shadow-2xs'
                    : 'bg-white/65 hover:bg-white dark:bg-slate-900/50 dark:hover:bg-slate-900 border-slate-200/70 dark:border-slate-700/70 text-[#334155] dark:text-slate-100'
                }`}
              >
                <MoreHorizontal className="w-4 h-4 text-slate-600 dark:text-slate-300 shrink-0" />
                {!historyShrunk && <span className="truncate">More</span>}
              </button>

              <button
                type="button"
                onClick={handleStartNewChat}
                title="New chat"
                className={`w-full rounded-xl text-[12.5px] font-semibold flex items-center border border-slate-200/80 dark:border-slate-700/80 transition-colors cursor-pointer ${
                  historyShrunk
                    ? 'h-10 justify-center px-0'
                    : isHistoryWide
                      ? 'h-9 justify-center px-2 gap-1.5'
                      : 'h-9 px-3 gap-2.5'
                } bg-white/90 hover:bg-white dark:bg-slate-900/75 dark:hover:bg-slate-900 text-slate-900 dark:text-white`}
              >
                <SquarePen className="w-4 h-4 text-slate-700 dark:text-slate-200 shrink-0" />
                {!historyShrunk && <span className="truncate">New chat</span>}
              </button>
            </div>

            {/* Historical Conversations Header List */}
            <div
              className={`flex-1 overflow-y-auto py-3 space-y-1.5 ${
                isHistoryTight ? 'px-2' : isHistoryWide ? 'px-3' : 'px-2.5'
              }`}
            >
              {!historyShrunk && (
                <div className="flex items-center justify-between px-1.5 pb-1">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Conversations
                  </span>
                </div>
              )}

              {promptHistory.length === 0 ? (
                !historyShrunk && (
                  <p className="px-2 py-4 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    No historical conversations yet. Start a new chat with Rust AI to see them here.
                  </p>
                )
              ) : (
                promptHistory.map((item) =>
                  historyShrunk ? (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => void handleStarterPromptClick(item.prompt)}
                      title={item.prompt}
                      className="w-10 h-10 mx-auto rounded-xl bg-white/70 hover:bg-white dark:bg-slate-900/50 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <MessageSquare className="w-4 h-4" />
                    </button>
                  ) : (
                    <div
                      key={item.id}
                      className="group px-2.5 py-2 rounded-xl bg-white/55 hover:bg-white dark:bg-slate-900/40 dark:hover:bg-slate-900/80 border border-transparent hover:border-slate-200/90 dark:hover:border-slate-700 flex items-start justify-between gap-2 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => void handleStarterPromptClick(item.prompt)}
                        className="min-w-0 flex-1 text-left flex items-start gap-2 cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 group-hover:text-slate-800 dark:group-hover:text-slate-200 shrink-0 mt-0.5" />
                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-[12.5px] font-medium text-slate-900 dark:text-slate-100 leading-snug ${
                              isHistoryTight ? 'truncate' : 'line-clamp-2'
                            }`}
                          >
                            {item.prompt}
                          </p>
                          <span className="block text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                            {item.timestamp}
                          </span>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteHistoryItem(item.id)}
                        aria-label="Remove conversation from history"
                        title="Remove"
                        className="opacity-0 group-hover:opacity-100 p-1 rounded-md text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-200/70 dark:hover:bg-slate-700 transition-all shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )
                )
              )}
            </div>
          </aside>

          {/* Draggable Vertical Split Handle — Drag Left or Right to Adjust Both Layouts */}
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize history and Rust AI panels"
            aria-valuemin={68}
            aria-valuemax={480}
            aria-valuenow={historyShrunk ? 68 : historyWidth}
            tabIndex={0}
            title="Drag left or right to resize"
            onPointerDown={(e) => {
              e.preventDefault();
              setIsResizing(true);
            }}
            onKeyDown={handleResizeKeyDown}
            className={`group w-2 shrink-0 cursor-col-resize touch-none flex items-center justify-center border-r border-slate-200/80 dark:border-slate-700/80 transition-colors focus:outline-none ${
              isResizing
                ? 'bg-[#E2E8F0] dark:bg-slate-700'
                : 'bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800/95 dark:hover:bg-slate-700'
            }`}
          >
            <span
              aria-hidden="true"
              className={`w-[3px] h-10 rounded-full transition-colors ${
                isResizing
                  ? 'bg-slate-600 dark:bg-slate-300'
                  : 'bg-slate-300 dark:bg-slate-600 group-hover:bg-slate-500 dark:group-hover:bg-slate-400'
              }`}
            />
          </div>
        </>
      )}

      {/* Main Rust AI Workspace (Adapts smoothly when history sidebar is dragged left/right or shrunk) */}
      <div
        ref={rustPaneRef}
        className="flex-1 min-w-0 flex flex-col bg-white dark:bg-slate-900"
      >
        {/* Top Header Bar: Purple Sparkle Orb + Rust AI + ... */}
        <div
          className={`pt-4 pb-3 border-b border-slate-100 dark:border-slate-800 shrink-0 bg-white dark:bg-slate-900 ${
            isCompactRustPane ? 'px-4' : 'px-5 sm:px-6'
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {(hasConversation || mode === 'matcher') && (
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
                  onClick={handleStartNewChat}
                  title="New conversation"
                  className="h-8 px-2.5 rounded-full text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {!isNarrowRustPane && <span className="hidden sm:inline">New Chat</span>}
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
                  setMenuOpen((o) => !o);
                  setPluginsOpen(false);
                }}
                aria-label="Rust AI modes"
                title="Modes & tools"
                className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                  menuOpen
                    ? 'bg-[#EFF3F8] dark:bg-slate-800 text-slate-800 dark:text-slate-100'
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <MoreHorizontal className="w-[18px] h-[18px]" />
              </button>
            </div>
          </div>

          {/* Three Horizontal Bars directly below the Rust AI Icon for History Sidebar */}
          <div className="mt-2.5 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (historyOpen) {
                  setHistoryOpen(false);
                  setHistoryShrunk(false);
                } else {
                  setHistoryShrunk(false);
                  setHistoryOpen(true);
                }
              }}
              aria-label="Toggle Rust AI history"
              aria-expanded={historyOpen}
              title="History"
              className={`w-11 h-8 rounded-xl inline-flex items-center justify-center transition-colors cursor-pointer ${
                historyOpen
                  ? 'bg-[#EFF3F8] dark:bg-slate-800 text-slate-900 dark:text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Menu className="w-[19px] h-[19px]" strokeWidth={2.1} />
            </button>
          </div>
        </div>

        {/* Collapsible Modes Panel: Widened Assistant & 3-Step Nest Match */}
        {menuOpen && (
          <div
            className={`py-3.5 border-b border-slate-200 dark:border-slate-700/80 bg-[#EFF3F8] dark:bg-slate-800/85 shrink-0 view-enter ${
              isCompactRustPane ? 'px-4' : 'px-5 sm:px-6'
            }`}
          >
            <div
              className={`grid gap-3 w-full ${isNarrowRustPane ? 'grid-cols-1' : 'grid-cols-2'}`}
            >
              {([
                { id: 'general', label: 'Assistant' },
                { id: 'matcher', label: '3-Step Nest Match' },
              ] as const).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    if (item.id === 'matcher' && onOpenHomeMatcher) {
                      onOpenHomeMatcher();
                      return;
                    }
                    onModeChange(item.id);
                  }}
                  className={`w-full h-11 px-5 rounded-xl text-[13.5px] font-semibold inline-flex items-center justify-center transition-all cursor-pointer ${
                    mode === item.id
                      ? 'bg-[#6338F6] text-white shadow-[0_4px_14px_rgba(99,56,246,0.24)]'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#6338F6]/50'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Collapsible Plugins Panel (Triggered from Plugin bar in History Sidebar) */}
        {pluginsOpen && (
          <div
            className={`py-3.5 border-b border-slate-200 dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-950/80 space-y-2.5 shrink-0 view-enter ${
              isCompactRustPane ? 'px-4' : 'px-5 sm:px-6'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                Active Cronium Plugins
              </span>
              <button
                type="button"
                onClick={() => {
                  setPluginsOpen(false);
                  if (onOpenHomeMatcher) {
                    onOpenHomeMatcher();
                    return;
                  }
                  onModeChange('matcher');
                }}
                className="text-xs font-semibold text-[#6338F6] dark:text-[#A5B4FC] hover:underline cursor-pointer"
              >
                Open 3-Step Matchmaker →
              </button>
            </div>
            <div
              className={`grid gap-2 ${
                isCompactRustPane ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
              }`}
            >
              {[
                {
                  id: 'nest_matcher',
                  name: 'Nest Matchmaker',
                  desc: 'Ranks communities & local chapters',
                },
                {
                  id: 'events_lookup',
                  name: 'Events & Live Rooms',
                  desc: 'Finds upcoming meetups & talks',
                },
                {
                  id: 'community_insights',
                  name: 'Community Insights',
                  desc: 'Highlights active topics across your Nests',
                },
                {
                  id: 'smart_summaries',
                  name: 'Smart Summaries',
                  desc: 'Recaps long threads in plain language',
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
                    checked={Boolean(enabledPlugins[plugin.id])}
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

        {/* Main Content Area: 3-Step Matchmaker OR Welcome Screen OR Chat Stream */}
        <div
          className={`flex-1 overflow-y-auto ${
            isCompactRustPane ? 'px-4 py-5' : 'px-5 sm:px-6 py-6'
          }`}
        >
          {mode === 'matcher' ? (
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
          /* Centered Welcome Canvas — adapts dynamically as user drags left/right */
          <div
            className={`h-full mx-auto py-4 flex flex-col items-center justify-center ${
              isCompactRustPane ? 'max-w-[440px]' : 'max-w-[560px]'
            }`}
          >
            <div
              className={`transition-transform ${
                isNarrowRustPane ? 'scale-80 -my-4' : isCompactRustPane ? 'scale-90 -my-2' : ''
              }`}
            >
              <RustRobotMascot />
            </div>

            <h1
              className={`mt-2 font-extrabold tracking-tight text-slate-900 dark:text-white text-center leading-tight ${
                isNarrowRustPane
                  ? 'text-[20px]'
                  : isCompactRustPane
                    ? 'text-[22px] sm:text-[24px]'
                    : 'text-[26px] sm:text-[28px]'
              }`}
            >
              <span>Ask me anything, </span>
              <span className="text-[#6338F6] dark:text-[#818CF8]">{firstNameDisplay}</span>
            </h1>

            <p className="mt-2.5 max-w-md text-[14px] leading-relaxed text-slate-500 dark:text-slate-400 text-center">
              I&apos;m here to help you find the best communities, get smart recommendations, and
              connect with like-minded people.
            </p>

            {/* "Try asking..." Interest-Bar Pill + Responsive Suggestion Grid */}
            <div className="w-full mt-7">
              <div className="inline-flex items-center gap-1.5 min-h-[34px] px-3.5 py-1.5 rounded-full bg-[#EFF3F8] dark:bg-slate-800 text-[12.5px] font-medium text-slate-800 dark:text-slate-100 leading-snug mb-2.5">
                <Zap className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
                <span>Try asking...</span>
              </div>

              <div
                className={`grid gap-3 ${
                  isCompactRustPane ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
                }`}
              >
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

      {/* Bottom Floating Pill Composer */}
      <form
        onSubmit={handleSubmit}
        className={`pb-5 pt-2 bg-white dark:bg-slate-900 shrink-0 space-y-2 ${
          isCompactRustPane ? 'px-4' : 'px-5 sm:px-6'
        }`}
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
      </div>
    </section>
  );
}
