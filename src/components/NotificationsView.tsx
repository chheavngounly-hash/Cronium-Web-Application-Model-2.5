import { useMemo, useState } from 'react';
import {
  Bell,
  Bot,
  Check,
  Layers,
  Mail,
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

function CategoryIcon({
  category,
  size = 'sm',
}: {
  category: NotificationItem['category'];
  size?: 'xs' | 'sm';
}) {
  const cls = size === 'xs' ? 'w-2.5 h-2.5' : 'w-3.5 h-3.5';
  switch (category) {
    case 'rust':
      return <Bot className={`${cls} text-[#633BF5] dark:text-[#A5B4FC]`} />;
    case 'nest':
      return <Layers className={`${cls} text-teal-600 dark:text-teal-400`} />;
    case 'seed':
      return <Sprout className={`${cls} text-emerald-600 dark:text-emerald-400`} />;
    default:
      return <MessageSquare className={`${cls} text-slate-600 dark:text-slate-300`} />;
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
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notifications.filter((item) => {
      if (filter === 'unread' && item.read) return false;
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-[26px] font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
              Notifications
            </h1>
          </div>
          <p className="text-[13.5px] text-slate-500 dark:text-slate-400 mt-1">
            Mentions across Nests, Seed reactions, and proactive matches from Rust.
          </p>
        </div>

        <button
          type="button"
          onClick={onMarkAllRead}
          disabled={unreadCount === 0}
          className="h-9.5 px-4 rounded-xl border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-45 text-[12.5px] font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap self-start sm:self-auto shadow-2xs transition-colors cursor-pointer"
        >
          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>Mark all as read</span>
        </button>
      </div>

      {/* 2-Item Segmented Filter Bar (All & Unread only) */}
      <div
        role="tablist"
        aria-label="Filter notifications"
        className="grid grid-cols-2 w-full max-w-[232px] p-1 rounded-xl bg-slate-100/90 dark:bg-slate-900 border border-slate-200/85 dark:border-slate-800 shadow-2xs"
      >
        {(
          [
            { id: 'all', label: 'All' },
            { id: 'unread', label: 'Unread' },
          ] as const
        ).map((tab) => {
          const isActive = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setFilter(tab.id)}
              className={`h-8.5 px-5 rounded-lg text-[13px] transition-all whitespace-nowrap cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                isActive
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 font-semibold hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span>{tab.label}</span>
              {tab.id === 'unread' && unreadCount > 0 && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#6C4DFF] dark:bg-[#A5B4FC]" />
              )}
            </button>
          );
        })}
      </div>

      {/* Unified Notifications Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/85 dark:border-slate-800 rounded-[22px] divide-y divide-slate-100 dark:divide-slate-800/80 shadow-[0_6px_24px_rgba(15,23,42,0.03)] overflow-hidden">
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
              role="button"
              tabIndex={0}
              onClick={() => onNavigateNotification(item)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onNavigateNotification(item);
                }
              }}
              className="px-4 sm:px-5 py-4.5 flex items-start gap-3 bg-white dark:bg-slate-900 hover:bg-slate-100/90 dark:hover:bg-slate-800/75 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#633BF5]"
            >
              {/* Subtle Left Unread Dot */}
              <div className="w-2 pt-4 flex items-center justify-center shrink-0">
                {!item.read && (
                  <span
                    title="Unread"
                    className="w-2 h-2 rounded-full bg-[#6C4DFF] dark:bg-[#A5B4FC]"
                  />
                )}
              </div>

              {/* Left Circular Avatar + Corner Category Badge or Purple Rust Orb */}
              <div className="shrink-0 mt-0.5">
                {item.category === 'rust' ? (
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#8B6DFF] to-[#6C4DFF] shadow-[0_4px_12px_rgba(108,77,255,0.28)] flex items-center justify-center text-white">
                    <Bot className="w-5 h-5" />
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenUserProfile?.(item.actorName);
                    }}
                    aria-label={`View ${item.actorName}'s profile`}
                    title={`View ${item.actorName}'s profile`}
                    className="relative block rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#633BF5] cursor-pointer"
                  >
                    <Avatar
                      name={item.actorName}
                      src={item.actorAvatar}
                      size="md"
                      shape="circle"
                      className="w-11 h-11"
                    />
                    <span className="absolute -bottom-0.5 -right-0.5 w-4.5 h-4.5 rounded-full bg-white dark:bg-slate-900 ring-1 ring-slate-200/90 dark:ring-slate-700 shadow-2xs flex items-center justify-center">
                      <CategoryIcon category={item.category} size="xs" />
                    </span>
                  </button>
                )}
              </div>

              {/* Center Content */}
              <div className="min-w-0 flex-1 pl-0.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 text-[12px] text-slate-500 dark:text-slate-400 flex-wrap">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                      <CategoryIcon category={item.category} size="sm" />
                      <span>{CATEGORY_LABELS[item.category]}</span>
                    </span>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                      ·
                    </span>
                    <span className="tabular-nums">{item.timestamp}</span>
                    {!item.read && (
                      <span
                        aria-hidden="true"
                        className="w-1.5 h-1.5 rounded-full bg-[#6C4DFF] dark:bg-[#A5B4FC]"
                      />
                    )}
                  </div>

                  {/* Top-Right Outline Action Icons (Read/Unread + Trash) */}
                  <div className="flex items-center gap-1 shrink-0 -mt-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleRead(item.id);
                      }}
                      aria-label={item.read ? 'Mark as unread' : 'Mark as read'}
                      title={item.read ? 'Mark as unread' : 'Mark as read'}
                      className="w-8 h-8 rounded-lg text-slate-400 hover:text-[#633BF5] dark:hover:text-[#A5B4FC] hover:bg-slate-200/75 dark:hover:bg-slate-700/80 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      {item.read ? (
                        <MailOpen className="w-4 h-4" />
                      ) : (
                        <Mail className="w-4 h-4" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDismiss(item.id);
                      }}
                      aria-label="Dismiss notification"
                      title="Dismiss notification"
                      className="w-8 h-8 rounded-lg text-slate-400 hover:text-rose-500 dark:hover:text-rose-400 hover:bg-rose-50/80 dark:hover:bg-rose-950/40 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <h3 className="text-[15px] font-bold text-slate-900 dark:text-white mt-1.5 leading-snug">
                  {item.title}
                </h3>
                <p className="text-[13px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  {item.body}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
