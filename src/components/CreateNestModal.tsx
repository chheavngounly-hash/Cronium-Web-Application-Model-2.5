import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Globe,
  Lock,
  MapPin,
  Sparkles,
  UserPlus,
  Users,
  Wand2,
  X,
} from 'lucide-react';
import { PEER_PROFILES } from '../data/croniumData';
import { Avatar } from './Avatar';

interface CreateNestModalProps {
  open: boolean;
  onClose: () => void;
  onOpenUpgrade?: () => void;
  onCreate: (payload: {
    name: string;
    category: string;
    description: string;
    tags: string[];
    starterChannel: string;
    accentHex: string;
    access: 'public' | 'private';
    autoInvitePeerIds: string[];
  }) => void;
}

type TopicTab = 'interests' | 'hobbies' | 'goals';

const TOPIC_PRESETS: Record<TopicTab, { primary: string[]; more: string[] }> = {
  interests: {
    primary: [
      'Machine Learning',
      'Space',
      'Gaming',
      'Physics',
      'Travel',
      'Music',
      'Robotics',
      'Biotech',
      'Security',
    ],
    more: [
      'Climate Tech',
      'Open Source',
      'Design Systems',
      'Quantum',
      'Neuroscience',
      'Hardware',
    ],
  },
  hobbies: {
    primary: [
      'Hiking',
      'Photography',
      'Bouldering',
      'Cooking',
      'Synth Music',
      'Reading',
      'Running',
      'Cycling',
      'Board Games',
    ],
    more: [
      'Coffee Brewing',
      'Film & Cinema',
      'Sketching',
      'Ceramics',
      'Astronomy',
      'Camping',
    ],
  },
  goals: {
    primary: [
      'Ship a Startup',
      'Find Co-Founder',
      'Learn AI',
      'Open Source',
      'Build Hardware',
      'Local Meetups',
      'Publish Research',
      'Career Growth',
      'Daily Habits',
    ],
    more: ['Side Projects', 'Mentorship', 'Hackathons', 'Public Speaking'],
  },
};

const LOCATION_PRIMARY = [
  'Global',
  'United States',
  'United Kingdom',
  'Canada',
  'Japan',
  'Germany',
  'Singapore',
  'Australia',
];

const LOCATION_MORE = [
  'France',
  'Netherlands',
  'Switzerland',
  'South Korea',
  'India',
  'Brazil',
];

interface ReviewPeerEntry {
  id: string;
  name: string;
  role: string;
  avatar: string;
  peerProfileId?: string;
}

export function CreateNestModal({
  open,
  onClose,
  onOpenUpgrade,
  onCreate,
}: CreateNestModalProps) {
  const [step, setStep] = useState<'configure' | 'review'>('configure');

  // Step 1: Create Nest form state
  const [topicTab, setTopicTab] = useState<TopicTab>('interests');
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [showMoreTopics, setShowMoreTopics] = useState(false);
  const [additionalDetails, setAdditionalDetails] = useState('');
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [showMoreLocations, setShowMoreLocations] = useState(false);
  const [customLocation, setCustomLocation] = useState('');
  const [nestNameInput, setNestNameInput] = useState('');
  const [autoInvite, setAutoInvite] = useState(true);
  const [access, setAccess] = useState<'public' | 'private'>('public');

  // Step 2: Review Nest state
  const [reviewAbout, setReviewAbout] = useState('');
  const [unselectedPeerIds, setUnselectedPeerIds] = useState<string[]>([]);
  const [showAllPeers, setShowAllPeers] = useState(false);
  const [continuouslyInvite, setContinuouslyInvite] = useState(true);
  const [inviteNote, setInviteNote] = useState('');
  const [generatingNote, setGeneratingNote] = useState(false);

  const realPeers = useMemo(() => Object.values(PEER_PROFILES), []);

  // Build rich matched peer pool starting with spotlight matched specialists + real Cronium peers
  const reviewPeers = useMemo<ReviewPeerEntry[]>(() => {
    const firstAvatar = realPeers[0]?.avatar ?? '';
    const secondAvatar = realPeers[1]?.avatar ?? '';
    const thirdAvatar = realPeers[2]?.avatar ?? '';

    const spotlight: ReviewPeerEntry[] = [
      {
        id: 'match_arjun',
        name: 'Arjun Ferreira',
        role: 'Cell Mapping Scientist',
        avatar: realPeers[4]?.avatar ?? firstAvatar,
        peerProfileId: realPeers[4]?.id,
      },
      {
        id: 'match_tariq',
        name: 'Dr. Tariq Mendoza',
        role: 'Smart Lab Robotics Builder',
        avatar: realPeers[1]?.avatar ?? secondAvatar,
        peerProfileId: realPeers[1]?.id,
      },
      {
        id: 'match_nikhil',
        name: 'Nikhil Caldwell',
        role: '3D Molecular Imaging Lead',
        avatar: realPeers[2]?.avatar ?? thirdAvatar,
        peerProfileId: realPeers[2]?.id,
      },
    ];

    const extraReal = realPeers.map((p) => ({
      id: `peer_${p.id}`,
      name: p.name,
      role: p.role,
      avatar: p.avatar,
      peerProfileId: p.id,
    }));

    return [...spotlight, ...extraReal];
  }, [realPeers]);

  // Display counts matching the 51 unlocked / 77 total matched peer model when Auto-invite is enabled
  const baseUnlockedCount = 51;
  const totalMatchedPoolCount = 77;
  const extraCountOffset = Math.max(0, baseUnlockedCount - reviewPeers.length);

  const allSelected = unselectedPeerIds.length === 0;
  const selectedPeerCount = allSelected
    ? baseUnlockedCount
    : Math.max(0, baseUnlockedCount - unselectedPeerIds.length);

  const primaryTopicLabel = useMemo(() => {
    if (selectedTopics.length === 0) return 'Biotech';
    if (selectedTopics.length === 1) return selectedTopics[0];
    if (selectedTopics.length === 2) return `${selectedTopics[0]} & ${selectedTopics[1]}`;
    return `${selectedTopics[0]}, ${selectedTopics[1]} & ${selectedTopics[2]}`;
  }, [selectedTopics]);

  const resolvedNestName = useMemo(() => {
    if (nestNameInput.trim()) return nestNameInput.trim();
    if (selectedTopics.length > 0) {
      return `${selectedTopics.slice(0, 2).join(' & ')} Builders`;
    }
    if (additionalDetails.trim()) {
      const words = additionalDetails.trim().split(/\s+/).slice(0, 4).join(' ');
      return words.length > 3 ? words : 'Curated Builders Nest';
    }
    return 'Biotech & Frontier Builders';
  }, [nestNameInput, selectedTopics, additionalDetails]);

  const hasFormInput =
    selectedTopics.length > 0 ||
    additionalDetails.trim().length > 0 ||
    nestNameInput.trim().length > 0 ||
    selectedLocations.length > 0 ||
    customLocation.trim().length > 0;

  if (!open) return null;

  const resetAndClose = () => {
    setStep('configure');
    setShowAllPeers(false);
    setUnselectedPeerIds([]);
    onClose();
  };

  const toggleTopic = (topic: string) => {
    setSelectedTopics((prev) =>
      prev.includes(topic) ? prev.filter((item) => item !== topic) : [...prev, topic]
    );
  };

  const toggleLocation = (loc: string) => {
    setSelectedLocations((prev) =>
      prev.includes(loc) ? prev.filter((item) => item !== loc) : [...prev, loc]
    );
  };

  const handleGoToReview = () => {
    const locSuffix =
      customLocation.trim() ||
      (selectedLocations.length > 0 && !selectedLocations.includes('Global')
        ? selectedLocations.join(', ')
        : '');

    const generatedAbout = additionalDetails.trim()
      ? additionalDetails.trim()
      : `A focused community uniting peers around ${primaryTopicLabel}${
          locSuffix ? ` in ${locSuffix}` : ''
        } for active discussion, projects, and meetups.`;

    setReviewAbout(generatedAbout);
    setUnselectedPeerIds(autoInvite ? [] : reviewPeers.map((p) => p.id));
    setContinuouslyInvite(access === 'public' && autoInvite);
    setShowAllPeers(false);
    setStep('review');
  };

  const toggleSinglePeer = (id: string) => {
    setUnselectedPeerIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleSelectAll = () => {
    if (selectedPeerCount > 0) {
      setUnselectedPeerIds(
        Array.from({ length: baseUnlockedCount }, (_, i) =>
          reviewPeers[i] ? reviewPeers[i].id : `extra_peer_${i}`
        )
      );
    } else {
      setUnselectedPeerIds([]);
    }
  };

  const handleGenerateInviteNote = () => {
    setGeneratingNote(true);
    window.setTimeout(() => {
      const topicPhrase =
        selectedTopics.length > 0 ? selectedTopics.slice(0, 2).join(' & ') : 'Biotech';
      setInviteNote(
        `Hey! We’re launching ${resolvedNestName} for peers exploring ${topicPhrase} — sharing hands-on notes, small projects, and local meetups. Would love for you to join us!`
      );
      setGeneratingNote(false);
    }, 220);
  };

  const handleFinalCreate = () => {
    const activePeerProfileIds = reviewPeers
      .filter((p) => !unselectedPeerIds.includes(p.id) && p.peerProfileId)
      .map((p) => p.peerProfileId as string);
    const uniquePeerIds = Array.from(new Set(activePeerProfileIds));

    const tags =
      selectedTopics.length > 0
        ? selectedTopics.slice(0, 4)
        : ['Biotech', 'Community', 'Meetups'];

    onCreate({
      name: resolvedNestName,
      category: selectedTopics[0] ?? 'Biotech & Science',
      description:
        reviewAbout.trim() ||
        `A focused community uniting peers around ${primaryTopicLabel} for active discussion, projects, and meetups.`,
      tags,
      starterChannel: 'general',
      accentHex: '#633BF5',
      access,
      autoInvitePeerIds: selectedPeerCount > 0 ? uniquePeerIds : [],
    });

    // Reset state for next open
    setStep('configure');
    setSelectedTopics([]);
    setAdditionalDetails('');
    setSelectedLocations([]);
    setCustomLocation('');
    setNestNameInput('');
    setInviteNote('');
    setUnselectedPeerIds([]);
    setShowAllPeers(false);
    onClose();
  };

  const visibleTopics = showMoreTopics
    ? [...TOPIC_PRESETS[topicTab].primary, ...TOPIC_PRESETS[topicTab].more]
    : TOPIC_PRESETS[topicTab].primary;

  const visibleLocations = showMoreLocations
    ? [...LOCATION_PRIMARY, ...LOCATION_MORE]
    : LOCATION_PRIMARY;

  const displayedReviewPeers = showAllPeers ? reviewPeers : reviewPeers.slice(0, 3);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-nest-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/55 backdrop-blur-[2px]"
      onClick={resetAndClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[452px] max-h-[92vh] flex flex-col bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-[28px] overflow-hidden shadow-[0_24px_70px_rgba(15,23,42,0.24)] view-enter"
      >
        {step === 'configure' ? (
          <>
            {/* STEP 1 HEADER */}
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3 shrink-0 bg-white dark:bg-slate-900">
              <button
                type="button"
                onClick={resetAndClose}
                aria-label="Back"
                className="w-9 h-9 rounded-full bg-[#F1F5F9] dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <span className="w-9 h-9 rounded-xl bg-[#F3EFFF] dark:bg-indigo-950/80 text-[#633BF5] dark:text-[#A5B4FC] flex items-center justify-center shrink-0">
                <Sparkles className="w-4.5 h-4.5" />
              </span>
              <h2
                id="create-nest-modal-title"
                className="text-[18px] font-extrabold tracking-tight text-slate-900 dark:text-white"
              >
                Create Nest
              </h2>
            </div>

            {/* STEP 1 SCROLLABLE BODY */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              {/* Trending Topics */}
              <div className="space-y-3">
                <div className="text-[13.5px] font-bold text-slate-900 dark:text-white">
                  Trending Topics
                </div>

                {/* Interests | Hobbies | Goals Segmented Control */}
                <div
                  role="tablist"
                  aria-label="Topic category"
                  className="grid grid-cols-3 p-1 rounded-2xl bg-[#F1F4FA] dark:bg-slate-800/90"
                >
                  {(
                    [
                      { id: 'interests', label: 'Interests' },
                      { id: 'hobbies', label: 'Hobbies' },
                      { id: 'goals', label: 'Goals' },
                    ] as const
                  ).map((tab) => {
                    const active = topicTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => {
                          setTopicTab(tab.id);
                          setShowMoreTopics(false);
                        }}
                        className={`py-2 rounded-xl text-[13px] transition-all cursor-pointer ${
                          active
                            ? 'bg-white dark:bg-slate-900 text-[#633BF5] dark:text-[#A5B4FC] font-bold shadow-xs'
                            : 'text-slate-600 dark:text-slate-300 font-semibold hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {/* Topic Pills */}
                <div className="flex flex-wrap gap-2">
                  {visibleTopics.map((topic) => {
                    const picked = selectedTopics.includes(topic);
                    return (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => toggleTopic(topic)}
                        className={`px-3.5 py-2 rounded-full text-[12.5px] transition-all cursor-pointer ${
                          picked
                            ? 'bg-[#633BF5] text-white font-semibold shadow-xs'
                            : 'bg-[#F1F5F9] dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-slate-700 font-medium'
                        }`}
                      >
                        {topic}
                      </button>
                    );
                  })}
                </div>

                <div className="flex justify-center pt-0.5">
                  <button
                    type="button"
                    onClick={() => setShowMoreTopics((prev) => !prev)}
                    aria-label={showMoreTopics ? 'Show fewer topics' : 'Show more topics'}
                    className="w-8 h-8 rounded-full bg-[#F1F5F9] dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${
                        showMoreTopics ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </div>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800" />

              {/* Additional Details */}
              <div className="space-y-2.5">
                <label
                  htmlFor="create-nest-details"
                  className="block text-[13.5px] font-bold text-slate-900 dark:text-white"
                >
                  Additional Details
                </label>
                <textarea
                  id="create-nest-details"
                  rows={4}
                  value={additionalDetails}
                  onChange={(e) => setAdditionalDetails(e.target.value)}
                  placeholder="e.g., Weekend robotics builders who love bouldering and want to ship an open-source hardware prototype..."
                  className="w-full p-3.5 rounded-2xl bg-[#F8FAFC] dark:bg-slate-950 border border-slate-200/85 dark:border-slate-800 text-[13.5px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 resize-none leading-relaxed"
                />
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800" />

              {/* Member Location (Optional) */}
              <div className="space-y-3">
                <div className="flex items-center gap-1.5 text-[13.5px]">
                  <MapPin className="w-4 h-4 text-[#633BF5] dark:text-[#A5B4FC] shrink-0" />
                  <span className="font-bold text-slate-900 dark:text-white">Member Location</span>
                  <span className="text-slate-400 dark:text-slate-500 font-normal">(Optional)</span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {visibleLocations.map((loc) => {
                    const picked = selectedLocations.includes(loc);
                    return (
                      <button
                        key={loc}
                        type="button"
                        onClick={() => toggleLocation(loc)}
                        className={`px-3.5 py-2 rounded-full text-[12.5px] transition-all cursor-pointer ${
                          picked
                            ? 'bg-[#633BF5] text-white font-semibold shadow-xs'
                            : 'bg-[#F1F5F9] dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-slate-700 font-medium'
                        }`}
                      >
                        {loc}
                      </button>
                    );
                  })}
                </div>

                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => setShowMoreLocations((prev) => !prev)}
                    aria-label={showMoreLocations ? 'Show fewer locations' : 'Show more locations'}
                    className="w-8 h-8 rounded-full bg-[#F1F5F9] dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${
                        showMoreLocations ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </div>

                <input
                  type="text"
                  value={customLocation}
                  onChange={(e) => setCustomLocation(e.target.value)}
                  placeholder="Or type a city, region, or country (e.g., Chicago, Vancouver...)"
                  className="w-full h-11 px-4 rounded-2xl bg-[#F8FAFC] dark:bg-slate-950 border border-slate-200/85 dark:border-slate-800 text-[13px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15"
                />
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800" />

              {/* Nest Name (Optional) */}
              <div className="space-y-2.5">
                <label
                  htmlFor="create-nest-optional-name"
                  className="flex items-center gap-1.5 text-[13.5px]"
                >
                  <span className="font-bold text-slate-900 dark:text-white">Nest Name</span>
                  <span className="text-slate-400 dark:text-slate-500 font-normal">(Optional)</span>
                </label>
                <input
                  id="create-nest-optional-name"
                  type="text"
                  value={nestNameInput}
                  onChange={(e) => setNestNameInput(e.target.value)}
                  className="w-full h-11 px-4 rounded-2xl bg-[#F8FAFC] dark:bg-slate-950 border border-slate-200/85 dark:border-slate-800 text-[13.5px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15"
                />
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800" />

              {/* Auto-invite matched people */}
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-1.5 text-[13.5px] font-bold text-slate-900 dark:text-white">
                    <UserPlus className="w-4 h-4 text-[#633BF5] dark:text-[#A5B4FC] shrink-0" />
                    <span>Auto-invite matched people</span>
                  </div>
                  <p className="text-[12.5px] text-slate-500 dark:text-slate-400 leading-snug">
                    Automatically match and invite peers sharing your interests, hobbies, and goals.
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={autoInvite}
                  onClick={() => setAutoInvite((prev) => !prev)}
                  className={`w-12 h-7 rounded-full p-0.5 transition-colors shrink-0 cursor-pointer ${
                    autoInvite ? 'bg-[#633BF5]' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`block w-6 h-6 rounded-full bg-white shadow-sm transition-transform ${
                      autoInvite ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800" />

              {/* Access settings */}
              <div className="space-y-3 pb-1">
                <div>
                  <div className="text-[13.5px] font-bold text-slate-900 dark:text-white">
                    Access settings
                  </div>
                  <p className="text-[12.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Choose who can discover and join your nest.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {/* Public Card */}
                  <button
                    type="button"
                    onClick={() => setAccess('public')}
                    className={`p-4 rounded-2xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                      access === 'public'
                        ? 'border-[1.5px] border-[#633BF5] bg-[#F7F5FF] dark:bg-indigo-950/35 shadow-[0_6px_18px_rgba(99,59,245,0.08)]'
                        : 'border-slate-200/90 dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-950/60 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                            access === 'public'
                              ? 'bg-[#633BF5] text-white shadow-xs'
                              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          <Globe className="w-5 h-5" />
                        </span>
                        <span
                          className={`w-5.5 h-5.5 rounded-full flex items-center justify-center ${
                            access === 'public'
                              ? 'bg-[#633BF5] text-white'
                              : 'border-2 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {access === 'public' && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </span>
                      </div>

                      <div className="text-[14px] font-bold text-slate-900 dark:text-white mt-3.5">
                        Public
                      </div>
                      <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                        Open to all — anyone can discover and join.
                      </p>
                    </div>

                    <div
                      className={`mt-4 pt-3 border-t text-[11.5px] font-semibold ${
                        access === 'public'
                          ? 'border-[#E6DFFF] dark:border-indigo-900/70 text-[#633BF5] dark:text-[#A5B4FC]'
                          : 'border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      Open to all
                    </div>
                  </button>

                  {/* Private Card */}
                  <button
                    type="button"
                    onClick={() => setAccess('private')}
                    className={`p-4 rounded-2xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                      access === 'private'
                        ? 'border-[1.5px] border-[#633BF5] bg-[#F7F5FF] dark:bg-indigo-950/35 shadow-[0_6px_18px_rgba(99,59,245,0.08)]'
                        : 'border-slate-200/90 dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-950/60 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                            access === 'private'
                              ? 'bg-[#633BF5] text-white shadow-xs'
                              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          <Lock className="w-5 h-5" />
                        </span>
                        <span
                          className={`w-5.5 h-5.5 rounded-full flex items-center justify-center ${
                            access === 'private'
                              ? 'bg-[#633BF5] text-white'
                              : 'border-2 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {access === 'private' && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </span>
                      </div>

                      <div className="text-[14px] font-bold text-slate-900 dark:text-white mt-3.5">
                        Private
                      </div>
                      <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                        Only invited members or like-minded people.
                      </p>
                    </div>

                    <div
                      className={`mt-4 pt-3 border-t text-[11.5px] font-semibold ${
                        access === 'private'
                          ? 'border-[#E6DFFF] dark:border-indigo-900/70 text-[#633BF5] dark:text-[#A5B4FC]'
                          : 'border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      Invited &amp; like-minded only
                    </div>
                  </button>
                </div>
              </div>
            </div>

            {/* STEP 1 STICKY FOOTER */}
            <div className="px-5 py-4 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
              <button
                type="button"
                onClick={handleGoToReview}
                className={`w-full h-12 rounded-full text-white text-[14px] font-bold inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  hasFormInput
                    ? 'bg-[#633BF5] hover:bg-[#522CE2] shadow-[0_8px_22px_rgba(99,59,245,0.34)]'
                    : 'bg-[#B49DF8] hover:bg-[#9D82F6] shadow-[0_6px_16px_rgba(157,130,246,0.28)]'
                }`}
              >
                <Wand2 className="w-4 h-4" />
                <span>Generate Nest &amp; Match People</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </>
        ) : (
          <>
            {/* STEP 2 HEADER: REVIEW NEST */}
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0 bg-white dark:bg-slate-900">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setStep('configure')}
                  aria-label="Back to Create Nest"
                  className="w-9 h-9 rounded-full bg-[#F1F5F9] dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <h2
                  id="create-nest-modal-title"
                  className="text-[18px] font-extrabold tracking-tight text-slate-900 dark:text-white truncate"
                >
                  Review Nest
                </h2>
              </div>

              <button
                type="button"
                onClick={resetAndClose}
                aria-label="Close modal"
                className="w-9 h-9 rounded-full bg-[#F1F5F9] dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* STEP 2 SCROLLABLE BODY */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              {/* About */}
              <div className="space-y-2">
                <label
                  htmlFor="review-nest-about"
                  className="block text-[13.5px] font-bold text-slate-900 dark:text-white"
                >
                  About
                </label>
                <textarea
                  id="review-nest-about"
                  rows={3}
                  value={reviewAbout}
                  onChange={(e) => setReviewAbout(e.target.value)}
                  className="w-full p-3.5 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200/85 dark:border-slate-800 text-[13.5px] text-slate-800 dark:text-slate-100 leading-relaxed focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 resize-none"
                />
              </div>

              {/* Matched Peers to Auto-Invite */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[13.5px] font-bold text-slate-900 dark:text-white">
                    <Users className="w-4 h-4 text-[#633BF5] dark:text-[#A5B4FC] shrink-0" />
                    <span>
                      Matched Peers to Auto-Invite ({selectedPeerCount}/{baseUnlockedCount})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleToggleSelectAll}
                    className="text-[12.5px] font-semibold text-[#633BF5] dark:text-[#A5B4FC] hover:underline whitespace-nowrap cursor-pointer"
                  >
                    {selectedPeerCount > 0 ? 'Unselect all' : 'Select all'}
                  </button>
                </div>

                {/* Matched Peers Card */}
                <div className="rounded-2xl border border-slate-200/85 dark:border-slate-800 bg-white dark:bg-slate-950 divide-y divide-slate-100 dark:divide-slate-800/80 overflow-hidden">
                  {displayedReviewPeers.map((peer) => {
                    const checked = !unselectedPeerIds.includes(peer.id);
                    return (
                      <button
                        key={peer.id}
                        type="button"
                        onClick={() => toggleSinglePeer(peer.id)}
                        className="w-full px-3.5 py-3 flex items-center gap-3 text-left hover:bg-slate-50/90 dark:hover:bg-slate-900/70 transition-colors cursor-pointer"
                      >
                        <Avatar
                          name={peer.name}
                          src={peer.avatar}
                          size="md"
                          shape="circle"
                          className="w-10 h-10 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-[14px] font-bold text-slate-900 dark:text-white truncate">
                            {peer.name}
                          </div>
                          <div className="text-[12.5px] text-slate-500 dark:text-slate-400 truncate">
                            {peer.role}
                          </div>
                        </div>
                        <span
                          className={`w-5.5 h-5.5 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                            checked
                              ? 'bg-[#633BF5] text-white'
                              : 'border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900'
                          }`}
                        >
                          {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </span>
                      </button>
                    );
                  })}

                  {/* Locked Pro Peer Preview Row */}
                  <div className="px-3.5 py-3 flex items-center gap-3 bg-slate-50/40 dark:bg-slate-900/40">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-stone-400/90 to-stone-600/90 dark:from-slate-700 dark:to-slate-800 flex items-center justify-center text-white shrink-0">
                      <Lock className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1 select-none pointer-events-none">
                      <div className="text-[14px] font-bold text-slate-700 dark:text-slate-300 blur-[4px] truncate">
                        Dr. Renee Ziegler
                      </div>
                      <div className="text-[12.5px] text-slate-500 dark:text-slate-400 blur-[4px] truncate">
                        Independent Generative Bio Lead
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (onOpenUpgrade) {
                          onOpenUpgrade();
                        } else {
                          setShowAllPeers(true);
                        }
                      }}
                      className="px-3.5 py-1.5 rounded-full bg-[#F3EFFF] dark:bg-indigo-950/80 hover:bg-[#E7E0FF] dark:hover:bg-indigo-900 text-[#633BF5] dark:text-[#A5B4FC] text-[12.5px] font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>Unlock</span>
                    </button>
                  </div>
                </div>

                {/* See all matched peers button */}
                <button
                  type="button"
                  onClick={() => setShowAllPeers((prev) => !prev)}
                  className="w-full h-11 rounded-2xl bg-[#F4F6FA] dark:bg-slate-800/80 hover:bg-slate-200/75 dark:hover:bg-slate-800 border border-slate-200/70 dark:border-slate-700/70 text-[13px] font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>
                    {showAllPeers
                      ? `Show fewer peers (${extraCountOffset} more matched)`
                      : `See all matched peers (${totalMatchedPoolCount})`}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 transition-transform ${
                      showAllPeers ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800" />

              {/* Continuously invite new peers */}
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-1.5 text-[13.5px] font-bold text-slate-900 dark:text-white">
                    <Globe className="w-4 h-4 text-[#633BF5] dark:text-[#A5B4FC] shrink-0" />
                    <span>Continuously invite new peers</span>
                  </div>
                  <p className="text-[12.5px] text-slate-500 dark:text-slate-400 leading-snug">
                    Auto-invite future matched peers while public. Change in Nest Settings.
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={continuouslyInvite}
                  onClick={() => setContinuouslyInvite((prev) => !prev)}
                  className={`w-12 h-7 rounded-full p-0.5 transition-colors shrink-0 cursor-pointer ${
                    continuouslyInvite ? 'bg-[#633BF5]' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`block w-6 h-6 rounded-full bg-white shadow-sm transition-transform ${
                      continuouslyInvite ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Auto-Invite Note */}
              <div className="space-y-2.5 pb-1">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="review-auto-invite-note"
                    className="text-[13.5px] font-bold text-slate-900 dark:text-white"
                  >
                    Auto-Invite Note
                  </label>
                  <button
                    type="button"
                    onClick={handleGenerateInviteNote}
                    disabled={generatingNote}
                    className="px-3 py-1.5 rounded-full bg-[#F3EFFF] dark:bg-indigo-950/80 hover:bg-[#E7E0FF] dark:hover:bg-indigo-900 text-[#633BF5] dark:text-[#A5B4FC] text-[12px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{generatingNote ? 'Generating...' : 'Generate with AI'}</span>
                  </button>
                </div>

                <textarea
                  id="review-auto-invite-note"
                  rows={3}
                  value={inviteNote}
                  onChange={(e) => setInviteNote(e.target.value)}
                  placeholder="Hey! Would love for you to join us here."
                  className="w-full p-3.5 rounded-2xl bg-[#F8FAFC] dark:bg-slate-950 border border-slate-200/85 dark:border-slate-800 text-[13.5px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#633BF5] focus:ring-2 focus:ring-[#633BF5]/15 resize-none leading-relaxed"
                />
              </div>
            </div>

            {/* STEP 2 STICKY FOOTER */}
            <div className="px-5 py-4 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setStep('configure')}
                className="h-12 px-6 rounded-full bg-[#F1F5F9] dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 text-[14px] font-bold text-slate-800 dark:text-slate-200 transition-colors cursor-pointer shrink-0"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={handleFinalCreate}
                className="h-12 flex-1 rounded-full bg-[#633BF5] hover:bg-[#522CE2] text-white text-[14px] font-bold shadow-[0_8px_22px_rgba(99,59,245,0.34)] inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>
                  {selectedPeerCount > 0
                    ? `Create Nest & Invite ${selectedPeerCount}`
                    : 'Create Nest'}
                </span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
