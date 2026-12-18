import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Check,
  ChevronDown,
  Compass,
  Crown,
  Flame,
  Mic,
  MicOff,
  Plus,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import type {
  HomeOnboardingPrompts,
  Nest,
  PlanTier,
  RustNestMatchResult,
  UserProfile,
} from '../types/cronium';
import { CroniumLogo } from './CroniumLogo';
import { HomeMatchedResults } from './HomeMatchedResults';

interface HomeViewProps {
  user: UserProfile;
  nests: Nest[];
  prompts: HomeOnboardingPrompts;
  hasCompletedOnboarding: boolean;
  homeJoinedIds: string[];
  bonusStarterSlots: number;
  unreadNotificationsCount: number;
  onUpdatePrompts: (prompts: HomeOnboardingPrompts) => void;
  onCompleteOnboarding: (prompts: HomeOnboardingPrompts) => void;
  onResetOnboarding: () => void;
  onToggleJoinMatchedNest: (nestId: string) => void;
  onClaimStarterBonusSlot: () => void;
  onSwitchPlan: (tier: PlanTier) => void;
  onOpenNest: (nestId: string, channelName?: string) => void;
  onAskCroniumAI: (prefillPrompt?: string) => void;
  onOpenNotifications: () => void;
}

const INITIAL_VISIBLE_CHIPS = 8;
const EXPAND_INCREMENT = 10;

// Step 1: Right Now chips (top 4 mirror Image 3 exactly, followed by Co-Founder, Find a Mentor, Ship an MVP, etc.)
const RIGHT_NOW_CHIPS = [
  'Build an AI Startup',
  'Find Hackathon Team',
  'Publish Research',
  'Open-Source Projects',
  'Co-Founder',
  'Find a Mentor',
  'Ship an MVP',
  'Learn Robotics',
  'Study Group',
  'Career Mentorship',
  'Launch a Side Project',
  'Join a Reading Club',
  'Practice Public Speaking',
  'Find Local Friends',
  'Collaborate on Music',
  'Build a Portfolio',
  'Interview Prep',
  'Learn a New Language',
  'Start a Podcast',
  'Join a Running Group',
  'Climate Tech Projects',
  'Design Critique',
  'Explore Freelancing',
  'Attend Local Meetups',
  'Find a Coding Buddy',
  'Hardware Prototyping',
  'Explore Grad School',
  'Grow a Newsletter',
  'Host a Workshop',
];

// Step 2: Topics chips
const TOPIC_CHIPS = [
  'Machine Learning',
  'Space',
  'Robotics',
  'Startups',
  'Gaming',
  'Physics',
  'Music',
  'Design Systems',
  'Climate Tech',
  'Biotech',
  'Security',
  'Travel',
  'Neuroscience',
  'Architecture',
  'Film & Cinema',
  'Philosophy',
  'Economics',
  'Astronomy',
  'Cybersecurity',
  'Literature',
  'Web3 & Crypto',
  'Culinary Arts',
  'Psychology',
  'Quantum Computing',
  'Urbanism',
  'Sustainability',
  'Indie Games',
  'History',
  'Product Design',
];

// Step 3: Offline & Fun hobby chips
const HOBBY_CHIPS = [
  'Hiking',
  'Coffee',
  'Chess',
  'Photography',
  'Digital Art',
  'Reading',
  'Music Production',
  '3D Printing',
  'Bouldering',
  'Synths',
  'Cooking',
  'Board Games',
  'Cycling',
  'Surfing',
  'Running',
  'Gardening',
  'Woodworking',
  'Pottery',
  'Camping',
  'Tennis',
  'Sketching',
  'Vinyl Collecting',
  'Stargazing',
  'Baking',
  'Skateboarding',
  'Kayaking',
  'Origami',
  'Stand-up Comedy',
  'Mixology',
];

type OnboardingStep = 1 | 2 | 3;

interface BrowserSpeechRecognitionEvent {
  results: ArrayLike<{
    isFinal?: boolean;
    0: { transcript: string };
  }>;
}

interface BrowserSpeechRecognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function parseCommaItems(value: string): string[] {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function toggleChipInText(currentValue: string, chip: string): string {
  const items = parseCommaItems(currentValue);
  const existsIdx = items.findIndex((i) => i.toLowerCase() === chip.toLowerCase());
  if (existsIdx >= 0) {
    const next = items.filter((_, idx) => idx !== existsIdx);
    return next.join(', ');
  }
  return [...items, chip].join(', ');
}

const VOICE_DEMO_SAMPLES: Record<OnboardingStep, string> = {
  1: 'Build an AI Startup, Find Hackathon Team',
  2: 'Machine Learning, Robotics, Startups',
  3: 'Hiking, Coffee, Photography',
};

export function HomeView({
  user,
  nests,
  prompts,
  hasCompletedOnboarding,
  homeJoinedIds,
  bonusStarterSlots,
  unreadNotificationsCount,
  onUpdatePrompts,
  onCompleteOnboarding,
  onResetOnboarding,
  onToggleJoinMatchedNest,
  onClaimStarterBonusSlot,
  onSwitchPlan,
  onOpenNest,
  onAskCroniumAI,
  onOpenNotifications,
}: HomeViewProps) {
  const firstName = (user.name.trim().split(/\s+/)[0] || 'there').toLowerCase();

  // Step state: 1 = Right Now, 2 = Topics, 3 = Offline & Fun
  const [step, setStep] = useState<OnboardingStep>(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [isExitingToResults, setIsExitingToResults] = useState(false);
  const [isEnteringResults, setIsEnteringResults] = useState(false);
  const [stepTransitioning, setStepTransitioning] = useState(false);

  // Interactive 2-step inline coachmark matching Image 3 ("STEP 1 OF 2 · Tell us what you're into")
  const [coachmarkStep, setCoachmarkStep] = useState<1 | 2 | null>(1);

  // Visible chips count per step ("Show 10 more" / "Show fewer")
  const [visibleRightNow, setVisibleRightNow] = useState(INITIAL_VISIBLE_CHIPS);
  const [visibleTopics, setVisibleTopics] = useState(INITIAL_VISIBLE_CHIPS);
  const [visibleHobbies, setVisibleHobbies] = useState(INITIAL_VISIBLE_CHIPS);

  // Voice input state
  const [isListening, setIsListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const voiceTimerRef = useRef<number | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Slots / Unlock More modal
  const [slotsModalOpen, setSlotsModalOpen] = useState(false);

  // Live Rust AI matched enrichment
  const [aiMatches, setAiMatches] = useState<RustNestMatchResult[]>([]);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  const slotsTotal = 2 + bonusStarterSlots;
  const slotsUsed = homeJoinedIds.length;

  const stopVoiceInput = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore stop errors
      }
      recognitionRef.current = null;
    }
    if (voiceTimerRef.current !== null) {
      window.clearTimeout(voiceTimerRef.current);
      voiceTimerRef.current = null;
    }
    setIsListening(false);
  }, []);

  useEffect(() => {
    return () => {
      stopVoiceInput();
    };
  }, [stopVoiceInput]);

  const currentFieldKey: keyof HomeOnboardingPrompts =
    step === 1 ? 'rightNow' : step === 2 ? 'topics' : 'offlineFun';
  const currentValue = prompts[currentFieldKey];
  const currentItems = parseCommaItems(currentValue);

  const setCurrentStepValue = useCallback(
    (nextVal: string) => {
      onUpdatePrompts({
        ...prompts,
        [currentFieldKey]: nextVal,
      });
    },
    [prompts, currentFieldKey, onUpdatePrompts]
  );

  const handleToggleChip = (chip: string) => {
    setVoiceNote(null);
    setCurrentStepValue(toggleChipInText(currentValue, chip));
  };

  const handleVoiceToggle = () => {
    if (isListening) {
      stopVoiceInput();
      return;
    }

    setVoiceNote(null);
    const win = window as unknown as {
      SpeechRecognition?: new () => BrowserSpeechRecognition;
      webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
    };
    const SpeechCtor = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (SpeechCtor) {
      try {
        const recognition = new SpeechCtor();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        const baseText = currentValue.trim();

        recognition.onresult = (event: BrowserSpeechRecognitionEvent) => {
          let transcript = '';
          for (let i = 0; i < event.results.length; i += 1) {
            transcript += event.results[i][0].transcript;
          }
          const clean = transcript.trim();
          if (clean) {
            const combined = baseText ? `${baseText}, ${clean}` : clean;
            onUpdatePrompts({
              ...prompts,
              [currentFieldKey]: combined,
            });
          }
        };

        recognition.onerror = () => {
          setIsListening(false);
          recognitionRef.current = null;
          setVoiceNote('Microphone unavailable here — try typing or tapping chips below.');
        };

        recognition.onend = () => {
          setIsListening(false);
          recognitionRef.current = null;
        };

        recognitionRef.current = recognition;
        setIsListening(true);
        recognition.start();
        return;
      } catch {
        // Fall through to graceful dictation helper
      }
    }

    // Graceful dictation helper when browser Web Speech API is unavailable
    setIsListening(true);
    setVoiceNote('Listening via quick voice capture...');
    const targetKey = currentFieldKey;
    const sample = VOICE_DEMO_SAMPLES[step];
    const baseText = currentValue.trim();
    voiceTimerRef.current = window.setTimeout(() => {
      const merged = baseText ? `${baseText}, ${sample}` : sample;
      onUpdatePrompts({
        ...prompts,
        [targetKey]: merged,
      });
      setIsListening(false);
      setVoiceNote('Voice note captured into your prompt.');
      voiceTimerRef.current = null;
    }, 950);
  };

  const animateStepSwitch = (nextStep: OnboardingStep) => {
    stopVoiceInput();
    setVoiceNote(null);
    setStepTransitioning(true);
    window.setTimeout(() => {
      setStep(nextStep);
      setStepTransitioning(false);
      textareaRef.current?.focus({ preventScroll: true });
    }, 140);
  };

  const handleGoToTopics = () => {
    setCompletedSteps((prev) => (prev.includes(1) ? prev : [...prev, 1]));
    setCoachmarkStep(null);
    animateStepSwitch(2);
  };

  const handleBackToRightNow = () => {
    animateStepSwitch(1);
  };

  const handleGoToOfflineFun = () => {
    setCompletedSteps((prev) => (prev.includes(2) ? prev : [...prev, 2]));
    animateStepSwitch(3);
  };

  const handleBackToTopics = () => {
    animateStepSwitch(2);
  };

  const fetchLiveAiMatches = useCallback(
    async (finalPrompts: HomeOnboardingPrompts) => {
      const combinedPrompt = [
        finalPrompts.rightNow.trim() && `Goals right now: ${finalPrompts.rightNow.trim()}`,
        finalPrompts.topics.trim() && `Favorite topics: ${finalPrompts.topics.trim()}`,
        finalPrompts.offlineFun.trim() && `Offline hobbies & fun: ${finalPrompts.offlineFun.trim()}`,
      ]
        .filter(Boolean)
        .join('. ');

      if (!combinedPrompt) return;

      setAiLoading(true);
      try {
        const res = await fetch('/api/rust/match', {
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
        if (!res.ok) return;
        const data = (await res.json()) as {
          summary?: string;
          matches?: RustNestMatchResult[];
        };
        if (data.summary) setAiSummary(data.summary);
        if (Array.isArray(data.matches) && data.matches.length > 0) {
          setAiMatches(data.matches);
        }
      } catch {
        // Deterministic local ranking remains active seamlessly
      } finally {
        setAiLoading(false);
      }
    },
    [nests]
  );

  // Exact 200ms animated transition to the matched results screen
  const handleFinishAllSteps = () => {
    stopVoiceInput();
    setCompletedSteps([1, 2, 3]);
    setIsExitingToResults(true);
    void fetchLiveAiMatches(prompts);

    window.setTimeout(() => {
      onCompleteOnboarding(prompts);
      setIsExitingToResults(false);
      setIsEnteringResults(true);
      window.setTimeout(() => {
        setIsEnteringResults(false);
      }, 200);
    }, 200);
  };

  const handleToggleJoinWithSlotCheck = (nestId: string) => {
    const alreadyJoined = homeJoinedIds.includes(nestId);
    if (!alreadyJoined && slotsUsed >= slotsTotal) {
      setSlotsModalOpen(true);
      return;
    }
    onToggleJoinMatchedNest(nestId);
  };

  // Current step chip list & expand/collapse logic
  const activeChips =
    step === 1 ? RIGHT_NOW_CHIPS : step === 2 ? TOPIC_CHIPS : HOBBY_CHIPS;
  const visibleCount =
    step === 1 ? visibleRightNow : step === 2 ? visibleTopics : visibleHobbies;
  const setVisibleCount =
    step === 1
      ? setVisibleRightNow
      : step === 2
        ? setVisibleTopics
        : setVisibleHobbies;
  const canShowMore = visibleCount < activeChips.length;
  const remainingCount = Math.min(EXPAND_INCREMENT, activeChips.length - visibleCount);

  const handleToggleChipCount = () => {
    if (canShowMore) {
      setVisibleCount(Math.min(activeChips.length, visibleCount + EXPAND_INCREMENT));
    } else {
      setVisibleCount(INITIAL_VISIBLE_CHIPS);
    }
  };

  const handleAskAIButton = () => {
    const contextParts = [
      prompts.rightNow.trim() && `Right Now: ${prompts.rightNow.trim()}`,
      prompts.topics.trim() && `Topics: ${prompts.topics.trim()}`,
      prompts.offlineFun.trim() && `Offline & Fun: ${prompts.offlineFun.trim()}`,
    ].filter(Boolean);

    onAskCroniumAI(
      contextParts.length > 0
        ? `Help me discover the best Cronium communities for my interests (${contextParts.join(' · ')}).`
        : undefined
    );
  };

  // Smooth step progress math starting at 15% on Step 1 empty (exact match to Image 3)
  const hasInput = Boolean(currentValue.trim());
  const progressPercent =
    step === 1
      ? hasInput
        ? Math.min(33, 19 + currentItems.length * 4)
        : 15
      : step === 2
        ? hasInput
          ? Math.min(66, 52 + currentItems.length * 4)
          : 48
        : hasInput
          ? Math.min(96, 82 + currentItems.length * 4)
          : 78;

  const segmentFill = (seg: 1 | 2 | 3) => {
    if (seg < step || completedSteps.includes(seg)) return 100;
    if (seg > step) return 0;
    if (seg === 1) return hasInput ? Math.min(100, 56 + currentItems.length * 14) : 45;
    if (seg === 2) return hasInput ? Math.min(100, 56 + currentItems.length * 14) : 45;
    return hasInput ? Math.min(100, 62 + currentItems.length * 12) : 42;
  };

  const stepLabel = step === 1 ? 'Right Now' : step === 2 ? 'Topics' : 'Offline & Fun';

  return (
    <div className="view-enter w-full max-w-[640px] pb-10">
      <div className="bg-[#FAFBFD] dark:bg-slate-900/95 rounded-[30px] border border-slate-200/90 dark:border-slate-800 shadow-[0_14px_40px_rgba(15,23,42,0.06)] p-4 sm:p-5 space-y-4">
          {/* Top Inner Bar matching Image 3: Cronium brand + Unlock More pill + Notification Bell */}
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <CroniumLogo size={32} />
              <span className="text-[18px] font-extrabold tracking-tight text-slate-900 dark:text-white truncate">
                Cronium
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setSlotsModalOpen(true)}
                title={`Community slots: ${slotsUsed}/${slotsTotal} used — click to unlock more`}
                className="h-9 px-3.5 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#5B3CF5] hover:brightness-105 text-white text-[12.5px] font-bold shadow-[0_6px_16px_rgba(91,60,245,0.28)] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all active:scale-95 cursor-pointer"
              >
                <Crown className="w-3.5 h-3.5 shrink-0" />
                <span>Unlock More</span>
              </button>

              <button
                type="button"
                onClick={onOpenNotifications}
                aria-label="Open notifications"
                title="Notifications"
                className="relative w-9 h-9 rounded-full bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-slate-700 dark:text-slate-200 flex items-center justify-center shadow-2xs transition-colors cursor-pointer shrink-0"
              >
                <Bell className="w-4 h-4" />
                {unreadNotificationsCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#633BF5] ring-2 ring-white dark:ring-slate-800" />
                )}
              </button>
            </div>
          </div>

          {/* Hero Greeting Row matching Image 3 + Floating Glowing Circular AI Button */}
          <section className="flex items-center justify-between gap-3 pt-0.5">
            <div className="min-w-0 space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400 dark:text-slate-400 leading-none">
                AI COMMUNITY MATCHMAKER
              </p>
              <h1 className="text-[24px] sm:text-[27px] font-extrabold tracking-[-0.03em] leading-[1.14] text-slate-900 dark:text-white">
                <span>Welcome </span>
                <span className="bg-gradient-to-r from-[#5B43F6] via-[#3B82F6] to-[#0EA5E9] bg-clip-text text-transparent">
                  {firstName}
                </span>
                <span>, to </span>
                <span className="bg-gradient-to-r from-[#5B43F6] via-[#3B82F6] to-[#0EA5E9] bg-clip-text text-transparent">
                  Cronium
                </span>
              </h1>
            </div>

            <button
              type="button"
              onClick={handleAskAIButton}
              aria-label="Ask Cronium AI"
              title="Ask Cronium AI"
              className="w-12 h-12 rounded-full bg-gradient-to-br from-[#6D5BFF] via-[#4F6AF5] to-[#269BF4] hover:brightness-105 text-white shadow-[0_8px_24px_rgba(79,106,245,0.44)] flex items-center justify-center shrink-0 transition-all hover:scale-105 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
            >
              <Sparkles className="w-5 h-5" />
            </button>
          </section>

          {/* 3-Step Segmented Progress Bar matching Image 3 — Visible ONLY until user finishes all 3 steps */}
          {!hasCompletedOnboarding && (
            <div
              className={`space-y-2 transition-all duration-200 ease-out ${
                isExitingToResults ? 'opacity-0 -translate-y-1.5' : 'opacity-100 translate-y-0'
              }`}
            >
              <div className="flex items-center justify-between text-[13px]">
                <div className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-200">
                  <span className="w-2 h-2 rounded-full bg-[#633BF5] shrink-0" />
                  <span>
                    <strong className="font-bold text-slate-900 dark:text-white">
                      Step {step}
                    </strong>{' '}
                    of 3 · {stepLabel}
                  </span>
                </div>
                <span className="font-mono tabular-nums text-[12.5px] font-bold text-[#633BF5] dark:text-[#818CF8]">
                  {progressPercent}%
                </span>
              </div>

              <div
                className="grid grid-cols-3 gap-1.5"
                role="progressbar"
                aria-valuenow={progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`Step ${step} of 3: ${stepLabel}`}
              >
                {([1, 2, 3] as const).map((seg) => {
                  const fill = segmentFill(seg);
                  const canClick = seg <= step || completedSteps.includes(seg);
                  return (
                    <button
                      key={seg}
                      type="button"
                      disabled={!canClick}
                      onClick={() => canClick && seg !== step && animateStepSwitch(seg)}
                      aria-label={`Step ${seg}`}
                      className={`h-[5px] rounded-full bg-slate-200/85 dark:bg-slate-800 overflow-hidden text-left ${
                        canClick ? 'cursor-pointer' : 'cursor-default'
                      }`}
                    >
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#6D3DF7] to-[#5B43F6] transition-all duration-300 ease-out"
                        style={{ width: `${fill}%` }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Main Content: Rounded White Onboarding Card OR 200ms-Animated Matched Results */}
          {!hasCompletedOnboarding ? (
            <section
              aria-label={`Step ${step}: ${stepLabel}`}
              className={`bg-white dark:bg-slate-900 rounded-[26px] border border-slate-200/80 dark:border-slate-800 shadow-[0_6px_26px_rgba(15,23,42,0.04)] p-4 sm:p-5 space-y-4 transition-all duration-200 ease-out ${
                isExitingToResults || stepTransitioning
                  ? 'opacity-0 translate-y-2 scale-[0.99]'
                  : 'opacity-100 translate-y-0 scale-100'
              }`}
            >
              {/* Question Header Row matching Image 3 */}
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-start gap-2.5 min-w-0">
                  <span className="mt-0.5 text-[#633BF5] dark:text-[#818CF8] shrink-0">
                    {step === 1 && <Target className="w-5 h-5" />}
                    {step === 2 && <Compass className="w-5 h-5" />}
                    {step === 3 && <Flame className="w-5 h-5" />}
                  </span>
                  <h2 className="text-[17px] sm:text-[18.5px] font-extrabold tracking-tight text-slate-900 dark:text-white leading-snug">
                    {step === 1 && 'What are you hoping to build, learn, or find here?'}
                    {step === 2 && 'What topics could you talk about for hours?'}
                    {step === 3 && 'How do you spend your free time?'}
                  </h2>
                </div>

                {step === 2 && (
                  <button
                    type="button"
                    onClick={handleGoToOfflineFun}
                    className="px-2.5 py-1 rounded-xl text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Skip
                  </button>
                )}
              </div>

              {/* Interactive Soft-Indigo Coachmark Card matching Image 3 */}
              {step === 1 && coachmarkStep !== null && (
                <div className="relative rounded-[22px] bg-gradient-to-b from-[#F0F2FF] to-[#E8ECFF] dark:from-indigo-950/75 dark:to-indigo-950/50 border border-[#D4DCFF] dark:border-indigo-800/70 p-4 space-y-2.5 shadow-[0_8px_24px_rgba(99,91,255,0.12)]">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#633BF5] shrink-0" />
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/80 dark:bg-indigo-900/70 border border-[#D5D6FF] dark:border-indigo-700 text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#5B3CF5] dark:text-[#C4B5FD]">
                      <Sparkles className="w-3 h-3" />
                      <span>STEP {coachmarkStep} OF 2</span>
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-[15px] font-extrabold text-slate-900 dark:text-white leading-snug">
                      {coachmarkStep === 1
                        ? "Tell us what you're into"
                        : 'Tap chips or speak naturally'}
                    </h3>
                    <p className="text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
                      {coachmarkStep === 1
                        ? 'Type or use the mic to share what you want right now, plus your topics and hobbies.'
                        : 'Tap any popular suggestion below to add it instantly, then continue through all 3 steps to see your top Nests.'}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#D6DEFF] dark:border-indigo-800/60 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setCoachmarkStep(null)}
                      className="h-9 px-5 rounded-full border border-[#CFD6FF] dark:border-indigo-700 bg-white/65 hover:bg-white dark:bg-slate-900/50 dark:hover:bg-slate-900 text-[#5B3CF5] dark:text-[#A5B4FC] text-[13px] font-bold transition-colors cursor-pointer"
                    >
                      Skip
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (coachmarkStep === 1) {
                          setCoachmarkStep(2);
                        } else {
                          setCoachmarkStep(null);
                          textareaRef.current?.focus({ preventScroll: true });
                        }
                      }}
                      className="h-9 px-5 rounded-full bg-gradient-to-r from-[#6D3DF7] to-[#5B3CF5] hover:brightness-105 text-white text-[13px] font-bold shadow-[0_6px_16px_rgba(91,60,245,0.32)] inline-flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                    >
                      <span>{coachmarkStep === 1 ? 'Next' : 'Got it'}</span>
                      {coachmarkStep === 1 ? (
                        <ArrowRight className="w-3.5 h-3.5" />
                      ) : (
                        <Check className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  {/* Centered Pointer Diamond connecting to the Textarea below */}
                  <span
                    aria-hidden="true"
                    className="w-3.5 h-3.5 rotate-45 bg-[#E8ECFF] dark:bg-indigo-950/60 border-r border-b border-[#D4DCFF] dark:border-indigo-800/70 absolute -bottom-[8px] left-1/2 -translate-x-1/2"
                  />
                </div>
              )}

              {/* Glowing Soft-Indigo Bordered Text Input with Circular Mic Button matching Image 3 */}
              <div className="relative rounded-[22px] p-[3px] bg-gradient-to-br from-[#D5D8FF]/80 via-[#E5E9FF]/70 to-[#CAD6FF]/80 dark:from-indigo-900/55 dark:to-indigo-800/45 shadow-[0_0_20px_rgba(116,104,255,0.18)]">
                <textarea
                  ref={textareaRef}
                  value={currentValue}
                  onChange={(e) => {
                    setVoiceNote(null);
                    setCurrentStepValue(e.target.value);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      if (step === 1) handleGoToTopics();
                      else if (step === 2) handleGoToOfflineFun();
                      else handleFinishAllSteps();
                    }
                  }}
                  rows={4}
                  placeholder={
                    step === 1
                      ? 'e.g., find a hackathon co-founder, join a study group, meet local hikers...'
                      : step === 2
                        ? 'e.g., AI agents, quantum physics, indie game design...'
                        : 'e.g., weekend hiking, mechanical keyboards, street photography...'
                  }
                  aria-label={
                    step === 1
                      ? 'What are you hoping to build, learn, or find here?'
                      : step === 2
                        ? 'What topics could you talk about for hours?'
                        : 'How do you spend your free time?'
                  }
                  className="block w-full min-h-[120px] py-3.5 pl-4 pr-14 rounded-[19px] bg-white dark:bg-slate-950 border-[1.5px] border-[#8D7EFF]/85 dark:border-[#635BFF]/75 text-[13.5px] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#5B3CF5] transition-all resize-none leading-relaxed"
                />

                {/* Active Voice Listening Indicator */}
                {isListening && (
                  <div className="absolute left-4 bottom-4 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F5F2FF] dark:bg-[#210F63]/90 border border-[#DDD0FF] dark:border-[#4724C7] text-[#5B3CF5] dark:text-[#C4ADFF] text-xs font-semibold">
                    <span className="flex items-center gap-0.5 h-3.5" aria-hidden="true">
                      <span className="w-0.5 h-2 rounded-full bg-[#5B3CF5] animate-bounce" />
                      <span
                        className="w-0.5 h-3.5 rounded-full bg-[#2B8EF4] animate-bounce"
                        style={{ animationDelay: '120ms' }}
                      />
                      <span
                        className="w-0.5 h-2.5 rounded-full bg-[#0EA5E9] animate-bounce"
                        style={{ animationDelay: '240ms' }}
                      />
                    </span>
                    <span>Listening...</span>
                  </div>
                )}

                {/* Circular Mic Button matching Image 3 */}
                <button
                  type="button"
                  onClick={handleVoiceToggle}
                  aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
                  title={isListening ? 'Stop voice input' : 'Use voice input'}
                  className={`absolute right-4 bottom-4 w-10 h-10 rounded-full flex items-center justify-center transition-all active:scale-95 cursor-pointer ${
                    isListening
                      ? 'bg-gradient-to-r from-[#5549F6] via-[#2B8EF4] to-[#08B6DF] text-white ring-4 ring-[#2B8EF4]/25 shadow-md'
                      : 'bg-[#F1F3FA] hover:bg-[#E7EBF8] dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-200 border-2 border-[#D2D6FF] dark:border-indigo-700/70'
                  }`}
                >
                  {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>
              </div>

              {voiceNote && !isListening && (
                <p className="text-xs text-slate-500 dark:text-slate-400 -mt-1.5">{voiceNote}</p>
              )}

              {/* Suggestion Chips Section matching Image 3 */}
              <div className="space-y-3 pt-0.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                    <Target className="w-4 h-4 text-[#F45B69] shrink-0" />
                    <span>
                      {step === 1
                        ? 'Popular right now (Tap to add)'
                        : step === 2
                          ? 'Popular topics (Tap to add)'
                          : 'Offline & fun ideas (Tap to add)'}
                    </span>
                  </span>
                  {currentItems.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setCurrentStepValue('')}
                      className="text-xs font-semibold text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
                    >
                      Clear ({currentItems.length})
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {activeChips.slice(0, visibleCount).map((chip) => {
                    const isSelected = currentItems.some(
                      (item) => item.toLowerCase() === chip.toLowerCase()
                    );
                    return (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => handleToggleChip(chip)}
                        aria-pressed={isSelected}
                        className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-[13px] font-medium inline-flex items-center gap-1.5 transition-all active:scale-[0.97] cursor-pointer whitespace-nowrap ${
                          isSelected
                            ? 'bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] text-white font-semibold shadow-xs'
                            : 'bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#334155] dark:text-slate-200'
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2.5} />}
                        <span>{chip}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Show 10 more / Show fewer Toggle */}
                <div className="pt-0.5 flex justify-center">
                  <button
                    type="button"
                    onClick={handleToggleChipCount}
                    className="h-8 px-3.5 rounded-full bg-slate-100/90 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 inline-flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer whitespace-nowrap"
                  >
                    <span>{canShowMore ? `Show ${remainingCount} more` : 'Show fewer'}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        canShowMore ? '' : 'rotate-180'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Step Action Footer */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
                {step === 1 && (
                  <button
                    type="button"
                    onClick={() => setSlotsModalOpen(true)}
                    className="h-9 px-3 rounded-full bg-[#F5F7FC] dark:bg-slate-800/80 border border-slate-200/90 dark:border-slate-700 hover:border-[#5B3CF5]/60 text-[12px] font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
                  >
                    <span className="font-mono tabular-nums text-[#5B3CF5] dark:text-[#818CF8]">
                      {slotsUsed}/{slotsTotal}
                    </span>
                    <span>Slots</span>
                    <Plus className="w-3.5 h-3.5 text-[#5B3CF5] dark:text-[#818CF8]" />
                  </button>
                )}

                {step === 2 && (
                  <button
                    type="button"
                    onClick={handleBackToRightNow}
                    className="h-10 px-3.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to Right Now</span>
                  </button>
                )}

                {step === 3 && (
                  <button
                    type="button"
                    onClick={handleBackToTopics}
                    className="h-10 px-3.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to Topics</span>
                  </button>
                )}

                <div className="ml-auto">
                  {step === 1 && (
                    <button
                      type="button"
                      onClick={handleGoToTopics}
                      className="relative overflow-hidden group h-11 px-6 rounded-full bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] text-white font-bold text-[14px] inline-flex items-center justify-center gap-2 shadow-[0_8px_22px_rgba(91,60,245,0.28)] hover:shadow-[0_10px_26px_rgba(14,165,233,0.3)] active:scale-[0.98] transition-all duration-200 cursor-pointer whitespace-nowrap"
                    >
                      <span className="absolute inset-0 bg-gradient-to-r from-[#5549F6] via-[#2B8EF4] to-[#08B6DF] opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none" />
                      <span className="relative z-10">Next: Topics</span>
                      <ArrowRight className="relative z-10 w-4 h-4" />
                    </button>
                  )}

                  {step === 2 && (
                    <button
                      type="button"
                      onClick={handleGoToOfflineFun}
                      className="relative overflow-hidden group h-11 px-6 rounded-full bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] text-white font-bold text-[14px] inline-flex items-center justify-center gap-2 shadow-[0_8px_22px_rgba(91,60,245,0.28)] hover:shadow-[0_10px_26px_rgba(14,165,233,0.3)] active:scale-[0.98] transition-all duration-200 cursor-pointer whitespace-nowrap"
                    >
                      <span className="absolute inset-0 bg-gradient-to-r from-[#5549F6] via-[#2B8EF4] to-[#08B6DF] opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none" />
                      <span className="relative z-10">Next: Offline &amp; Fun</span>
                      <ArrowRight className="relative z-10 w-4 h-4" />
                    </button>
                  )}

                  {step === 3 && (
                    <button
                      type="button"
                      onClick={handleFinishAllSteps}
                      className="relative overflow-hidden group h-11 px-5 rounded-full bg-gradient-to-r from-[#5B3CF5] via-[#4F6AF5] to-[#0EA5E9] text-white font-bold text-[13.5px] inline-flex items-center justify-center gap-1.5 shadow-[0_8px_24px_rgba(79,70,229,0.32)] hover:brightness-105 active:scale-[0.98] transition-all duration-200 cursor-pointer whitespace-nowrap"
                    >
                      <Sparkles className="w-4 h-4 shrink-0" />
                      <span>Complete &amp; Discover Communities</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </button>
                  )}
                </div>
              </div>
            </section>
          ) : (
            <div
              className={`transition-all duration-200 ease-out ${
                isEnteringResults ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0'
              }`}
            >
              <HomeMatchedResults
                nests={nests}
                prompts={prompts}
                aiMatches={aiMatches}
                aiSummary={aiSummary}
                aiLoading={aiLoading}
                homeJoinedIds={homeJoinedIds}
                slotsUsed={slotsUsed}
                slotsTotal={slotsTotal}
                onToggleJoinMatchedNest={handleToggleJoinWithSlotCheck}
                onOpenNest={onOpenNest}
                onRefinePrompts={() => {
                  setStep(1);
                  onResetOnboarding();
                }}
                onStartOver={() => {
                  onUpdatePrompts({ rightNow: '', topics: '', offlineFun: '' });
                  setCompletedSteps([]);
                  setAiMatches([]);
                  setAiSummary(null);
                  setCoachmarkStep(1);
                  setStep(1);
                  onResetOnboarding();
                }}
                onAskCroniumAI={onAskCroniumAI}
              />
            </div>
          )}
      </div>

      {/* Earn Slots / Unlock More Modal */}
      {slotsModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-xs"
          onClick={() => setSlotsModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="slots-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white dark:bg-slate-900 rounded-[26px] border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#4F46E5] dark:text-[#818CF8]">
                  COMMUNITY SLOTS
                </p>
                <h3
                  id="slots-modal-title"
                  className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5"
                >
                  {slotsUsed} of {slotsTotal} Starter Slots Used
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSlotsModalOpen(false)}
                aria-label="Close slots dialog"
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
              Every member begins with 2 curated community slots to keep conversations intentional and focused. Earn extra slots through onboarding milestones or expand anytime.
            </p>

            <div className="space-y-2.5">
              <div className="p-3.5 rounded-2xl bg-[#F5F8FF] dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[13px] font-bold text-slate-900 dark:text-white">
                    Complete First-Time Matchmaker
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Reward: +1 bonus community slot
                  </div>
                </div>
                <button
                  type="button"
                  disabled={bonusStarterSlots >= 1}
                  onClick={() => {
                    onClaimStarterBonusSlot();
                  }}
                  className={`h-9 px-3.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                    bonusStarterSlots >= 1
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 cursor-default'
                      : 'bg-[#4F39F6] hover:bg-[#432DD7] text-white cursor-pointer'
                  }`}
                >
                  {bonusStarterSlots >= 1 ? 'Claimed' : 'Claim +1'}
                </button>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#F5F8FF] dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[13px] font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Crown className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#818CF8]" />
                    <span>Cronium Plus / Pro</span>
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Up to 10 curated Nests &amp; priority Rust AI
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onSwitchPlan('pro');
                    if (bonusStarterSlots < 3) onClaimStarterBonusSlot();
                    setSlotsModalOpen(false);
                  }}
                  className="h-9 px-3.5 rounded-xl bg-gradient-to-r from-[#5B3CF5] to-[#0EA5E9] text-white text-xs font-bold whitespace-nowrap shrink-0 hover:opacity-95 transition-opacity cursor-pointer"
                >
                  Unlock More
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
