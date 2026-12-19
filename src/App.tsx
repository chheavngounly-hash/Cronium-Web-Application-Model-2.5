import { useCallback, useEffect, useRef, useState } from 'react';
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
import { TopNavbar } from './components/TopNavbar';

function formatNowTime(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function generatePeerDmReply(
  userText: string,
  peerName: string,
  peerRole: string,
  userFirstName: string
): string {
  const lower = userText.toLowerCase();
  const peerFirst = peerName.split(' ')[0];

  if (/\b(hi|hello|hey|connect|nice to meet|morning|afternoon|evening)\b/.test(lower)) {
    return `Hey ${userFirstName}! Great to hear from you — I was just catching up on our shared Nest threads. What are you working on this week?`;
  }
  if (/\b(coffee|meet|meetup|lunch|walk|call|catch-up|catch up|free|schedule|week|tomorrow|today)\b/.test(lower)) {
    return `Count me in, ${userFirstName}! Thursday afternoon or Saturday morning works great on my end — let me know which slot feels easier for you.`;
  }
  if (/\b(sounds good|great|awesome|perfect|deal|sure|yes|love it|happy to chat)\b/.test(lower)) {
    return `Awesome — looking forward to it! Feel free to drop any notes or links here whenever you're ready and I'll take a look right away.`;
  }
  if (/\b(thanks|thank you|appreciate|cheers)\b/.test(lower)) {
    return `Anytime, ${userFirstName}! Always happy to compare notes — ping me whenever you want a second pair of eyes.`;
  }
  if (lower.includes('?') || /\b(how|what|why|when|where|which|recommend|think|thoughts)\b/.test(lower)) {
    return `Good question! From my side in ${peerRole}, keeping the first pass lightweight and iterating with quick peer feedback has worked best. Want me to share a couple of examples?`;
  }
  return `Love that update, ${userFirstName}! That connects really well with what I've been exploring lately — ${peerFirst} here whenever you want to bounce ideas around.`;
}

function generateNestChannelReply(
  userText: string,
  nestName: string,
  channelName: string,
  userFirstName: string
): string {
  const lower = userText.toLowerCase();
  if (/\b(coffee|weekend|local|park|cafe|café|walk|meetup)\b/.test(lower)) {
    return `Count me in, ${userFirstName}! Would love to join a casual #${channelName} meetup — happy to bring a few notes from this week too.`;
  }
  if (/\b(win|shipped|finished|milestone|update|sharing|shortcut|tool)\b/.test(lower)) {
    return `Love hearing that, ${userFirstName}! Small practical wins like this are exactly why #${channelName} in ${nestName} is my favorite check-in.`;
  }
  if (lower.includes('?') || /\b(anyone|recommend|advice|how|what|help)\b/.test(lower)) {
    return `Great prompt, ${userFirstName}! A few of us in ${nestName} were just talking about this — happy to drop our short checklist in #${channelName} if helpful.`;
  }
  return `Really appreciate you sharing that, ${userFirstName}! Totally resonates with what we've been discussing in ${nestName} this week.`;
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
    return `Hi ${first}! You can browse and RSVP to live workshops from the Upcoming Events card on the right side of Nests or click Events in the left panel. Highlights coming up include the Distributed Systems & Triton Kernel Workshop (Dec 19) and Whole-Body Bipedal Control & Open Actuator Clinic (Dec 22).`;
  }
  if (lower.includes('trend') || lower.includes('community') || lower.includes('new nest')) {
    const names = discoverable.map((n) => `• ${n.name} (${n.matchPercent}% match — ${n.tags.slice(0, 2).join(', ')})`).join('\n');
    return `Here's what's active across Cronium right now, ${first}:\n\n${names || '• Neural Vision & Generative AI\n• High-Throughput OSS Systems\n• Zero-Trust Cyber Defense'}\n\nYou can jump straight into any of them from Nests or refine your preferences anytime.`;
  }
  if (lower.includes('nest') || lower.includes('goal') || lower.includes('interest') || lower.includes('fit')) {
    const joinedNames = joined.slice(0, 3).map((n) => n.name).join(', ') || 'Neural Vision & Generative AI';
    const nextRec = discoverable[0]?.name ?? 'AI Builders & Startup Hub';
    return `Based on your active communities (${joinedNames}), ${first}, your strongest next matches are:\n\n1. ${nextRec} — high overlap with builders sharing weekly demos\n2. Space & Robotics Builders — active workshops & open hardware clinics\n3. Global Trailblazers — relaxed peer mentorship and local coffee chats`;
  }
  return `Got it, ${first}! I'm tuned to your ${joined.length} joined Nests and recent Seeds activity. Want me to match a new community around "${text.slice(0, 60)}", draft a warm icebreaker for your active channel, or summarize what's new today?`;
}

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('nests');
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
  const [eventsViewOpen, setEventsViewOpen] = useState(false);
  const [messagedPeerIds, setMessagedPeerIds] = useState<string[]>(['u_benoit']);
  const [seeds, setSeeds] = useState<SeedPost[]>(INITIAL_SEEDS);
  const [highlightedSeedId, setHighlightedSeedId] = useState<string | null>(null);
  const [followedAuthorIds, setFollowedAuthorIds] = useState<string[]>(['u_elena']);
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
      if (section === 'profile') {
        setViewedProfileId(user.id);
      }
      setActiveSection(section);
    },
    [user.id]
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
        title: `${randomPeer?.name ?? 'Elena Rostova'} invited you to a weekend meetup`,
        body: '“Hey! Saw your note in #local-conversation — would love to grab coffee before Saturday’s builders morning.”',
        timestamp: 'Just now',
        read: false,
        actorName: randomPeer?.name ?? 'Elena Rostova',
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

  const handleToggleEventsFromSidebar = useCallback(() => {
    setActiveDmId(null);
    if (activeSection === 'nests') {
      setEventsViewOpen((prev) => !prev);
    } else {
      setEventsViewOpen(true);
      setActiveSection('nests');
    }
  }, [activeSection]);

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
    (nestId: string, patch: Partial<Pick<Nest, 'name' | 'description'>>) => {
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
    (parentNest: Nest, subName: string, memberIds: string[]) => {
      const subId = `subnest_${Date.now()}`;
      const chGeneral = `ch_sub_gen_${Date.now()}`;
      const chLocal = `ch_sub_loc_${Date.now()}`;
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

      const subNest: Nest = {
        id: subId,
        name: subName,
        category: `${parentNest.category} · Sub-Nest`,
        description: `Focused sub-circle spun off from ${parentNest.name} for deeper discussions and local meetups.`,
        coverImage: parentNest.coverImage,
        accentHex: parentNest.accentHex,
        activeMembers: Math.max(1, allMembers.filter((m) => m.active).length),
        totalMembers: allMembers.length,
        matchPercent: 98,
        tags: [...parentNest.tags.slice(0, 2), 'Sub-Nest'],
        joined: true,
        channels: [
          {
            id: chGeneral,
            name: 'general',
            topic: `Focused discussions for ${subName}`,
            unreadCount: 0,
          },
          {
            id: chLocal,
            name: 'local-conversation',
            topic: `Local hangouts and check-ins for ${subName}`,
            unreadCount: 0,
          },
        ],
        members: allMembers,
      };

      setNests((prev) => [subNest, ...prev]);
      setMessagesByChannel((prev) => ({
        ...prev,
        [chGeneral]: [
          {
            id: `msg_sub_${Date.now()}`,
            channelId: chGeneral,
            authorId: user.id,
            authorName: user.name,
            authorRole: user.role,
            authorAvatar: user.avatar,
            content: `Started sub-nest "${subName}" from ${parentNest.name} with ${allMembers.length} members!`,
            timestamp: formatNowTime(),
          },
        ],
        [chLocal]: [],
      }));
      setActiveNestId(subId);
      setActiveChannelId(chGeneral);
      setActiveDmId(null);
      setEventsViewOpen(false);
    },
    [user]
  );

  const handleSendChannelMessage = useCallback(
    (channelId: string, content: string) => {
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

      // Schedule a fast (< 2s) reply from an active Nest member with jumping-dot drafting indicator
      const targetNest =
        nests.find((n) => n.channels.some((c) => c.id === channelId)) ??
        nests.find((n) => n.id === activeNestId) ??
        nests[0];
      const targetChannel = targetNest?.channels.find((c) => c.id === channelId);
      const candidates = (targetNest?.members ?? []).filter((m) => m.id !== user.id);
      const fallbackPeer = Object.values(PEER_PROFILES)[0];
      const responder =
        candidates[Math.floor(Math.random() * candidates.length)] ??
        (fallbackPeer
          ? {
              id: fallbackPeer.id,
              name: fallbackPeer.name,
              role: fallbackPeer.role,
              avatar: fallbackPeer.avatar,
            }
          : null);

      if (!responder) return;

      if (channelReplyTimersRef.current[channelId]) {
        window.clearTimeout(channelReplyTimersRef.current[channelId]);
      }

      setChannelTypingById((prev) => ({
        ...prev,
        [channelId]: {
          authorId: responder.id,
          authorName: responder.name,
          authorRole: responder.role,
          authorAvatar: responder.avatar,
        },
      }));

      const replyDelayMs = 1250 + Math.floor(Math.random() * 400); // 1.25s–1.65s (< 2s)
      channelReplyTimersRef.current[channelId] = window.setTimeout(() => {
        const replyText = generateNestChannelReply(
          content,
          targetNest?.name ?? 'this Nest',
          targetChannel?.name ?? 'general',
          user.name.split(' ')[0] || 'friend'
        );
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
        delete channelReplyTimersRef.current[channelId];
      }, replyDelayMs);
    },
    [activeNestId, nests, user]
  );

  const handleToggleChannelReaction = useCallback(
    (channelId: string, messageId: string, emoji: string) => {
      setMessagesByChannel((prev) => ({
        ...prev,
        [channelId]: (prev[channelId] ?? []).map((msg) => {
          if (msg.id !== messageId) return msg;
          const existing = msg.reactions ?? [];
          const found = existing.find((r) => r.emoji === emoji);
          if (found) {
            const nextCount = found.reacted ? found.count - 1 : found.count + 1;
            return {
              ...msg,
              reactions:
                nextCount <= 0
                  ? existing.filter((r) => r.emoji !== emoji)
                  : existing.map((r) =>
                      r.emoji === emoji
                        ? { ...r, count: nextCount, reacted: !r.reacted }
                        : r
                    ),
            };
          }
          return {
            ...msg,
            reactions: [...existing, { emoji, count: 1, reacted: true }],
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

      // Schedule a fast (< 2s) contextual reply from the DM peer with jumping-dot drafting indicator
      if (matchedThread) {
        if (dmReplyTimersRef.current[threadId]) {
          window.clearTimeout(dmReplyTimersRef.current[threadId]);
        }

        setDmTypingByThread((prev) => ({
          ...prev,
          [threadId]: {
            peerId: matchedThread.peerId,
            peerName: matchedThread.peerName,
            peerAvatar: matchedThread.peerAvatar,
          },
        }));

        const replyDelayMs = 1150 + Math.floor(Math.random() * 450); // 1.15s–1.60s (< 2s)
        dmReplyTimersRef.current[threadId] = window.setTimeout(() => {
          const replyContent = generatePeerDmReply(
            content,
            matchedThread.peerName,
            matchedThread.peerRole,
            user.name.split(' ')[0] || 'there'
          );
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
          delete dmReplyTimersRef.current[threadId];
        }, replyDelayMs);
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
    <div className="min-h-screen flex flex-col bg-[#F5F8FF] dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* LinkedIn-Style Top Feature Navigation Bar */}
      <TopNavbar
        activeSection={activeSection}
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
          activeSection === 'nests' ? 'max-w-[1316px]' : 'max-w-[1260px]'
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
                followedAuthorIds={followedAuthorIds}
                user={user}
                onSelectNest={(nestId) => handleOpenNest(nestId)}
                onSelectChannel={handleSelectChannel}
                onSelectDm={setActiveDmId}
                onCloseEventsView={() => setEventsViewOpen(false)}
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
