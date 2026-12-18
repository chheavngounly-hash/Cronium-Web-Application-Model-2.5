import {
  Bell,
  Bot,
  Home,
  Layers,
  Menu,
  Moon,
  Plus,
  Search,
  Sprout,
  Sun,
  X,
} from 'lucide-react';
import type { NavSection, UserProfile } from '../types/cronium';
import { Avatar } from './Avatar';
import { CroniumLogo } from './CroniumLogo';

interface TopNavbarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  unreadNotificationsCount: number;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  user: UserProfile;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenMobileDrawer: () => void;
  onOpenCreateNest: () => void;
}

const FEATURE_TABS: Array<{
  id: Exclude<NavSection, 'profile'>;
  label: string;
  icon: typeof Layers;
}> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'nests', label: 'Nests', icon: Layers },
  { id: 'seeds', label: 'Seeds', icon: Sprout },
  { id: 'rust', label: 'Rust AI', icon: Bot },
  { id: 'notifications', label: 'Notifications', icon: Bell },
];

export function TopNavbar({
  activeSection,
  onSelectSection,
  unreadNotificationsCount,
  searchQuery,
  onSearchChange,
  user,
  darkMode,
  onToggleDarkMode,
  onOpenMobileDrawer,
  onOpenCreateNest,
}: TopNavbarProps) {
  const isProfileActive = activeSection === 'profile';

  return (
    <header className="sticky top-0 z-40 h-16 w-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors duration-200">
      <div className="h-full max-w-[1260px] mx-auto px-4 sm:px-6 flex items-center justify-between lg:grid lg:grid-cols-[1fr_auto_1fr] gap-3 sm:gap-4">
        {/* Left Zone: Cronium wordmark flush with left edge of sidebar, logo to its left, balanced Search Bar */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 lg:justify-self-start lg:-ml-3 xl:-ml-[24px] min-[1340px]:-ml-[40px]">
          <button
            type="button"
            onClick={onOpenMobileDrawer}
            aria-label="Open sidebar"
            className="lg:hidden w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => onSelectSection('home')}
            className="flex items-center gap-2 text-left rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F39F6] cursor-pointer shrink-0"
          >
            <CroniumLogo size={32} />
            <span className="hidden sm:inline text-[18px] font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
              Cronium
            </span>
          </button>

          <div className="relative hidden md:block w-48 lg:w-52 xl:w-56">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search Nests, people, or topics..."
              className="w-full h-10 pl-10 pr-8 rounded-full bg-[#F2F3F7] dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6338F6]/20 focus:border-[#6338F6] transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Center Zone: Stacked Feature Icons Centered in the Middle of the Main Interface */}
        <nav
          aria-label="Primary features"
          className="h-full flex items-stretch justify-center gap-2 sm:gap-4 lg:gap-6 overflow-x-auto lg:justify-self-center"
        >
          {FEATURE_TABS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            const showUnread = item.id === 'notifications' && unreadNotificationsCount > 0;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                className={`relative px-2.5 sm:px-3 h-full flex flex-col items-center justify-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#4F39F6] ${
                  active
                    ? 'text-[#4F39F6] dark:text-[#7C86FF]'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span className="relative inline-flex items-center justify-center">
                  <Icon className="w-[22px] h-[22px]" strokeWidth={active ? 2.2 : 1.85} />
                  {showUnread && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#4F39F6] text-white font-mono tabular-nums text-[10px] font-bold flex items-center justify-center leading-none">
                      {unreadNotificationsCount}
                    </span>
                  )}
                </span>
                <span className="text-[11.5px] font-semibold leading-tight hidden sm:inline">
                  {item.label}
                </span>
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-1 bottom-0 h-[2.5px] rounded-t-full bg-[#4F39F6] dark:bg-[#7C86FF]"
                  />
                )}
              </button>
            );
          })}

          {/* Profile / "Me" Tab */}
          <button
            type="button"
            onClick={() => onSelectSection('profile')}
            className={`relative px-2.5 sm:px-3 h-full flex flex-col items-center justify-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#4F39F6] ${
              isProfileActive
                ? 'text-[#4F39F6] dark:text-[#7C86FF]'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <div
              className={`rounded-full p-[1px] ${
                isProfileActive ? 'ring-2 ring-[#4F39F6] dark:ring-[#7C86FF]' : ''
              }`}
            >
              <Avatar name={user.name} src={user.avatar} size="xs" shape="circle" className="w-6 h-6" />
            </div>
            <span className="text-[11.5px] font-semibold leading-tight hidden sm:inline">
              Me
            </span>
            {isProfileActive && (
              <span
                aria-hidden="true"
                className="absolute inset-x-1 bottom-0 h-[2.5px] rounded-t-full bg-[#4F39F6] dark:bg-[#7C86FF]"
              />
            )}
          </button>
        </nav>

        {/* Right Zone: Soft Circular Toggle + Vibrant Rounded-Full Primary Pill */}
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
