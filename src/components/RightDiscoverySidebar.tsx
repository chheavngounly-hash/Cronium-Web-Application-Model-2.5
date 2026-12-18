import { useMemo, useState } from 'react';
import { MessageSquare, Users } from 'lucide-react';
import { PEER_PROFILES } from '../data/croniumData';
import type { Nest } from '../types/cronium';
import { Avatar } from './Avatar';

interface RightDiscoverySidebarProps {
  nests: Nest[];
  onToggleJoinNest: (nestId: string) => void;
  onOpenNest: (nestId: string) => void;
  onTuneMatches: () => void;
  onOpenEvents: () => void;
  onOpenUserProfile: (profileIdOrName: string) => void;
  onStartDmWithPeer: (peer: {
    id: string;
    name: string;
    role: string;
    avatar?: string;
    active?: boolean;
  }) => void;
  className?: string;
}

interface SidebarEventItem {
  id: string;
  title: string;
  schedule: string;
  baseGoing: number;
  defaultGoing: boolean;
}

const UPCOMING_EVENTS: SidebarEventItem[] = [
  {
    id: 'side_evt_1',
    title: 'Distributed Systems & Triton Kernel Workshop',
    schedule: '2026-12-19 · 6:30 PM PST',
    baseGoing: 127,
    defaultGoing: true,
  },
  {
    id: 'side_evt_2',
    title: 'Whole-Body Bipedal Control & Open Actuator Clinic',
    schedule: '2026-12-22 · 11:00 AM CET',
    baseGoing: 84,
    defaultGoing: false,
  },
];

const FEATURED_PEER_CONFIG: Array<{
  peerId: string;
  badgeInitials?: string;
  badgeBg?: string;
}> = [
  { peerId: 'u_elena' },
  { peerId: 'u_hiroshi' },
  { peerId: 'u_benoit' },
  { peerId: 'u_priya', badgeInitials: 'PP', badgeBg: '#0EA5E9' },
  { peerId: 'u_liam', badgeInitials: 'LC', badgeBg: '#7C3AED' },
];

const PREFERRED_NEST_IDS = ['comm_robotics', 'comm_startups', 'comm_trailblazers'];

export function RightDiscoverySidebar({
  nests,
  onToggleJoinNest,
  onOpenNest,
  onTuneMatches,
  onOpenEvents,
  onOpenUserProfile,
  onStartDmWithPeer,
  className = 'w-full xl:w-[276px] shrink-0 xl:sticky xl:top-20 space-y-4 min-w-0',
}: RightDiscoverySidebarProps) {
  const [rsvpState, setRsvpState] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    for (const evt of UPCOMING_EVENTS) {
      init[evt.id] = evt.defaultGoing;
    }
    return init;
  });

  const matchedNests = useMemo(() => {
    const preferred = PREFERRED_NEST_IDS.map((id) => nests.find((n) => n.id === id)).filter(
      (n): n is Nest => Boolean(n)
    );
    if (preferred.length >= 3) return preferred.slice(0, 3);
    const extras = nests.filter((n) => !preferred.some((p) => p.id === n.id));
    return [...preferred, ...extras].slice(0, 3);
  }, [nests]);

  const activePeers = useMemo(() => {
    return FEATURED_PEER_CONFIG.map((cfg) => {
      const profile = PEER_PROFILES[cfg.peerId];
      if (!profile) return null;
      return {
        ...cfg,
        profile,
      };
    }).filter(
      (
        item
      ): item is {
        peerId: string;
        badgeInitials?: string;
        badgeBg?: string;
        profile: (typeof PEER_PROFILES)[string];
      } => Boolean(item)
    );
  }, []);

  const toggleRsvp = (eventId: string) => {
    setRsvpState((prev) => ({ ...prev, [eventId]: !prev[eventId] }));
  };

  return (
    <aside className={className}>
      {/* Card 1: AI-Matched Nests */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 shadow-xs space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[13.5px] font-bold text-slate-900 dark:text-white">
            AI-Matched Nests
          </h2>
          <button
            type="button"
            onClick={onTuneMatches}
            className="text-xs font-semibold text-[#5B43F6] dark:text-[#818CF8] hover:underline cursor-pointer"
          >
            Tune
          </button>
        </div>

        <div className="space-y-3">
          {matchedNests.map((nest, idx) => {
            const showInitialsCircle = idx === 1;
            const initials = nest.name
              .split(/\s+/)
              .filter((w) => w !== '&')
              .slice(0, 2)
              .map((w) => w[0])
              .join('')
              .toUpperCase();

            return (
              <div key={nest.id} className="flex items-center justify-between gap-2.5">
                <button
                  type="button"
                  onClick={() => onOpenNest(nest.id)}
                  className="flex items-center gap-2.5 min-w-0 text-left group cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 ring-1 ring-slate-200/80 dark:ring-slate-700 bg-slate-900">
                    {!showInitialsCircle && nest.coverImage ? (
                      <img
                        src={nest.coverImage}
                        alt={nest.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div
                        className="w-full h-full flex items-center justify-center text-white text-xs font-bold"
                        style={{ backgroundColor: '#5B43F6' }}
                      >
                        {initials}
                      </div>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="text-[12.5px] font-bold text-slate-900 dark:text-white group-hover:text-[#5B43F6] dark:group-hover:text-[#818CF8] truncate leading-snug transition-colors">
                      {nest.name}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5 tabular-nums">
                      {nest.matchPercent}% match · {nest.totalMembers} members
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleJoinNest(nest.id)}
                  className={`h-8 px-3.5 rounded-xl text-xs font-semibold shrink-0 transition-colors cursor-pointer ${
                    nest.joined
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100/80'
                      : 'bg-[#EEF0FF] hover:bg-[#E1E5FF] dark:bg-indigo-950/70 dark:hover:bg-indigo-900/70 text-[#5B43F6] dark:text-[#A5B4FC]'
                  }`}
                >
                  {nest.joined ? 'Joined' : 'Join'}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Card 2: Upcoming Events */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 shadow-xs space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[13.5px] font-bold text-slate-900 dark:text-white">
            Upcoming Events
          </h2>
          <button
            type="button"
            onClick={onOpenEvents}
            className="text-xs font-semibold text-[#5B43F6] dark:text-[#818CF8] hover:underline cursor-pointer"
          >
            See all
          </button>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {UPCOMING_EVENTS.map((evt, idx) => {
            const isGoing = Boolean(rsvpState[evt.id]);
            const goingCount = evt.baseGoing + (isGoing ? 1 : 0);

            return (
              <div key={evt.id} className={idx === 0 ? 'pb-3.5 space-y-1.5' : 'pt-3.5 space-y-1.5'}>
                <button
                  type="button"
                  onClick={onOpenEvents}
                  className="block text-left text-[12.5px] font-bold text-slate-900 dark:text-white hover:text-[#5B43F6] dark:hover:text-[#818CF8] leading-snug transition-colors cursor-pointer"
                >
                  {evt.title}
                </button>
                <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {evt.schedule}
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="inline-flex items-center gap-1.5 text-[11.5px] text-slate-500 dark:text-slate-400 tabular-nums">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    <span>{goingCount} going</span>
                  </span>

                  <button
                    type="button"
                    onClick={() => toggleRsvp(evt.id)}
                    className={`text-xs font-semibold transition-colors cursor-pointer ${
                      isGoing
                        ? 'text-emerald-600 dark:text-emerald-400 hover:text-emerald-700'
                        : 'text-[#5B43F6] dark:text-[#818CF8] hover:underline'
                    }`}
                  >
                    {isGoing ? 'Going' : 'RSVP'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Card 3: Active Peers */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 shadow-xs space-y-3.5">
        <h2 className="text-[13.5px] font-bold text-slate-900 dark:text-white">
          Active Peers
        </h2>

        <div className="space-y-3">
          {activePeers.map(({ profile, badgeInitials, badgeBg }) => (
            <div key={profile.id} className="flex items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={() => onOpenUserProfile(profile.id)}
                className="flex items-center gap-2.5 min-w-0 text-left group cursor-pointer"
              >
                {badgeInitials ? (
                  <span
                    className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                    style={{ backgroundColor: badgeBg }}
                  >
                    {badgeInitials}
                  </span>
                ) : (
                  <Avatar
                    name={profile.name}
                    src={profile.avatar}
                    size="sm"
                    shape="circle"
                    className="w-9 h-9 shrink-0"
                  />
                )}

                <div className="min-w-0">
                  <div className="text-[12.5px] font-bold text-slate-900 dark:text-white group-hover:text-[#5B43F6] dark:group-hover:text-[#818CF8] truncate leading-snug transition-colors">
                    {profile.name}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {profile.organization}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  onStartDmWithPeer({
                    id: profile.id,
                    name: profile.name,
                    role: profile.role,
                    avatar: profile.avatar,
                    active: profile.status === 'online',
                  })
                }
                aria-label={`Message ${profile.name}`}
                title={`Message ${profile.name}`}
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-[#5B43F6] dark:hover:text-[#818CF8] hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </aside>
  );
}
