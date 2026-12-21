export type NavSection =
  | 'home'
  | 'nests'
  | 'seeds'
  | 'rust'
  | 'notifications'
  | 'profile';

export interface HomeOnboardingPrompts {
  rightNow: string;
  topics: string;
  offlineFun: string;
}

export type PlanTier = 'free' | 'plus' | 'pro';

export type ReactionType = 'like' | 'brilliant' | 'insightful' | 'celebrate';

export type SeedAudience = 'anyone' | 'connections' | 'community';

export type RustMode = 'general' | 'matcher' | 'composer' | 'digest';

export interface VerifiedLink {
  id: string;
  label: string;
  url: string;
  platform: string;
}

export interface ProfileAchievement {
  id: string;
  title: string;
  organization: string;
  year: string;
  summary: string;
  icon?: string;
  categoryTag?: string;
}

export interface ProfileHighlightsSummary {
  honor: string;
  projectsCount: string;
  contributor: string;
}

export interface ProfileVisitor {
  id: string;
  name: string;
  role: string;
  organization: string;
  visitedAt: string;
  avatar?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  handle: string;
  role: string;
  organization: string;
  email: string;
  location: string;
  avatar: string;
  avatarFrame?: 'none' | 'collab' | 'founder' | 'hiring' | 'mentoring';
  coverImage: string;
  status: 'online' | 'away';
  verifiedColor: 'emerald' | 'amber' | 'slate';
  bio: string;
  tier: PlanTier;
  nestsLimit: number;
  bonusNestSlots: number;
  seedsMinutesLimit: number;
  seedsMinutesUsed: number;
  bonusSeedsMinutes: number;
  connectionsCount: number;
  impressionsCount: number;
  communitiesCount?: number;
  hideCommunitiesOnProfile: boolean;
  hideConnectionsOnProfile?: boolean;
  verifiedLinks: VerifiedLink[];
  achievements: ProfileAchievement[];
  highlightsSummary?: ProfileHighlightsSummary;
  skills: string[];
  recentVisitors: ProfileVisitor[];
}

export interface NestChannel {
  id: string;
  name: string;
  topic: string;
  unreadCount: number;
}

export interface MessageReaction {
  emoji: string;
  count: number;
  reacted?: boolean;
}

export interface ChannelMessage {
  id: string;
  channelId: string;
  authorId: string;
  authorName: string;
  authorRole: string;
  authorAvatar?: string;
  content: string;
  timestamp: string;
  isRust?: boolean;
  isIcebreaker?: boolean;
  icebreakerSlot?: number;
  reactions?: MessageReaction[];
}

export interface DirectMessage {
  id: string;
  senderId: string;
  senderName: string;
  content: string;
  timestamp: string;
}

export interface DirectMessageThread {
  id: string;
  peerId: string;
  peerName: string;
  peerRole: string;
  peerAvatar: string;
  peerStatus: 'online' | 'away';
  lastTimestamp: string;
  unreadCount: number;
  messages: DirectMessage[];
}

export interface NestMember {
  id: string;
  name: string;
  role: string;
  organization: string;
  location: string;
  bio: string;
  skills: string[];
  sharedInterests: number;
  verified: boolean;
  verifiedColor?: 'emerald' | 'amber';
  avatar?: string;
  active: boolean;
}

export interface Nest {
  id: string;
  name: string;
  category: string;
  description: string;
  coverImage?: string;
  accentHex: string;
  activeMembers: number;
  totalMembers: number;
  matchPercent: number;
  tags: string[];
  joined: boolean;
  channels: NestChannel[];
  members: NestMember[];
}

export interface SeedComment {
  id: string;
  authorName: string;
  authorRole: string;
  authorAvatar?: string;
  content: string;
  timestamp: string;
}

export interface SeedPost {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: string;
  authorAvatar?: string;
  nestId: string;
  nestName: string;
  timestamp: string;
  audience: SeedAudience;
  content: string;
  mediaImage?: string;
  mediaCaption?: string;
  mediaType?: 'image' | 'video';
  mediaDuration?: string;
  tags: string[];
  reactions: {
    like: number;
    brilliant: number;
    insightful: number;
    celebrate: number;
  };
  userReaction: ReactionType | null;
  repostsCount: number;
  repostedByUser: boolean;
  saved: boolean;
  comments: SeedComment[];
}

export interface NotificationItem {
  id: string;
  category: 'nest' | 'seed' | 'rust' | 'mention';
  title: string;
  body: string;
  timestamp: string;
  read: boolean;
  actorName: string;
  actorAvatar?: string;
  targetSection: NavSection;
  targetNestId?: string;
  targetChannelId?: string;
  targetSeedId?: string;
}

export interface RustChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  mode: RustMode;
  isError?: boolean;
}

export interface RustNestMatchResult {
  nestId: string;
  matchPercent: number;
  reason: string;
  recommendedChannel: string;
}

export interface PlanDefinition {
  id: PlanTier;
  name: string;
  price: string;
  tagline: string;
  nestsLimit: number;
  seedsMinutesLimit: number;
  connectionsLabel: string;
  adsLabel: string;
  badgeLabel: string;
  highlights: string[];
}
