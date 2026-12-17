import {
  ChevronLeft,
  ChevronRight,
  Plus,
  X,
} from 'lucide-react';
import type { NavSection, Nest, UserProfile } from '../types/cronium';
import { Avatar } from './Avatar';
import { CroniumLogo } from './CroniumLogo';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  nests: Nest[];
  activeNestId: string;
  onSelectNest: (nestId: string) => void;
  onOpenCreateNest: () => void;
  user: UserProfile;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activeSection,
  onSelectSection,
  nests,
  activeNestId,
  onSelectNest,
  onOpenCreateNest,
  user,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const joinedNests = nests.filter((n) => n.joined);
  const totalNestLimit = user.nestsLimit + user.bonusNestSlots;
  const totalSeedsLimit = user.seedsMinutesLimit + user.bonusSeedsMinutes;

  const handleNavClick = (section: NavSection) => {
    onSelectSection(section);
    onCloseMobile();
  };

  const handleNestJump = (nestId: string) => {
    onSelectNest(nestId);
    onSelectSection('nests');
    onCloseMobile();
  };

  const sidebarBody = (isMobileDrawer: boolean) => {
    const isCompact = !isMobileDrawer && collapsed;
    const isProfileActive = activeSection === 'profile';

    return (
      <div
        className={`flex flex-col bg-white dark:bg-slate-900 transition-colors duration-200 ${
          isMobileDrawer
            ? 'h-full border-r border-slate-200 dark:border-slate-800'
            : 'rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden max-h-[calc(100vh-6rem)]'
        }`}
      >
        {/* Mobile Drawer Top Header */}
        {isMobileDrawer && (
          <div className="h-14 px-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 shrink-0">
            <button
              type="button"
              onClick={() => handleNavClick('nests')}
              className="flex items-center gap-2 cursor-pointer"
            >
              <CroniumLogo size={26} />
              <span className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
                Cronium
              </span>
            </button>
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close sidebar"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* LinkedIn-style Mini Profile Header + Collapse Control */}
        <div
          className={`border-b border-slate-200 dark:border-slate-800 shrink-0 ${
            isCompact ? 'p-3 flex flex-col items-center gap-2.5' : 'p-4 space-y-3.5'
          }`}
        >
          <div className={`flex items-start ${isCompact ? 'justify-center' : 'justify-between gap-2'}`}>
            <button
              type="button"
              onClick={() => handleNavClick('profile')}
              title="Open Executive Profile"
              className={`flex items-center gap-3 min-w-0 text-left rounded-xl p-1 -m-1 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F39F6] ${
                isProfileActive
                  ? 'bg-indigo-50/80 dark:bg-indigo-950/50'
                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
              }`}
            >
              <Avatar name={user.name} src={user.avatar} size="md" shape="circle" />
              {!isCompact && (
                <div className="min-w-0">
                  <div className="text-[13.5px] font-bold text-slate-900 dark:text-white truncate">
                    {user.name}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {user.role}
                  </div>
                </div>
              )}
            </button>

            {!isMobileDrawer && !isCompact && (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
                className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-900 hover:bg-slate-100 dark:hover:text-white dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )}
          </div>

          {!isCompact && (
            <button
              type="button"
              onClick={() => handleNavClick('profile')}
              className="w-full pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-2 text-left cursor-pointer group"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400 group-hover:text-slate-800 dark:group-hover:text-slate-200 transition-colors">
                  Profile impressions
                </span>
                <span className="font-mono tabular-nums font-bold text-[#4F39F6] dark:text-[#7C86FF]">
                  {user.impressionsCount.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400 group-hover:text-slate-800 dark:group-hover:text-slate-200 transition-colors">
                  Connections
                </span>
                <span className="font-mono tabular-nums font-semibold text-slate-800 dark:text-slate-200">
                  {user.connectionsCount.toLocaleString()}
                </span>
              </div>
            </button>
          )}

          {!isMobileDrawer && isCompact && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="w-9 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-900 hover:bg-slate-100 dark:hover:text-white dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Joined Nests Quick Switcher */}
        <div className="flex-1 overflow-y-auto px-3 py-3.5">
          {!isCompact && (
            <div className="flex items-center justify-between px-2 mb-2.5">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Your Nests ({joinedNests.length}/{totalNestLimit})
              </span>
              <button
                type="button"
                onClick={() => {
                  onOpenCreateNest();
                  onCloseMobile();
                }}
                aria-label="Create new Nest"
                title="Create new Nest"
                className="w-6 h-6 rounded-md flex items-center justify-center text-slate-500 hover:text-[#4F39F6] hover:bg-indigo-50 dark:text-slate-400 dark:hover:text-indigo-300 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="space-y-1.5">
            {joinedNests.map((nest) => {
              const unread = nest.channels.reduce((sum, ch) => sum + ch.unreadCount, 0);
              const isSelected = activeSection === 'nests' && activeNestId === nest.id;

              return (
                <button
                  key={nest.id}
                  type="button"
                  onClick={() => handleNestJump(nest.id)}
                  title={nest.name}
                  className={`w-full flex items-center rounded-xl transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F39F6] ${
                    isCompact ? 'justify-center h-11 px-0' : 'justify-between gap-2.5 px-2.5 py-2'
                  } ${
                    isSelected
                      ? 'bg-indigo-50 dark:bg-indigo-950/60 text-[#4F39F6] dark:text-indigo-300 font-semibold'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-7 h-7 rounded-lg text-[11px] font-bold text-white flex items-center justify-center shrink-0"
                      style={{ backgroundColor: nest.accentHex }}
                    >
                      {nest.name
                        .split(' ')
                        .slice(0, 2)
                        .map((w) => w[0])
                        .join('')}
                    </span>
                    {!isCompact && (
                      <span className="text-[13.5px] truncate text-left">{nest.name}</span>
                    )}
                  </span>
                  {!isCompact && unread > 0 && (
                    <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                      {unread}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Seeds Cycle Meter */}
        {!isCompact && (
          <div className="p-3.5 border-t border-slate-200 dark:border-slate-800 shrink-0">
            <button
              type="button"
              onClick={() => handleNavClick('seeds')}
              className="w-full text-left px-3 py-2.5 rounded-xl bg-[#F5F8FF] dark:bg-slate-950/80 border border-slate-200/80 dark:border-slate-800 hover:border-[#4F39F6]/40 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-600 dark:text-slate-300">Seeds cycle</span>
                <span className="font-mono tabular-nums text-slate-900 dark:text-white font-semibold">
                  {user.seedsMinutesUsed}m / {totalSeedsLimit}m
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#4F39F6] transition-all duration-300"
                  style={{
                    width: `${Math.min(100, Math.round((user.seedsMinutesUsed / totalSeedsLimit) * 100))}%`,
                  }}
                />
              </div>
              <div className="mt-2 text-[11.5px] text-slate-500 dark:text-slate-400 capitalize">
                Cronium {user.tier} · {user.handle}
              </div>
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {/* Desktop Centered Left Context Rail */}
      <aside
        className={`hidden lg:block shrink-0 sticky top-20 self-start transition-[width] duration-200 ease-out ${
          collapsed ? 'w-[76px]' : 'w-[280px]'
        }`}
      >
        {sidebarBody(false)}
      </aside>

      {/* Mobile Drawer Overlay */}
      <div
        className={`fixed inset-0 z-50 lg:hidden transition-opacity duration-200 ${
          mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!mobileOpen}
      >
        <div
          className="absolute inset-0 bg-slate-950/50 backdrop-blur-[2px]"
          onClick={onCloseMobile}
        />
        <aside
          className={`relative w-[290px] max-w-[85vw] h-full transition-transform duration-200 ease-out ${
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {sidebarBody(true)}
        </aside>
      </div>
    </>
  );
}
