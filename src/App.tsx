import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CURRENT_USER,
  INITIAL_CHANNEL_MESSAGES,
  INITIAL_DIRECT_MESSAGES,
  INITIAL_NESTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_RUST_MESSAGES,
  INITIAL_SEEDS,
  PEER_PROFILES,
  PLAN_DEFINITIONS,
  VERIFIED_COVER_BACKDROPS,
} from './data/croniumData';
import type {
  ChannelMessage,
  DirectMessageThread,
  HomeOnboardingPrompts,
  NavSection,
  Nest,
  NotificationItem,
  PlanTier,
  ReactionType,
  RustChatMessage,
  RustMode,
  SeedAudience,
  SeedPost,
  UserProfile,
} from './types/cronium';
import { CreateNestModal } from './components/CreateNestModal';
import { HomeView } from './components/HomeView';
import { MembershipTierModal } from './components/MembershipTierModal';
import { NestsLeftSidebar } from './components/NestsLeftSidebar';
import { NestsView } from './components/NestsView';
import { NotificationsView } from './components/NotificationsView';
import { PeopleSearchModal } from './components/PeopleSearchModal';
import { SettingsAndLockModal } from './components/ProfileExtrasModals';
import { ProfileView } from './components/ProfileView';
import { RightDiscoverySidebar } from './components/RightDiscoverySidebar';
import { RustAgentPanel } from './components/RustAgentPanel';
import { SeedsView } from './components/SeedsView';
import { Sidebar } from './components/Sidebar';
import {
  DEFAULT_TOP_NAV_ORDER,
  TopNavbar,
  type TopNavSectionId,
} from './components/TopNavbar';

function formatNowTime(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

const REPLY_STOP_WORDS = new Set([
  'the', 'and', 'for', 'that', 'this', 'with', 'have', 'from', 'your', 'just',
  'about', 'what', 'when', 'where', 'which', 'would', 'could', 'should', 'there',
  'their', 'they', 'them', 'been', 'were', 'will', 'into', 'some', 'more', 'very',
  'really', 'like', 'also', 'here', 'going', 'want', 'think', 'know', 'make',
  'good', 'great', 'yeah', 'okay', 'sure', 'hello', 'hey', 'hi', 'thanks', 'thank',
  'please', 'anyone', 'someone', 'today', 'tomorrow', 'tonight', 'doing', 'being',
]);

function extractTopicSnippet(userText: string): string {
  const cleaned = userText
    .replace(/https?:\/\/\S+/g, '')
    .replace(/[^\w\s'-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const words = cleaned.split(' ').filter(Boolean);
  const meaningful = words.filter(
    (w) => w.length >= 3 && !REPLY_STOP_WORDS.has(w.toLowerCase())
  );
  if (meaningful.length >= 2) {
    return meaningful.slice(0, 3).join(' ').toLowerCase();
  }
  if (meaningful.length === 1) {
    return meaningful[0].toLowerCase();
  }
  return cleaned.slice(0, 36).toLowerCase() || 'that';
}

function generateContextualUniqueFallback(params: {
  kind: 'dm' | 'channel';
  userText: string;
  userFirstName: string;
  responderName: string;
  responderRole: string;
  responderLocation?: string;
  responderSkills?: string[];
  nestName?: string;
  channelName?: string;
  usedReplies: Set<string>;
}): string {
  const {
    kind,
    userText,
    userFirstName,
    responderName,
    responderRole,
    responderLocation,
    responderSkills,
    nestName,
    channelName,
    usedReplies,
  } = params;

  const lower = userText.toLowerCase().trim();
  const topic = extractTopicSnippet(userText);
  const shortQuote =
    userText.trim().length <= 42
      ? userText.trim().replace(/[.!?]+$/, '')
      : topic;
  const city = responderLocation?.split(',')[0]?.trim();
  const primarySkill = responderSkills?.[0] || responderRole;
  const peerFirst = responderName.split(' ')[0];

  const candidates: string[] = [];

  if (/^(hi|hey|hello|yo|hiya|good morning|good afternoon|good evening|morning|sup)\b/.test(lower) && lower.split(/\s+/).length <= 6) {
    candidates.push(
      `Hey ${userFirstName}! Just wrapped up a quick session on ${primarySkill}—how's your day unfolding so far?`,
      `Morning/afternoon ${userFirstName}! Good timing, I just stepped back from my desk${city ? ` here in ${city}` : ''}. What's on your mind today?`,
      `Hi ${userFirstName}, good to see you online! Anything fun or interesting you're working on right now?`,
      `Hey there ${userFirstName}—I'm around for a bit between sessions. What sparked the check-in?`
    );
  } else if (/\b(how are you|how's it going|how have you been|what's up|whats up)\b/.test(lower)) {
    candidates.push(
      `Doing well, ${userFirstName}! Been looking through ${primarySkill} notes all morning, so a break to chat is welcome—how about you?`,
      `Pretty energized today${city ? `—weather in ${city} actually cooperated` : ''}! How's everything moving on your side?`,
      `Can't complain at all! Just wrapped up a tricky task earlier, which always improves the mood. How's your week treating you?`
    );
  } else if (/\b(coffee|lunch|dinner|drink|meet|meetup|walk|hangout|catch up|catch-up|schedule|free|weekend|friday|saturday|sunday|tomorrow)\b/.test(lower)) {
    candidates.push(
      `I could definitely make "${shortQuote}" work! Late afternoon Thursday or mid-morning Saturday is wide open on my calendar—what suits you best?`,
      `That sounds like a solid plan, ${userFirstName}. Let's lock in a spot around "${topic}"—do you prefer somewhere quiet to talk or a lively neighborhood cafe?`,
      `I'm down for that! My schedule frees up right after 3pm most days${city ? ` in ${city}` : ''}, so just say the word and I'll send a calendar invite.`,
      `Would love to—I've been meaning to step away from screens anyway. Shall we aim for a 45-minute window and see where the conversation goes?`
    );
  } else if (/\b(code|bug|error|deploy|api|model|rust|python|react|typescript|database|gpu|latency|benchmark|architecture|system|prompt|agent|ai|ml|design|figma|ui|ux)\b/.test(lower)) {
    candidates.push(
      `On ${topic}, things got a lot easier once we focused on one small slowdown at a time instead of tweaking everything at once. Is this for something live or an early test?`,
      `Interesting angle on ${topic}—in my ${responderRole} work, testing one tiny real-life example first usually shows what is going on within ten minutes.`,
      `I actually worked through ${topic} last month! Happy to compare notes or walk through the simple setup that finally made it smooth for us.`,
      `Regarding ${topic}, keeping the first version super simple before adding extra features saved us a ton of rework. Which part feels the most frustrating right now?`
    );
  } else if (/\b(music|movie|film|book|read|podcast|travel|trip|food|cook|recipe|restaurant|run|gym|hike|photo|camera|art|game)\b/.test(lower)) {
    candidates.push(
      `Ooh, ${topic} is right up my alley! I've been collecting recommendations around that lately—what got you into it this week?`,
      `No way, I was just talking about ${topic} over the weekend${city ? ` with a friend in ${city}` : ''}. Do you have a current favorite you'd recommend?`,
      `Now you've got my full attention—"${shortQuote}" sounds way more fun than inbox triage. Tell me more about what stood out to you!`
    );
  } else if (/\b(thanks|thank you|thx|appreciate|grateful|helpful|cheers)\b/.test(lower)) {
    candidates.push(
      `Of course, ${userFirstName}! Glad that helped move things along—let me know how it lands once you try it.`,
      `No problem at all! Always happy to trade notes on ${primarySkill} whenever you want another perspective.`,
      `Happy to help—ping me anytime if a follow-up pops up later today.`
    );
  } else if (/\b(stressed|tired|overwhelmed|stuck|hard|tough|frustrated|burnout|exhausted|worried)\b/.test(lower)) {
    candidates.push(
      `Totally hear you on "${shortQuote}", ${userFirstName}—days like that drain the battery fast. Want to vent about it, or break off one tiny piece together?`,
      `That sounds heavy, honestly. Sometimes stepping away from ${topic} for twenty minutes resets everything; I'm here if talking through it helps lighten the load.`,
      `Rough stretch—sorry you're dealing with that right now. If an outside pair of eyes on ${topic} would take some pressure off, just drop the context here.`
    );
  } else if (lower.includes('?') || /\b(how|what|why|when|where|which|who|recommend|suggest|advice|opinion|thoughts|should i|do you)\b/.test(lower)) {
    candidates.push(
      `For ${topic}, I'd start by testing the smallest assumption first—from a ${responderRole} lens, that usually answers 80% of the question before you over-invest.`,
      `My honest take on "${shortQuote}": pick the simpler path that you can reverse easily if your needs shift next month. What trade-off matters most to you here?`,
      `Tough call, though with ${topic} I've had better luck optimizing for clarity over speed early on. Are you weighing two specific options right now?`,
      `If I were tackling "${shortQuote}" today, I'd pull one concrete example and stress-test it against your main goal—happy to spitball options if you share a bit more!`
    );
  }

  // Always add rich context-specific general candidates referencing the user's exact topic
  if (kind === 'channel') {
    candidates.push(
      `That point about "${shortQuote}" fits right into what we've been exploring in #${channelName || 'general'}—curious whether anyone else here has tried a similar angle.`,
      `Piggybacking on ${userFirstName}'s note on ${topic}: from my side in ${responderRole}, the biggest unlock has been documenting the rough edges early.`,
      `Glad you brought up ${topic} in ${nestName || 'this Nest'}, ${userFirstName}. I've got a couple of real-world examples from ${primarySkill} that connect directly to this.`,
      `Reading "${shortQuote}" actually gave me a fresh idea for our next ${nestName || 'Nest'} thread—what made you focus on ${topic} right now?`,
      `Spot-on timing bringing ${topic} into #${channelName || 'general'}—${peerFirst} here, happy to share what worked on our end if you want to compare notes.`
    );
  } else {
    candidates.push(
      `That makes a lot of sense around ${topic}, ${userFirstName}—it reminds me of a problem I was poking at in ${primarySkill} earlier this week. Where are you taking it next?`,
      `Hearing you mention "${shortQuote}" definitely sparks a few thoughts! Do you already have a next milestone in mind, or are you still exploring directions?`,
      `Interesting take on ${topic}—I hadn't framed it quite that way before. What's been the most surprising part of it so far?`,
      `Fair point on ${topic}, ${userFirstName}. From my corner in ${responderRole}${city ? ` (${city})` : ''}, that's usually where the most interesting breakthroughs happen.`,
      `Totally with you on "${shortQuote}". If you want to bounce a few variations back and forth later, I'm game!`
    );
  }

  // Pick the first candidate that hasn't been used yet
  for (const c of candidates) {
    const key = c.trim().toLowerCase();
    if (!usedReplies.has(key)) {
      usedReplies.add(key);
      return c;
    }
  }

  // Guaranteed unique synthesis if a user sends dozens of messages offline
  const variantNum = usedReplies.size + 1;
  const fresh =
    kind === 'channel'
      ? `Following up on "${shortQuote}" in #${channelName || 'general'}—from a ${responderRole} perspective, what's the next detail on ${topic} you want to test?`
      : `Picking up on "${shortQuote}", ${userFirstName}—what's your gut telling you as the next move on ${topic}? (${peerFirst}, note #${variantNum})`;
  usedReplies.add(fresh.trim().toLowerCase());
  return fresh;
}

async function requestUniquePeerReply(params: {
  kind: 'dm' | 'channel';
  userText: string;
  userName: string;
  responderName: string;
  responderRole: string;
  responderBio?: string;
  responderLocation?: string;
  responderSkills?: string[];
  nestName?: string;
  channelName?: string;
  recentMessages: Array<{ sender: string; content: string }>;
  previousReplies: string[];
  usedReplies: Set<string>;
}): Promise<string> {
  const startedAt = Date.now();
  const minTypingMs = 680;
  let aiReply: string | null = null;

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 2800);

  try {
    const res = await fetch('/api/chat/reply', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        kind: params.kind,
        userMessage: params.userText,
        userName: params.userName,
        responderName: params.responderName,
        responderRole: params.responderRole,
        responderBio: params.responderBio,
        responderLocation: params.responderLocation,
        responderSkills: params.responderSkills,
        nestName: params.nestName,
        channelName: params.channelName,
        recentMessages: params.recentMessages.slice(-6),
        previousReplies: params.previousReplies.slice(-8),
      }),
    });

    if (res.ok) {
      const data = (await res.json()) as { reply?: string };
      const cleaned = data.reply?.trim();
      if (cleaned && !params.usedReplies.has(cleaned.toLowerCase())) {
        params.usedReplies.add(cleaned.toLowerCase());
        aiReply = cleaned;
      }
    }
  } catch {
    // Fall back smoothly to the contextual unique generator below
  } finally {
    window.clearTimeout(timeoutId);
  }

  const elapsed = Date.now() - startedAt;
  if (elapsed < minTypingMs) {
    await new Promise((resolve) => window.setTimeout(resolve, minTypingMs - elapsed));
  }

  if (aiReply) return aiReply;

  return generateContextualUniqueFallback({
    kind: params.kind,
    userText: params.userText,
    userFirstName: params.userName.split(' ')[0] || 'there',
    responderName: params.responderName,
    responderRole: params.responderRole,
    responderLocation: params.responderLocation,
    responderSkills: params.responderSkills,
    nestName: params.nestName,
    channelName: params.channelName,
    usedReplies: params.usedReplies,
  });
}

function generateFastRustFallbackReply(
  text: string,
  nests: Nest[],
  userName: string
): string {
  const first = userName.split(' ')[0] || 'there';
  const lower = text.toLowerCase();
  const joined = nests.filter((n) => n.joined);
  const discoverable = nests.filter((n) => !n.joined).slice(0, 3);

  if (lower.includes('event') || lower.includes('workshop') || lower.includes('rsvp')) {
    return `Hi ${first}! You can browse and RSVP to live sessions from the Upcoming Events card on the right side of Nests or click Events in the left panel. Highlights coming up include Making Everyday Apps Faster & Smoother (Dec 19) and Friendly Walking Robots & Maker Workshop (Dec 22).`;
  }
  if (lower.includes('trend') || lower.includes('community') || lower.includes('new nest')) {
    const names = discoverable.map((n) => `• ${n.name} (${n.matchPercent}% match — ${n.tags.slice(0, 2).join(', ')})`).join('\n');
    return `Here's what's active across Cronium right now, ${first}:\n\n${names || '• Neural Vision & Generative AI\n• High-Throughput OSS Systems\n• Zero-Trust Cyber Defense'}\n\nYou can jump straight into any of them from Nests or update your interests anytime.`;
  }
  if (lower.includes('nest') || lower.includes('goal') || lower.includes('interest') || lower.includes('fit')) {
    const joinedNames = joined.slice(0, 3).map((n) => n.name).join(', ') || 'Neural Vision & Generative AI';
    const nextRec = discoverable[0]?.name ?? 'AI Builders & Startup Hub';
    return `Based on your active communities (${joinedNames}), ${first}, your strongest next matches are:\n\n1. ${nextRec} — friendly makers sharing weekly show-and-tells\n2. Space & Robotics Builders — hands-on maker sessions & show-and-tells\n3. Global Trailblazers — relaxed peer mentorship and local coffee chats`;
  }
  return `Got it, ${first}! I'm tuned to your ${joined.length} joined Nests and recent Seeds activity. Want me to match a new community around "${text.slice(0, 60)}", draft a warm icebreaker for your active channel, or summarize what's new today?`;
}

const SECTION_USAGE_STORAGE_KEY = 'cronium_section_time_usage_v1';

function createEmptySectionUsage(): Record<TopNavSectionId, number> {
  return {
    nests: 0,
    seeds: 0,
    rust: 0,
    notifications: 0,
    profile: 0,
  };
}

function loadSectionUsage(): Record<TopNavSectionId, number> {
  const empty = createEmptySectionUsage();
  if (typeof window === 'undefined') return empty;
  try {
    const raw = window.localStorage.getItem(SECTION_USAGE_STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<Record<TopNavSectionId, unknown>>;
    return {
      nests: typeof parsed.nests === 'number' && parsed.nests >= 0 ? parsed.nests : 0,
      seeds: typeof parsed.seeds === 'number' && parsed.seeds >= 0 ? parsed.seeds : 0,
      rust: typeof parsed.rust === 'number' && parsed.rust >= 0 ? parsed.rust : 0,
      notifications:
        typeof parsed.notifications === 'number' && parsed.notifications >= 0
          ? parsed.notifications
          : 0,
      profile: typeof parsed.profile === 'number' && parsed.profile >= 0 ? parsed.profile : 0,
    };
  } catch {
    return empty;
  }
}

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('nests');
  const [sectionUsageMs, setSectionUsageMs] = useState<Record<TopNavSectionId, number>>(() =>
    loadSectionUsage()
  );
  const sectionEnteredAtRef = useRef<number>(Date.now());
  const activeTopSectionRef = useRef<TopNavSectionId | null>('nests');

  const flushActiveSectionTime = useCallback(() => {
    const now = Date.now();
    const current = activeTopSectionRef.current;
    const elapsed = Math.max(0, now - sectionEnteredAtRef.current);
    sectionEnteredAtRef.current = now;
    if (!current || elapsed <= 0) return;
    if (typeof document !== 'undefined' && document.hidden) return;
    setSectionUsageMs((prev) => ({
      ...prev,
      [current]: (prev[current] ?? 0) + elapsed,
    }));
  }, []);

  useEffect(() => {
    flushActiveSectionTime();
    activeTopSectionRef.current = activeSection === 'home' ? null : activeSection;
    sectionEnteredAtRef.current = Date.now();
  }, [activeSection, flushActiveSectionTime]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      flushActiveSectionTime();
    }, 1000);
    const onVisibilityChange = () => {
      if (document.hidden) {
        flushActiveSectionTime();
      } else {
        sectionEnteredAtRef.current = Date.now();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [flushActiveSectionTime]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(SECTION_USAGE_STORAGE_KEY, JSON.stringify(sectionUsageMs));
    } catch {
      // ignore storage quota errors
    }
  }, [sectionUsageMs]);

  const orderedTopSections = useMemo<TopNavSectionId[]>(() => {
    return [...DEFAULT_TOP_NAV_ORDER].sort((a, b) => {
      const diff = (sectionUsageMs[b] ?? 0) - (sectionUsageMs[a] ?? 0);
      if (diff !== 0) return diff;
      return DEFAULT_TOP_NAV_ORDER.indexOf(a) - DEFAULT_TOP_NAV_ORDER.indexOf(b);
    });
  }, [sectionUsageMs]);

  const [homePrompts, setHomePrompts] = useState<HomeOnboardingPrompts>({
    rightNow: '',
    topics: '',
    offlineFun: '',
  });
  const [hasCompletedHomeOnboarding, setHasCompletedHomeOnboarding] = useState(false);
  const [homeJoinedIds, setHomeJoinedIds] = useState<string[]>([]);
  const [bonusStarterSlots, setBonusStarterSlots] = useState(0);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem('cronium_theme') === 'dark';
  });

  const [user, setUser] = useState<UserProfile>(CURRENT_USER);
  const [viewedProfileId, setViewedProfileId] = useState<string>(CURRENT_USER.id);
  const [searchQuery, setSearchQuery] = useState('');
  const [nests, setNests] = useState<Nest[]>(INITIAL_NESTS);
  const [activeNestId, setActiveNestId] = useState<string>(
    INITIAL_NESTS.find((n) => n.id === 'oss_systems')?.id ?? INITIAL_NESTS[0].id
  );
  const [activeChannelId, setActiveChannelId] = useState<string>('ch_sys_general');
  const [messagesByChannel, setMessagesByChannel] = useState<
    Record<string, ChannelMessage[]>
  >(INITIAL_CHANNEL_MESSAGES);
  const [directMessages, setDirectMessages] = useState<DirectMessageThread[]>(
    INITIAL_DIRECT_MESSAGES
  );
  const [activeDmId, setActiveDmId] = useState<string | null>(null);
  const [dmTypingByThread, setDmTypingByThread] = useState<
    Record<string, { peerId: string; peerName: string; peerAvatar?: string } | null>
  >({});
  const [channelTypingById, setChannelTypingById] = useState<
    Record<
      string,
      { authorId: string; authorName: string; authorRole: string; authorAvatar?: string } | null
    >
  >({});
  const dmReplyTimersRef = useRef<Record<string, number>>({});
  const channelReplyTimersRef = useRef<Record<string, number>>({});
  const usedRepliesRef = useRef<Set<string>>(new Set());
  const replyRequestSeqRef = useRef<Record<string, number>>({});
  const lastChannelResponderRef = useRef<Record<string, string>>({});
  const [eventsViewOpen, setEventsViewOpen] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [eventSelectionNonce, setEventSelectionNonce] = useState(0);
  const [messagedPeerIds, setMessagedPeerIds] = useState<string[]>(['u_henrik']);
  const [seeds, setSeeds] = useState<SeedPost[]>(INITIAL_SEEDS);
  const [highlightedSeedId, setHighlightedSeedId] = useState<string | null>(null);
  const [followedAuthorIds, setFollowedAuthorIds] = useState<string[]>(['u_sooyeon']);
  const [notifications, setNotifications] =
    useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [createNestOpen, setCreateNestOpen] = useState(false);
  const [membershipModalOpen, setMembershipModalOpen] = useState(false);
  const [peopleSearchOpen, setPeopleSearchOpen] = useState(false);
  const [peopleSearchPrefill, setPeopleSearchPrefill] = useState('');

  // Seeds milestones & Earn Nests tracking (Prototype Parity)
  const [dailyCheckInDone, setDailyCheckInDone] = useState(false);
  const [reactedSeedIds, setReactedSeedIds] = useState<string[]>(['seed_2']);
  const [savedOrSharedIds, setSavedOrSharedIds] = useState<string[]>(['seed_1']);
  const [claimedSeedsBonusIds, setClaimedSeedsBonusIds] = useState<string[]>([]);
  const [claimedNestMissionIds, setClaimedNestMissionIds] = useState<string[]>([]);
  const [userCommentCount, setUserCommentCount] = useState<number>(0);

  // Rust AI Agent state
  const [rustMessages, setRustMessages] =
    useState<RustChatMessage[]>(INITIAL_RUST_MESSAGES);
  const [rustMode, setRustMode] = useState<RustMode>('general');
  const [rustStreaming, setRustStreaming] = useState(false);
  const rustAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      window.localStorage.setItem('cronium_theme', 'dark');
    } else {
      root.classList.remove('dark');
      window.localStorage.setItem('cronium_theme', 'light');
    }
  }, [darkMode]);

  const unreadNotificationsCount = notifications.filter((n) => !n.read).length;
  const viewedProfile: UserProfile = (() => {
    if (viewedProfileId === user.id) return user;
    if (PEER_PROFILES[viewedProfileId]) return PEER_PROFILES[viewedProfileId];
    const memberMatch = nests
      .flatMap((n) => n.members.map((m) => ({ member: m, nest: n })))
      .find((entry) => entry.member.id === viewedProfileId);
    if (memberMatch) {
      const m = memberMatch.member;
      const slug = m.name.toLowerCase().replace(/[^a-z0-9]+/g, '');
      return {
        id: m.id,
        name: m.name,
        handle: `@${slug.slice(0, 14)}`,
        role: m.role,
        organization: m.organization || memberMatch.nest.name,
        email: `${slug.slice(0, 12)}@cronium.network`,
        location: m.location || 'Global · Remote',
        avatar: m.avatar ?? user.avatar,
        coverImage: memberMatch.nest.coverImage ?? user.coverImage,
        status: m.active ? 'online' : 'away',
        verifiedColor: m.verifiedColor ?? 'emerald',
        bio:
          m.bio ||
          `Active contributor in ${memberMatch.nest.name} focused on ${memberMatch.nest.tags.slice(0, 3).join(', ')} and peer-reviewed technical discussions.`,
        tier: 'plus',
        nestsLimit: 5,
        bonusNestSlots: 0,
        seedsMinutesLimit: 30,
        seedsMinutesUsed: 12,
        bonusSeedsMinutes: 0,
        connectionsCount: 412,
        impressionsCount: 2410,
        communitiesCount: 6,
        hideCommunitiesOnProfile: false,
        verifiedLinks: [],
        achievements: [],
        skills: m.skills.length > 0 ? m.skills : memberMatch.nest.tags,
        recentVisitors: [],
      };
    }
    return user;
  })();

  const handleOpenUserProfile = useCallback(
    (profileIdOrName: string) => {
      const raw = profileIdOrName.trim();
      if (!raw) return;
      const lower = raw.toLowerCase();

      if (raw === user.id || lower === user.name.toLowerCase()) {
        setViewedProfileId(user.id);
        setActiveSection('profile');
        return;
      }

      if (PEER_PROFILES[raw]) {
        setViewedProfileId(raw);
        setActiveSection('profile');
        return;
      }

      const matchedPeerByName = Object.values(PEER_PROFILES).find(
        (p) => p.name.toLowerCase() === lower || p.name.toLowerCase().includes(lower)
      );
      if (matchedPeerByName) {
        setViewedProfileId(matchedPeerByName.id);
        setActiveSection('profile');
        return;
      }

      const matchedMember = nests
        .flatMap((n) => n.members)
        .find(
          (m) =>
            m.id === raw ||
            m.name.toLowerCase() === lower ||
            m.name.toLowerCase().includes(lower)
        );
      if (matchedMember) {
        setViewedProfileId(matchedMember.id);
        setActiveSection('profile');
        return;
      }

      setViewedProfileId(raw);
      setActiveSection('profile');
    },
    [user.id, user.name, nests]
  );

  const handleSelectSection = useCallback(
    (section: NavSection) => {
      flushActiveSectionTime();
      if (section !== 'home') {
        setSectionUsageMs((prev) => ({
          ...prev,
          [section]: (prev[section] ?? 0) + 1000,
        }));
      }
      if (section === 'profile') {
        setViewedProfileId(user.id);
      }
      setActiveSection(section);
    },
    [flushActiveSectionTime, user.id]
  );

  const handleUpdateProfile = useCallback((patch: Partial<UserProfile>) => {
    setUser((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleSwitchPlan = useCallback((tier: PlanTier) => {
    const plan = PLAN_DEFINITIONS[tier];
    setUser((prev) => ({
      ...prev,
      tier,
      verifiedColor: tier === 'pro' ? 'amber' : tier === 'plus' ? 'emerald' : 'slate',
      nestsLimit: plan.nestsLimit,
      seedsMinutesLimit: plan.seedsMinutesLimit,
    }));
    setNotifications((prev) => [
      {
        id: `notif_plan_${Date.now()}`,
        category: 'rust',
        title: `Switched to ${plan.name}`,
        body: `Your account now supports ${plan.nestsLimit} curated Nests and ${plan.seedsMinutesLimit}m Seeds per 6 hours.`,
        timestamp: 'Just now',
        read: false,
        actorName: 'Cronium Billing',
        targetSection: 'profile',
      },
      ...prev,
    ]);
  }, []);

  const handleApplyCustomAddOns = useCallback((addonIds: string[]) => {
    setUser((prev) => ({
      ...prev,
      bonusNestSlots: addonIds.includes('extra_nest')
        ? Math.max(prev.bonusNestSlots, 2)
        : prev.bonusNestSlots,
      bonusSeedsMinutes: addonIds.includes('extra_feed_time')
        ? prev.bonusSeedsMinutes + 20
        : prev.bonusSeedsMinutes,
      hideCommunitiesOnProfile: addonIds.includes('hide_network')
        ? true
        : prev.hideCommunitiesOnProfile,
    }));
    setNotifications((prev) => [
      {
        id: `notif_addons_${Date.now()}`,
        category: 'rust',
        title: `Applied ${addonIds.length} Custom Add-On${addonIds.length === 1 ? '' : 's'}`,
        body: 'Your modular Cronium features are now active across your profile and feeds.',
        timestamp: 'Just now',
        read: false,
        actorName: 'Cronium Billing',
        targetSection: 'profile',
      },
      ...prev,
    ]);
  }, []);

  const handleSimulatePushNotification = useCallback(() => {
    const peerList = Object.values(PEER_PROFILES);
    const randomPeer = peerList[Math.floor(Math.random() * peerList.length)];
    setNotifications((prev) => [
      {
        id: `notif_push_${Date.now()}`,
        category: 'mention',
        title: `${randomPeer?.name ?? 'Sooyeon Park'} invited you to a weekend meetup`,
        body: '“Hey! Saw your note in #local-conversation — would love to grab coffee before Saturday’s builders morning.”',
        timestamp: 'Just now',
        read: false,
        actorName: randomPeer?.name ?? 'Sooyeon Park',
        actorAvatar: randomPeer?.avatar,
        targetSection: 'nests',
        targetNestId: activeNestId,
      },
      ...prev,
    ]);
  }, [activeNestId]);

  const handleResetWorkspace = useCallback(() => {
    setUser(CURRENT_USER);
    setDarkMode(false);
    setSectionUsageMs(createEmptySectionUsage());
    sectionEnteredAtRef.current = Date.now();
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(SECTION_USAGE_STORAGE_KEY);
    }
    setNotifications((prev) => [
      {
        id: `notif_reset_${Date.now()}`,
        category: 'rust',
        title: 'Preferences Reset to Default',
        body: 'Profile settings and appearance have been restored to their default configuration.',
        timestamp: 'Just now',
        read: false,
        actorName: 'Cronium Settings',
        targetSection: 'profile',
      },
      ...prev,
    ]);
  }, []);

  const handleClaimNestMission = useCallback((missionId: string, rewardSlots: number) => {
    setClaimedNestMissionIds((prev) => (prev.includes(missionId) ? prev : [...prev, missionId]));
    setUser((prev) => ({ ...prev, bonusNestSlots: prev.bonusNestSlots + rewardSlots }));
    setNotifications((prev) => [
      {
        id: `notif_slot_${Date.now()}`,
        category: 'nest',
        title: `+${rewardSlots} Bonus Nest Slot Unlocked`,
        body: 'Mission reward applied to your Executive Profile capacity.',
        timestamp: 'Just now',
        read: false,
        actorName: 'Cronium Missions',
        targetSection: 'profile',
      },
      ...prev,
    ]);
  }, []);

  const handleClaimSeedsBonus = useCallback((milestoneId: string, minutes: number) => {
    setClaimedSeedsBonusIds((prev) =>
      prev.includes(milestoneId) ? prev : [...prev, milestoneId]
    );
    setUser((prev) => ({ ...prev, bonusSeedsMinutes: prev.bonusSeedsMinutes + minutes }));
    setNotifications((prev) => [
      {
        id: `notif_seeds_${Date.now()}`,
        category: 'seed',
        title: `+${minutes}m Seeds Time Unlocked`,
        body: 'Bonus reading time has been added to your current 6-hour Seeds cycle.',
        timestamp: 'Just now',
        read: false,
        actorName: 'Seeds Cycle',
        targetSection: 'seeds',
      },
      ...prev,
    ]);
  }, []);

  const handleSelectNest = useCallback(
    (nestId: string, channelNameOrId?: string) => {
      setActiveNestId(nestId);
      const targetNest = nests.find((n) => n.id === nestId);
      if (!targetNest) return;

      const matchedChannel = channelNameOrId
        ? targetNest.channels.find(
            (c) => c.id === channelNameOrId || c.name === channelNameOrId
          )
        : targetNest.channels[0];

      const nextChannelId = matchedChannel?.id ?? targetNest.channels[0]?.id;
      if (nextChannelId) {
        setActiveChannelId(nextChannelId);
        setNests((prev) =>
          prev.map((n) =>
            n.id === nestId
              ? {
                  ...n,
                  channels: n.channels.map((ch) =>
                    ch.id === nextChannelId ? { ...ch, unreadCount: 0 } : ch
                  ),
                }
              : n
          )
        );
      }
    },
    [nests]
  );

  const handleOpenNest = useCallback(
    (nestId: string, channelNameOrId?: string) => {
      setEventsViewOpen(false);
      setActiveDmId(null);
      handleSelectNest(nestId, channelNameOrId);
      setActiveSection('nests');
    },
    [handleSelectNest]
  );

  const handleOpenDmFromSidebar = useCallback((dmId: string) => {
    setEventsViewOpen(false);
    setActiveDmId(dmId);
    setActiveSection('nests');
  }, []);

  const handleToggleEventsFromSidebar = useCallback(
    (eventId?: string) => {
      setActiveDmId(null);
      if (typeof eventId === 'string' && eventId) {
        setSelectedEventId(eventId);
        setEventSelectionNonce((n) => n + 1);
        setEventsViewOpen(true);
        setActiveSection('nests');
        return;
      }
      setSelectedEventId(null);
      setEventSelectionNonce((n) => n + 1);
      if (activeSection === 'nests') {
        setEventsViewOpen((prev) => !prev);
      } else {
        setEventsViewOpen(true);
        setActiveSection('nests');
      }
    },
    [activeSection]
  );

  const handleSelectChannel = useCallback(
    (channelId: string) => {
      setActiveChannelId(channelId);
      setNests((prev) =>
        prev.map((n) =>
          n.id === activeNestId
            ? {
                ...n,
                channels: n.channels.map((ch) =>
                  ch.id === channelId ? { ...ch, unreadCount: 0 } : ch
                ),
              }
            : n
        )
      );
    },
    [activeNestId]
  );

  const handleToggleJoinNest = useCallback((nestId: string) => {
    setNests((prev) =>
      prev.map((n) =>
        n.id === nestId
          ? {
              ...n,
              joined: !n.joined,
              totalMembers: n.joined ? n.totalMembers - 1 : n.totalMembers + 1,
            }
          : n
      )
    );
  }, []);

  const handleCreateNest = useCallback(
    (payload: {
      name: string;
      category: string;
      description: string;
      tags: string[];
      starterChannel: string;
      accentHex: string;
      access: 'public' | 'private';
      autoInvitePeerIds: string[];
    }) => {
      const nestId = `nest_${Date.now()}`;
      const channelId = `ch_${Date.now()}`;
      const localChannelId = `ch_local_${Date.now()}`;
      const starterName = payload.starterChannel.trim() || 'general';
      const channels =
        starterName === 'local-conversation'
          ? [
              {
                id: channelId,
                name: 'general',
                topic: `Main community conversation for ${payload.name}`,
                unreadCount: 0,
              },
              {
                id: localChannelId,
                name: 'local-conversation',
                topic: `Local meetups, coffee mornings, and neighbor chats`,
                unreadCount: 0,
              },
            ]
          : [
              {
                id: channelId,
                name: starterName,
                topic: `Welcome to ${payload.name}`,
                unreadCount: 0,
              },
              {
                id: localChannelId,
                name: 'local-conversation',
                topic: `Local meetups, coffee mornings, and neighbor chats`,
                unreadCount: 0,
              },
            ];

      const invitedMembers = payload.autoInvitePeerIds
        .map((peerId) => PEER_PROFILES[peerId])
        .filter((p): p is UserProfile => Boolean(p))
        .map((p) => ({
          id: p.id,
          name: p.name,
          role: p.role,
          organization: p.organization,
          location: p.location,
          bio: p.bio,
          skills: p.skills,
          sharedInterests: 5,
          verified: true,
          verifiedColor: (p.verifiedColor === 'amber' ? 'amber' : 'emerald') as
            | 'emerald'
            | 'amber',
          avatar: p.avatar,
          active: p.status === 'online',
        }));

      const totalCount = 1 + invitedMembers.length;
      const defaultCover =
        VERIFIED_COVER_BACKDROPS[nests.length % VERIFIED_COVER_BACKDROPS.length]?.url ??
        user.coverImage;
      const newNest: Nest = {
        id: nestId,
        name: payload.name,
        category: payload.category,
        description: payload.description,
        coverImage: defaultCover,
        accentHex: payload.accentHex,
        activeMembers: Math.max(1, invitedMembers.filter((m) => m.active).length + 1),
        totalMembers: totalCount,
        matchPercent: 99,
        tags: payload.access === 'private' ? [...payload.tags, 'Private'] : payload.tags,
        joined: true,
        channels,
        members: [
          {
            id: user.id,
            name: user.name,
            role: user.role,
            organization: user.organization,
            location: user.location,
            bio: user.bio,
            skills: user.skills,
            sharedInterests: 6,
            verified: true,
            verifiedColor: 'emerald',
            avatar: user.avatar,
            active: true,
          },
          ...invitedMembers,
        ],
      };

      setNests((prev) => [newNest, ...prev]);
      setMessagesByChannel((prev) => ({
        ...prev,
        [channelId]: [
          {
            id: `msg_${Date.now()}`,
            channelId,
            authorId: user.id,
            authorName: user.name,
            authorRole: user.role,
            authorAvatar: user.avatar,
            content:
              invitedMembers.length > 0
                ? `Created ${payload.name} (${payload.access}) and invited ${invitedMembers.length} matched members. Welcome to #${channels[0].name}!`
                : `Created ${payload.name} (${payload.access}). Welcome to #${channels[0].name}!`,
            timestamp: formatNowTime(),
          },
        ],
        [localChannelId]: [],
      }));
      setEventsViewOpen(false);
      setActiveDmId(null);
      setNotifications((prev) => [
        {
          id: `notif_${Date.now()}`,
          category: 'nest',
          title: `Created Nest: ${payload.name}`,
          body: `Starter channel #${channels[0].name} is live with ${totalCount} member${totalCount === 1 ? '' : 's'}.`,
          timestamp: 'Just now',
          read: false,
          actorName: user.name,
          actorAvatar: user.avatar,
          targetSection: 'nests',
          targetNestId: nestId,
          targetChannelId: channelId,
        },
        ...prev,
      ]);
      setActiveNestId(nestId);
      setActiveChannelId(channelId);
      setActiveSection('nests');
    },
    [user]
  );

  const handleUpdateNest = useCallback(
    (
      nestId: string,
      patch: Partial<Pick<Nest, 'name' | 'description' | 'coverImage'>>
    ) => {
      setNests((prev) =>
        prev.map((n) => (n.id === nestId ? { ...n, ...patch } : n))
      );
    },
    []
  );

  const handleInviteMemberToNest = useCallback((nestId: string, peerId: string) => {
    const peer = PEER_PROFILES[peerId];
    if (!peer) return;
    setNests((prev) =>
      prev.map((n) => {
        if (n.id !== nestId) return n;
        if (n.members.some((m) => m.id === peer.id)) return n;
        return {
          ...n,
          activeMembers: n.activeMembers + (peer.status === 'online' ? 1 : 0),
          totalMembers: n.totalMembers + 1,
          members: [
            ...n.members,
            {
              id: peer.id,
              name: peer.name,
              role: peer.role,
              organization: peer.organization,
              location: peer.location,
              bio: peer.bio,
              skills: peer.skills,
              sharedInterests: 4,
              verified: true,
              verifiedColor: peer.verifiedColor === 'amber' ? 'amber' : 'emerald',
              avatar: peer.avatar,
              active: peer.status === 'online',
            },
          ],
        };
      })
    );
    setNotifications((prev) => [
      {
        id: `notif_invite_${Date.now()}`,
        category: 'nest',
        title: `Invited ${peer.name} to your Nest`,
        body: `${peer.name} has been added to the member directory and can join discussions right away.`,
        timestamp: 'Just now',
        read: false,
        actorName: peer.name,
        actorAvatar: peer.avatar,
        targetSection: 'nests',
        targetNestId: nestId,
      },
      ...prev,
    ]);
  }, []);

  const handleCreateSubNest = useCallback(
    (
      parentNest: Nest,
      subName: string,
      memberIds: string[],
      options?: { description?: string; channelIds?: string[] }
    ) => {
      const now = Date.now();
      const subId = `subnest_${now}`;
      const pickedMembers = parentNest.members.filter((m) => memberIds.includes(m.id));
      const allMembers = pickedMembers.some((m) => m.id === user.id)
        ? pickedMembers
        : [
            {
              id: user.id,
              name: user.name,
              role: user.role,
              organization: user.organization,
              location: user.location,
              bio: user.bio,
              skills: user.skills,
              sharedInterests: 6,
              verified: true,
              verifiedColor: 'emerald' as const,
              avatar: user.avatar,
              active: true,
            },
            ...pickedMembers,
          ];

      const pickedParentChannels =
        options?.channelIds && options.channelIds.length > 0
          ? parentNest.channels.filter((ch) => options.channelIds?.includes(ch.id))
          : [];

      const clonedChannels =
        pickedParentChannels.length > 0
          ? pickedParentChannels.map((ch, idx) => ({
              id: `ch_sub_${now}_${idx}`,
              name: ch.name,
              topic: ch.topic,
              unreadCount: 0,
            }))
          : [
              {
                id: `ch_sub_gen_${now}`,
                name: 'general',
                topic: `Focused discussions for ${subName}`,
                unreadCount: 0,
              },
              {
                id: `ch_sub_loc_${now}`,
                name: 'local-conversation',
                topic: `Local hangouts and check-ins for ${subName}`,
                unreadCount: 0,
              },
            ];

      const firstChannelId = clonedChannels[0].id;

      const subNest: Nest = {
        id: subId,
        name: subName,
        category: `${parentNest.category} · Sub-Nest`,
        description:
          options?.description?.trim() ||
          `Focused sub-circle spun off from ${parentNest.name} for deeper discussions and local meetups.`,
        coverImage: parentNest.coverImage,
        accentHex: parentNest.accentHex,
        activeMembers: Math.max(1, allMembers.filter((m) => m.active).length),
        totalMembers: allMembers.length,
        matchPercent: 98,
        tags: [...parentNest.tags.slice(0, 2), 'Sub-Nest'],
        joined: true,
        channels: clonedChannels,
        members: allMembers,
      };

      const initialMessagesPatch: Record<string, ChannelMessage[]> = {};
      clonedChannels.forEach((ch, idx) => {
        initialMessagesPatch[ch.id] =
          idx === 0
            ? [
                {
                  id: `msg_sub_${now}`,
                  channelId: ch.id,
                  authorId: user.id,
                  authorName: user.name,
                  authorRole: user.role,
                  authorAvatar: user.avatar,
                  content: `Started sub-nest "${subName}" from ${parentNest.name} with ${allMembers.length} members!`,
                  timestamp: formatNowTime(),
                },
              ]
            : [];
      });

      setNests((prev) => [subNest, ...prev]);
      setMessagesByChannel((prev) => ({
        ...prev,
        ...initialMessagesPatch,
      }));
      setActiveNestId(subId);
      setActiveChannelId(firstChannelId);
      setActiveDmId(null);
      setEventsViewOpen(false);
    },
    [user]
  );

  const handleSendChannelMessage = useCallback(
    (channelId: string, content: string) => {
      const existingChannelMessages = messagesByChannel[channelId] ?? [];
      const newMsg: ChannelMessage = {
        id: `msg_${Date.now()}`,
        channelId,
        authorId: user.id,
        authorName: user.name,
        authorRole: user.role,
        authorAvatar: user.avatar,
        content,
        timestamp: formatNowTime(),
        reactions: [],
      };
      setMessagesByChannel((prev) => ({
        ...prev,
        [channelId]: [...(prev[channelId] ?? []), newMsg],
      }));

      // Pick a Nest member responder (rotating away from the previous responder so replies feel lively and varied)
      const targetNest =
        nests.find((n) => n.channels.some((c) => c.id === channelId)) ??
        nests.find((n) => n.id === activeNestId) ??
        nests[0];
      const targetChannel = targetNest?.channels.find((c) => c.id === channelId);
      const allCandidates = (targetNest?.members ?? []).filter((m) => m.id !== user.id);
      const lastResponderId = lastChannelResponderRef.current[channelId];
      const rotatedCandidates =
        allCandidates.length > 1 && lastResponderId
          ? allCandidates.filter((m) => m.id !== lastResponderId)
          : allCandidates;
      const fallbackPeer = Object.values(PEER_PROFILES)[0];
      const responder =
        rotatedCandidates[Math.floor(Math.random() * rotatedCandidates.length)] ??
        (fallbackPeer
          ? {
              id: fallbackPeer.id,
              name: fallbackPeer.name,
              role: fallbackPeer.role,
              avatar: fallbackPeer.avatar,
              bio: fallbackPeer.bio,
              location: fallbackPeer.location,
              skills: fallbackPeer.skills,
            }
          : null);

      if (!responder) return;
      lastChannelResponderRef.current[channelId] = responder.id;

      if (channelReplyTimersRef.current[channelId]) {
        window.clearTimeout(channelReplyTimersRef.current[channelId]);
        delete channelReplyTimersRef.current[channelId];
      }

      const reqKey = `ch:${channelId}`;
      const seq = (replyRequestSeqRef.current[reqKey] ?? 0) + 1;
      replyRequestSeqRef.current[reqKey] = seq;

      setChannelTypingById((prev) => ({
        ...prev,
        [channelId]: {
          authorId: responder.id,
          authorName: responder.name,
          authorRole: responder.role,
          authorAvatar: responder.avatar,
        },
      }));

      const peerProfile = PEER_PROFILES[responder.id];
      const recentMessages = [...existingChannelMessages, newMsg]
        .slice(-6)
        .map((m) => ({ sender: m.authorName, content: m.content }));
      const previousReplies = existingChannelMessages
        .filter((m) => m.authorId !== user.id)
        .map((m) => m.content)
        .slice(-8);

      void requestUniquePeerReply({
        kind: 'channel',
        userText: content,
        userName: user.name,
        responderName: responder.name,
        responderRole: responder.role,
        responderBio: peerProfile?.bio ?? responder.bio,
        responderLocation: peerProfile?.location ?? responder.location,
        responderSkills: peerProfile?.skills ?? responder.skills,
        nestName: targetNest?.name ?? 'this Nest',
        channelName: targetChannel?.name ?? 'general',
        recentMessages,
        previousReplies,
        usedReplies: usedRepliesRef.current,
      }).then((replyText) => {
        if (replyRequestSeqRef.current[reqKey] !== seq) return;
        const replyMsg: ChannelMessage = {
          id: `msg_reply_${Date.now()}`,
          channelId,
          authorId: responder.id,
          authorName: responder.name,
          authorRole: responder.role,
          authorAvatar: responder.avatar,
          content: replyText,
          timestamp: formatNowTime(),
          reactions: [],
        };
        setChannelTypingById((prev) => ({ ...prev, [channelId]: null }));
        setMessagesByChannel((prev) => ({
          ...prev,
          [channelId]: [...(prev[channelId] ?? []), replyMsg],
        }));
      });
    },
    [activeNestId, messagesByChannel, nests, user]
  );

  const handleToggleChannelReaction = useCallback(
    (channelId: string, messageId: string, emoji: string) => {
      setMessagesByChannel((prev) => ({
        ...prev,
        [channelId]: (prev[channelId] ?? []).map((msg) => {
          if (msg.id !== messageId) return msg;
          const existing = msg.reactions ?? [];
          const clickedExisting = existing.find((r) => r.emoji === emoji);

          // Clicking the same emoji the user already reacted with removes it
          if (clickedExisting?.reacted) {
            return {
              ...msg,
              reactions: existing
                .map((r) =>
                  r.emoji === emoji
                    ? { ...r, count: Math.max(0, r.count - 1), reacted: false }
                    : r
                )
                .filter((r) => r.count > 0),
            };
          }

          // Otherwise, remove any previous user reaction and replace with the newly clicked emoji
          const withoutPrevUserReaction = existing
            .map((r) =>
              r.reacted
                ? { ...r, count: Math.max(0, r.count - 1), reacted: false }
                : r
            )
            .filter((r) => r.count > 0);

          const hasTarget = withoutPrevUserReaction.some((r) => r.emoji === emoji);
          const nextReactions = hasTarget
            ? withoutPrevUserReaction.map((r) =>
                r.emoji === emoji
                  ? { ...r, count: r.count + 1, reacted: true }
                  : r
              )
            : [...withoutPrevUserReaction, { emoji, count: 1, reacted: true }];

          return {
            ...msg,
            reactions: nextReactions,
          };
        }),
      }));
    },
    []
  );

  const handleSendDm = useCallback(
    (threadId: string, content: string) => {
      const now = formatNowTime();
      const matchedThread = directMessages.find((d) => d.id === threadId);

      setDirectMessages((prev) =>
        prev.map((dm) => {
          if (dm.id !== threadId) return dm;
          setMessagedPeerIds((ids) =>
            ids.includes(dm.peerId) ? ids : [...ids, dm.peerId]
          );
          return {
            ...dm,
            lastTimestamp: 'Just now',
            unreadCount: 0,
            messages: [
              ...dm.messages,
              {
                id: `dm_msg_${Date.now()}`,
                senderId: user.id,
                senderName: user.name,
                content,
                timestamp: now,
              },
            ],
          };
        })
      );

      // Generate a unique, input-relevant peer reply with jumping-dot drafting indicator
      if (matchedThread) {
        if (dmReplyTimersRef.current[threadId]) {
          window.clearTimeout(dmReplyTimersRef.current[threadId]);
          delete dmReplyTimersRef.current[threadId];
        }

        const reqKey = `dm:${threadId}`;
        const seq = (replyRequestSeqRef.current[reqKey] ?? 0) + 1;
        replyRequestSeqRef.current[reqKey] = seq;

        setDmTypingByThread((prev) => ({
          ...prev,
          [threadId]: {
            peerId: matchedThread.peerId,
            peerName: matchedThread.peerName,
            peerAvatar: matchedThread.peerAvatar,
          },
        }));

        const peerProfile = PEER_PROFILES[matchedThread.peerId];
        const recentMessages = [
          ...matchedThread.messages.map((m) => ({
            sender: m.senderName,
            content: m.content,
          })),
          { sender: user.name, content },
        ].slice(-6);
        const previousReplies = matchedThread.messages
          .filter((m) => m.senderId !== user.id)
          .map((m) => m.content)
          .slice(-8);

        void requestUniquePeerReply({
          kind: 'dm',
          userText: content,
          userName: user.name,
          responderName: matchedThread.peerName,
          responderRole: peerProfile?.role ?? matchedThread.peerRole,
          responderBio: peerProfile?.bio,
          responderLocation: peerProfile?.location,
          responderSkills: peerProfile?.skills,
          recentMessages,
          previousReplies,
          usedReplies: usedRepliesRef.current,
        }).then((replyContent) => {
          if (replyRequestSeqRef.current[reqKey] !== seq) return;
          setDmTypingByThread((prev) => ({ ...prev, [threadId]: null }));
          setDirectMessages((prev) =>
            prev.map((dm) => {
              if (dm.id !== threadId) return dm;
              return {
                ...dm,
                lastTimestamp: 'Just now',
                messages: [
                  ...dm.messages,
                  {
                    id: `dm_reply_${Date.now()}`,
                    senderId: dm.peerId,
                    senderName: dm.peerName,
                    content: replyContent,
                    timestamp: formatNowTime(),
                  },
                ],
              };
            })
          );
        });
      }
    },
    [directMessages, user.id, user.name]
  );

  const handleStartDmWithPeer = useCallback(
    (peer: {
      id: string;
      name: string;
      role: string;
      avatar?: string;
      active?: boolean;
    }) => {
      const existing = directMessages.find((d) => d.peerId === peer.id);
      if (existing) {
        setActiveDmId(existing.id);
        setActiveSection('nests');
        return;
      }
      const newThreadId = `dm_${peer.id}`;
      const profileMatch = PEER_PROFILES[peer.id];
      const created: DirectMessageThread = {
        id: newThreadId,
        peerId: peer.id,
        peerName: profileMatch?.name ?? peer.name,
        peerRole: profileMatch?.role ?? peer.role,
        peerAvatar: profileMatch?.avatar ?? peer.avatar ?? user.avatar,
        peerStatus: profileMatch?.status ?? (peer.active ? 'online' : 'away'),
        lastTimestamp: 'Just now',
        unreadCount: 0,
        messages: [
          {
            id: `dm_welcome_${Date.now()}`,
            senderId: peer.id,
            senderName: profileMatch?.name ?? peer.name,
            content: `Hey ${user.name.split(' ')[0]}! Connected on Cronium — happy to chat anytime.`,
            timestamp: formatNowTime(),
          },
        ],
      };
      setDirectMessages((prev) => [created, ...prev]);
      setActiveDmId(newThreadId);
      setActiveSection('nests');
    },
    [directMessages, user.avatar, user.name]
  );

  const handleMessageUserById = useCallback(
    (peerId: string) => {
      const p = PEER_PROFILES[peerId];
      if (p) {
        handleStartDmWithPeer({
          id: p.id,
          name: p.name,
          role: p.role,
          avatar: p.avatar,
          active: p.status === 'online',
        });
        return;
      }
      const member = nests.flatMap((n) => n.members).find((m) => m.id === peerId);
      if (member) {
        handleStartDmWithPeer({
          id: member.id,
          name: member.name,
          role: member.role,
          avatar: member.avatar,
          active: member.active,
        });
      }
    },
    [handleStartDmWithPeer, nests]
  );

  const handleOpenRustMatcher = useCallback(() => {
    setRustMode('matcher');
    setActiveSection('rust');
  }, []);

  const handleToggleFollowAuthor = useCallback((authorId: string, _authorName: string) => {
    setFollowedAuthorIds((prev) =>
      prev.includes(authorId) ? prev.filter((id) => id !== authorId) : [...prev, authorId]
    );
  }, []);

  const handleReactSeed = useCallback((seedId: string, reaction: ReactionType) => {
    setReactedSeedIds((prev) => (prev.includes(seedId) ? prev : [...prev, seedId]));
    setSeeds((prev) =>
      prev.map((seed) => {
        if (seed.id !== seedId) return seed;
        const prevReaction = seed.userReaction;
        const nextReactions = { ...seed.reactions };
        if (prevReaction) {
          nextReactions[prevReaction] = Math.max(0, nextReactions[prevReaction] - 1);
        }
        const nextUserReaction = prevReaction === reaction ? null : reaction;
        if (nextUserReaction) {
          nextReactions[nextUserReaction] += 1;
        }
        return {
          ...seed,
          reactions: nextReactions,
          userReaction: nextUserReaction,
        };
      })
    );
  }, []);

  const handleToggleSaveSeed = useCallback((seedId: string) => {
    setSavedOrSharedIds((prev) => (prev.includes(seedId) ? prev : [...prev, seedId]));
    setSeeds((prev) =>
      prev.map((seed) => (seed.id === seedId ? { ...seed, saved: !seed.saved } : seed))
    );
  }, []);

  const handleRepostSeed = useCallback(
    (seedId: string, commentary?: string) => {
      setSavedOrSharedIds((prev) => (prev.includes(seedId) ? prev : [...prev, seedId]));
      setSeeds((prev) => {
        const target = prev.find((s) => s.id === seedId);
        const updated = prev.map((s) =>
          s.id === seedId
            ? {
                ...s,
                repostsCount: s.repostedByUser ? s.repostsCount : s.repostsCount + 1,
                repostedByUser: true,
              }
            : s
        );

        if (commentary && target) {
          const commentarySeed: SeedPost = {
            id: `seed_repost_${Date.now()}`,
            authorId: user.id,
            authorName: user.name,
            authorRole: user.role,
            authorAvatar: user.avatar,
            nestId: target.nestId,
            nestName: target.nestName,
            timestamp: 'Just now',
            audience: 'anyone',
            content: `${commentary}\n\nReposting ${target.authorName}: “${target.content}”`,
            mediaImage: target.mediaImage,
            mediaCaption: target.mediaCaption
              ? `Shared from ${target.authorName} · ${target.mediaCaption}`
              : undefined,
            tags: target.tags,
            reactions: { like: 1, brilliant: 0, insightful: 0, celebrate: 0 },
            userReaction: 'like',
            repostsCount: 0,
            repostedByUser: false,
            saved: false,
            comments: [],
          };
          return [commentarySeed, ...updated];
        }
        return updated;
      });
    },
    [user]
  );

  const handleAddSeedComment = useCallback(
    (seedId: string, content: string) => {
      setUserCommentCount((c) => c + 1);
      setSeeds((prev) =>
        prev.map((seed) =>
          seed.id === seedId
            ? {
                ...seed,
                comments: [
                  ...seed.comments,
                  {
                    id: `comment_${Date.now()}`,
                    authorName: user.name,
                    authorRole: user.role,
                    authorAvatar: user.avatar,
                    content,
                    timestamp: 'Just now',
                  },
                ],
              }
            : seed
        )
      );
    },
    [user]
  );

  const handleDeleteSeedComment = useCallback((seedId: string, commentId: string) => {
    setSeeds((prev) =>
      prev.map((seed) =>
        seed.id === seedId
          ? { ...seed, comments: seed.comments.filter((c) => c.id !== commentId) }
          : seed
      )
    );
  }, []);

  const handleDeleteSeed = useCallback((seedId: string) => {
    setSeeds((prev) => prev.filter((seed) => seed.id !== seedId));
  }, []);

  const handlePublishSeed = useCallback(
    (payload: {
      nestId: string;
      content: string;
      tags: string[];
      audience: SeedAudience;
      mediaImage: string;
      mediaCaption: string;
      mediaType?: 'image' | 'video';
      mediaDuration?: string;
    }) => {
      const targetNest = nests.find((n) => n.id === payload.nestId);
      const newSeed: SeedPost = {
        id: `seed_${Date.now()}`,
        authorId: user.id,
        authorName: user.name,
        authorRole: user.role,
        authorAvatar: user.avatar,
        nestId: payload.nestId,
        nestName: targetNest?.name ?? 'Cronium',
        timestamp: 'Just now',
        audience: payload.audience,
        content: payload.content,
        mediaImage: payload.mediaImage,
        mediaCaption: payload.mediaCaption,
        mediaType: payload.mediaType ?? 'image',
        mediaDuration: payload.mediaDuration,
        tags: payload.tags,
        reactions: { like: 1, brilliant: 0, insightful: 0, celebrate: 0 },
        userReaction: 'like',
        repostsCount: 0,
        repostedByUser: false,
        saved: false,
        comments: [],
      };
      setSeeds((prev) => [newSeed, ...prev]);
    },
    [nests, user]
  );

  const handleMarkAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const handleToggleNotificationRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n))
    );
  }, []);

  const handleDismissNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const handleNavigateNotification = useCallback(
    (item: NotificationItem) => {
      setNotifications((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, read: true } : n))
      );
      if (item.targetSection === 'nests' && item.targetNestId) {
        handleOpenNest(item.targetNestId, item.targetChannelId);
      } else if (item.targetSection === 'seeds') {
        setHighlightedSeedId(item.targetSeedId ?? null);
        setActiveSection('seeds');
      } else {
        setActiveSection(item.targetSection);
      }
    },
    [handleOpenNest]
  );

  const handleRustStopStreaming = useCallback(() => {
    rustAbortRef.current?.abort();
    rustAbortRef.current = null;
    setRustStreaming(false);
  }, []);

  const handleRustResetChat = useCallback(() => {
    handleRustStopStreaming();
    setRustMessages(INITIAL_RUST_MESSAGES);
  }, [handleRustStopStreaming]);

  const handleRustSendMessage = useCallback(
    async (text: string, modeOverride?: RustMode) => {
      const activeMode = modeOverride ?? rustMode;
      const userMsg: RustChatMessage = {
        id: `u_${Date.now()}`,
        role: 'user',
        mode: activeMode,
        timestamp: formatNowTime(),
        content: text,
      };
      const assistantId = `a_${Date.now() + 1}`;
      const assistantMsg: RustChatMessage = {
        id: assistantId,
        role: 'assistant',
        mode: activeMode,
        timestamp: formatNowTime(),
        content: '',
      };

      const historySnapshot = rustMessages
        .filter((m) => !m.isError && m.content.trim())
        .slice(-8)
        .map((m) => ({ role: m.role, content: m.content }));

      setRustMessages((prev) => [...prev, userMsg, assistantMsg]);
      setRustStreaming(true);

      const controller = new AbortController();
      rustAbortRef.current = controller;

      // Guarantee a reply loads within < 2s while showing jumping dots if the backend is slow/offline
      let receivedAnyChunk = false;
      let fallbackUsed = false;
      const fastFallbackTimer = window.setTimeout(() => {
        if (!receivedAnyChunk && !controller.signal.aborted) {
          fallbackUsed = true;
          controller.abort();
          const quickReply = generateFastRustFallbackReply(text, nests, user.name);
          setRustMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, content: quickReply, isError: false } : m
            )
          );
          setRustStreaming(false);
        }
      }, 1550);

      try {
        const response = await fetch('/api/rust/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            message: text,
            history: historySnapshot,
            mode: activeMode,
            workspaceContext: {
              userName: user.name,
              joinedNests: nests.filter((n) => n.joined).map((n) => n.name),
              availableNests: nests.map((n) => ({
                id: n.id,
                name: n.name,
                description: n.description,
                tags: n.tags,
              })),
              recentSeeds: seeds.slice(0, 5).map((s) => ({
                author: s.authorName,
                nest: s.nestName,
                content: s.content,
              })),
              unreadNotifications: unreadNotificationsCount,
            },
          }),
        });

        if (!response.ok || !response.body) {
          const errPayload = await response.json().catch(() => ({}));
          throw new Error(
            errPayload.error || `Rust request failed (${response.status}).`
          );
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const frames = buffer.split('\n\n');
          buffer = frames.pop() ?? '';

          for (const frame of frames) {
            const line = frame.trim();
            if (!line.startsWith('data:')) continue;
            const rawJson = line.slice(5).trim();
            if (!rawJson) continue;
            const event = JSON.parse(rawJson) as {
              type: string;
              text?: string;
              error?: string;
            };
            if (event.type === 'delta' && event.text) {
              receivedAnyChunk = true;
              window.clearTimeout(fastFallbackTimer);
              setRustMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId ? { ...m, content: m.content + event.text } : m
                )
              );
            } else if (event.type === 'error') {
              throw new Error(event.error || 'Rust encountered an upstream error.');
            }
          }
        }
      } catch (err: unknown) {
        if (fallbackUsed) {
          return;
        }
        if (err instanceof DOMException && err.name === 'AbortError') {
          setRustMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId && !m.content
                ? { ...m, content: 'Response stopped.' }
                : m
            )
          );
        } else {
          // Graceful instant workspace-aware reply instead of an error screen
          const quickReply = generateFastRustFallbackReply(text, nests, user.name);
          await new Promise((resolve) => window.setTimeout(resolve, 1100));
          setRustMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, content: quickReply, isError: false } : m
            )
          );
        }
      } finally {
        window.clearTimeout(fastFallbackTimer);
        rustAbortRef.current = null;
        setRustStreaming(false);
      }
    },
    [rustMode, rustMessages, nests, seeds, unreadNotificationsCount, user.name]
  );

  const handleAskRustAboutNest = useCallback(
    (nest: Nest, channelName: string) => {
      setRustMode('digest');
      setActiveSection('rust');
      void handleRustSendMessage(
        `Give me a concise brief on "${nest.name}" (#${channelName}) and suggest a high-signal question I can post next.`,
        'digest'
      );
    },
    [handleRustSendMessage]
  );

  const handlePostIcebreakerToNest = useCallback(
    (nestId: string, channelName: string, content: string) => {
      const targetNest = nests.find((n) => n.id === nestId) ?? nests[0];
      if (!targetNest) return;
      const targetChannel =
        targetNest.channels.find((c) => c.name === channelName) ?? targetNest.channels[0];
      if (!targetChannel) return;

      setMessagesByChannel((prev) => ({
        ...prev,
        [targetChannel.id]: [
          ...(prev[targetChannel.id] ?? []),
          {
            id: `msg_ib_${Date.now()}`,
            channelId: targetChannel.id,
            authorId: user.id,
            authorName: user.name,
            authorRole: user.role,
            authorAvatar: user.avatar,
            content,
            timestamp: formatNowTime(),
            reactions: [{ emoji: '✨', count: 1 }],
          },
        ],
      }));
      setActiveNestId(targetNest.id);
      setActiveChannelId(targetChannel.id);
      setActiveDmId(null);
      setEventsViewOpen(false);
      setActiveSection('nests');
    },
    [nests, user.avatar, user.id, user.name, user.role]
  );

  const handleToggleJoinFromHome = useCallback((nestId: string) => {
    setHomeJoinedIds((prev) => {
      const exists = prev.includes(nestId);
      if (exists) {
        return prev.filter((id) => id !== nestId);
      }
      return [...prev, nestId];
    });
    setNests((prev) =>
      prev.map((n) => {
        if (n.id !== nestId) return n;
        const alreadyInHome = homeJoinedIds.includes(nestId);
        if (alreadyInHome) {
          return { ...n, joined: false, totalMembers: Math.max(1, n.totalMembers - 1) };
        }
        return n.joined ? n : { ...n, joined: true, totalMembers: n.totalMembers + 1 };
      })
    );
  }, [homeJoinedIds]);

  const handleAskCroniumAI = useCallback(
    (prefillPrompt?: string) => {
      setRustMode('matcher');
      setActiveSection('rust');
      if (prefillPrompt && prefillPrompt.trim()) {
        void handleRustSendMessage(prefillPrompt, 'matcher');
      }
    },
    [handleRustSendMessage]
  );

  const handleOpenPeopleSearch = useCallback((prefill?: string) => {
    setPeopleSearchPrefill(prefill?.trim() ?? '');
    setPeopleSearchOpen(true);
  }, []);

  return (
    <div
      className={`min-h-screen flex flex-col ${
        activeSection === 'home' ? 'bg-white' : 'bg-[#F5F8FF]'
      } dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200`}
    >
      {/* LinkedIn-Style Top Feature Navigation Bar */}
      <TopNavbar
        activeSection={activeSection}
        sectionOrder={orderedTopSections}
        onSelectSection={handleSelectSection}
        unreadNotificationsCount={unreadNotificationsCount}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        user={user}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenMobileDrawer={() => setMobileDrawerOpen(true)}
        onOpenCreateNest={() => setCreateNestOpen(true)}
        onOpenPeopleSearch={handleOpenPeopleSearch}
      />

      {/* Unified Aligned Body Shell: Left sidebar vertically aligned with Cronium logo */}
      <div
        className={`flex-1 w-full ${
          activeSection === 'nests' ? 'max-w-[1356px]' : 'max-w-[1260px]'
        } mx-auto px-4 sm:px-6 py-5 flex items-start gap-6`}
      >
        {activeSection === 'profile' || activeSection === 'home' ? (
          <Sidebar
            activeSection={activeSection}
            onSelectSection={handleSelectSection}
            nests={nests}
            activeNestId={activeNestId}
            onSelectNest={handleOpenNest}
            onOpenEvents={handleToggleEventsFromSidebar}
            onOpenRustMatcher={handleOpenRustMatcher}
            onManageAccount={() => setMembershipModalOpen(true)}
            user={user}
            mobileOpen={mobileDrawerOpen}
            onCloseMobile={() => setMobileDrawerOpen(false)}
          />
        ) : (
          <NestsLeftSidebar
            activeSection={activeSection}
            nests={nests}
            activeNestId={activeNestId}
            directMessages={directMessages}
            activeDmId={activeDmId}
            eventsViewOpen={eventsViewOpen}
            searchQuery={searchQuery}
            mobileOpen={mobileDrawerOpen}
            onCloseMobile={() => setMobileDrawerOpen(false)}
            onSelectNest={(nestId) => handleOpenNest(nestId)}
            onSelectDm={handleOpenDmFromSidebar}
            onToggleEvents={handleToggleEventsFromSidebar}
            onToggleJoinNest={handleToggleJoinNest}
            onOpenCreateNest={() => setCreateNestOpen(true)}
            onOpenRustMatcher={handleOpenRustMatcher}
            onOpenUserProfile={handleOpenUserProfile}
            onOpenPeopleSearch={handleOpenPeopleSearch}
          />
        )}

        {/* Active Section Viewport */}
        <main className="flex-1 min-w-0 w-full">
          {activeSection === 'home' && (
            <HomeView
              user={user}
              nests={nests}
              prompts={homePrompts}
              hasCompletedOnboarding={hasCompletedHomeOnboarding}
              homeJoinedIds={homeJoinedIds}
              bonusStarterSlots={bonusStarterSlots}
              unreadNotificationsCount={unreadNotificationsCount}
              onUpdatePrompts={setHomePrompts}
              onCompleteOnboarding={(finalPrompts) => {
                setHomePrompts(finalPrompts);
                setHasCompletedHomeOnboarding(true);
              }}
              onResetOnboarding={() => setHasCompletedHomeOnboarding(false)}
              onToggleJoinMatchedNest={handleToggleJoinFromHome}
              onClaimStarterBonusSlot={() => setBonusStarterSlots((s) => s + 1)}
              onSwitchPlan={handleSwitchPlan}
              onOpenNest={handleOpenNest}
              onAskCroniumAI={handleAskCroniumAI}
              onOpenNotifications={() => setActiveSection('notifications')}
            />
          )}

          {activeSection === 'seeds' && (
            <SeedsView
              seeds={seeds}
              nests={nests}
              user={user}
              followedAuthorIds={followedAuthorIds}
              searchQuery={searchQuery}
              highlightedSeedId={highlightedSeedId}
              milestoneTracker={{
                dailyCheckInDone,
                reactedSeedIds,
                savedOrSharedIds,
                followedCount: followedAuthorIds.length,
                claimedIds: claimedSeedsBonusIds,
              }}
              onDailyCheckIn={() => setDailyCheckInDone(true)}
              onClaimSeedsBonus={handleClaimSeedsBonus}
              onToggleFollowAuthor={handleToggleFollowAuthor}
              onReactSeed={handleReactSeed}
              onToggleSaveSeed={handleToggleSaveSeed}
              onRepostSeed={handleRepostSeed}
              onAddSeedComment={handleAddSeedComment}
              onDeleteSeedComment={handleDeleteSeedComment}
              onDeleteSeed={handleDeleteSeed}
              onPublishSeed={handlePublishSeed}
              onOpenNest={handleOpenNest}
              onOpenUserProfile={handleOpenUserProfile}
            />
          )}

          {activeSection === 'nests' && (
            <div className="w-full flex flex-col xl:flex-row items-start gap-5">
              <NestsView
                nests={nests}
                activeNestId={activeNestId}
                activeChannelId={activeChannelId}
                messagesByChannel={messagesByChannel}
                directMessages={directMessages}
                activeDmId={activeDmId}
                dmTypingByThread={dmTypingByThread}
                channelTypingById={channelTypingById}
                eventsViewOpen={eventsViewOpen}
                initialEventId={selectedEventId}
                eventSelectionNonce={eventSelectionNonce}
                followedAuthorIds={followedAuthorIds}
                user={user}
                onSelectNest={(nestId) => handleOpenNest(nestId)}
                onSelectChannel={handleSelectChannel}
                onSelectDm={setActiveDmId}
                onCloseEventsView={() => {
                  setEventsViewOpen(false);
                  setSelectedEventId(null);
                }}
                onSendDm={handleSendDm}
                onStartDmWithPeer={handleStartDmWithPeer}
                onToggleJoinNest={handleToggleJoinNest}
                onToggleFollowAuthor={handleToggleFollowAuthor}
                onSendChannelMessage={handleSendChannelMessage}
                onToggleChannelReaction={handleToggleChannelReaction}
                onUpdateNest={handleUpdateNest}
                onInviteMemberToNest={handleInviteMemberToNest}
                onCreateSubNest={handleCreateSubNest}
                onOpenRustMatcher={handleOpenRustMatcher}
                onAskRustAboutNest={handleAskRustAboutNest}
                onOpenUserProfile={handleOpenUserProfile}
              />

              <RightDiscoverySidebar
                nests={nests}
                onToggleJoinNest={handleToggleJoinNest}
                onOpenNest={(nestId) => handleOpenNest(nestId)}
                onTuneMatches={handleOpenRustMatcher}
                onOpenEvents={handleToggleEventsFromSidebar}
                onOpenUserProfile={handleOpenUserProfile}
                onOpenHome={() => setActiveSection('home')}
              />
            </div>
          )}

          {activeSection === 'rust' && (
            <div className="view-enter w-full">
              <RustAgentPanel
                userName={user.name}
                messages={rustMessages}
                mode={rustMode}
                onModeChange={setRustMode}
                onSendMessage={handleRustSendMessage}
                onStopStreaming={handleRustStopStreaming}
                onResetChat={handleRustResetChat}
                isStreaming={rustStreaming}
                nests={nests}
                seeds={seeds}
                onJoinNest={handleToggleJoinNest}
                onOpenNest={handleOpenNest}
                onPostIcebreakerToNest={handlePostIcebreakerToNest}
                onBack={() => setActiveSection('nests')}
              />
            </div>
          )}

          {activeSection === 'notifications' && (
            <NotificationsView
              notifications={notifications}
              searchQuery={searchQuery}
              onMarkAllRead={handleMarkAllRead}
              onToggleRead={handleToggleNotificationRead}
              onDismiss={handleDismissNotification}
              onNavigateNotification={handleNavigateNotification}
              onOpenUserProfile={handleOpenUserProfile}
            />
          )}

          {activeSection === 'profile' && (
            <ProfileView
              profile={viewedProfile}
              isOwnProfile={viewedProfile.id === user.id}
              currentUserId={user.id}
              currentUserName={user.name}
              currentUserAvatar={user.avatar}
              darkMode={darkMode}
              onSetDarkMode={setDarkMode}
              nests={nests}
              seeds={seeds}
              followedAuthorIds={followedAuthorIds}
              claimedNestMissionIds={claimedNestMissionIds}
              userCommentCount={userCommentCount}
              messagedPeersCount={messagedPeerIds.length}
              onBackToMyProfile={() => handleOpenUserProfile(user.id)}
              onOpenUserProfile={handleOpenUserProfile}
              onMessageUser={handleMessageUserById}
              onUpdateProfile={handleUpdateProfile}
              onSwitchPlan={handleSwitchPlan}
              onApplyCustomAddOns={handleApplyCustomAddOns}
              onClaimNestMission={handleClaimNestMission}
              onSimulatePushNotification={handleSimulatePushNotification}
              onResetWorkspace={handleResetWorkspace}
              onOpenNest={handleOpenNest}
              onOpenNestsDirectory={() => setActiveSection('nests')}
              onOpenSeeds={() => setActiveSection('seeds')}
              onToggleFollowAuthor={handleToggleFollowAuthor}
              onReactSeed={handleReactSeed}
              onToggleSaveSeed={handleToggleSaveSeed}
              onRepostSeed={handleRepostSeed}
              onAddSeedComment={handleAddSeedComment}
              onDeleteSeedComment={handleDeleteSeedComment}
              onDeleteSeed={handleDeleteSeed}
            />
          )}
        </main>
      </div>

      {/* Create Curated Nest Modal */}
      <CreateNestModal
        open={createNestOpen}
        onClose={() => setCreateNestOpen(false)}
        onOpenUpgrade={() => {
          setCreateNestOpen(false);
          setMembershipModalOpen(true);
        }}
        onCreate={handleCreateNest}
      />

      {/* Choose Your Membership Tier & Pay-As-You-Need Modal */}
      <MembershipTierModal
        open={membershipModalOpen}
        onClose={() => setMembershipModalOpen(false)}
        user={user}
        onSwitchPlan={handleSwitchPlan}
        onApplyAddOns={handleApplyCustomAddOns}
      />

      {/* AI People Finder Modal (Star icon in Search Engine) */}
      {peopleSearchOpen && (
        <PeopleSearchModal
          open={peopleSearchOpen}
          initialQuery={peopleSearchPrefill}
          onClose={() => setPeopleSearchOpen(false)}
          currentUser={user}
          followedAuthorIds={followedAuthorIds}
          onToggleFollow={handleToggleFollowAuthor}
          onMessagePeer={handleMessageUserById}
          onOpenUserProfile={handleOpenUserProfile}
        />
      )}

      {/* Multi-Screen Settings Modal (Settings icon in TopNavbar) */}
      <SettingsAndLockModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        user={user}
        darkMode={darkMode}
        onSetDarkMode={setDarkMode}
        onUpdateProfile={handleUpdateProfile}
        onSimulatePushNotification={handleSimulatePushNotification}
        onResetDefaults={handleResetWorkspace}
        onOpenProfile={() => handleOpenUserProfile(user.id)}
      />
    </div>
  );
}
