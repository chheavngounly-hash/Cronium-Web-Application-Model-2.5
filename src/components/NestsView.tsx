import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Ban,
  Bell,
  BellOff,
  Bot,
  Calendar,
  Check,
  ChevronLeft,
  Download,
  GitBranch,
  Image as ImageIcon,
  LogOut,
  MapPin,
  MessageCircle,
  Mic,
  MoreVertical,
  Phone,
  PhoneOff,
  Pin,
  Plus,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Smile,
  Sparkles,
  Star,
  Trash2,
  UserCheck,
  UserPlus,
  Video,
  X,
} from 'lucide-react';
import { getNestIcebreakers } from '../data/channelConversations';
import { PEER_PROFILES } from '../data/croniumData';
import type {
  ChannelMessage,
  DirectMessageThread,
  Nest,
  NestMember,
  UserProfile,
} from '../types/cronium';
import { AiPeoplePromptPanel } from './AiPeoplePromptPanel';
import { Avatar } from './Avatar';
import { CreateSubNestModal } from './CreateSubNestModal';
import { DmCallModal } from './DmCallModal';
import { EventsPanel } from './EventsPanel';
import { NestProfileModal } from './NestProfileModal';

interface NestsViewProps {
  nests: Nest[];
  activeNestId: string;
  activeChannelId: string;
  messagesByChannel: Record<string, ChannelMessage[]>;
  directMessages: DirectMessageThread[];
  activeDmId: string | null;
  dmTypingByThread?: Record<
    string,
    { peerId: string; peerName: string; peerAvatar?: string } | null
  >;
  channelTypingById?: Record<
    string,
    { authorId: string; authorName: string; authorRole: string; authorAvatar?: string } | null
  >;
  eventsViewOpen: boolean;
  initialEventId?: string | null;
  eventSelectionNonce?: number;
  followedAuthorIds: string[];
  user: UserProfile;
  onSelectNest: (nestId: string) => void;
  onSelectChannel: (channelId: string) => void;
  onSelectDm: (dmId: string | null) => void;
  onCloseEventsView: () => void;
  onSendDm: (threadId: string, content: string) => void;
  onClearDmMessages?: (threadId: string) => void;
  onStartDmWithPeer: (peer: {
    id: string;
    name: string;
    role: string;
    avatar?: string;
    active?: boolean;
  }) => void;
  onToggleJoinNest: (nestId: string) => void;
  onToggleFollowAuthor: (authorId: string, authorName: string) => void;
  onSendChannelMessage: (channelId: string, content: string) => void;
  onToggleChannelReaction: (channelId: string, messageId: string, emoji: string) => void;
  onUpdateNest: (
    nestId: string,
    patch: Partial<Pick<Nest, 'name' | 'description' | 'coverImage'>>
  ) => void;
  onInviteMemberToNest: (nestId: string, peerId: string) => void;
  onCreateSubNest: (
    parentNest: Nest,
    subName: string,
    memberIds: string[],
    options?: { description?: string; channelIds?: string[] }
  ) => void;
  onOpenRustMatcher: () => void;
  onAskRustAboutNest: (nest: Nest, channelName: string) => void;
  onOpenUserProfile: (profileId: string) => void;
}

const QUICK_EMOJIS = ['✨', '🙌', '🛠️', '⚡', '🔥', '💡'];
const CHANNEL_TIME_USAGE_STORAGE_KEY = 'cronium_channel_time_usage_v1';
const USED_ICEBREAKERS_STORAGE_KEY = 'cronium_used_icebreaker_channels_v1';

function loadUsedIcebreakerChannels(): Record<string, boolean> {
  if (typeof window === 'undefined') return {};
  try {
    const saved = window.localStorage.getItem(USED_ICEBREAKERS_STORAGE_KEY);
    if (!saved) return {};
    const parsed = JSON.parse(saved) as Record<string, unknown>;
    const clean: Record<string, boolean> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (v === true) {
        clean[k] = true;
      }
    }
    return clean;
  } catch {
    return {};
  }
}

function loadChannelTimeUsage(): Record<string, number> {
  if (typeof window === 'undefined') return {};
  try {
    const saved = window.localStorage.getItem(CHANNEL_TIME_USAGE_STORAGE_KEY);
    if (!saved) return {};
    const parsed = JSON.parse(saved) as Record<string, unknown>;
    const clean: Record<string, number> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
        clean[k] = v;
      }
    }
    return clean;
  } catch {
    return {};
  }
}

function VerifiedCircle({ color }: { color?: 'emerald' | 'amber' }) {
  if (!color) return null;
  return (
    <span
      title={color === 'amber' ? 'Pro Verified' : 'Verified Member'}
      className={`inline-flex items-center justify-center w-[18px] h-[18px] rounded-full text-white shrink-0 ${
        color === 'amber' ? 'bg-amber-500' : 'bg-emerald-500'
      }`}
    >
      <Check className="w-3 h-3" strokeWidth={3} />
    </span>
  );
}

export function NestsView({
  nests,
  activeNestId,
  activeChannelId,
  messagesByChannel,
  directMessages,
  activeDmId,
  dmTypingByThread,
  channelTypingById,
  eventsViewOpen,
  initialEventId,
  eventSelectionNonce,
  followedAuthorIds,
  user,
  onSelectNest,
  onSelectChannel,
  onSelectDm,
  onCloseEventsView,
  onSendDm,
  onClearDmMessages,
  onStartDmWithPeer,
  onToggleJoinNest,
  onToggleFollowAuthor,
  onSendChannelMessage,
  onToggleChannelReaction,
  onUpdateNest,
  onInviteMemberToNest,
  onCreateSubNest,
  onOpenRustMatcher,
  onAskRustAboutNest,
  onOpenUserProfile,
}: NestsViewProps) {
  const [activeTab, setActiveTab] = useState<'chat' | 'members'>('chat');

  // Time-frequency tracker per Nest section (channel): highest time usage moves to the front/left
  const [channelTimeUsageMs, setChannelTimeUsageMs] = useState<Record<string, number>>(() =>
    loadChannelTimeUsage()
  );
  const [usedIcebreakerChannels, setUsedIcebreakerChannels] = useState<Record<string, boolean>>(() =>
    loadUsedIcebreakerChannels()
  );
  const channelEnteredAtRef = useRef<number>(Date.now());
  const trackedChannelIdRef = useRef<string | null>(null);

  // Nest options menu, Nest Profile modal, and Sub-Nest modal
  const [nestMenuOpen, setNestMenuOpen] = useState(false);
  const [nestProfileOpen, setNestProfileOpen] = useState(false);
  const [nestProfileFocus, setNestProfileFocus] = useState<'top' | 'invite'>('top');
  const [subNestModalOpen, setSubNestModalOpen] = useState(false);

  // Chat composer & reaction picker state
  const [draft, setDraft] = useState('');
  const [openEmojiForMsgId, setOpenEmojiForMsgId] = useState<string | null>(null);
  const [composerEmojiOpen, setComposerEmojiOpen] = useState(false);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const chatInputRef = useRef<HTMLInputElement | null>(null);

  // DM composer, E2EE sheet, reactions, live Call modal, and rich DM options state
  const [dmDraft, setDmDraft] = useState('');
  const [dmMenuOpen, setDmMenuOpen] = useState(false);
  const [dmEmojiTrayOpen, setDmEmojiTrayOpen] = useState(false);
  const [openDmEmojiMsgId, setOpenDmEmojiMsgId] = useState<string | null>(null);
  const [dmReactionsByMsg, setDmReactionsByMsg] = useState<
    Record<string, Array<{ emoji: string; count: number }>>
  >({});
  const [e2eeModalOpen, setE2eeModalOpen] = useState(false);
  const [activeCallMode, setActiveCallMode] = useState<'voice' | 'video' | null>(null);
  const [callMinimized, setCallMinimized] = useState(false);
  const [callElapsedSeconds, setCallElapsedSeconds] = useState(0);
  const [callMuted, setCallMuted] = useState(false);
  const [dmSearchOpen, setDmSearchOpen] = useState(false);
  const [dmSearchQuery, setDmSearchQuery] = useState('');
  const [dmSharedMediaOpen, setDmSharedMediaOpen] = useState(false);
  const [dmScheduleOpen, setDmScheduleOpen] = useState(false);
  const [scheduleTitle, setScheduleTitle] = useState('Quick Coffee & Catch-Up');
  const [scheduleSlot, setScheduleSlot] = useState('Tomorrow · 4:00 PM');
  const [confirmClearDm, setConfirmClearDm] = useState(false);
  const [dmActionNotice, setDmActionNotice] = useState<string | null>(null);
  const [mutedDmIds, setMutedDmIds] = useState<Record<string, boolean>>({});
  const [pinnedDmIds, setPinnedDmIds] = useState<Record<string, boolean>>({});
  const [blockedDmIds, setBlockedDmIds] = useState<Record<string, boolean>>({});
  const dmScrollRef = useRef<HTMLDivElement | null>(null);

  // Members filter & AI prompt bar state
  const [memberSearch, setMemberSearch] = useState('');
  const [memberPromptOpen, setMemberPromptOpen] = useState(false);
  const [memberFilter, setMemberFilter] = useState<'all' | 'online' | 'verified'>('all');
  const [expandedMemberSkills, setExpandedMemberSkills] = useState<Record<string, boolean>>({});

  const activeNest = nests.find((n) => n.id === activeNestId) ?? nests[0];
  const activeChannel =
    activeNest.channels.find((c) => c.id === activeChannelId) ?? activeNest.channels[0];

  // Exclude Rust AI from inside channel conversations
  const channelMessages = useMemo(
    () =>
      (messagesByChannel[activeChannel.id] ?? []).filter(
        (m) => m.authorId !== 'rust_ai' && !m.isIcebreaker
      ),
    [messagesByChannel, activeChannel.id]
  );
  const activeDm = activeDmId ? directMessages.find((d) => d.id === activeDmId) ?? null : null;

  const isViewingChannelChat = activeTab === 'chat' && !activeDm && !eventsViewOpen;

  const flushActiveChannelTime = useCallback(() => {
    const now = Date.now();
    const currentId = trackedChannelIdRef.current;
    const elapsed = Math.max(0, now - channelEnteredAtRef.current);
    channelEnteredAtRef.current = now;
    if (!currentId || elapsed <= 0) return;
    if (typeof document !== 'undefined' && document.hidden) return;
    setChannelTimeUsageMs((prev) => ({
      ...prev,
      [currentId]: (prev[currentId] ?? 0) + elapsed,
    }));
  }, []);

  useEffect(() => {
    flushActiveChannelTime();
    trackedChannelIdRef.current = isViewingChannelChat ? activeChannel.id : null;
    channelEnteredAtRef.current = Date.now();
  }, [activeChannel.id, isViewingChannelChat, flushActiveChannelTime]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      flushActiveChannelTime();
    }, 1000);
    const onVisibilityChange = () => {
      if (document.hidden) {
        flushActiveChannelTime();
      } else {
        channelEnteredAtRef.current = Date.now();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      flushActiveChannelTime();
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [flushActiveChannelTime]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(
        CHANNEL_TIME_USAGE_STORAGE_KEY,
        JSON.stringify(channelTimeUsageMs)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [channelTimeUsageMs]);

  // Order Nest sections by time usage (highest time usage moves to the front, pushing less-used sections right)
  const orderedChannels = useMemo(() => {
    return activeNest.channels
      .map((ch, index) => ({ ch, index, usageMs: channelTimeUsageMs[ch.id] ?? 0 }))
      .sort((a, b) => (b.usageMs !== a.usageMs ? b.usageMs - a.usageMs : a.index - b.index))
      .map((entry) => entry.ch);
  }, [activeNest.channels, channelTimeUsageMs]);

  const handleChannelTabClick = (channelId: string) => {
    flushActiveChannelTime();
    setChannelTimeUsageMs((prev) => ({
      ...prev,
      [channelId]: (prev[channelId] ?? 0) + 1000,
    }));
    onSelectChannel(channelId);
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(
        USED_ICEBREAKERS_STORAGE_KEY,
        JSON.stringify(usedIcebreakerChannels)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [usedIcebreakerChannels]);

  const channelIcebreakers = useMemo(
    () => getNestIcebreakers(activeNest.id, activeNest.name, activeChannel.name),
    [activeNest.id, activeNest.name, activeChannel.name]
  );

  const showChannelIcebreakers =
    channelIcebreakers.length > 0 && !usedIcebreakerChannels[activeChannel.id];

  const handleUseIcebreakerPill = (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || usedIcebreakerChannels[activeChannel.id]) return;
    onSendChannelMessage(activeChannel.id, trimmed);
    setUsedIcebreakerChannels((prev) => ({
      ...prev,
      [activeChannel.id]: true,
    }));
    setDraft('');
    setComposerEmojiOpen(false);
  };

  const activeDmTyping = activeDm ? dmTypingByThread?.[activeDm.id] ?? null : null;
  const activeChannelTyping = channelTypingById?.[activeChannel.id] ?? null;

  useEffect(() => {
    if (chatScrollRef.current && activeTab === 'chat' && !activeDm && !eventsViewOpen) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [
    channelMessages.length,
    activeChannel.id,
    activeTab,
    activeDm,
    eventsViewOpen,
    activeChannelTyping,
  ]);

  useEffect(() => {
    if (dmScrollRef.current && activeDm) {
      dmScrollRef.current.scrollTop = dmScrollRef.current.scrollHeight;
    }
  }, [activeDm?.messages.length, activeDm?.id, activeDmTyping]);

  useEffect(() => {
    setActiveCallMode(null);
    setCallMinimized(false);
    setCallElapsedSeconds(0);
    setCallMuted(false);
    setE2eeModalOpen(false);
    setDmMenuOpen(false);
    setDmSearchOpen(false);
    setDmSearchQuery('');
    setDmSharedMediaOpen(false);
    setDmScheduleOpen(false);
    setConfirmClearDm(false);
    setDmActionNotice(null);
  }, [activeDmId]);

  useEffect(() => {
    if (!activeCallMode) {
      setCallElapsedSeconds(0);
      return;
    }
    const timer = window.setInterval(() => {
      setCallElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeCallMode]);

  useEffect(() => {
    if (!dmActionNotice) return;
    const t = window.setTimeout(() => setDmActionNotice(null), 2600);
    return () => window.clearTimeout(t);
  }, [dmActionNotice]);

  const startDmCall = (mode: 'voice' | 'video') => {
    setDmMenuOpen(false);
    setActiveCallMode(mode);
    setCallMinimized(false);
    setCallMuted(false);
    setCallElapsedSeconds(0);
  };

  const handleExportDmChat = () => {
    if (!activeDm) return;
    const lines = [
      `Conversation with ${activeDm.peerName} (${activeDm.peerRole})`,
      '---',
      ...activeDm.messages.map((m) => `[${m.timestamp}] ${m.senderName}: ${m.content}`),
    ].join('\n');
    try {
      const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `chat-${activeDm.peerName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setDmActionNotice('Chat transcript downloaded');
    } catch {
      void navigator.clipboard?.writeText(lines);
      setDmActionNotice('Chat transcript copied to clipboard');
    }
  };

  const filteredMembers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    return activeNest.members.filter((m) => {
      if (memberFilter === 'online' && !m.active) return false;
      if (memberFilter === 'verified' && !m.verified) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q) ||
        m.organization.toLowerCase().includes(q) ||
        m.location.toLowerCase().includes(q) ||
        m.skills.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [activeNest.members, memberFilter, memberSearch]);

  const onlineMembersCount = activeNest.members.filter((m) => m.active).length;

  const openNestProfile = (focus: 'top' | 'invite' = 'top') => {
    setNestProfileFocus(focus);
    setNestMenuOpen(false);
    setNestProfileOpen(true);
  };

  const openSubNestModal = () => {
    setNestMenuOpen(false);
    setSubNestModalOpen(true);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    onSendChannelMessage(activeChannel.id, trimmed);
    setDraft('');
    setComposerEmojiOpen(false);
  };

  const handleSendDmSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDm) return;
    const trimmed = dmDraft.trim();
    if (!trimmed) return;
    onSendDm(activeDm.id, trimmed);
    setDmDraft('');
  };

  const handleMessageMember = (member: NestMember) => {
    onCloseEventsView();
    onStartDmWithPeer({
      id: member.id,
      name: member.name,
      role: member.role,
      avatar: member.avatar,
      active: member.active,
    });
  };

  const handleMessagePeerById = (peerId: string) => {
    const profile = PEER_PROFILES[peerId];
    if (profile) {
      onCloseEventsView();
      onStartDmWithPeer({
        id: profile.id,
        name: profile.name,
        role: profile.role,
        avatar: profile.avatar,
        active: profile.status === 'online',
      });
      return;
    }
    const foundMember = activeNest.members.find((m) => m.id === peerId);
    if (foundMember) {
      handleMessageMember(foundMember);
    }
  };

  return (
    <>
      <section className="view-enter flex-1 min-w-0 w-full max-w-[584px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xs flex flex-col h-[calc(100vh-6.75rem)] min-h-[660px] max-h-[820px]">
        {eventsViewOpen ? (
          <EventsPanel
            nests={nests}
            user={user}
            initialSelectedEventId={initialEventId}
            eventSelectionNonce={eventSelectionNonce}
            onCloseEventsView={onCloseEventsView}
            onSelectNest={(nestId) => {
              onCloseEventsView();
              onSelectDm(null);
              onSelectNest(nestId);
            }}
            onOpenUserProfile={onOpenUserProfile}
          />
        ) : activeDm ? (
          /* LIVE 1-ON-1 DIRECT MESSAGE VIEW (exact structure & icons from screenshot) */
          <div className="flex flex-col h-full">
            {/* Top DM Header */}
            <div className="px-4 sm:px-5 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 bg-white dark:bg-slate-900">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    setDmMenuOpen(false);
                    onSelectDm(null);
                  }}
                  aria-label="Back to Nest"
                  className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer shrink-0 transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenUserProfile(activeDm.peerId)}
                  className="flex items-center gap-3 min-w-0 text-left group cursor-pointer"
                >
                  <div className="relative shrink-0">
                    <Avatar
                      name={activeDm.peerName}
                      src={activeDm.peerAvatar}
                      size="md"
                      shape="circle"
                      className="w-10 h-10"
                    />
                    <span
                      className={`absolute bottom-0 right-0 w-3 h-3 rounded-full ring-2 ring-white dark:ring-slate-900 ${
                        activeDm.peerStatus === 'online' ? 'bg-emerald-500' : 'bg-orange-400'
                      }`}
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[15px] font-extrabold text-slate-900 dark:text-white group-hover:text-[#633BF5] dark:group-hover:text-[#A5B4FC] truncate leading-snug transition-colors">
                      {activeDm.peerName}
                    </div>
                    <div className="text-[12px] text-slate-500 dark:text-slate-400 truncate flex items-center gap-1">
                      <span
                        className={
                          activeDm.peerStatus === 'online'
                            ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                            : 'text-orange-500 font-semibold'
                        }
                      >
                        {activeDm.peerStatus === 'online' ? 'Online' : 'Just Away'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>Private chat</span>
                      {pinnedDmIds[activeDm.id] && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-0.5 text-[#633BF5] dark:text-[#A5B4FC] font-semibold">
                            <Pin className="w-3 h-3" />
                            Pinned
                          </span>
                        </>
                      )}
                      {mutedDmIds[activeDm.id] && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-0.5 text-slate-400 font-medium">
                            <BellOff className="w-3 h-3" />
                            Muted
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </button>
              </div>

              {/* Clean Outline Header Action Icons: Voice Call, Video Call, Three Vertical Dots */}
              <div className="flex items-center gap-1 shrink-0 relative">
                <button
                  type="button"
                  onClick={() => startDmCall('voice')}
                  aria-label="Start voice call"
                  title="Voice call"
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                    activeCallMode === 'voice'
                      ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Phone className="w-[18px] h-[18px]" strokeWidth={1.85} />
                </button>

                <button
                  type="button"
                  onClick={() => startDmCall('video')}
                  aria-label="Start video call"
                  title="Video call"
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                    activeCallMode === 'video'
                      ? 'bg-indigo-50 text-[#633BF5] dark:bg-indigo-950/60 dark:text-[#A5B4FC]'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Video className="w-[19px] h-[19px]" strokeWidth={1.85} />
                </button>

                <button
                  type="button"
                  onClick={() => setDmMenuOpen((o) => !o)}
                  aria-label="Chat options"
                  title="Chat options"
                  className="p-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white inline-flex items-center justify-center transition-colors cursor-pointer"
                >
                  <MoreVertical className="w-[18px] h-[18px]" />
                </button>

                {dmMenuOpen && (
                  <div className="absolute right-0 top-11 z-30 w-56 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl py-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setDmMenuOpen(false);
                        setDmSearchOpen((prev) => !prev);
                      }}
                      className="w-full px-3.5 py-2 text-left font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2.5 cursor-pointer"
                    >
                      <Search className="w-3.5 h-3.5 text-[#633BF5] dark:text-[#A5B4FC]" />
                      <span>Search in Conversation</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setDmMenuOpen(false);
                        setDmSharedMediaOpen(true);
                      }}
                      className="w-full px-3.5 py-2 text-left font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2.5 cursor-pointer"
                    >
                      <ImageIcon className="w-3.5 h-3.5 text-sky-500" />
                      <span>Shared Media &amp; Links</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setDmMenuOpen(false);
                        setDmScheduleOpen(true);
                      }}
                      className="w-full px-3.5 py-2 text-left font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2.5 cursor-pointer"
                    >
                      <Calendar className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Schedule Call or Meetup</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setDmMenuOpen(false);
                        const nextPinned = !pinnedDmIds[activeDm.id];
                        setPinnedDmIds((prev) => ({ ...prev, [activeDm.id]: nextPinned }));
                        setDmActionNotice(nextPinned ? 'Conversation pinned' : 'Conversation unpinned');
                      }}
                      className="w-full px-3.5 py-2 text-left font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2.5 cursor-pointer"
                    >
                      <Pin className="w-3.5 h-3.5 text-amber-500" />
                      <span>{pinnedDmIds[activeDm.id] ? 'Unpin Conversation' : 'Pin Conversation'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setDmMenuOpen(false);
                        const nextMuted = !mutedDmIds[activeDm.id];
                        setMutedDmIds((prev) => ({ ...prev, [activeDm.id]: nextMuted }));
                        setDmActionNotice(
                          nextMuted ? 'Notifications muted for this chat' : 'Notifications unmuted'
                        );
                      }}
                      className="w-full px-3.5 py-2 text-left font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2.5 cursor-pointer"
                    >
                      {mutedDmIds[activeDm.id] ? (
                        <Bell className="w-3.5 h-3.5 text-slate-500" />
                      ) : (
                        <BellOff className="w-3.5 h-3.5 text-slate-500" />
                      )}
                      <span>
                        {mutedDmIds[activeDm.id] ? 'Unmute Notifications' : 'Mute Notifications'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setDmMenuOpen(false);
                        handleExportDmChat();
                      }}
                      className="w-full px-3.5 py-2 text-left font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-slate-500" />
                      <span>Export Chat Transcript</span>
                    </button>

                    <div className="my-1.5 border-t border-slate-100 dark:border-slate-800" />

                    <button
                      type="button"
                      onClick={() => {
                        setDmMenuOpen(false);
                        setConfirmClearDm(true);
                      }}
                      className="w-full px-3.5 py-2 text-left font-medium text-amber-600 dark:text-amber-400 hover:bg-amber-50/70 dark:hover:bg-amber-950/30 flex items-center gap-2.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Clear Chat History</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setDmMenuOpen(false);
                        const nextBlocked = !blockedDmIds[activeDm.id];
                        setBlockedDmIds((prev) => ({ ...prev, [activeDm.id]: nextBlocked }));
                        setDmActionNotice(
                          nextBlocked
                            ? `${activeDm.peerName} has been blocked`
                            : `${activeDm.peerName} has been unblocked`
                        );
                      }}
                      className="w-full px-3.5 py-2 text-left font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50/70 dark:hover:bg-rose-950/30 flex items-center gap-2.5 cursor-pointer"
                    >
                      <Ban className="w-3.5 h-3.5" />
                      <span>
                        {blockedDmIds[activeDm.id]
                          ? `Unblock ${activeDm.peerName.split(' ')[0]}`
                          : `Block ${activeDm.peerName.split(' ')[0]}`}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Minimized Live Call Strip (shown when user collapses the full Voice/Video call view) */}
            {activeCallMode && callMinimized && (
              <div className="px-4 py-2.5 bg-[#151A2D] text-white flex items-center justify-between gap-3 border-b border-white/10">
                <button
                  type="button"
                  onClick={() => setCallMinimized(false)}
                  className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer group"
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                  <span className="text-xs font-bold truncate group-hover:underline">
                    {activeCallMode === 'video' ? 'Video Call' : 'Voice Call'} · {activeDm.peerName}
                  </span>
                  <span className="text-[11px] text-slate-300 tabular-nums shrink-0">
                    {String(Math.floor(callElapsedSeconds / 60)).padStart(2, '0')}:
                    {String(callElapsedSeconds % 60).padStart(2, '0')} · Tap to return
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveCallMode(null);
                    setCallMinimized(false);
                  }}
                  className="h-7 px-3 rounded-full bg-[#E11D48] hover:bg-[#BE123C] text-white text-[11px] font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <PhoneOff className="w-3 h-3" />
                  <span>End</span>
                </button>
              </div>
            )}

            {/* Inline Search in Conversation Bar */}
            {dmSearchOpen && (
              <div className="px-4 sm:px-5 py-2.5 bg-[#F8FAFC] dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
                <Search className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={dmSearchQuery}
                  onChange={(e) => setDmSearchQuery(e.target.value)}
                  placeholder={`Search messages with ${activeDm.peerName.split(' ')[0]}...`}
                  autoFocus
                  className="flex-1 min-w-0 bg-transparent text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
                />
                {dmSearchQuery.trim() && (
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                    {
                      activeDm.messages.filter((m) =>
                        m.content.toLowerCase().includes(dmSearchQuery.trim().toLowerCase())
                      ).length
                    }{' '}
                    found
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setDmSearchQuery('');
                    setDmSearchOpen(false);
                  }}
                  aria-label="Close conversation search"
                  className="w-7 h-7 rounded-full hover:bg-slate-200/70 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500 cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Inline Clear Chat Confirmation Banner */}
            {confirmClearDm && (
              <div className="px-4 sm:px-5 py-2.5 bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200/80 dark:border-amber-800/60 flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-amber-900 dark:text-amber-200">
                  Clear all messages in this chat?
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setConfirmClearDm(false)}
                    className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClearDmMessages?.(activeDm.id);
                      setConfirmClearDm(false);
                      setDmActionNotice('Chat history cleared');
                    }}
                    className="px-3 py-1 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-semibold cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}

            {/* Subtle Action Feedback Toast Strip */}
            {dmActionNotice && (
              <div className="px-4 py-1.5 bg-[#F5F3FF] dark:bg-indigo-950/60 border-b border-[#633BF5]/15 text-[11.5px] font-semibold text-[#5B35F2] dark:text-[#A5B4FC] text-center">
                {dmActionNotice}
              </div>
            )}

            {/* DM Messages Scroll Body */}
            <div ref={dmScrollRef} className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-5 bg-white dark:bg-slate-900">
              {/* Top AI Context Synced + Private & Encrypted Banner */}
              <div className="px-3.5 py-2.5 rounded-2xl border border-slate-200/85 dark:border-slate-800 bg-white dark:bg-slate-950/60 shadow-2xs flex items-center justify-between gap-2 flex-wrap">
                <span className="inline-flex items-center gap-2 text-[12.5px] font-bold text-slate-800 dark:text-slate-100">
                  <Sparkles className="w-4 h-4 text-[#633BF5] dark:text-[#A5B4FC] shrink-0" />
                  <span>AI Context Synced</span>
                </span>
                <button
                  type="button"
                  onClick={() => setE2eeModalOpen(true)}
                  className="px-3 py-1 rounded-full border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-emerald-300 dark:hover:border-emerald-700 text-[11.5px] font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>Private &amp; Encrypted</span>
                </button>
              </div>

              {/* Message Thread Items */}
              {(() => {
                const q = dmSearchQuery.trim().toLowerCase();
                const visibleDmMessages = q
                  ? activeDm.messages.filter((m) => m.content.toLowerCase().includes(q))
                  : activeDm.messages;

                if (visibleDmMessages.length === 0) {
                  return (
                    <div className="py-12 text-center space-y-1.5">
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                        {q ? 'No matching messages' : `Say hello to ${activeDm.peerName.split(' ')[0]}`}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {q
                          ? `Try a different word or clear your search filter.`
                          : `Messages you send here are private and start a fresh thread.`}
                      </p>
                    </div>
                  );
                }

                return visibleDmMessages.map((msg) => {
                  const isMe = msg.senderId === user.id;
                  const msgReactions = dmReactionsByMsg[msg.id] ?? [];
                  const toggleDmReaction = (emoji: string) => {
                    setDmReactionsByMsg((prev) => {
                      const existing = prev[msg.id] ?? [];
                      const isSameEmoji = existing.some((r) => r.emoji === emoji);
                      const next = isSameEmoji ? [] : [{ emoji, count: 1 }];
                      return { ...prev, [msg.id]: next };
                    });
                  };

                  return (
                    <div key={msg.id} className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => onOpenUserProfile(isMe ? user.id : activeDm.peerId)}
                      className="shrink-0 mt-0.5 cursor-pointer"
                    >
                      <Avatar
                        name={isMe ? user.name : activeDm.peerName}
                        src={isMe ? user.avatar : activeDm.peerAvatar}
                        size="sm"
                        shape="circle"
                        className="w-9 h-9"
                      />
                    </button>

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-baseline gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenUserProfile(isMe ? user.id : activeDm.peerId)}
                          className="text-[13.5px] font-bold text-slate-900 dark:text-white hover:text-[#633BF5] dark:hover:text-[#A5B4FC] transition-colors cursor-pointer"
                        >
                          {isMe ? user.name : activeDm.peerName}
                        </button>
                        <span className="text-[11.5px] font-mono tabular-nums text-slate-400">
                          {msg.timestamp}
                        </span>
                      </div>

                      <div
                        className={`inline-block max-w-[92%] px-4 py-3 rounded-2xl text-[13.5px] leading-relaxed ${
                          isMe
                            ? 'bg-[#F4F1FF] dark:bg-indigo-950/60 border border-[#DFD8FF] dark:border-indigo-800/70 text-slate-900 dark:text-slate-100 rounded-tl-md'
                            : 'bg-white dark:bg-slate-800/75 border border-slate-200/85 dark:border-slate-700/80 text-slate-800 dark:text-slate-100 rounded-tl-md shadow-2xs'
                        }`}
                      >
                        {msg.content}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5 relative">
                        {msgReactions.map((rx) => (
                          <button
                            key={rx.emoji}
                            type="button"
                            onClick={() => toggleDmReaction(rx.emoji)}
                            className="h-7 px-2.5 rounded-full border border-[#633BF5]/40 bg-indigo-50 dark:bg-indigo-950/60 text-xs font-semibold text-[#633BF5] dark:text-[#A5B4FC] inline-flex items-center gap-1 cursor-pointer"
                          >
                            <span>{rx.emoji}</span>
                            <span className="tabular-nums">{rx.count}</span>
                          </button>
                        ))}

                        <div className="relative">
                          <button
                            type="button"
                            onClick={() =>
                              setOpenDmEmojiMsgId((prev) => (prev === msg.id ? null : msg.id))
                            }
                            aria-label="Add reaction"
                            className="w-7 h-7 rounded-full border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-[#633BF5] text-slate-400 hover:text-[#633BF5] flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <Smile className="w-3.5 h-3.5" />
                          </button>

                          {openDmEmojiMsgId === msg.id && (
                            <div className="absolute left-0 bottom-9 z-20 p-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-lg flex items-center gap-1">
                              {QUICK_EMOJIS.map((em) => (
                                <button
                                  key={em}
                                  type="button"
                                  onClick={() => {
                                    toggleDmReaction(em);
                                    setOpenDmEmojiMsgId(null);
                                  }}
                                  className="w-7 h-7 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-sm cursor-pointer"
                                >
                                  {em}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
                });
              })()}

              {/* Peer Drafting Bubble with Jumping 3-Dot Sequence */}
              {activeDmTyping && (
                <div className="flex items-start gap-3 view-enter">
                  <div className="shrink-0 mt-0.5">
                    <Avatar
                      name={activeDmTyping.peerName}
                      src={activeDmTyping.peerAvatar}
                      size="sm"
                      shape="circle"
                      className="w-9 h-9"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-baseline gap-2">
                      <span className="text-[13.5px] font-bold text-slate-900 dark:text-white">
                        {activeDmTyping.peerName}
                      </span>
                      <span className="text-[11px] font-medium text-[#633BF5] dark:text-[#A5B4FC]">
                        Drafting...
                      </span>
                    </div>
                    <div
                      aria-label={`${activeDmTyping.peerName} is drafting a reply`}
                      className="inline-flex items-center gap-1.5 px-4 py-3.5 rounded-2xl rounded-tl-md bg-white dark:bg-slate-800/75 border border-slate-200/85 dark:border-slate-700/80 shadow-2xs"
                    >
                      <span className="typing-dot typing-dot-1 bg-[#633BF5] dark:bg-[#A5B4FC]" />
                      <span className="typing-dot typing-dot-2 bg-[#633BF5] dark:bg-[#A5B4FC]" />
                      <span className="typing-dot typing-dot-3 bg-[#633BF5] dark:bg-[#A5B4FC]" />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Quick-Reply Strip + Message Composer (or Blocked Notice) */}
            {blockedDmIds[activeDm.id] ? (
              <div className="px-4 sm:px-5 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  You blocked {activeDm.peerName}. Unblock to send messages or start a call.
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setBlockedDmIds((prev) => ({ ...prev, [activeDm.id]: false }));
                    setDmActionNotice(`${activeDm.peerName} has been unblocked`);
                  }}
                  className="px-3.5 py-1.5 rounded-full bg-[#633BF5] hover:bg-[#522CE2] text-white text-xs font-bold shrink-0 cursor-pointer"
                >
                  Unblock
                </button>
              </div>
            ) : (
              <div className="px-4 sm:px-5 pt-2.5 pb-3 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5">
                {/* Quick Reply Suggestion Pills (auto-send on click) */}
                <div
                  aria-label="Quick replies"
                  className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
                >
                  {[
                    `Hi ${activeDm.peerName.split(' ')[0]}, great to connect!`,
                    'Sounds good!',
                    'Happy to chat more about that!',
                  ].map((quickText) => (
                    <button
                      key={quickText}
                      type="button"
                      onClick={() => {
                        onSendDm(activeDm.id, quickText);
                        setDmDraft('');
                        setDmEmojiTrayOpen(false);
                      }}
                      className="px-3.5 py-1.5 rounded-full bg-white dark:bg-slate-950 border border-slate-200/90 dark:border-slate-700 hover:border-[#633BF5]/60 hover:bg-[#F8F7FF] dark:hover:bg-indigo-950/40 text-[12px] font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0 shadow-2xs transition-colors cursor-pointer"
                    >
                      {quickText}
                    </button>
                  ))}
                </div>

                {dmEmojiTrayOpen && (
                  <div className="flex items-center gap-1.5 px-2">
                    {QUICK_EMOJIS.map((em) => (
                      <button
                        key={em}
                        type="button"
                        onClick={() => setDmDraft((prev) => `${prev}${prev ? ' ' : ''}${em}`)}
                        className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950 flex items-center justify-center text-sm cursor-pointer"
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                )}

                <form onSubmit={handleSendDmSubmit} className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      setDmDraft((prev) =>
                        prev ? prev : `Hey ${activeDm.peerName.split(' ')[0]}, sharing a quick update: `
                      )
                    }
                    aria-label="Insert quick attachment note"
                    className="w-10 h-10 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>

                  <div className="flex-1 flex items-center h-11 pl-4 pr-2 rounded-full bg-[#F8FAFC] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus-within:border-[#633BF5] focus-within:ring-2 focus-within:ring-[#633BF5]/15 transition-all">
                    <input
                      type="text"
                      value={dmDraft}
                      onChange={(e) => setDmDraft(e.target.value)}
                      placeholder={`Message ${activeDm.peerName}...`}
                      className="flex-1 min-w-0 bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setDmEmojiTrayOpen((o) => !o)}
                      aria-label="Toggle emoji tray"
                      className="w-8 h-8 rounded-full hover:bg-slate-200/60 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <Smile className="w-4 h-4" />
                    </button>
                  </div>

                  {dmDraft.trim() ? (
                    <button
                      type="submit"
                      aria-label="Send direct message"
                      className="w-10 h-10 rounded-full bg-[#633BF5] hover:bg-[#522CE2] text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        setDmDraft(
                          `Hey ${activeDm.peerName.split(' ')[0]}! Are you free for a quick catch-up this week?`
                        )
                      }
                      aria-label="Quick voice note prompt"
                      className="w-10 h-10 rounded-full bg-[#F1F5F9] dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                    >
                      <Mic className="w-4 h-4" />
                    </button>
                  )}
                </form>
              </div>
            )}
          </div>
        ) : (
          /* NEST WORKSPACE: HEADER + CHAT MODE OR MEMBERS MODE */
          <div className="flex flex-col h-full">
            {/* Top Nest Header */}
            <div className="px-4 sm:px-5 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => openNestProfile('top')}
                title="View Nest profile, media & invites"
                className="flex items-center gap-3 min-w-0 text-left group rounded-2xl -ml-1.5 pl-1.5 pr-2 py-1 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
              >
                <div className="w-10 h-10 rounded-full overflow-hidden bg-slate-900 shrink-0 ring-1 ring-slate-200 dark:ring-slate-700 group-hover:ring-[#5B43F6]/50 transition-all">
                  {activeNest.coverImage ? (
                    <img
                      src={activeNest.coverImage}
                      alt={activeNest.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div
                      className="w-full h-full flex items-center justify-center text-white text-xs font-bold"
                      style={{ backgroundColor: activeNest.accentHex }}
                    >
                      {activeNest.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <h1 className="text-[15px] font-extrabold text-slate-900 dark:text-white group-hover:text-[#5B43F6] dark:group-hover:text-[#818CF8] transition-colors truncate">
                    {activeNest.name}
                  </h1>
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                    <span className="tabular-nums font-medium text-slate-600 dark:text-slate-300">
                      {activeNest.activeMembers}
                    </span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                      Online
                    </span>
                  </div>
                </div>
              </button>

              <div className="flex items-center gap-1.5 shrink-0">
                {/* Segmented Chat | Members Toggle */}
                <div className="flex items-center p-1 rounded-full bg-[#F1F4FA] dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => setActiveTab('chat')}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'chat'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Chat
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('members')}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'members'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Members
                  </button>
                </div>

                {!activeNest.joined && (
                  <button
                    type="button"
                    onClick={() => onToggleJoinNest(activeNest.id)}
                    className="h-8 px-3 rounded-full bg-[#5B43F6] hover:bg-[#4A32E5] text-white text-xs font-semibold cursor-pointer"
                  >
                    Join
                  </button>
                )}

                {/* Nest Options Menu (Ask Rust, Settings, Invite People, Create Sub-Nest, Leave Nest) */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setNestMenuOpen((o) => !o)}
                    aria-label="Nest options"
                    className="p-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white inline-flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>

                  {nestMenuOpen && (
                    <div className="absolute right-0 top-10 z-30 w-52 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-lg py-1.5 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setNestMenuOpen(false);
                          onAskRustAboutNest(activeNest, activeChannel.name);
                        }}
                        className="w-full px-3.5 py-2 text-left text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold flex items-center gap-2 cursor-pointer"
                      >
                        <Bot className="w-3.5 h-3.5 text-[#5B43F6]" />
                        <span>Ask Rust about Nest</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openNestProfile('top')}
                        className="w-full px-3.5 py-2 text-left text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold flex items-center gap-2 cursor-pointer"
                      >
                        <Settings className="w-3.5 h-3.5 text-slate-400" />
                        <span>Nest Profile & Settings</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openNestProfile('invite')}
                        className="w-full px-3.5 py-2 text-left text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold flex items-center gap-2 cursor-pointer"
                      >
                        <UserPlus className="w-3.5 h-3.5 text-[#5B43F6]" />
                        <span>Invite People</span>
                      </button>
                      <button
                        type="button"
                        onClick={openSubNestModal}
                        className="w-full px-3.5 py-2 text-left text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold flex items-center gap-2 cursor-pointer"
                      >
                        <GitBranch className="w-3.5 h-3.5 text-[#5B43F6]" />
                        <span>Create Sub-Nest</span>
                      </button>
                      <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
                      <button
                        type="button"
                        onClick={() => {
                          onToggleJoinNest(activeNest.id);
                          setNestMenuOpen(false);
                        }}
                        className={`w-full px-3.5 py-2 text-left font-semibold flex items-center gap-2 cursor-pointer ${
                          activeNest.joined
                            ? 'text-red-600 dark:text-red-400 hover:bg-red-50/70 dark:hover:bg-red-950/30'
                            : 'text-[#5B43F6] hover:bg-indigo-50/70'
                        }`}
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>{activeNest.joined ? 'Leave Nest' : 'Join Nest'}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {activeTab === 'chat' ? (
              /* NEST CHAT STREAM */
              <>
                {/* Top Channel Bar: Time-Frequency Sorted with Crisp Grey Active Underline */}
                <div className="px-4 sm:px-5 pt-2.5 pb-1 border-b border-slate-100 dark:border-slate-800 flex items-center bg-white dark:bg-slate-900">
                  <div className="flex items-center gap-3 overflow-x-auto no-scrollbar">
                    {orderedChannels.map((ch) => {
                      const isSelected = ch.id === activeChannel.id;
                      return (
                        <div key={ch.id} className="relative pb-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleChannelTabClick(ch.id)}
                            className={`px-2.5 py-1 rounded-full text-xs whitespace-nowrap transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-[#F1F5F9]/80 dark:bg-slate-800 text-slate-900 dark:text-white font-bold'
                                : 'text-slate-600 dark:text-slate-400 font-medium hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/50'
                            }`}
                          >
                            <span>#{ch.name}</span>
                            {ch.unreadCount > 0 && !isSelected && (
                              <span className="ml-1.5 inline-flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full bg-[#5B43F6] text-white text-[10px] font-mono tabular-nums">
                                {ch.unreadCount}
                              </span>
                            )}
                          </button>
                          {isSelected && (
                            <span
                              aria-hidden="true"
                              className="absolute left-1.5 right-1.5 bottom-0 h-[2px] rounded-full bg-slate-400 dark:bg-slate-500"
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div
                  ref={chatScrollRef}
                  className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-5 bg-white dark:bg-slate-900"
                >
                  {channelMessages.length === 0 ? (
                    <div className="py-16 text-center space-y-2">
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        Welcome to #{activeChannel.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                        {activeChannel.topic}
                      </p>
                    </div>
                  ) : (
                    channelMessages.map((msg) => {
                      const reactions = msg.reactions ?? [];

                      return (
                        <div key={msg.id} className="flex items-start gap-3">
                          <button
                            type="button"
                            onClick={() => onOpenUserProfile(msg.authorId)}
                            className="shrink-0 mt-0.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B43F6] cursor-pointer"
                            aria-label={`View ${msg.authorName}'s profile`}
                          >
                            <Avatar
                              name={msg.authorName}
                              src={msg.authorAvatar}
                              size="md"
                              shape="circle"
                              className="w-9 h-9"
                            />
                          </button>

                          <div className="min-w-0 flex-1 space-y-1.5">
                            <div className="flex items-baseline gap-2">
                              <button
                                type="button"
                                onClick={() => onOpenUserProfile(msg.authorId)}
                                className="text-[13.5px] font-bold text-slate-900 dark:text-white hover:text-[#5B43F6] dark:hover:text-[#818CF8] transition-colors cursor-pointer"
                              >
                                {msg.authorName}
                              </button>
                              <span className="text-[11.5px] text-slate-400">
                                {msg.timestamp}
                              </span>
                            </div>

                            <div className="inline-block max-w-[440px] px-4 py-3 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200/85 dark:border-slate-700/70 shadow-[0_1px_3px_rgba(15,23,42,0.03)] text-[13.5px] text-slate-800 dark:text-slate-100 leading-relaxed">
                              {msg.content}
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5 pt-0.5 relative">
                              {reactions.map((rx) => (
                                <button
                                  key={rx.emoji}
                                  type="button"
                                  onClick={() =>
                                    onToggleChannelReaction(activeChannel.id, msg.id, rx.emoji)
                                  }
                                  className={`h-7 px-2.5 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                                    rx.reacted
                                      ? 'border-[#5B43F6] bg-indigo-50 dark:bg-indigo-950/60 text-[#5B43F6] dark:text-[#818CF8]'
                                      : 'border-slate-200/90 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600'
                                  }`}
                                >
                                  <span>{rx.emoji}</span>
                                  <span className="tabular-nums">{rx.count}</span>
                                </button>
                              ))}

                              <div className="relative">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setOpenEmojiForMsgId((prev) =>
                                      prev === msg.id ? null : msg.id
                                    )
                                  }
                                  aria-label="Add reaction"
                                  className="w-7 h-7 rounded-full border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-[#5B43F6] text-slate-400 hover:text-[#5B43F6] flex items-center justify-center transition-colors cursor-pointer"
                                >
                                  <Smile className="w-3.5 h-3.5" />
                                </button>

                                {openEmojiForMsgId === msg.id && (
                                  <div className="absolute left-0 bottom-9 z-20 p-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-lg flex items-center gap-1">
                                    {QUICK_EMOJIS.map((em) => (
                                      <button
                                        key={em}
                                        type="button"
                                        onClick={() => {
                                          onToggleChannelReaction(activeChannel.id, msg.id, em);
                                          setOpenEmojiForMsgId(null);
                                        }}
                                        className="w-7 h-7 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-sm cursor-pointer"
                                      >
                                        {em}
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}

                  {/* Nest Member Drafting Bubble with Jumping 3-Dot Sequence */}
                  {activeChannelTyping && (
                    <div className="flex items-start gap-3 view-enter">
                      <div className="shrink-0 mt-0.5">
                        <Avatar
                          name={activeChannelTyping.authorName}
                          src={activeChannelTyping.authorAvatar}
                          size="md"
                          shape="circle"
                          className="w-9 h-9"
                        />
                      </div>
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex items-baseline gap-2">
                          <span className="text-[13.5px] font-bold text-slate-900 dark:text-white">
                            {activeChannelTyping.authorName}
                          </span>
                          <span className="text-[11px] font-medium text-[#5B43F6] dark:text-[#A5B4FC]">
                            Drafting...
                          </span>
                        </div>
                        <div
                          aria-label={`${activeChannelTyping.authorName} is drafting a reply`}
                          className="inline-flex items-center gap-1.5 px-4 py-3.5 rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/70"
                        >
                          <span className="typing-dot typing-dot-1 bg-[#5B43F6] dark:bg-[#A5B4FC]" />
                          <span className="typing-dot typing-dot-2 bg-[#5B43F6] dark:bg-[#A5B4FC]" />
                          <span className="typing-dot typing-dot-3 bg-[#5B43F6] dark:bg-[#A5B4FC]" />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* AI Icebreaker Pill Strip Positioned Directly Above the Message Bar */}
                <div className="px-4 sm:px-5 pt-2.5 pb-3 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5">
                  {showChannelIcebreakers && (
                    <div
                      aria-label="Conversation icebreakers"
                      className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
                    >
                      {channelIcebreakers.map((promptText, idx) => (
                        <button
                          key={`${activeChannel.id}_ib_${idx}`}
                          type="button"
                          onClick={() => handleUseIcebreakerPill(promptText)}
                          className="px-4 py-2 rounded-full bg-white dark:bg-slate-950 border border-slate-200/90 dark:border-slate-700 hover:border-[#5B43F6]/60 hover:bg-[#F8F7FF] dark:hover:bg-indigo-950/40 text-[13.5px] leading-snug font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0 shadow-2xs transition-colors cursor-pointer"
                        >
                          {promptText}
                        </button>
                      ))}
                    </div>
                  )}

                  {composerEmojiOpen && (
                    <div className="flex items-center gap-1.5 px-2">
                      {QUICK_EMOJIS.map((em) => (
                        <button
                          key={em}
                          type="button"
                          onClick={() => setDraft((prev) => `${prev}${prev ? ' ' : ''}${em}`)}
                          className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950 flex items-center justify-center text-sm cursor-pointer"
                        >
                          {em}
                        </button>
                      ))}
                    </div>
                  )}

                  <form onSubmit={handleSendMessage} className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) =>
                          prev ? prev : `Sharing a quick note with #${activeChannel.name}: `
                        )
                      }
                      aria-label="Insert quick note"
                      className="w-10 h-10 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>

                    <div className="flex-1 flex items-center h-11 pl-4 pr-2 rounded-full bg-[#F8FAFC] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus-within:border-[#5B43F6] focus-within:ring-2 focus-within:ring-[#5B43F6]/15 transition-all">
                      <input
                        ref={chatInputRef}
                        type="text"
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        placeholder={`Message #${activeChannel.name}...`}
                        className="flex-1 min-w-0 bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setComposerEmojiOpen((o) => !o)}
                        aria-label="Toggle emoji tray"
                        className="w-8 h-8 rounded-full hover:bg-slate-200/60 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <Smile className="w-4 h-4" />
                      </button>
                    </div>

                    {draft.trim() ? (
                      <button
                        type="submit"
                        aria-label="Send message"
                        className="w-10 h-10 rounded-full bg-[#5B43F6] hover:bg-[#4A32E5] text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          setDraft('Checking in live — anyone around for coffee this weekend? ☕')
                        }
                        aria-label="Quick voice note prompt"
                        className="w-10 h-10 rounded-full bg-[#F1F5F9] dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                      >
                        <Mic className="w-4 h-4" />
                      </button>
                    )}
                  </form>
                </div>
              </>
            ) : (
              /* NEST MEMBERS DIRECTORY (Screenshot 3 + Inline Image 2 AI Prompt Bar) */
              <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-4 bg-white dark:bg-slate-900">
                {memberPromptOpen ? (
                  <AiPeoplePromptPanel
                    initialQuery={memberSearch}
                    currentUser={user}
                    followedAuthorIds={followedAuthorIds}
                    onToggleFollow={onToggleFollowAuthor}
                    onMessagePeer={handleMessagePeerById}
                    onOpenUserProfile={onOpenUserProfile}
                    onBack={() => setMemberPromptOpen(false)}
                  />
                ) : (
                  <>
                <div className="relative flex items-center">
                  <Search className="w-4 h-4 text-slate-400 dark:text-slate-400 absolute left-4 pointer-events-none" />
                  <input
                    type="text"
                    value={memberSearch}
                    onClick={() => setMemberPromptOpen(true)}
                    onChange={(e) => setMemberSearch(e.target.value)}
                    placeholder="Search by name, role, company, or skill..."
                    className="w-full h-11 pl-10 pr-12 rounded-full bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700/80 shadow-[0_2px_8px_rgba(15,23,42,0.03)] text-xs sm:text-[13.5px] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6B33FA]/15 focus:border-[#6B33FA] cursor-text"
                  />
                  <button
                    type="button"
                    onClick={() => setMemberPromptOpen(true)}
                    title="Open AI people prompt"
                    aria-label="Open AI people prompt"
                    className="p-1 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 flex items-center justify-center absolute right-3 transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-2 overflow-x-auto pb-1.5">
                  {[
                    { id: 'all' as const, label: `All (${activeNest.members.length})` },
                    { id: 'online' as const, label: `Online (${onlineMembersCount})` },
                    { id: 'verified' as const, label: 'Verified' },
                  ].map((pill) => {
                    const active = memberFilter === pill.id;
                    return (
                      <button
                        key={pill.id}
                        type="button"
                        onClick={() => setMemberFilter(pill.id)}
                        className={`relative px-3.5 py-1.5 rounded-full text-[12.5px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#EEF1F7] dark:bg-slate-800 text-slate-900 dark:text-white'
                            : 'bg-[#F4F6FA] dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:bg-[#ECEFF5] hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {pill.label}
                        {active && (
                          <span
                            aria-hidden="true"
                            className="absolute left-3 right-3 -bottom-1 h-[2px] rounded-full bg-slate-400 dark:bg-slate-500"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                {filteredMembers.length === 0 ? (
                  <div className="py-12 text-center space-y-2">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      No members match your filter.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setMemberSearch('');
                        setMemberFilter('all');
                      }}
                      className="h-8 px-3.5 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      Reset filters
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4 pb-2">
                    {filteredMembers.map((member) => {
                      const isSelf = member.id === user.id;
                      const isFollowing = followedAuthorIds.includes(member.id);
                      const showAllSkills = !!expandedMemberSkills[member.id];
                      const visibleSkills = showAllSkills
                        ? member.skills
                        : member.skills.slice(0, 3);
                      const hiddenCount = Math.max(0, member.skills.length - 3);

                      return (
                        <div
                          key={member.id}
                          className="p-4 sm:p-5 rounded-[24px] border border-slate-200/90 hover:border-[#7C3AED]/45 dark:border-slate-800 dark:hover:border-[#818CF8]/45 bg-white dark:bg-slate-900 shadow-[0_3px_14px_rgba(15,23,42,0.03)] space-y-3.5 transition-colors"
                        >
                          <div className="flex items-start gap-3.5">
                            <button
                              type="button"
                              onClick={() => onOpenUserProfile(member.id)}
                              className="relative shrink-0 rounded-full cursor-pointer group"
                              aria-label={`View ${member.name}'s profile`}
                            >
                              <div className="p-[2px] rounded-full bg-gradient-to-tr from-[#6B33FA] via-[#8B5CF6] to-[#5B43F6]">
                                <div className="p-[1.5px] rounded-full bg-white dark:bg-slate-900">
                                  <Avatar
                                    name={member.name}
                                    src={member.avatar}
                                    size="md"
                                    shape="circle"
                                    className="w-[50px] h-[50px]"
                                  />
                                </div>
                              </div>
                              <span
                                className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full ring-2 ring-white dark:ring-slate-900 ${
                                  member.active ? 'bg-emerald-500' : 'bg-orange-400'
                                }`}
                              />
                            </button>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => onOpenUserProfile(member.id)}
                                  className="text-[16px] font-extrabold text-slate-900 dark:text-white hover:text-[#6B33FA] dark:hover:text-[#A5B4FC] truncate cursor-pointer transition-colors"
                                >
                                  {member.name}
                                </button>
                                {member.verified && (
                                  <VerifiedCircle color={member.verifiedColor} />
                                )}
                              </div>

                              <div className="text-[12.5px] text-slate-600 dark:text-slate-300 truncate mt-0.5">
                                <span>{member.role}</span>
                                <span className="mx-1 text-slate-300 dark:text-slate-600">·</span>
                                <span className="font-bold text-slate-900 dark:text-white">
                                  {member.organization}
                                </span>
                              </div>

                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] mt-1">
                                <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                  <span>{member.location}</span>
                                </span>
                                <span className="text-slate-300 dark:text-slate-700">·</span>
                                <span className="inline-flex items-center gap-1 font-semibold text-[#6B33FA] dark:text-[#A5B4FC]">
                                  <Star className="w-3.5 h-3.5 fill-current shrink-0" />
                                  <span>{member.sharedInterests} shared interests</span>
                                </span>
                              </div>
                            </div>
                          </div>

                          <p className="text-[13.5px] text-slate-700 dark:text-slate-200 leading-relaxed">
                            {member.bio}
                          </p>

                          <div className="flex flex-wrap items-center gap-2">
                            {visibleSkills.map((skill) => (
                              <span
                                key={skill}
                                className="px-3 py-1 rounded-full bg-[#F1F5F9] dark:bg-slate-800 text-[12px] font-medium text-slate-700 dark:text-slate-200"
                              >
                                {skill}
                              </span>
                            ))}
                            {hiddenCount > 0 && !showAllSkills && (
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedMemberSkills((prev) => ({
                                    ...prev,
                                    [member.id]: true,
                                  }))
                                }
                                className="px-3 py-1 rounded-full bg-[#F1F5F9] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 text-[12px] font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                              >
                                +{hiddenCount} more
                              </button>
                            )}
                          </div>

                          {!isSelf && (
                            <div className="pt-3.5 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-3">
                              <button
                                type="button"
                                onClick={() => onToggleFollowAuthor(member.id, member.name)}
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
                                onClick={() => handleMessageMember(member)}
                                className="h-10.5 rounded-full bg-[#6B33FA] hover:bg-[#5A24E8] text-white text-[13px] font-bold inline-flex items-center justify-center gap-1.5 shadow-[0_6px_16px_rgba(107,51,250,0.26)] active:scale-[0.98] transition-all cursor-pointer"
                              >
                                <MessageCircle className="w-4 h-4" />
                                <span>Message</span>
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* CLICKABLE NEST PROFILE MODAL */}
      <NestProfileModal
        open={nestProfileOpen}
        nest={activeNest}
        currentUser={user}
        followedAuthorIds={followedAuthorIds}
        onToggleFollow={onToggleFollowAuthor}
        onMessagePeer={handleMessagePeerById}
        onOpenUserProfile={onOpenUserProfile}
        initialFocus={nestProfileFocus}
        onClose={() => setNestProfileOpen(false)}
        onUpdateNest={onUpdateNest}
        onInviteMemberToNest={onInviteMemberToNest}
      />

      {/* CREATE SUB-NEST MODAL (Image 1) */}
      <CreateSubNestModal
        open={subNestModalOpen}
        parentNest={activeNest}
        currentUser={user}
        followedAuthorIds={followedAuthorIds}
        onToggleFollow={onToggleFollowAuthor}
        onMessagePeer={handleMessagePeerById}
        onOpenUserProfile={onOpenUserProfile}
        onClose={() => setSubNestModalOpen(false)}
        onCreate={onCreateSubNest}
      />

      {/* END-TO-END ENCRYPTION VERIFICATION SHEET (Prototype DM Flow) */}
      {e2eeModalOpen && activeDm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="End-to-End Encryption"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-[2px]"
          onClick={() => setE2eeModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 space-y-4 shadow-xl view-enter"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-2xl bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    End-to-End Encryption
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Private chat with {activeDm.peerName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setE2eeModalOpen(false)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Only you and {activeDm.peerName} can read or listen to messages and calls in this conversation. Compare the safety code below to verify your connection.
            </p>

            <div className="p-3.5 rounded-2xl bg-[#FAFBFD] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-mono tabular-nums text-xs text-slate-700 dark:text-slate-200 grid grid-cols-3 gap-2 text-center">
              <span>48291</span>
              <span>90417</span>
              <span>11384</span>
              <span>67205</span>
              <span>33918</span>
              <span>55802</span>
            </div>

            <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
              <span>Key exchange: P-256 ECDH</span>
              <span>Cipher: AES-GCM 256-bit</span>
            </div>

            <button
              type="button"
              onClick={() => setE2eeModalOpen(false)}
              className="w-full h-10 rounded-xl bg-[#5B43F6] hover:bg-[#4A32E5] text-white text-xs font-bold cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* FULL VOICE / VIDEO CALL INTERFACE (Matches Attached Call Mockups) */}
      {activeCallMode && !callMinimized && activeDm && (
        <DmCallModal
          mode={activeCallMode}
          peerName={activeDm.peerName}
          peerRole={activeDm.peerRole}
          peerAvatar={activeDm.peerAvatar}
          userName={user.name}
          userAvatar={user.avatar}
          elapsedSeconds={callElapsedSeconds}
          muted={callMuted}
          onToggleMute={() => setCallMuted((m) => !m)}
          onSwitchMode={(nextMode) => setActiveCallMode(nextMode)}
          onMinimize={() => setCallMinimized(true)}
          onEndCall={() => {
            setActiveCallMode(null);
            setCallMinimized(false);
            setCallMuted(false);
          }}
        />
      )}

      {/* SHARED MEDIA & LINKS MODAL */}
      {dmSharedMediaOpen && activeDm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Shared Media and Links"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-[2px]"
          onClick={() => setDmSharedMediaOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 space-y-4 shadow-xl view-enter"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-2xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                  <ImageIcon className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Shared Media &amp; Links
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Highlights from your chat with {activeDm.peerName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDmSharedMediaOpen(false)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto">
              {activeDm.messages.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-6 text-center">
                  No shared notes or links yet.
                </p>
              ) : (
                activeDm.messages.slice(-5).map((m) => (
                  <div
                    key={m.id}
                    className="p-3 rounded-2xl bg-[#F8FAFC] dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-1"
                  >
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        {m.senderName}
                      </span>
                      <span>{m.timestamp}</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                      {m.content}
                    </p>
                  </div>
                ))
              )}
            </div>

            <button
              type="button"
              onClick={() => setDmSharedMediaOpen(false)}
              className="w-full h-10 rounded-xl bg-[#5B43F6] hover:bg-[#4A32E5] text-white text-xs font-bold cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* SCHEDULE CALL OR MEETUP MODAL */}
      {dmScheduleOpen && activeDm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Schedule Call or Meetup"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-[2px]"
          onClick={() => setDmScheduleOpen(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              const cleanTitle = scheduleTitle.trim() || 'Quick Catch-Up';
              const cleanSlot = scheduleSlot.trim() || 'Tomorrow · 4:00 PM';
              onSendDm(
                activeDm.id,
                `Scheduled invite: "${cleanTitle}" (${cleanSlot}). Let me know if that time works for you!`
              );
              setDmScheduleOpen(false);
              setDmActionNotice('Invite sent in conversation');
            }}
            className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 space-y-4 shadow-xl view-enter"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <Calendar className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Schedule with {activeDm.peerName.split(' ')[0]}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Drop a quick call or coffee invite right in chat
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDmScheduleOpen(false)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[11.5px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Topic
                </label>
                <input
                  type="text"
                  value={scheduleTitle}
                  onChange={(e) => setScheduleTitle(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl bg-[#F8FAFC] dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#633BF5]"
                />
              </div>

              <div>
                <label className="block text-[11.5px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Suggested Time
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {['Tomorrow · 4:00 PM', 'Thursday · 11:00 AM', 'Saturday · 10:30 AM'].map(
                    (preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setScheduleSlot(preset)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
                          scheduleSlot === preset
                            ? 'bg-[#EFEAFF] border-[#633BF5]/40 text-[#5B35F2]'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {preset}
                      </button>
                    )
                  )}
                </div>
                <input
                  type="text"
                  value={scheduleSlot}
                  onChange={(e) => setScheduleSlot(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl bg-[#F8FAFC] dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#633BF5]"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setDmScheduleOpen(false)}
                className="flex-1 h-10 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 h-10 rounded-xl bg-[#5B43F6] hover:bg-[#4A32E5] text-white text-xs font-bold cursor-pointer"
              >
                Send Invite
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
