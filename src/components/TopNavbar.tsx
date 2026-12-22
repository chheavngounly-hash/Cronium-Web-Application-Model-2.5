import {
  Bell,
  Bot,
  Layers,
  Menu,
  Moon,
  Plus,
  Search,
  Settings,
  Sparkles,
  Sprout,
  Sun,
  X,
} from 'lucide-react';
import type { NavSection, UserProfile } from '../types/cronium';
import { Avatar } from './Avatar';
import { CroniumLogo } from './CroniumLogo';

export type TopNavSectionId = Exclude<NavSection, 'home'>;

const FIXED_TOP_NAV_ORDER: TopNavSectionId[] = [
  'nests',
  'seeds',
  'rust',
  'notifications',
  'profile',
];

interface TopNavbarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  unreadNotificationsCount: number;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  user: UserProfile;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenSettings: () => void;
  onOpenMobileDrawer: () => void;
  onOpenCreateNest: () => void;
  onOpenPeopleSearch: (prefill?: string) => void;
}

const FEATURE_TAB_META: Record<
  Exclude<TopNavSectionId, 'profile'>,
  { label: string; icon: typeof Layers }
> = {
  nests: { label: 'Nests', icon: Layers },
  seeds: { label: 'Seeds', icon: Sprout },
  rust: { label: 'Rust AI', icon: Bot },
  notifications: { label: 'Notifications', icon: Bell },
};

export function TopNavbar({
  activeSection,
  onSelectSection,
  unreadNotificationsCount,
  searchQuery,
  onSearchChange,
  user,
  darkMode,
  onToggleDarkMode,
  onOpenSettings,
  onOpenMobileDrawer,
  onOpenCreateNest,
  onOpenPeopleSearch,
}: TopNavbarProps) {
  const orderedTabs = FIXED_TOP_NAV_ORDER;

  return (
    <header className="sticky top-0 z-40 h-16 w-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors duration-200">
      <div className="relative h-full max-w-[1536px] mx-auto px-4 sm:px-6 flex items-center justify-between gap-3 sm:gap-4">
        {/* Left Zone: Logo positioned further left from Search Bar */}
        <div className="flex items-center gap-3 md:gap-0 min-w-0 shrink-0">
          <button
            type="button"
            onClick={onOpenMobileDrawer}
            aria-label="Open sidebar"
            className="lg:hidden w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center md:w-[144px] md:-ml-2 shrink-0">
            <button
              type="button"
              onClick={() => onSelectSection('nests')}
              className="flex items-center gap-2 text-left rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F39F6] cursor-pointer shrink-0"
            >
              <CroniumLogo size={32} />
              <span className="hidden sm:inline text-[18px] font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
                Cronium
              </span>
            </button>
          </div>

          <div className="relative hidden md:flex items-center w-52 lg:w-[236px] xl:w-[268px] 2xl:w-[296px]">
            <Search className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search Nests, people, or topics..."
              className={`w-full h-10 pl-10 rounded-full bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700/80 shadow-[0_1px_4px_rgba(15,23,42,0.03)] text-[12.5px] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6338F6]/20 focus:border-[#6338F6] transition-all ${
                searchQuery ? 'pr-16' : 'pr-11'
              }`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-10 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenPeopleSearch(searchQuery)}
              aria-label="Open AI People Finder"
              title="AI People Finder"
              className="p-1 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 flex items-center justify-center absolute right-2.5 top-1/2 -translate-y-1/2 transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Center Zone: Fixed-Order Primary Feature Tabs (Centered Over Nests Second Layout) */}
        <nav
          aria-label="Primary features"
          className="h-full flex items-stretch justify-center gap-2 sm:gap-4 lg:gap-5 xl:gap-6 overflow-x-auto xl:absolute xl:inset-y-0 xl:left-[calc(50%+16px)] xl:-translate-x-1/2"
        >
          {orderedTabs.map((tabId) => {
            const active = activeSection === tabId;

            if (tabId === 'profile') {
              return (
                <button
                  key={tabId}
                  type="button"
                  onClick={() => onSelectSection('profile')}
                  className={`relative px-2.5 sm:px-3 h-full flex flex-col items-center justify-center transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#4F39F6] ${
                    active
                      ? 'text-[#4F39F6] dark:text-[#7C86FF]'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span className="relative flex flex-col items-center gap-0.5 pb-1.5">
                    <div
                      className={`relative rounded-full p-[1px] ${
                        active ? 'ring-2 ring-[#4F39F6] dark:ring-[#7C86FF]' : ''
                      }`}
                    >
                      <Avatar
                        name={user.name}
                        src={user.avatar}
                        size="xs"
                        shape="circle"
                        className="w-6 h-6"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900"
                      />
                    </div>
                    <span className="text-[11.5px] font-semibold leading-tight hidden sm:inline">
                      Me
                    </span>
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute -inset-x-1 bottom-0 h-[2.5px] rounded-full bg-[#4F39F6] dark:bg-[#7C86FF]"
                      />
                    )}
                  </span>
                </button>
              );
            }

            const meta = FEATURE_TAB_META[tabId];
            const Icon = meta.icon;
            const showUnread = tabId === 'notifications' && unreadNotificationsCount > 0;

            return (
              <button
                key={tabId}
                type="button"
                onClick={() => onSelectSection(tabId)}
                className={`relative px-2.5 sm:px-3 h-full flex flex-col items-center justify-center transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#4F39F6] ${
                  active
                    ? 'text-[#4F39F6] dark:text-[#7C86FF]'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span className="relative flex flex-col items-center gap-0.5 pb-1.5">
                  <span className="relative inline-flex items-center justify-center">
                    <Icon className="w-[22px] h-[22px]" strokeWidth={active ? 2.2 : 1.85} />
                    {showUnread && (
                      <span className="absolute -top-1.5 -right-2.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#4F39F6] text-white font-mono tabular-nums text-[10px] font-bold flex items-center justify-center leading-none">
                        {unreadNotificationsCount}
                      </span>
                    )}
                  </span>
                  <span className="text-[11.5px] font-semibold leading-tight hidden sm:inline">
                    {meta.label}
                  </span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute -inset-x-1 bottom-0 h-[2.5px] rounded-full bg-[#4F39F6] dark:bg-[#7C86FF]"
                    />
                  )}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Right Zone: Bright/Dark Toggle + Settings Icon + Vibrant Rounded-Full Primary Pill */}
        <div className="flex items-center gap-2.5 shrink-0 lg:justify-self-end">
          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
            title={darkMode ? 'Light theme' : 'Dark theme'}
            className="w-10 h-10 rounded-full bg-[#F2F3F7] hover:bg-slate-200/80 dark:bg-slate-800/90 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-700 flex items-center justify-center text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white transition-colors cursor-pointer shrink-0"
          >
            {darkMode ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open Settings"
            title="Settings"
            className="w-10 h-10 rounded-full bg-[#F2F3F7] hover:bg-slate-200/80 dark:bg-slate-800/90 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-700 flex items-center justify-center text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <Settings className="w-[18px] h-[18px]" />
          </button>

          <button
            type="button"
            onClick={onOpenCreateNest}
            className="h-10 px-4 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#5B3CF5] hover:brightness-105 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-[0_6px_16px_rgba(91,60,245,0.28)] transition-all active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">New Nest</span>
          </button>
        </div>
      </div>
    </header>
  );
}
