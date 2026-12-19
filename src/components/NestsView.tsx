import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bot,
  Check,
  ChevronLeft,
  GitBranch,
  LogOut,
  MapPin,
  MessageCircle,
  Mic,
  MicOff,
  MoreVertical,
  Phone,
  PhoneOff,
  Plus,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Smile,
  Sparkles,
  Star,
  UserCheck,
  UserPlus,
  Video,
  VideoOff,
  Volume2,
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
import { Avatar } from './Avatar';
import { EventsPanel } from './EventsPanel';
import { ScallopedVerifyBadge } from './ScallopedVerifyBadge';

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
  followedAuthorIds: string[];
  user: UserProfile;
  onSelectNest: (nestId: string) => void;
  onSelectChannel: (channelId: string) => void;
  onSelectDm: (dmId: string | null) => void;
  onCloseEventsView: () => void;
  onSendDm: (threadId: string, content: string) => void;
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
  onUpdateNest: (nestId: string, patch: Partial<Pick<Nest, 'name' | 'description'>>) => void;
  onInviteMemberToNest: (nestId: string, peerId: string) => void;
  onCreateSubNest: (parentNest: Nest, subName: string, memberIds: string[]) => void;
  onOpenRustMatcher: () => void;
  onAskRustAboutNest: (nest: Nest, channelName: string) => void;
  onOpenUserProfile: (profileId: string) => void;
}

const QUICK_EMOJIS = ['✨', '🙌', '🛠️', '⚡', '🔥', '💡'];
const CHANNEL_USAGE_STORAGE_KEY = 'cronium_channel_usage_v1';

function VerifiedCircle({ color }: { color?: 'emerald' | 'amber' }) {
  if (!color) return null;
  return (
    <ScallopedVerifyBadge
      variant={color === 'amber' ? 'gold' : 'purple'}
      size="sm"
    />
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
  followedAuthorIds,
  user,
  onSelectNest,
  onSelectChannel,
  onSelectDm,
  onCloseEventsView,
  onSendDm,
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

  // Channel usage frequency tracker (moves most-used subsequent sections to the front)
  const [channelUsageCounts, setChannelUsageCounts] = useState<Record<string, number>>(() => {
    try {
      const saved = window.localStorage.getItem(CHANNEL_USAGE_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Record<string, number>) : {};
    } catch {
      return {};
    }
  });

  // Nest options menu, Settings, Invite People, and Sub-Nest modals
  const [nestMenuOpen, setNestMenuOpen] = useState(false);
  const [nestSettingsOpen, setNestSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<'about' | 'invite' | 'subnest'>('about');
  const [editNestName, setEditNestName] = useState('');
  const [editNestDesc, setEditNestDesc] = useState('');
  const [inviteSearch, setInviteSearch] = useState('');
  const [subNestName, setSubNestName] = useState('');
  const [subNestMemberIds, setSubNestMemberIds] = useState<string[]>([]);

  // Chat composer & reaction picker state
  const [draft, setDraft] = useState('');
  const [openEmojiForMsgId, setOpenEmojiForMsgId] = useState<string | null>(null);
  const [composerEmojiOpen, setComposerEmojiOpen] = useState(false);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const chatInputRef = useRef<HTMLInputElement | null>(null);

  // DM composer, E2EE sheet, reactions, and live Call bar state
  const [dmDraft, setDmDraft] = useState('');
  const [dmMenuOpen, setDmMenuOpen] = useState(false);
  const [dmEmojiTrayOpen, setDmEmojiTrayOpen] = useState(false);
  const [openDmEmojiMsgId, setOpenDmEmojiMsgId] = useState<string | null>(null);
  const [dmReactionsByMsg, setDmReactionsByMsg] = useState<
    Record<string, Array<{ emoji: string; count: number }>>
  >({});
  const [e2eeModalOpen, setE2eeModalOpen] = useState(false);
  const [activeCallMode, setActiveCallMode] = useState<'voice' | 'video' | null>(null);
  const [callMuted, setCallMuted] = useState(false);
  const [callVideoOff, setCallVideoOff] = useState(false);
  const dmScrollRef = useRef<HTMLDivElement | null>(null);

  // Members filter state
  const [memberSearch, setMemberSearch] = useState('');
  const [memberFilter, setMemberFilter] = useState<'all' | 'online' | 'verified' | 'open'>('all');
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

  // Order channels by usage frequency (highest usage moves to front, preserving original order on ties)
  const orderedChannels = useMemo(() => {
    return activeNest.channels
      .map((ch, index) => ({ ch, index, count: channelUsageCounts[ch.id] ?? 0 }))
      .sort((a, b) => (b.count !== a.count ? b.count - a.count : a.index - b.index))
      .map((entry) => entry.ch);
  }, [activeNest.channels, channelUsageCounts]);

  const handleChannelTabClick = (channelId: string) => {
    setChannelUsageCounts((prev) => {
      const next = { ...prev, [channelId]: (prev[channelId] ?? 0) + 1 };
      try {
        window.localStorage.setItem(CHANNEL_USAGE_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
    onSelectChannel(channelId);
  };

  const channelIcebreakers = useMemo(
    () => getNestIcebreakers(activeNest.id, activeNest.name, activeChannel.name),
    [activeNest.id, activeNest.name, activeChannel.name]
  );

  const handleUseIcebreakerPill = (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed) return;
    onSendChannelMessage(activeChannel.id, trimmed);
    setDraft('');
    setComposerEmojiOpen(false);
  };

  const invitablePeers = useMemo(() => {
    const existingIds = new Set(activeNest.members.map((m) => m.id));
    const q = inviteSearch.trim().toLowerCase();
    return Object.values(PEER_PROFILES).filter((p) => {
      if (existingIds.has(p.id)) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q)
      );
    });
  }, [activeNest.members, inviteSearch]);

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
    setE2eeModalOpen(false);
  }, [activeDmId]);

  const filteredMembers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    return activeNest.members.filter((m) => {
      if (memberFilter === 'online' && !m.active) return false;
      if (memberFilter === 'verified' && !m.verified) return false;
      if (memberFilter === 'open' && (m.id === user.id || followedAuthorIds.includes(m.id))) {
        return false;
      }
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q) ||
        m.organization.toLowerCase().includes(q) ||
        m.location.toLowerCase().includes(q) ||
        m.skills.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [activeNest.members, memberFilter, memberSearch, followedAuthorIds, user.id]);

  const onlineMembersCount = activeNest.members.filter((m) => m.active).length;

  const openNestSettings = (tab: 'about' | 'invite' | 'subnest') => {
    setEditNestName(activeNest.name);
    setEditNestDesc(activeNest.description);
    setSubNestName(`${activeNest.name.split(' ')[0]} Builders Circle`);
    setSubNestMemberIds(activeNest.members.slice(0, 3).map((m) => m.id));
    setSettingsTab(tab);
    setNestMenuOpen(false);
    setNestSettingsOpen(true);
  };

  const handleSaveNestSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editNestName.trim()) return;
    onUpdateNest(activeNest.id, {
      name: editNestName.trim(),
      description: editNestDesc.trim() || activeNest.description,
    });
    setNestSettingsOpen(false);
  };

  const handleCreateSubNestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subNestName.trim()) return;
    onCreateSubNest(activeNest, subNestName.trim(), subNestMemberIds);
    setNestSettingsOpen(false);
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

  return (
    <>
      <section className="view-enter flex-1 min-w-0 w-full max-w-[564px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xs flex flex-col h-[calc(100vh-6.75rem)] min-h-[660px] max-h-[820px]">
        {eventsViewOpen ? (
          <EventsPanel
            nests={nests}
            user={user}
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
                    </div>
                  </div>
                </button>
              </div>

              {/* Clean Outline Header Action Icons: Phone, Video, More */}
              <div className="flex items-center gap-1 shrink-0 relative">
                <button
                  type="button"
                  onClick={() =>
                    setActiveCallMode((prev) => (prev === 'voice' ? null : 'voice'))
                  }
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
                  onClick={() =>
                    setActiveCallMode((prev) => (prev === 'video' ? null : 'video'))
                  }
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
                  className="w-9 h-9 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <MoreVertical className="w-[18px] h-[18px]" />
                </button>

                {dmMenuOpen && (
                  <div className="absolute right-0 top-11 z-30 w-48 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl py-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setDmMenuOpen(false);
                        onOpenUserProfile(activeDm.peerId);
                      }}
                      className="w-full px-3.5 py-2 text-left font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
                    >
                      <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                      <span>View {activeDm.peerName.split(' ')[0]}&apos;s Profile</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDmMenuOpen(false);
                        setE2eeModalOpen(true);
                      }}
                      className="w-full px-3.5 py-2 text-left font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Encryption Security</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Live Voice/Video Call Strip */}
            {activeCallMode && (
              <div className="px-5 py-3 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Avatar
                    name={activeDm.peerName}
                    src={activeDm.peerAvatar}
                    size="sm"
                    shape="circle"
                  />
                  <div>
                    <div className="text-xs font-bold">
                      {activeCallMode === 'video' ? 'Encrypted Video Call' : 'Encrypted Voice Call'} with{' '}
                      {activeDm.peerName}
                    </div>
                    <div className="text-[11px] text-emerald-400">
                      Connected · Private peer-to-peer audio
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCallMuted((m) => !m)}
                    className={`h-8 px-3 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                      callMuted ? 'bg-amber-500 text-slate-950' : 'bg-white/15 hover:bg-white/25'
                    }`}
                  >
                    {callMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                    <span>{callMuted ? 'Muted' : 'Mute'}</span>
                  </button>
                  {activeCallMode === 'video' && (
                    <button
                      type="button"
                      onClick={() => setCallVideoOff((v) => !v)}
                      className={`h-8 px-3 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                        callVideoOff ? 'bg-amber-500 text-slate-950' : 'bg-white/15 hover:bg-white/25'
                      }`}
                    >
                      {callVideoOff ? (
                        <VideoOff className="w-3.5 h-3.5" />
                      ) : (
                        <Video className="w-3.5 h-3.5" />
                      )}
                      <span>{callVideoOff ? 'Camera Off' : 'Video'}</span>
                    </button>
                  )}
                  <span className="h-8 px-2.5 rounded-full bg-white/10 text-xs inline-flex items-center gap-1 text-slate-200">
                    <Volume2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Speaker</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveCallMode(null)}
                    className="h-8 px-3 rounded-full bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <PhoneOff className="w-3.5 h-3.5" />
                    <span>End</span>
                  </button>
                </div>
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
              {activeDm.messages.map((msg) => {
                const isMe = msg.senderId === user.id;
                const msgReactions = dmReactionsByMsg[msg.id] ?? [];
                const toggleDmReaction = (emoji: string) => {
                  setDmReactionsByMsg((prev) => {
                    const existing = prev[msg.id] ?? [];
                    const found = existing.find((r) => r.emoji === emoji);
                    const next = found
                      ? existing.filter((r) => r.emoji !== emoji)
                      : [...existing, { emoji, count: 1 }];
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
              })}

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

            {/* Bottom Quick-Reply Strip + Message Composer (exact icons from screenshot) */}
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
                      setDmDraft(`Hey ${activeDm.peerName.split(' ')[0]}! Are you free for a quick catch-up this week?`)
                    }
                    aria-label="Quick voice note prompt"
                    className="w-10 h-10 rounded-full bg-[#F1F5F9] dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                  >
                    <Mic className="w-4 h-4" />
                  </button>
                )}
              </form>
            </div>
          </div>
        ) : (
          /* NEST WORKSPACE: HEADER + CHAT MODE OR MEMBERS MODE */
          <div className="flex flex-col h-full">
            {/* Top Nest Header */}
            <div className="px-4 sm:px-5 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full overflow-hidden bg-slate-900 shrink-0 ring-1 ring-slate-200 dark:ring-slate-700">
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
                  <h1 className="text-[15px] font-extrabold text-slate-900 dark:text-white truncate">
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
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {/* Segmented Chat | Members Toggle */}
                <div className="flex items-center p-1 rounded-full bg-[#F1F4FA] dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => setActiveTab('chat')}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'chat'
                        ? 'bg-white dark:bg-slate-900 text-[#5B43F6] dark:text-[#818CF8] shadow-xs'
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
                        ? 'bg-white dark:bg-slate-900 text-[#5B43F6] dark:text-[#818CF8] shadow-xs'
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
                    className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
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
                        onClick={() => openNestSettings('about')}
                        className="w-full px-3.5 py-2 text-left text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold flex items-center gap-2 cursor-pointer"
                      >
                        <Settings className="w-3.5 h-3.5 text-slate-400" />
                        <span>Nest Settings</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openNestSettings('invite')}
                        className="w-full px-3.5 py-2 text-left text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold flex items-center gap-2 cursor-pointer"
                      >
                        <UserPlus className="w-3.5 h-3.5 text-[#5B43F6]" />
                        <span>Invite People</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openNestSettings('subnest')}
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
                {/* Top Channel Bar: Frequency-Sorted with Crisp Active Underline */}
                <div className="px-4 sm:px-5 pt-2.5 pb-1 border-b border-slate-100 dark:border-slate-800 flex items-center bg-white dark:bg-slate-900">
                  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1.5">
                    {orderedChannels.map((ch) => {
                      const isSelected = ch.id === activeChannel.id;
                      return (
                        <div key={ch.id} className="relative pb-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleChannelTabClick(ch.id)}
                            className={`px-3.5 py-1.5 rounded-full text-xs whitespace-nowrap transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-[#F1F5F9] dark:bg-slate-800 text-slate-900 dark:text-white font-semibold'
                                : 'bg-[#F8FAFC] dark:bg-slate-950 text-slate-600 dark:text-slate-400 font-medium hover:text-slate-900 dark:hover:text-white'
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
                              className="absolute left-2.5 right-2.5 bottom-0 h-[2px] rounded-full bg-slate-900 dark:bg-[#818CF8]"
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

                            <div className="inline-block max-w-[440px] px-4 py-3 rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/70 text-[13.5px] text-slate-800 dark:text-slate-100 leading-relaxed">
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
                  <div
                    aria-label="Conversation icebreakers"
                    className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
                  >
                    {channelIcebreakers.map((promptText, idx) => (
                      <button
                        key={`${activeChannel.id}_ib_${idx}`}
                        type="button"
                        onClick={() => handleUseIcebreakerPill(promptText)}
                        className="px-3.5 py-1.5 rounded-full bg-white dark:bg-slate-950 border border-slate-200/90 dark:border-slate-700 hover:border-[#5B43F6]/60 hover:bg-[#F8F7FF] dark:hover:bg-indigo-950/40 text-[12px] font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0 shadow-2xs transition-colors cursor-pointer"
                      >
                        {promptText}
                      </button>
                    ))}
                  </div>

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
              /* NEST MEMBERS DIRECTORY */
              <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-4 bg-white dark:bg-slate-900">
                <div className="relative flex items-center">
                  <Search className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute left-3.5 pointer-events-none" />
                  <input
                    type="text"
                    value={memberSearch}
                    onChange={(e) => setMemberSearch(e.target.value)}
                    placeholder="Search by name, role, company, or skill..."
                    className="w-full h-11 pl-10 pr-12 rounded-full bg-[#ECEEF3] dark:bg-slate-800/90 border border-slate-200/90 dark:border-slate-700/80 text-xs sm:text-[13px] text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#5B43F6]/20 focus:border-[#5B43F6]"
                  />
                  <button
                    type="button"
                    onClick={onOpenRustMatcher}
                    title="Match peers with Rust AI"
                    aria-label="Match peers with Rust AI"
                    className="w-8 h-8 rounded-full bg-indigo-50 dark:bg-indigo-950/80 hover:bg-indigo-100 dark:hover:bg-indigo-900 text-[#5B43F6] dark:text-[#818CF8] flex items-center justify-center absolute right-1.5 transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {[
                    { id: 'all' as const, label: `All (${activeNest.members.length})` },
                    { id: 'online' as const, label: `Online (${onlineMembersCount})` },
                    { id: 'verified' as const, label: 'Verified' },
                    { id: 'open' as const, label: 'Open to Follow' },
                  ].map((pill) => {
                    const active = memberFilter === pill.id;
                    return (
                      <button
                        key={pill.id}
                        type="button"
                        onClick={() => setMemberFilter(pill.id)}
                        className={`relative px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#F1F4FA] dark:bg-slate-800 text-slate-900 dark:text-white'
                            : 'bg-[#F8FAFC] dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {pill.label}
                        {active && (
                          <span
                            aria-hidden="true"
                            className="absolute left-3 right-3 -bottom-1 h-[2px] rounded-full bg-slate-500 dark:bg-[#818CF8]"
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
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-2">
                    {filteredMembers.map((member) => {
                      const isFollowing = followedAuthorIds.includes(member.id);
                      const isSelf = member.id === user.id;
                      const showAllSkills = !!expandedMemberSkills[member.id];
                      const visibleSkills = showAllSkills
                        ? member.skills
                        : member.skills.slice(0, 3);
                      const hiddenCount = Math.max(0, member.skills.length - 3);

                      return (
                        <div
                          key={member.id}
                          className="p-4 sm:p-5 rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs flex flex-col justify-between gap-4"
                        >
                          <div className="space-y-3">
                            <div className="flex items-start gap-3.5">
                              <button
                                type="button"
                                onClick={() => onOpenUserProfile(member.id)}
                                className="relative shrink-0 rounded-full cursor-pointer group"
                                aria-label={`View ${member.name}'s profile`}
                              >
                                <div className="p-[2px] rounded-full bg-gradient-to-tr from-[#6338F6] via-[#8B5CF6] to-[#4F39F6]">
                                  <div className="p-[2px] rounded-full bg-white dark:bg-slate-900">
                                    <Avatar
                                      name={member.name}
                                      src={member.avatar}
                                      size="md"
                                      shape="circle"
                                      className="w-12 h-12"
                                    />
                                  </div>
                                </div>
                                <span
                                  className={`absolute bottom-0.5 right-0.5 w-3.5 h-3.5 rounded-full ring-2 ring-white dark:ring-slate-900 ${
                                    member.active ? 'bg-emerald-500' : 'bg-orange-400'
                                  }`}
                                />
                              </button>

                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => onOpenUserProfile(member.id)}
                                    className="text-[15.5px] font-extrabold text-slate-900 dark:text-white hover:text-[#5B43F6] dark:hover:text-[#818CF8] truncate cursor-pointer"
                                  >
                                    {member.name}
                                  </button>
                                  {member.verified && (
                                    <VerifiedCircle color={member.verifiedColor} />
                                  )}
                                </div>

                                <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                                  <span>{member.role}</span>
                                  <span className="mx-1">·</span>
                                  <span className="font-bold text-slate-800 dark:text-slate-200">
                                    {member.organization}
                                  </span>
                                </div>

                                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] mt-1">
                                  <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                                    <MapPin className="w-3 h-3 text-slate-400" />
                                    <span>{member.location}</span>
                                  </span>
                                  <span className="text-slate-300 dark:text-slate-700">·</span>
                                  <span className="inline-flex items-center gap-1 font-semibold text-[#5B43F6] dark:text-[#818CF8]">
                                    <Star className="w-3 h-3 fill-current" />
                                    <span>{member.sharedInterests} shared interests</span>
                                  </span>
                                </div>
                              </div>
                            </div>

                            <p className="text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
                              {member.bio}
                            </p>

                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                              {visibleSkills.map((skill, idx) => (
                                <span key={skill} className="inline-flex items-center gap-2">
                                  {idx > 0 && <span aria-hidden="true">·</span>}
                                  <span className="font-medium text-slate-700 dark:text-slate-300">
                                    {skill}
                                  </span>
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
                                  className="text-xs font-semibold text-[#5B43F6] dark:text-[#818CF8] hover:underline cursor-pointer"
                                >
                                  +{hiddenCount} more
                                </button>
                              )}
                            </div>
                          </div>

                          {!isSelf && (
                            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-2.5">
                              <button
                                type="button"
                                onClick={() => onToggleFollowAuthor(member.id, member.name)}
                                className={`h-10 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                                  isFollowing
                                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700'
                                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-[#5B43F6]'
                                }`}
                              >
                                {isFollowing ? (
                                  <>
                                    <UserCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                    <span>Following</span>
                                  </>
                                ) : (
                                  <>
                                    <UserPlus className="w-3.5 h-3.5 text-[#5B43F6] dark:text-[#818CF8]" />
                                    <span>Follow</span>
                                  </>
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => handleMessageMember(member)}
                                className="h-10 rounded-full bg-[#6338F6] hover:bg-[#5228E4] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                <span>Message</span>
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* NEST SETTINGS / INVITE PEOPLE / CREATE SUB-NEST MODAL */}
      {nestSettingsOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Nest settings"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-[2px]"
          onClick={() => setNestSettingsOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xl view-enter"
          >
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                {activeNest.name}
              </h2>
              <button
                type="button"
                onClick={() => setNestSettingsOpen(false)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 pt-3 flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-3">
              {([
                { id: 'about', label: 'Nest Settings' },
                { id: 'invite', label: 'Invite People' },
                { id: 'subnest', label: 'Create Sub-Nest' },
              ] as const).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSettingsTab(t.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                    settingsTab === t.id
                      ? 'bg-[#5B43F6] text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="p-5 max-h-[70vh] overflow-y-auto">
              {settingsTab === 'about' && (
                <form onSubmit={handleSaveNestSettings} className="space-y-3.5">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                      Nest Name
                    </label>
                    <input
                      type="text"
                      value={editNestName}
                      onChange={(e) => setEditNestName(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-xl bg-[#FAFBFD] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                      About
                    </label>
                    <textarea
                      rows={3}
                      value={editNestDesc}
                      onChange={(e) => setEditNestDesc(e.target.value)}
                      className="w-full p-3 rounded-xl bg-[#FAFBFD] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white resize-none"
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setNestSettingsOpen(false)}
                      className="h-9 px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="h-9 px-4 rounded-xl bg-[#5B43F6] hover:bg-[#4A32E5] text-white text-xs font-bold cursor-pointer"
                    >
                      Save Changes
                    </button>
                  </div>
                </form>
              )}

              {settingsTab === 'invite' && (
                <div className="space-y-3">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Add anyone to this Nest, even outside shared interests.
                  </p>
                  <input
                    type="text"
                    value={inviteSearch}
                    onChange={(e) => setInviteSearch(e.target.value)}
                    placeholder="Search people by name, role, or city..."
                    className="w-full h-9 px-3 rounded-xl bg-[#ECEEF3] dark:bg-slate-800/90 border border-slate-200/90 dark:border-slate-700/80 text-xs text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400"
                  />
                  <div className="space-y-2">
                    {invitablePeers.length === 0 ? (
                      <p className="text-xs text-slate-500 py-4 text-center">
                        Everyone matching this search is already in this Nest!
                      </p>
                    ) : (
                      invitablePeers.slice(0, 6).map((peer) => (
                        <div
                          key={peer.id}
                          className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2.5"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Avatar name={peer.name} src={peer.avatar} size="sm" shape="circle" />
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                {peer.name}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                {peer.role} · {peer.location}
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onInviteMemberToNest(activeNest.id, peer.id)}
                            className="h-8 px-3 rounded-full bg-[#5B43F6] hover:bg-[#4A32E5] text-white text-xs font-bold shrink-0 cursor-pointer"
                          >
                            Invite
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {settingsTab === 'subnest' && (
                <form onSubmit={handleCreateSubNestSubmit} className="space-y-3.5">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Spin off a focused group or project from {activeNest.name}.
                  </p>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                      New Sub-Nest Name
                    </label>
                    <input
                      type="text"
                      required
                      value={subNestName}
                      onChange={(e) => setSubNestName(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-xl bg-[#FAFBFD] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <span className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                      People to Include
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {activeNest.members.slice(0, 6).map((m) => {
                        const included = subNestMemberIds.includes(m.id);
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() =>
                              setSubNestMemberIds((prev) =>
                                prev.includes(m.id)
                                  ? prev.filter((id) => id !== m.id)
                                  : [...prev, m.id]
                              )
                            }
                            className={`p-2 rounded-xl border flex items-center gap-2 text-left text-xs cursor-pointer ${
                              included
                                ? 'border-[#5B43F6] bg-indigo-50/60 dark:bg-indigo-950/40'
                                : 'border-slate-200 dark:border-slate-800'
                            }`}
                          >
                            <Avatar name={m.name} src={m.avatar} size="xs" shape="circle" />
                            <span className="font-semibold text-slate-800 dark:text-slate-200 truncate flex-1">
                              {m.name}
                            </span>
                            {included && <Check className="w-3.5 h-3.5 text-[#5B43F6]" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setNestSettingsOpen(false)}
                      className="h-9 px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="h-9 px-4 rounded-xl bg-[#5B43F6] hover:bg-[#4A32E5] text-white text-xs font-bold cursor-pointer"
                    >
                      Create Sub-Nest
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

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
    </>
  );
}
