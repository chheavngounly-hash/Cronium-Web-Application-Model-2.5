import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  GitBranch,
  Hash,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import type { Nest, UserProfile } from '../types/cronium';
import { AiPeoplePromptPanel } from './AiPeoplePromptPanel';
import { Avatar } from './Avatar';

interface CreateSubNestModalProps {
  open: boolean;
  parentNest: Nest;
  currentUser: UserProfile;
  followedAuthorIds: string[];
  onToggleFollow: (authorId: string, authorName: string) => void;
  onMessagePeer: (peerId: string) => void;
  onOpenUserProfile: (profileIdOrName: string) => void;
  onClose: () => void;
  onCreate: (
    parentNest: Nest,
    subName: string,
    memberIds: string[],
    options?: { description?: string; channelIds?: string[] }
  ) => void;
}

export function CreateSubNestModal({
  open,
  parentNest,
  currentUser,
  followedAuthorIds,
  onToggleFollow,
  onMessagePeer,
  onOpenUserProfile,
  onClose,
  onCreate,
}: CreateSubNestModalProps) {
  const [name, setName] = useState(`${parentNest.name} Copy`);
  const [about, setAbout] = useState(parentNest.description);
  const [filterMoreOpen, setFilterMoreOpen] = useState(false);
  const [onlyOnlineMembers, setOnlyOnlineMembers] = useState(false);
  const [onlyVerifiedMembers, setOnlyVerifiedMembers] = useState(false);
  const [selectedChannelIds, setSelectedChannelIds] = useState<string[]>(() =>
    parentNest.channels.map((c) => c.id)
  );
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>(() =>
    parentNest.members.map((m) => m.id)
  );
  const [memberSearch, setMemberSearch] = useState('');
  const [aiPromptMode, setAiPromptMode] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(`${parentNest.name} Copy`);
    setAbout(parentNest.description);
    setFilterMoreOpen(false);
    setOnlyOnlineMembers(false);
    setOnlyVerifiedMembers(false);
    setSelectedChannelIds(parentNest.channels.map((c) => c.id));
    setSelectedMemberIds(parentNest.members.map((m) => m.id));
    setMemberSearch('');
    setAiPromptMode(false);
  }, [open, parentNest]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const filteredMembers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    return parentNest.members.filter((m) => {
      if (onlyOnlineMembers && !m.active) return false;
      if (onlyVerifiedMembers && !m.verified) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q) ||
        m.organization.toLowerCase().includes(q) ||
        m.location.toLowerCase().includes(q) ||
        m.skills.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [parentNest.members, memberSearch, onlyOnlineMembers, onlyVerifiedMembers]);

  if (!open) return null;

  const toggleChannel = (channelId: string) => {
    setSelectedChannelIds((prev) =>
      prev.includes(channelId) ? prev.filter((id) => id !== channelId) : [...prev, channelId]
    );
  };

  const toggleMember = (memberId: string) => {
    setSelectedMemberIds((prev) =>
      prev.includes(memberId) ? prev.filter((id) => id !== memberId) : [...prev, memberId]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim() || `${parentNest.name} Copy`;
    onCreate(parentNest, trimmedName, selectedMemberIds, {
      description: about.trim() || parentNest.description,
      channelIds: selectedChannelIds,
    });
    onClose();
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Create Sub-Nest"
      className="fixed inset-0 z-50 flex items-start justify-center pt-6 sm:pt-10 px-3 pb-6 bg-slate-950/55 backdrop-blur-[2px] overflow-y-auto"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[460px] max-h-[calc(100vh-3.5rem)] flex flex-col bg-white dark:bg-slate-900 border border-slate-200/85 dark:border-slate-800 rounded-[28px] shadow-[0_24px_64px_rgba(15,23,42,0.22)] overflow-hidden view-enter"
      >
        {/* Top Sticky Header */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0 bg-white dark:bg-slate-900">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back"
              className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <h2 className="text-[18px] font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
                Create Sub-Nest
              </h2>
              <p className="text-[12.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                From {parentNest.name}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Create Sub-Nest"
            className="w-9 h-9 rounded-full bg-[#F4F6FA] hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {/* New Nest Name */}
          <div className="space-y-1.5">
            <label
              htmlFor="subnest-name-input"
              className="block text-[13px] font-bold text-slate-900 dark:text-white"
            >
              New Nest Name
            </label>
            <input
              id="subnest-name-input"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={`${parentNest.name} Copy`}
              className="w-full h-12 px-4 rounded-2xl bg-[#F7F9FC] dark:bg-slate-950 border border-slate-200/85 dark:border-slate-800 text-[14px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#6B33FA] focus:ring-2 focus:ring-[#6B33FA]/15 transition-all"
            />
          </div>

          {/* About (Optional) */}
          <div className="space-y-1.5">
            <label
              htmlFor="subnest-about-input"
              className="block text-[13px] font-bold text-slate-900 dark:text-white"
            >
              About{' '}
              <span className="font-medium text-slate-400 dark:text-slate-500">(Optional)</span>
            </label>
            <textarea
              id="subnest-about-input"
              rows={3}
              value={about}
              onChange={(e) => setAbout(e.target.value)}
              placeholder="Describe the focus and goals for this sub-nest..."
              className="w-full px-4 py-3 rounded-2xl bg-[#F7F9FC] dark:bg-slate-950 border border-slate-200/85 dark:border-slate-800 text-[13.5px] leading-relaxed text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#6B33FA] focus:ring-2 focus:ring-[#6B33FA]/15 resize-none transition-all"
            />
          </div>

          {/* Filter More Collapsible Pill */}
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => setFilterMoreOpen((o) => !o)}
              className="h-9 px-4 rounded-full bg-[#F1F5F9] hover:bg-[#E2E8F0] dark:bg-slate-800 dark:hover:bg-slate-700 text-[12.5px] font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>Filter more</span>
              {filterMoreOpen ? (
                <ChevronUp className="w-3.5 h-3.5 text-slate-500" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
              )}
            </button>

            {filterMoreOpen && (
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => setOnlyOnlineMembers((v) => !v)}
                  className={`h-8 px-3.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    onlyOnlineMembers
                      ? 'bg-[#6B33FA] text-white'
                      : 'bg-[#F4F6FA] dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70'
                  }`}
                >
                  Online members only
                </button>
                <button
                  type="button"
                  onClick={() => setOnlyVerifiedMembers((v) => !v)}
                  className={`h-8 px-3.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    onlyVerifiedMembers
                      ? 'bg-[#6B33FA] text-white'
                      : 'bg-[#F4F6FA] dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70'
                  }`}
                >
                  Verified members only
                </button>
              </div>
            )}
          </div>

          {/* Sections to Clone */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Hash className="w-4 h-4 text-[#6B33FA] dark:text-[#A5B4FC]" />
                <span className="text-[13.5px] font-bold text-slate-900 dark:text-white">
                  Sections to Clone
                </span>
                <span className="text-[13px] font-bold text-[#6B33FA] dark:text-[#A5B4FC] tabular-nums">
                  ({selectedChannelIds.length}/{parentNest.channels.length})
                </span>
              </div>

              <button
                type="button"
                onClick={() =>
                  setSelectedChannelIds(
                    selectedChannelIds.length > 0 ? [] : parentNest.channels.map((c) => c.id)
                  )
                }
                className="text-[12.5px] font-bold text-[#6B33FA] dark:text-[#A5B4FC] hover:underline cursor-pointer"
              >
                {selectedChannelIds.length > 0 ? 'Clear all' : 'Select all'}
              </button>
            </div>

            <div className="space-y-2.5">
              {parentNest.channels.map((channel) => {
                const checked = selectedChannelIds.includes(channel.id);
                return (
                  <button
                    key={channel.id}
                    type="button"
                    onClick={() => toggleChannel(channel.id)}
                    className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${
                      checked
                        ? 'border-[#C4B5FD] bg-[#FAF8FF] dark:border-[#6B33FA]/60 dark:bg-indigo-950/35'
                        : 'border-slate-200/85 bg-white dark:border-slate-800 dark:bg-slate-900 hover:border-slate-300'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-[14px] font-bold text-slate-900 dark:text-white truncate">
                        #{channel.name}
                      </div>
                      <div className="text-[12px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {channel.topic}
                      </div>
                    </div>

                    <span
                      className={`w-[22px] h-[22px] rounded-md flex items-center justify-center shrink-0 transition-colors ${
                        checked
                          ? 'bg-[#6B33FA] text-white'
                          : 'border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900'
                      }`}
                    >
                      {checked && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* People to Include */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#6B33FA] dark:text-[#A5B4FC]" />
                <span className="text-[13.5px] font-bold text-slate-900 dark:text-white">
                  People to Include
                </span>
                <span className="text-[13px] font-bold text-[#6B33FA] dark:text-[#A5B4FC] tabular-nums">
                  ({selectedMemberIds.length}/{parentNest.members.length})
                </span>
              </div>

              <button
                type="button"
                onClick={() =>
                  setSelectedMemberIds(
                    selectedMemberIds.length > 0 ? [] : parentNest.members.map((m) => m.id)
                  )
                }
                className="text-[12.5px] font-bold text-[#6B33FA] dark:text-[#A5B4FC] hover:underline cursor-pointer"
              >
                {selectedMemberIds.length > 0 ? 'Clear all' : 'Select all'}
              </button>
            </div>

            {aiPromptMode ? (
              <AiPeoplePromptPanel
                initialQuery={memberSearch}
                currentUser={currentUser}
                followedAuthorIds={followedAuthorIds}
                onToggleFollow={onToggleFollow}
                onMessagePeer={(peerId) => {
                  onClose();
                  onMessagePeer(peerId);
                }}
                onOpenUserProfile={(profileId) => {
                  onClose();
                  onOpenUserProfile(profileId);
                }}
                onBack={() => setAiPromptMode(false)}
                maxResults={6}
              />
            ) : (
              <>
                <div className="relative flex items-center">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                  <input
                    type="text"
                    value={memberSearch}
                    onChange={(e) => setMemberSearch(e.target.value)}
                    placeholder="Filter members by name, role, or company..."
                    className="w-full h-11 pl-10 pr-12 rounded-full bg-[#F7F9FC] dark:bg-slate-950 border border-slate-200/85 dark:border-slate-800 text-[13px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#6B33FA] focus:bg-white dark:focus:bg-slate-900 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setAiPromptMode(true)}
                    aria-label="Open AI people prompt"
                    title="Find people with AI prompt"
                    className="absolute right-1.5 w-8 h-8 rounded-xl bg-[#F2EEFF] hover:bg-[#E7E0FF] dark:bg-indigo-950/80 dark:hover:bg-indigo-900 text-[#6B33FA] dark:text-[#A5B4FC] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-2.5">
                  {filteredMembers.map((member) => {
                    const checked = selectedMemberIds.includes(member.id);
                    return (
                      <button
                        key={member.id}
                        type="button"
                        onClick={() => toggleMember(member.id)}
                        className={`w-full p-3 rounded-2xl border text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${
                          checked
                            ? 'border-[#C4B5FD] bg-[#FAF8FF] dark:border-[#6B33FA]/60 dark:bg-indigo-950/35'
                            : 'border-slate-200/85 bg-white dark:border-slate-800 dark:bg-slate-900 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <div className="relative shrink-0">
                            <Avatar
                              name={member.name}
                              src={member.avatar}
                              size="md"
                              shape="circle"
                              className="w-10 h-10"
                            />
                            <span
                              className={`absolute bottom-0 right-0 w-3 h-3 rounded-full ring-2 ring-white dark:ring-slate-900 ${
                                member.active ? 'bg-emerald-500' : 'bg-orange-400'
                              }`}
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-[14px] font-bold text-slate-900 dark:text-white truncate">
                              {member.name}
                            </div>
                            <div className="text-[12px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                              {member.role} · {member.organization}
                            </div>
                          </div>
                        </div>

                        <span
                          className={`w-[22px] h-[22px] rounded-md flex items-center justify-center shrink-0 transition-colors ${
                            checked
                              ? 'bg-[#6B33FA] text-white'
                              : 'border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900'
                          }`}
                        >
                          {checked && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Sticky Bottom Purple Action Footer */}
        <div className="px-5 py-4 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
          <button
            type="submit"
            className="w-full h-12 rounded-full bg-[#6B33FA] hover:bg-[#5A24E8] text-white text-[14px] font-bold shadow-[0_8px_22px_rgba(107,51,250,0.32)] inline-flex items-center justify-center gap-2 active:scale-[0.99] transition-all cursor-pointer"
          >
            <GitBranch className="w-4 h-4" />
            <span>Create Sub-Nest</span>
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
}
