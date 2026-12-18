import { useMemo, useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp, Users } from 'lucide-react';
import { CURRENT_USER, PEER_PROFILES } from '../data/croniumData';
import type { Nest, UserProfile } from '../types/cronium';
import { Avatar } from './Avatar';

interface MutualFriendsCardProps {
  /** The profile whose mutual friends are being displayed (defaults to current user). */
  profile: UserProfile;
  /** Whether the user is viewing their own profile. */
  isOwnProfile?: boolean;
  /** All available Nests to compute shared community overlap. */
  nests: Nest[];
  /** Optional active Nest ID (when inside Nests, prioritizes mutuals active in this Nest). */
  activeNestId?: string;
  /** Optional active DM peer ID (when inside a DM, shows mutuals shared with that peer). */
  activePeerId?: string | null;
  /** Optional list of skills to display as a compact Core Expertise footer (used on Profile). */
  skills?: string[];
  /** Handler when clicking a mutual friend row to open their profile. */
  onOpenUserProfile: (profileIdOrName: string) => void;
}

interface MutualFriendEntry {
  id: string;
  name: string;
  role: string;
  avatar: string;
  status: 'online' | 'away';
  mutualCount: number;
  sharedNestName: string;
  isActiveNestMember: boolean;
}

function deterministicHash(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i += 1) {
    h = (h * 31 + input.charCodeAt(i)) % 997;
  }
  return h;
}

const INITIAL_VISIBLE_MUTUALS = 3;

export function MutualFriendsCard({
  profile,
  isOwnProfile = true,
  nests,
  activeNestId,
  activePeerId,
  skills,
  onOpenUserProfile,
}: MutualFriendsCardProps) {
  const [expanded, setExpanded] = useState(false);

  const activeNest = useMemo(
    () => (activeNestId ? nests.find((n) => n.id === activeNestId) : undefined),
    [nests, activeNestId]
  );

  const activePeer = useMemo(
    () => (activePeerId ? PEER_PROFILES[activePeerId] : undefined),
    [activePeerId]
  );

  const mutualFriends = useMemo<MutualFriendEntry[]>(() => {
    const allPeople: UserProfile[] = [CURRENT_USER, ...Object.values(PEER_PROFILES)];

    // Map each person ID -> list of Nest names they belong to
    const memberNestsMap = new Map<string, string[]>();
    for (const nest of nests) {
      for (const m of nest.members) {
        const list = memberNestsMap.get(m.id) ?? [];
        if (!list.includes(nest.name)) list.push(nest.name);
        memberNestsMap.set(m.id, list);
      }
    }

    const focusId = activePeer?.id ?? profile.id;
    const focusNests = new Set(memberNestsMap.get(focusId) ?? []);
    const activeNestMemberIds = new Set(activeNest?.members.map((m) => m.id) ?? []);

    const excludedIds = new Set<string>([profile.id, CURRENT_USER.id]);
    if (activePeer) excludedIds.add(activePeer.id);

    const candidates = allPeople.filter((person) => !excludedIds.has(person.id));

    const entries: MutualFriendEntry[] = candidates.map((person) => {
      const personNests = memberNestsMap.get(person.id) ?? [];
      const sharedNests = personNests.filter((n) => focusNests.has(n));
      const inActiveNest = activeNestMemberIds.has(person.id);
      const seedHash = deterministicHash(`${focusId}:${person.id}`);

      // Closest mutuals share active Nest + multiple Nests; common connected friends have fewer shared connections
      let baseMutuals = 1 + (seedHash % 5);
      if (sharedNests.length >= 2) baseMutuals += 8;
      else if (sharedNests.length === 1) baseMutuals += 4;
      if (inActiveNest) baseMutuals += 5;
      if (person.status === 'online') baseMutuals += 1;

      const sharedNestName =
        (inActiveNest && activeNest?.name) ||
        sharedNests[0] ||
        personNests[0] ||
        'Cronium Network';

      return {
        id: person.id,
        name: person.name,
        role: person.role,
        avatar: person.avatar,
        status: person.status,
        mutualCount: baseMutuals,
        sharedNestName,
        isActiveNestMember: inActiveNest,
      };
    });

    // Sort from strongest mutual friends at top down to common connected friends
    entries.sort((a, b) => {
      if (b.mutualCount !== a.mutualCount) return b.mutualCount - a.mutualCount;
      return a.name.localeCompare(b.name);
    });

    return entries;
  }, [profile.id, nests, activeNest, activePeer]);

  const isPrivate = !isOwnProfile && profile.hideCommunitiesOnProfile;
  const topMutuals = mutualFriends.slice(0, INITIAL_VISIBLE_MUTUALS);
  const commonConnectedFriends = mutualFriends.slice(INITIAL_VISIBLE_MUTUALS);
  const hasMore = commonConnectedFriends.length > 0;

  const headingLabel = activePeer
    ? `Mutual Friends with ${activePeer.name.split(' ')[0]}`
    : 'Mutual Friends';

  return (
    <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
      <div className="p-4 sm:p-5 space-y-3.5">
        {/* Card Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="text-[14px] font-bold text-slate-900 dark:text-white inline-flex items-center gap-2">
              <Users className="w-4 h-4 text-[#5B43F6] dark:text-[#818CF8] shrink-0" />
              <span className="truncate">{headingLabel}</span>
            </span>
            <p className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-0.5">
              {activeNest && !activePeer
                ? `Top mutuals in ${activeNest.name} & common connections`
                : 'Closest mutuals & common connected friends'}
            </p>
          </div>
          <span className="font-mono tabular-nums text-xs font-semibold text-slate-400 shrink-0">
            {mutualFriends.length}
          </span>
        </div>

        {isPrivate ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Mutual friends are kept private on this profile.
          </p>
        ) : mutualFriends.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            No mutual connections found yet.
          </p>
        ) : (
          <div className="space-y-2">
            {/* Top Mutual Friends (Always visible at the top) */}
            <div className="space-y-1.5">
              {topMutuals.map((friend) => (
                <button
                  key={friend.id}
                  type="button"
                  onClick={() => onOpenUserProfile(friend.id)}
                  className="w-full p-2 rounded-xl bg-[#FAFBFD] dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 hover:border-[#4F39F6] flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer group"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="relative shrink-0">
                      <Avatar
                        name={friend.name}
                        src={friend.avatar}
                        size="sm"
                        shape="circle"
                        className="w-9 h-9"
                      />
                      <span
                        className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ring-2 ring-white dark:ring-slate-950 ${
                          friend.status === 'online' ? 'bg-emerald-500' : 'bg-slate-400'
                        }`}
                      />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[12.5px] font-bold text-slate-900 dark:text-white group-hover:text-[#4F39F6] dark:group-hover:text-[#818CF8] truncate transition-colors">
                        {friend.name}
                      </span>
                      <span className="block text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        <span className="font-semibold text-[#5B43F6] dark:text-[#818CF8] tabular-nums">
                          {friend.mutualCount} mutuals
                        </span>{' '}
                        · {friend.sharedNestName}
                      </span>
                    </span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#4F39F6] dark:group-hover:text-[#818CF8] shrink-0 transition-colors" />
                </button>
              ))}
            </div>

            {/* Expanded Common Connected Friends Section */}
            {expanded && hasMore && (
              <div className="pt-2.5 space-y-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between px-0.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Common Connected Friends
                  </span>
                  <span className="font-mono tabular-nums text-[11px] text-slate-400">
                    {commonConnectedFriends.length}
                  </span>
                </div>

                <div className="space-y-1.5 max-h-[300px] overflow-y-auto pr-0.5">
                  {commonConnectedFriends.map((friend) => (
                    <button
                      key={friend.id}
                      type="button"
                      onClick={() => onOpenUserProfile(friend.id)}
                      className="w-full p-2 rounded-xl bg-white dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 hover:border-[#4F39F6] flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer group"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span className="relative shrink-0">
                          <Avatar
                            name={friend.name}
                            src={friend.avatar}
                            size="sm"
                            shape="circle"
                            className="w-8 h-8"
                          />
                          <span
                            className={`absolute bottom-0 right-0 w-2 h-2 rounded-full ring-2 ring-white dark:ring-slate-950 ${
                              friend.status === 'online' ? 'bg-emerald-500' : 'bg-slate-400'
                            }`}
                          />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-xs font-bold text-slate-900 dark:text-white group-hover:text-[#4F39F6] dark:group-hover:text-[#818CF8] truncate transition-colors">
                            {friend.name}
                          </span>
                          <span className="block text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {friend.mutualCount === 1
                              ? '1 common friend'
                              : `${friend.mutualCount} common friends`}{' '}
                            · {friend.role}
                          </span>
                        </span>
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#4F39F6] shrink-0 transition-colors" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Optional Core Expertise Footer (preserved on Profile view) */}
        {skills && skills.length > 0 && (
          <div className="pt-3.5 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <div className="text-xs font-bold text-slate-900 dark:text-white">
              Core Expertise
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-300 flex flex-wrap items-center gap-x-2 gap-y-1 leading-relaxed">
              {skills.map((skill, idx) => (
                <span key={skill} className="inline-flex items-center gap-2">
                  <span>{skill}</span>
                  {idx < skills.length - 1 && (
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                      ·
                    </span>
                  )}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Full-Width "View more" / "Show less" Bar below Mutual Friends */}
      {!isPrivate && hasMore && (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="w-full py-3 px-4 border-t border-slate-100 dark:border-slate-800 bg-[#FAFBFD]/70 dark:bg-slate-950/40 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-xs font-semibold text-[#5B43F6] dark:text-[#818CF8] hover:text-[#432DD7] dark:hover:text-indigo-300 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <span>
            {expanded
              ? 'Show fewer mutuals'
              : `View more · ${commonConnectedFriends.length} common connected friends`}
          </span>
          {expanded ? (
            <ChevronUp className="w-3.5 h-3.5 shrink-0" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 shrink-0" />
          )}
        </button>
      )}
    </section>
  );
}
