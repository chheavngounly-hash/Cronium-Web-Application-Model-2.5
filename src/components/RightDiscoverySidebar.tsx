import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Clock,
  Compass,
  History,
  Home,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { PEER_PROFILES } from '../data/croniumData';
import type { Nest } from '../types/cronium';

interface RightDiscoverySidebarProps {
  nests: Nest[];
  onToggleJoinNest: (nestId: string) => void;
  onOpenNest: (nestId: string) => void;
  onTuneMatches: () => void;
  onOpenEvents: (eventId?: string) => void;
  onOpenUserProfile: (profileIdOrName: string) => void;
  onOpenHome: (target?: 'matchmaker' | 'history' | 'starter' | 'all') => void;
  className?: string;
}

interface SidebarEventItem {
  id: string;
  month: string;
  day: string;
  title: string;
  time: string;
  baseAttending: number;
  defaultGoing: boolean;
  attendeeIds: string[];
}

const UPCOMING_EVENTS: SidebarEventItem[] = [
  {
    id: 'side_evt_1',
    month: 'DEC',
    day: '19',
    title: 'Making Everyday Apps Faster & Smoother',
    time: '6:30 PM PST',
    baseAttending: 47,
    defaultGoing: true,
    attendeeIds: ['u_sooyeon', 'u_henrik', 'u_tobias'],
  },
];

const PREFERRED_NEST_IDS = ['comm_robotics', 'comm_startups', 'comm_trailblazers'];

export function RightDiscoverySidebar({
  nests,
  onToggleJoinNest,
  onOpenNest,
  onTuneMatches,
  onOpenEvents,
  onOpenUserProfile,
  onOpenHome,
  className = 'w-full xl:w-[324px] shrink-0 xl:sticky xl:top-20 space-y-3.5 min-w-0',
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

  const toggleRsvp = (eventId: string) => {
    setRsvpState((prev) => ({ ...prev, [eventId]: !prev[eventId] }));
  };

  const formatMembersCompact = (count: number): string => {
    if (count >= 1000) {
      const k = (count / 1000).toFixed(1).replace(/\.0$/, '');
      return `${k}K`;
    }
    return count.toLocaleString();
  };

  return (
    <aside className={className}>
      {/* Card 1: AI-Matched Nests */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-[24px] p-4 shadow-[0_6px_24px_rgba(15,23,42,0.04)] dark:shadow-none space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <Sparkles className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
            <h2 className="text-[14px] font-bold tracking-tight text-slate-900 dark:text-white truncate">
              AI-Matched Nests
            </h2>
          </div>
          <button
            type="button"
            onClick={onTuneMatches}
            className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
            <span>Tune</span>
          </button>
        </div>

        <div className="space-y-2">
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
              <div
                key={nest.id}
                className="-mx-1.5 px-2 py-1.5 rounded-2xl hover:bg-slate-50/90 dark:hover:bg-slate-800/40 flex items-center justify-between gap-2.5 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onOpenNest(nest.id)}
                  className="flex items-center gap-2.5 min-w-0 flex-1 text-left group cursor-pointer"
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
                      <div className="w-full h-full flex items-center justify-center text-white text-[13px] font-bold bg-gradient-to-br from-[#7C5CFF] to-[#5B43F6]">
                        {initials}
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-bold text-slate-900 dark:text-white group-hover:text-[#633BF5] dark:group-hover:text-[#A5B4FC] truncate leading-snug transition-colors">
                      {nest.name}
                    </div>
                    <div className="text-[11.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5 tabular-nums">
                      {formatMembersCompact(nest.totalMembers)} members
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleJoinNest(nest.id)}
                  className={`h-8 px-4 rounded-full text-[12px] font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    nest.joined
                      ? 'bg-[#EFEAFF] hover:bg-[#E4DCFF] dark:bg-indigo-950/60 dark:hover:bg-indigo-900/60 text-[#5B35F2] dark:text-[#A5B4FC]'
                      : 'bg-gradient-to-r from-[#7348F8] to-[#5B35F2] hover:brightness-105 text-white shadow-[0_4px_12px_rgba(99,59,245,0.26)] active:scale-[0.98]'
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
      <section className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-[24px] p-4 shadow-[0_6px_24px_rgba(15,23,42,0.04)] dark:shadow-none space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[14px] font-bold tracking-tight text-slate-900 dark:text-white">
            Upcoming Events
          </h2>
          <button
            type="button"
            onClick={() => onOpenEvents()}
            className="inline-flex items-center gap-0.5 text-[12.5px] font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>See all</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-4">
          {UPCOMING_EVENTS.map((evt, idx) => {
            const isGoing = Boolean(rsvpState[evt.id]);
            const attendingCount = evt.baseAttending + (isGoing ? 1 : 0);
            const attendees = evt.attendeeIds
              .map((id) => PEER_PROFILES[id])
              .filter((p): p is (typeof PEER_PROFILES)[string] => Boolean(p));

            return (
              <div
                key={evt.id}
                className={
                  idx > 0
                    ? 'pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-start gap-3'
                    : 'flex items-start gap-3'
                }
              >
                {/* Crisp White Bordered Calendar Date Tile */}
                <button
                  type="button"
                  onClick={() => onOpenEvents(evt.id)}
                  aria-label={`Open ${evt.title}`}
                  className="w-11 h-12 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200/90 dark:border-slate-700/80 shadow-2xs flex flex-col items-center justify-center shrink-0 hover:border-[#633BF5]/50 transition-colors cursor-pointer"
                >
                  <span className="text-[9.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 leading-none">
                    {evt.month}
                  </span>
                  <span className="text-[17px] font-extrabold text-slate-900 dark:text-white leading-tight tabular-nums mt-0.5">
                    {evt.day}
                  </span>
                </button>

                {/* Event Details */}
                <div className="flex-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => onOpenEvents(evt.id)}
                    className="block text-left text-[13px] font-bold text-slate-900 dark:text-white hover:text-[#633BF5] dark:hover:text-[#A5B4FC] leading-snug line-clamp-2 transition-colors cursor-pointer"
                  >
                    {evt.title}
                  </button>

                  <div className="flex items-center justify-between gap-2 mt-1.5">
                    <span className="inline-flex items-center gap-1 text-[11.5px] text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                      <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{evt.time}</span>
                    </span>

                    <button
                      type="button"
                      onClick={() => toggleRsvp(evt.id)}
                      className={`min-h-[32px] px-3.5 py-1.5 rounded-full text-[12.5px] font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all active:scale-[0.97] cursor-pointer ${
                        isGoing
                          ? 'bg-[#EFF3F8] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#334155] dark:text-slate-200'
                          : 'bg-gradient-to-r from-[#7348F8] to-[#5B35F2] hover:brightness-105 text-white font-semibold shadow-[0_4px_12px_rgba(99,59,245,0.26)]'
                      }`}
                    >
                      {isGoing && (
                        <Check
                          className="w-3.5 h-3.5 text-[#334155] dark:text-slate-200 shrink-0"
                          strokeWidth={2.5}
                        />
                      )}
                      <span>{isGoing ? 'Attending' : 'Attend'}</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2 mt-2">
                    <div className="flex items-center -space-x-1.5 shrink-0">
                      {attendees.map((person) => (
                        <button
                          key={person.id}
                          type="button"
                          onClick={() => onOpenUserProfile(person.id)}
                          title={person.name}
                          className="w-5 h-5 rounded-full ring-2 ring-white dark:ring-slate-900 overflow-hidden bg-slate-200 dark:bg-slate-700 hover:z-10 cursor-pointer"
                        >
                          {person.avatar ? (
                            <img
                              src={person.avatar}
                              alt={person.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="w-full h-full flex items-center justify-center text-[9px] font-bold text-slate-700 dark:text-slate-200">
                              {person.name.charAt(0)}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                    <span className="text-[11.5px] text-slate-500 dark:text-slate-400 tabular-nums truncate">
                      +{attendingCount} attending
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Card 3: White Home Card — clean borderless items inside with no inner layouts/boxes */}
      <section className="w-full p-4 rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-[0_6px_24px_rgba(15,23,42,0.04)] dark:shadow-none">
        <button
          type="button"
          onClick={() => onOpenHome('matchmaker')}
          className="group w-full flex items-center gap-3 pb-3 text-left cursor-pointer"
        >
          <Home
            className="w-5 h-5 text-slate-500 dark:text-slate-400 shrink-0 transition-transform group-hover:scale-105"
            strokeWidth={2.2}
          />
          <div className="min-w-0">
            <div className="text-[14px] font-bold tracking-tight text-slate-900 dark:text-slate-100 group-hover:text-[#6B33FA] dark:group-hover:text-[#A5B4FC] truncate leading-tight transition-colors">
              Home
            </div>
            <div className="text-[11.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
              Personalize Matches
            </div>
          </div>
        </button>

        <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
          <button
            type="button"
            onClick={() => onOpenHome('history')}
            className="group w-full py-2.5 px-1 flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-2.5 min-w-0">
              <History className="w-4 h-4 text-slate-600 dark:text-slate-300 group-hover:text-[#6B33FA] dark:group-hover:text-[#A5B4FC] shrink-0 transition-colors" />
              <span className="text-[13px] font-semibold text-slate-800 dark:text-slate-100 group-hover:text-[#6B33FA] dark:group-hover:text-[#A5B4FC] truncate transition-colors">
                History
              </span>
            </span>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#6B33FA] dark:group-hover:text-[#A5B4FC] group-hover:translate-x-0.5 transition-all shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onOpenHome('starter')}
            className="group w-full py-2.5 px-1 flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-2.5 min-w-0">
              <BookOpen className="w-4 h-4 text-slate-600 dark:text-slate-300 group-hover:text-[#6B33FA] dark:group-hover:text-[#A5B4FC] shrink-0 transition-colors" />
              <span className="text-[13px] font-semibold text-slate-800 dark:text-slate-100 group-hover:text-[#6B33FA] dark:group-hover:text-[#A5B4FC] truncate transition-colors">
                Starter Guide
              </span>
            </span>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#6B33FA] dark:group-hover:text-[#A5B4FC] group-hover:translate-x-0.5 transition-all shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onOpenHome('all')}
            className="group w-full py-2.5 px-1 flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-2.5 min-w-0">
              <Compass className="w-4 h-4 text-slate-600 dark:text-slate-300 group-hover:text-[#6B33FA] dark:group-hover:text-[#A5B4FC] shrink-0 transition-colors" />
              <span className="text-[13px] font-semibold text-slate-800 dark:text-slate-100 group-hover:text-[#6B33FA] dark:group-hover:text-[#A5B4FC] truncate transition-colors">
                Discover Hub
              </span>
            </span>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#6B33FA] dark:group-hover:text-[#A5B4FC] group-hover:translate-x-0.5 transition-all shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onOpenHome('all')}
            className="group w-full pt-3 pb-0.5 flex items-center justify-center gap-1.5 text-[12.5px] font-semibold text-slate-600 dark:text-slate-300 hover:text-[#6B33FA] dark:hover:text-[#A5B4FC] transition-colors cursor-pointer"
          >
            <span>View all</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </section>
    </aside>
  );
}

