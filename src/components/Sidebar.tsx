import {
  Calendar,
  Compass,
  X,
} from 'lucide-react';
import type { NavSection, Nest, UserProfile } from '../types/cronium';
import { CroniumLogo } from './CroniumLogo';
import { ProfileSummaryCard } from './ProfileSummaryCard';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  nests: Nest[];
  activeNestId: string;
  onSelectNest: (nestId: string) => void;
  onOpenEvents: () => void;
  onOpenRustMatcher: () => void;
  onManageAccount?: () => void;
  user: UserProfile;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activeSection,
  onSelectSection,
  nests,
  activeNestId,
  onSelectNest,
  onOpenEvents,
  onOpenRustMatcher,
  onManageAccount,
  user,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const joinedNests = nests.filter((n) => n.joined);

  const handleNavClick = (section: NavSection) => {
    onSelectSection(section);
    onCloseMobile();
  };

  const handleNestJump = (nestId: string) => {
    onSelectNest(nestId);
    onSelectSection('nests');
    onCloseMobile();
  };

  const sidebarContent = (isMobileDrawer: boolean) => (
    <div className={isMobileDrawer ? 'space-y-4 p-4' : 'space-y-4'}>
      {/* Mobile Drawer Top Header */}
      {isMobileDrawer && (
        <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => handleNavClick('nests')}
            className="flex items-center gap-2 cursor-pointer"
          >
            <CroniumLogo size={28} />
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

      {/* Card 1: Profile Banner & Stats Card */}
      <ProfileSummaryCard
        user={user}
        nests={nests}
        onNavigate={handleNavClick}
        onManageAccount={() => {
          onManageAccount?.();
          onCloseMobile();
        }}
      />

      {/* Card 2: Your Nests + Community Events & AI Matchmaker */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs p-4 space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="text-[13px] font-bold text-slate-900 dark:text-white">Your Nests</h2>
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="text-xs font-semibold text-[#5B43F6] dark:text-[#818CF8] hover:underline cursor-pointer"
          >
            Discover more
          </button>
        </div>

        <div className="space-y-2">
          {joinedNests.map((nest) => {
            const isSelected = activeSection === 'nests' && activeNestId === nest.id;
            return (
              <button
                key={nest.id}
                type="button"
                onClick={() => handleNestJump(nest.id)}
                className={`w-full flex items-center gap-2.5 p-1.5 -mx-1.5 rounded-xl text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-indigo-50 dark:bg-indigo-950/60'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/70'
                }`}
              >
                <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-900 shrink-0 ring-1 ring-slate-200 dark:ring-slate-700">
                  {nest.coverImage ? (
                    <img
                      src={nest.coverImage}
                      alt={nest.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div
                      className="w-full h-full flex items-center justify-center text-white text-[10px] font-bold"
                      style={{ backgroundColor: nest.accentHex }}
                    >
                      {nest.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[12.5px] font-semibold text-slate-800 dark:text-slate-100 truncate leading-tight">
                    {nest.name}
                  </div>
                  <div className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                    {nest.activeMembers} online
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1">
          <button
            type="button"
            onClick={() => {
              onOpenEvents();
              onCloseMobile();
            }}
            className="w-full flex items-center gap-2.5 px-1.5 py-2 -mx-1.5 rounded-xl text-[12.5px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
          >
            <Calendar className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
            <span>Community Events</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onOpenRustMatcher();
              onCloseMobile();
            }}
            className="w-full flex items-center gap-2.5 px-1.5 py-2 -mx-1.5 rounded-xl text-[12.5px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
          >
            <Compass className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
            <span>AI Matchmaker</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Left Context Rail */}
      <aside className="hidden lg:block w-[272px] shrink-0 sticky top-20 self-start">
        {sidebarContent(false)}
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
          className={`relative w-[290px] max-w-[85vw] h-full bg-[#F5F8FF] dark:bg-slate-950 overflow-y-auto transition-transform duration-200 ease-out ${
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {sidebarContent(true)}
        </aside>
      </div>
    </>
  );
}
