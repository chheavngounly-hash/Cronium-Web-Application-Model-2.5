import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bell,
  Bot,
  Check,
  Layers,
  MailCheck,
  MailOpen,
  MessageSquare,
  Sprout,
  Trash2,
} from 'lucide-react';
import type { NotificationItem } from '../types/cronium';
import { Avatar } from './Avatar';

interface NotificationsViewProps {
  notifications: NotificationItem[];
  searchQuery: string;
  onMarkAllRead: () => void;
  onToggleRead: (id: string) => void;
  onDismiss: (id: string) => void;
  onNavigateNotification: (item: NotificationItem) => void;
  onOpenUserProfile?: (profileIdOrName: string) => void;
}

const CATEGORY_LABELS: Record<NotificationItem['category'], string> = {
  nest: 'Nest',
  seed: 'Seed',
  rust: 'Rust AI',
  mention: 'Mention',
};

function CategoryIcon({ category }: { category: NotificationItem['category'] }) {
  switch (category) {
    case 'rust':
      return <Bot className="w-3.5 h-3.5 text-[#4F39F6] dark:text-[#818CF8]" />;
    case 'nest':
      return <Layers className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />;
    case 'seed':
      return <Sprout className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />;
    default:
      return <MessageSquare className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />;
  }
}

export function NotificationsView({
  notifications,
  searchQuery,
  onMarkAllRead,
  onToggleRead,
  onDismiss,
  onNavigateNotification,
  onOpenUserProfile,
}: NotificationsViewProps) {
  const [filter, setFilter] = useState<'all' | 'unread' | 'nest' | 'seed' | 'rust'>('all');

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notifications.filter((item) => {
      if (filter === 'unread' && item.read) return false;
      if (filter === 'nest' && item.category !== 'nest' && item.category !== 'mention')
        return false;
      if (filter === 'seed' && item.category !== 'seed') return false;
      if (filter === 'rust' && item.category !== 'rust') return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.body.toLowerCase().includes(q) ||
        item.actorName.toLowerCase().includes(q)
      );
    });
  }, [notifications, filter, searchQuery]);

  return (
    <div className="view-enter w-full space-y-5">
      {/* Header Row matching Screenshot */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
            Notifications
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Mentions across Nests, Seed reactions, and proactive matches from Rust.
          </p>
        </div>

        <button
          type="button"
          onClick={onMarkAllRead}
          disabled={unreadCount === 0}
          className="h-9 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-45 text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap self-start sm:self-auto shadow-2xs transition-colors cursor-pointer"
        >
          <Check className="w-3.5 h-3.5" />
          <span>Mark all read</span>
        </button>
      </div>

      {/* Segmented Filter Pill Bar */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800/80 w-fit max-w-full overflow-x-auto">
        {([
          { id: 'all', label: 'All' },
          { id: 'unread', label: 'Unread' },
          { id: 'nest', label: 'Nests' },
          { id: 'seed', label: 'Seeds' },
          { id: 'rust', label: 'Rust AI' },
        ] as const).map((tab) => {
          const isActive = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
                isActive
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span>{tab.label}</span>
              {tab.id === 'unread' && unreadCount > 0 && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#4F39F6] dark:bg-[#818CF8]" />
              )}
            </button>
          );
        })}
      </div>

      {/* Unified Notifications Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800/80 shadow-xs overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <Bell className="w-6 h-6 text-slate-400 mx-auto" />
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              You’re all caught up
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              New Nest replies, Seed mentions, and Rust updates will appear here.
            </p>
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.id}
              className={`px-5 py-4 flex items-start gap-3.5 transition-colors ${
                item.read
                  ? 'bg-white dark:bg-slate-900 hover:bg-slate-50/70 dark:hover:bg-slate-800/40'
                  : 'bg-[#F8FAFF] dark:bg-indigo-950/20 hover:bg-[#F2F6FF] dark:hover:bg-indigo-950/30'
              }`}
            >
              {/* Left Circular Avatar or Soft Indigo Rust AI Tile */}
              <div className="shrink-0 mt-0.5">
                {item.category === 'rust' ? (
                  <div className="w-10 h-10 rounded-xl bg-indigo-50/90 dark:bg-indigo-950 border border-indigo-200/70 dark:border-indigo-800 flex items-center justify-center">
                    <Bot className="w-[18px] h-[18px] text-[#4F39F6] dark:text-[#818CF8]" />
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => onOpenUserProfile?.(item.actorName)}
                    aria-label={`View ${item.actorName}'s profile`}
                    title={`View ${item.actorName}'s profile`}
                    className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F39F6] cursor-pointer"
                  >
                    <Avatar
                      name={item.actorName}
                      src={item.actorAvatar}
                      size="md"
                      shape="circle"
                      className="w-10 h-10"
                    />
                  </button>
                )}
              </div>

              {/* Center Content */}
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                      <CategoryIcon category={item.category} />
                      <span>{CATEGORY_LABELS[item.category]}</span>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{item.timestamp}</span>
                    {!item.read && (
                      <span
                        title="Unread"
                        className="w-1.5 h-1.5 rounded-full bg-[#4F39F6] dark:bg-[#818CF8]"
                      />
                    )}
                  </div>

                  {/* Compact Top-Right Action Icons (Read/Unread + Delete) */}
                  <div className="flex items-center gap-1 shrink-0 -mt-0.5">
                    <button
                      type="button"
                      onClick={() => onToggleRead(item.id)}
                      aria-label={item.read ? 'Mark as unread' : 'Mark as read'}
                      title={item.read ? 'Mark as unread' : 'Mark as read'}
                      className="w-8 h-8 rounded-lg text-slate-400 hover:text-[#4F39F6] dark:hover:text-[#818CF8] hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      {item.read ? (
                        <MailOpen className="w-4 h-4" />
                      ) : (
                        <MailCheck className="w-4 h-4" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDismiss(item.id)}
                      aria-label="Dismiss notification"
                      title="Dismiss notification"
                      className="w-8 h-8 rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50/80 dark:hover:bg-red-950/40 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <h3 className="text-[14.5px] font-bold text-slate-900 dark:text-white mt-0.5 leading-snug">
                  {item.title}
                </h3>
                <p className="text-[13px] text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                  {item.body}
                </p>

                <div className="mt-2.5">
                  <button
                    type="button"
                    onClick={() => onNavigateNotification(item)}
                    className="text-xs font-semibold text-[#4F39F6] dark:text-[#818CF8] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Open in workspace</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
