import { CheckCircle2 } from 'lucide-react';
import type { NavSection, Nest, UserProfile } from '../types/cronium';
import { Avatar } from './Avatar';

interface ProfileSummaryCardProps {
  user: UserProfile;
  nests: Nest[];
  onNavigate?: (section: NavSection) => void;
  onOpenUserProfile?: (profileIdOrName: string) => void;
}

export function ProfileSummaryCard({
  user,
  nests,
  onNavigate,
  onOpenUserProfile,
}: ProfileSummaryCardProps) {
  const joinedNestsCount = nests.filter((n) => n.joined).length;
  const totalSeedsLimit = user.seedsMinutesLimit + user.bonusSeedsMinutes;
  const seedsLimitLabel =
    totalSeedsLimit >= 60 && totalSeedsLimit % 60 === 0
      ? `${totalSeedsLimit / 60}h`
      : `${totalSeedsLimit}m`;

  const handleOpenProfile = () => {
    if (onOpenUserProfile) {
      onOpenUserProfile(user.id);
    } else {
      onNavigate?.('profile');
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden">
      <div className="h-[76px] w-full bg-gradient-to-r from-[#5B43F6] via-[#7336F5] to-[#1EA1F2]" />

      <div className="px-4 pb-4">
        <button
          type="button"
          onClick={handleOpenProfile}
          title="View your profile"
          className="block -mt-8 mb-2.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B43F6] cursor-pointer"
        >
          <Avatar
            name={user.name}
            src={user.avatar}
            size="lg"
            shape="circle"
            className="w-14 h-14 ring-[3px] ring-white dark:ring-slate-900 shadow-xs"
          />
        </button>

        <button
          type="button"
          onClick={handleOpenProfile}
          className="w-full text-left group cursor-pointer focus-visible:outline-none"
        >
          <div className="flex items-center gap-1.5">
            <span className="text-[15px] font-extrabold text-slate-900 dark:text-white group-hover:text-[#5B43F6] dark:group-hover:text-[#818CF8] transition-colors truncate">
              {user.name}
            </span>
            <CheckCircle2 className="w-4 h-4 text-[#5B43F6] dark:text-[#818CF8] shrink-0" />
          </div>
          <p className="text-[12px] font-medium text-slate-700 dark:text-slate-300 mt-1 leading-snug">
            {user.role}
          </p>
          <p className="text-[11.5px] text-slate-400 dark:text-slate-500 mt-0.5 truncate">
            {user.organization}
          </p>
        </button>

        <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800 space-y-2.5 text-xs">
          <button
            type="button"
            onClick={() => onNavigate?.('nests')}
            className="w-full flex items-center justify-between text-left hover:opacity-85 transition-opacity cursor-pointer"
          >
            <span className="text-slate-600 dark:text-slate-400">Joined Nests</span>
            <span className="font-bold text-slate-900 dark:text-white tabular-nums">
              {joinedNestsCount}
            </span>
          </button>

          <button
            type="button"
            onClick={handleOpenProfile}
            className="w-full flex items-center justify-between text-left hover:opacity-85 transition-opacity cursor-pointer"
          >
            <span className="text-slate-600 dark:text-slate-400">Connections</span>
            <span className="font-bold text-slate-900 dark:text-white tabular-nums">
              {user.connectionsCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate?.('seeds')}
            className="w-full flex items-center justify-between text-left hover:opacity-85 transition-opacity cursor-pointer"
          >
            <span className="text-slate-600 dark:text-slate-400">Seeds allowance</span>
            <span className="font-bold text-[#5B43F6] dark:text-[#818CF8] tabular-nums">
              {user.seedsMinutesUsed}m / {seedsLimitLabel}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
