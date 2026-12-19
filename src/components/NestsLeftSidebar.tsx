import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  MessageSquare,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import type { DirectMessageThread, NavSection, Nest } from '../types/cronium';
import { Avatar } from './Avatar';

interface NestsLeftSidebarProps {
  activeSection: NavSection;
  nests: Nest[];
  activeNestId: string;
  directMessages: DirectMessageThread[];
  activeDmId: string | null;
  eventsViewOpen: boolean;
  searchQuery: string;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectNest: (nestId: string) => void;
  onSelectDm: (dmId: string) => void;
  onToggleEvents: () => void;
  onToggleJoinNest: (nestId: string) => void;
  onOpenCreateNest: () => void;
  onOpenRustMatcher: () => void;
  onOpenPeopleSearch?: (prefill?: string) => void;
  onOpenUserProfile?: (profileIdOrName: string) => void;
}

export function NestsLeftSidebar({
  activeSection,
  nests,
  activeNestId,
  directMessages,
  activeDmId,
  eventsViewOpen,
  searchQuery,
  mobileOpen,
  onCloseMobile,
  onSelectNest,
  onSelectDm,
  onToggleEvents,
  onToggleJoinNest,
  onOpenCreateNest,
  onOpenRustMatcher,
  onOpenPeopleSearch,
  onOpenUserProfile,
}: NestsLeftSidebarProps) {
  const [directorySearch, setDirectorySearch] = useState('');
  const [showDiscover, setShowDiscover] = useState(false);

  const combinedQuery = (directorySearch || searchQuery).trim().toLowerCase();

  const filteredNests = useMemo(() => {
    if (!combinedQuery) return nests;
    return nests.filter(
      (n) =>
        n.name.toLowerCase().includes(combinedQuery) ||
        n.category.toLowerCase().includes(combinedQuery) ||
        n.tags.some((t) => t.toLowerCase().includes(combinedQuery)) ||
        n.members.some((m) => m.name.toLowerCase().includes(combinedQuery))
    );
  }, [nests, combinedQuery]);

  const joinedNests = filteredNests.filter((n) => n.joined);
  const discoverNests = filteredNests.filter((n) => !n.joined);

  const filteredDms = useMemo(() => {
    if (!combinedQuery) return directMessages;
    return directMessages.filter(
      (dm) =>
        dm.peerName.toLowerCase().includes(combinedQuery) ||
        dm.peerRole.toLowerCase().includes(combinedQuery) ||
        dm.messages.some((m) => m.content.toLowerCase().includes(combinedQuery))
    );
  }, [directMessages, combinedQuery]);

  const isInNests = activeSection === 'nests';

  const handlePickNest = (nestId: string) => {
    onSelectNest(nestId);
    onCloseMobile();
  };

  const handlePickDm = (dmId: string) => {
    onSelectDm(dmId);
    onCloseMobile();
  };

  const handlePickEvents = () => {
    onToggleEvents();
    onCloseMobile();
  };

  const sidebarCard = (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 sm:p-5 shadow-xs space-y-5">
      {/* Top Action Row: White Events Pill (turns purple when active) & Create a Nest Pill */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={handlePickEvents}
          className={`h-10 px-3 rounded-full text-[13px] font-bold inline-flex items-center justify-center gap-2 border transition-all cursor-pointer ${
            isInNests && eventsViewOpen
              ? 'bg-gradient-to-r from-[#6D3DF7] to-[#5B3CF5] border-transparent text-white shadow-[0_6px_16px_rgba(91,60,245,0.28)]'
              : 'bg-white hover:bg-[#FAF9FF] dark:bg-slate-900 dark:hover:bg-slate-800 border-slate-200/90 dark:border-slate-700 hover:border-[#6338F6]/50 text-slate-800 dark:text-white shadow-[0_2px_8px_rgba(15,23,42,0.03)]'
          }`}
        >
          <Calendar
            className={`w-4 h-4 shrink-0 ${
              isInNests && eventsViewOpen
                ? 'text-white'
                : 'text-[#5B43F6] dark:text-[#A5B4FC]'
            }`}
          />
          <span className="truncate">Events</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onOpenCreateNest();
            onCloseMobile();
          }}
          className="h-10 px-3 rounded-full border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-[#6338F6]/50 hover:bg-[#FAF9FF] dark:hover:bg-slate-800 shadow-[0_2px_8px_rgba(15,23,42,0.03)] text-[12.5px] font-semibold text-slate-800 dark:text-white inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#5B43F6] dark:text-[#A5B4FC] shrink-0" />
          <span className="truncate">Create a Nest</span>
        </button>
      </div>

      {/* Rounded White Search Pill + Soft Lavender AI Star Icon Button */}
      <div className="relative flex items-center">
        <Search className="w-4 h-4 text-slate-400 dark:text-slate-400 absolute left-3.5 pointer-events-none" />
        <input
          type="text"
          value={directorySearch}
          onChange={(e) => setDirectorySearch(e.target.value)}
          placeholder="Search Nests, people, or topics..."
          className="w-full h-11 pl-10 pr-12 rounded-full bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700/80 shadow-[0_1px_4px_rgba(15,23,42,0.03)] text-xs sm:text-[13px] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#5B43F6]/20 focus:border-[#5B43F6] transition-all"
        />
        <button
          type="button"
          onClick={() => {
            if (onOpenPeopleSearch) {
              onOpenPeopleSearch(directorySearch);
            } else {
              onOpenRustMatcher();
            }
            onCloseMobile();
          }}
          title="AI People Finder"
          aria-label="Open AI People Finder"
          className="w-8 h-8 rounded-full flex items-center justify-center absolute right-1.5 bg-[#EFEAFF] hover:bg-[#E4DCFF] dark:bg-indigo-950/80 dark:hover:bg-indigo-900 text-[#633BF5] dark:text-[#A5B4FC] transition-colors cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* YOUR NESTS SECTION */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-0.5">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#5B43F6] dark:text-[#818CF8]" />
            <h2 className="text-[14px] font-bold text-slate-900 dark:text-white">
              Your Nests
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              onOpenRustMatcher();
              onCloseMobile();
            }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#5B43F6] dark:text-[#818CF8] hover:underline whitespace-nowrap cursor-pointer"
          >
            <span>Discover more</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-2.5">
          {joinedNests.map((nest) => {
            const selected =
              isInNests && !activeDmId && !eventsViewOpen && nest.id === activeNestId;
            return (
              <button
                key={nest.id}
                type="button"
                onClick={() => handlePickNest(nest.id)}
                className={`w-full text-left p-3 rounded-2xl border transition-all cursor-pointer ${
                  selected
                    ? 'bg-[#F7F8FF] dark:bg-indigo-950/35 border-[#5B43F6]/50 ring-1 ring-[#5B43F6]/20'
                    : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl overflow-hidden bg-slate-900 shrink-0 border border-slate-200/60 dark:border-slate-700">
                    {nest.coverImage ? (
                      <img
                        src={nest.coverImage}
                        alt={nest.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div
                        className="w-full h-full flex items-center justify-center text-white text-xs font-bold"
                        style={{ backgroundColor: nest.accentHex }}
                      >
                        {nest.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="text-[13.5px] font-bold text-slate-900 dark:text-white truncate">
                      {nest.name}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                      <span className="font-mono tabular-nums">
                        {nest.activeMembers} active members
                      </span>
                    </div>
                  </div>

                  <ChevronRight
                    className={`w-4 h-4 shrink-0 ${
                      selected ? 'text-[#5B43F6] dark:text-[#818CF8]' : 'text-[#5B43F6]/70'
                    }`}
                  />
                </div>

                {nest.tags.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                    {nest.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-0.5 rounded-full bg-[#F1F4FA] dark:bg-slate-800 text-[11px] font-medium text-slate-600 dark:text-slate-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </button>
            );
          })}

          {showDiscover && discoverNests.length > 0 && (
            <div className="pt-2 space-y-2.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-1">
                Discover Curated Nests
              </div>
              {discoverNests.map((nest) => {
                const selected =
                  isInNests && !activeDmId && !eventsViewOpen && nest.id === activeNestId;
                return (
                  <div
                    key={nest.id}
                    onClick={() => handlePickNest(nest.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && handlePickNest(nest.id)}
                    className={`w-full text-left p-3 rounded-2xl border transition-all cursor-pointer ${
                      selected
                        ? 'bg-[#F7F8FF] dark:bg-indigo-950/35 border-[#5B43F6]/50 ring-1 ring-[#5B43F6]/20'
                        : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl overflow-hidden bg-slate-900 shrink-0 border border-slate-200/60 dark:border-slate-700">
                        {nest.coverImage ? (
                          <img
                            src={nest.coverImage}
                            alt={nest.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div
                            className="w-full h-full flex items-center justify-center text-white text-xs font-bold"
                            style={{ backgroundColor: nest.accentHex }}
                          >
                            {nest.name.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="text-[13.5px] font-bold text-slate-900 dark:text-white truncate">
                          {nest.name}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                          <span className="font-mono tabular-nums">
                            {nest.activeMembers} active members
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleJoinNest(nest.id);
                        }}
                        className="h-7 px-3 rounded-full bg-[#5B43F6] hover:bg-[#4A32E5] text-white text-[11px] font-semibold shrink-0 cursor-pointer"
                      >
                        Join
                      </button>

                      <ChevronRight
                        className={`w-4 h-4 shrink-0 ${
                          selected ? 'text-[#5B43F6] dark:text-[#818CF8]' : 'text-[#5B43F6]/70'
                        }`}
                      />
                    </div>

                    {nest.tags.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                        {nest.tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="px-2.5 py-0.5 rounded-full bg-[#F1F4FA] dark:bg-slate-800 text-[11px] font-medium text-slate-600 dark:text-slate-300"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Bottom "See more" bar matching attached screenshot */}
          <button
            type="button"
            onClick={() => setShowDiscover((s) => !s)}
            aria-expanded={showDiscover}
            className="w-full py-2.5 px-4 rounded-2xl border border-slate-200/85 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50/90 dark:hover:bg-slate-800/50 text-[12.5px] font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>{showDiscover ? 'Show less' : 'See more'}</span>
            {showDiscover ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* DIRECT MESSAGES SECTION */}
      <div className="space-y-3 pt-1">
        <div className="flex items-center gap-2 px-0.5">
          <MessageSquare className="w-4 h-4 text-[#5B43F6] dark:text-[#818CF8]" />
          <h2 className="text-[14px] font-bold text-slate-900 dark:text-white">
            Direct Messages
          </h2>
        </div>

        <div className="space-y-2.5">
          {filteredDms.map((dm) => {
            const lastMsg = dm.messages[dm.messages.length - 1];
            const isSelected = isInNests && activeDmId === dm.id && !eventsViewOpen;
            return (
              <button
                key={dm.id}
                type="button"
                onClick={() => handlePickDm(dm.id)}
                className={`w-full text-left p-3 rounded-2xl border flex items-center gap-3 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#F7F8FF] dark:bg-indigo-950/35 border-[#5B43F6]/50 ring-1 ring-[#5B43F6]/20'
                    : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenUserProfile?.(dm.peerId);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      e.stopPropagation();
                      onOpenUserProfile?.(dm.peerId);
                    }
                  }}
                  title={`View ${dm.peerName}'s profile`}
                  aria-label={`View ${dm.peerName}'s profile`}
                  className="relative shrink-0 rounded-full hover:ring-2 hover:ring-[#5B43F6] transition-all cursor-pointer"
                >
                  <Avatar
                    name={dm.peerName}
                    src={dm.peerAvatar}
                    size="md"
                    shape="circle"
                    className="w-10 h-10"
                  />
                  <span
                    className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ring-2 ring-white dark:ring-slate-900 ${
                      dm.peerStatus === 'online' ? 'bg-emerald-500' : 'bg-slate-400'
                    }`}
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2">
                    <span className="text-[13.5px] font-bold text-slate-900 dark:text-white truncate">
                      {dm.peerName}
                    </span>
                    <span className="text-[11px] font-mono tabular-nums text-slate-400 shrink-0">
                      {dm.lastTimestamp}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {lastMsg?.content ?? 'Start a conversation...'}
                  </p>
                </div>

                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Left Rail */}
      <aside className="hidden lg:block w-[336px] xl:w-[356px] shrink-0 sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pr-0.5">
        {sidebarCard}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
          />
          <div className="relative z-10 w-[330px] max-w-[90vw] h-full bg-[#F5F8FF] dark:bg-slate-950 p-3 overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between px-1 pb-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Your Nests & Messages
              </span>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close sidebar"
                className="w-8 h-8 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {sidebarCard}
          </div>
        </div>
      )}
    </>
  );
}
