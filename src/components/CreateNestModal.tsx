import { useMemo, useState } from 'react';
import { Check, Globe, Lock, MapPin, Sparkles, Users, X } from 'lucide-react';
import { PEER_PROFILES } from '../data/croniumData';
import { Avatar } from './Avatar';

interface CreateNestModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (payload: {
    name: string;
    category: string;
    description: string;
    tags: string[];
    starterChannel: string;
    accentHex: string;
    access: 'public' | 'private';
    autoInvitePeerIds: string[];
  }) => void;
}

const ACCENT_OPTIONS = [
  { label: 'Indigo', hex: '#4F39F6' },
  { label: 'Teal', hex: '#0F766E' },
  { label: 'Violet', hex: '#6D28D9' },
  { label: 'Sky', hex: '#0284C7' },
  { label: 'Emerald', hex: '#065F46' },
];

const QUICK_TOPIC_TAGS = [
  'Everyday AI',
  'Open Source',
  'Design & Craft',
  'Local Coffee',
  'Robotics',
  'Privacy & Safety',
  'Photography',
  'Clean Energy',
];

export function CreateNestModal({ open, onClose, onCreate }: CreateNestModalProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Community & Craft');
  const [description, setDescription] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [starterChannel, setStarterChannel] = useState('general');
  const [accentHex, setAccentHex] = useState('#4F39F6');
  const [access, setAccess] = useState<'public' | 'private'>('public');
  const [memberLocation, setMemberLocation] = useState('');
  const [autoInvite, setAutoInvite] = useState(true);
  const [selectedPeerIds, setSelectedPeerIds] = useState<string[]>([
    'u_chloe',
    'u_benoit',
    'u_elena',
  ]);
  const [isGenerating, setIsGenerating] = useState(false);

  const allPeers = useMemo(() => Object.values(PEER_PROFILES), []);

  const matchedPeers = useMemo(() => {
    const loc = memberLocation.trim().toLowerCase();
    const keywords = `${name} ${category} ${description} ${tagsInput}`
      .toLowerCase()
      .split(/[\s,]+/)
      .filter((w) => w.length > 2);

    return allPeers
      .filter((p) => {
        if (loc && !p.location.toLowerCase().includes(loc)) return false;
        if (keywords.length === 0) return true;
        const haystack = `${p.name} ${p.role} ${p.bio} ${p.skills.join(' ')}`.toLowerCase();
        return keywords.some((kw) => haystack.includes(kw));
      })
      .slice(0, 6);
  }, [allPeers, memberLocation, name, category, description, tagsInput]);

  if (!open) return null;

  const togglePeer = (id: string) => {
    setSelectedPeerIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const addQuickTag = (tag: string) => {
    const current = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    if (current.some((t) => t.toLowerCase() === tag.toLowerCase())) return;
    setTagsInput([...current, tag].join(', '));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !description.trim() || isGenerating) return;
    setIsGenerating(true);

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    window.setTimeout(() => {
      onCreate({
        name: name.trim(),
        category: category.trim() || 'Community',
        description: description.trim(),
        tags: tags.length > 0 ? tags : [category.trim() || 'Cronium'],
        starterChannel:
          starterChannel
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9-]/g, '-') || 'general',
        accentHex,
        access,
        autoInvitePeerIds: autoInvite ? selectedPeerIds : [],
      });
      setName('');
      setDescription('');
      setTagsInput('');
      setStarterChannel('general');
      setMemberLocation('');
      setIsGenerating(false);
      onClose();
    }, 320);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-nest-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl max-h-[90vh] flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xl view-enter"
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-2xl bg-indigo-50 dark:bg-indigo-950/80 text-[#5B43F6] dark:text-[#818CF8] flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </span>
            <div>
              <h2
                id="create-nest-title"
                className="text-base font-extrabold text-slate-900 dark:text-white"
              >
                Create a Curated Nest
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Launch a welcoming space with auto-matched peers and local channels.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto">
          <div className="space-y-1.5">
            <label
              htmlFor="nest-name"
              className="block text-xs font-bold text-slate-700 dark:text-slate-300"
            >
              Nest Name
            </label>
            <input
              id="nest-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Weekend Builders & Design Club"
              className="w-full h-10 px-3.5 rounded-xl bg-[#FAFBFD] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#4F39F6]/30 focus:border-[#4F39F6]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="nest-desc"
              className="block text-xs font-bold text-slate-700 dark:text-slate-300"
            >
              About this Nest
            </label>
            <textarea
              id="nest-desc"
              rows={2}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What will members share, build, or explore together?"
              className="w-full p-3 rounded-xl bg-[#FAFBFD] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#4F39F6] resize-none"
            />
          </div>

          {/* Access Settings (Public vs Private matching prototype) */}
          <div className="space-y-1.5">
            <span className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Access Settings
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setAccess('public')}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                  access === 'public'
                    ? 'border-[#5B43F6] bg-indigo-50/60 dark:bg-indigo-950/40'
                    : 'border-slate-200 dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-950/60 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                  <Globe className="w-3.5 h-3.5 text-[#5B43F6]" />
                  <span>Public</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  Open to all — anyone can discover and join.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setAccess('private')}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                  access === 'private'
                    ? 'border-[#5B43F6] bg-indigo-50/60 dark:bg-indigo-950/40'
                    : 'border-slate-200 dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-950/60 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                  <Lock className="w-3.5 h-3.5 text-[#5B43F6]" />
                  <span>Private</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  Only invited members or like-minded people.
                </p>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label
                htmlFor="nest-category"
                className="block text-xs font-bold text-slate-700 dark:text-slate-300"
              >
                Category
              </label>
              <input
                id="nest-category"
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-9 px-3 rounded-xl bg-[#FAFBFD] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#4F39F6]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="nest-channel"
                className="block text-xs font-bold text-slate-700 dark:text-slate-300"
              >
                Main Channel
              </label>
              <input
                id="nest-channel"
                type="text"
                value={starterChannel}
                onChange={(e) => setStarterChannel(e.target.value)}
                placeholder="general"
                className="w-full h-9 px-3 rounded-xl bg-[#FAFBFD] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-[#4F39F6]"
              />
            </div>
          </div>

          {/* Topics + Quick Tap Chips */}
          <div className="space-y-2">
            <label
              htmlFor="nest-tags"
              className="block text-xs font-bold text-slate-700 dark:text-slate-300"
            >
              Topics (comma-separated)
            </label>
            <input
              id="nest-tags"
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="Design & Craft, Local Coffee, Open Source"
              className="w-full h-9 px-3 rounded-xl bg-[#FAFBFD] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#4F39F6]"
            />
            <div className="flex flex-wrap gap-1.5">
              {QUICK_TOPIC_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => addQuickTag(tag)}
                  className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/70 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:text-[#5B43F6] transition-colors cursor-pointer"
                >
                  + {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Auto-Invite Matched People (Prototype Flow) */}
          <div className="p-3.5 rounded-2xl bg-[#FAFBFD] dark:bg-slate-950/60 border border-slate-200/90 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#5B43F6]" />
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    Auto-Invite Matched People
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Continuously match peers who share your Nest&apos;s topics
                  </div>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={autoInvite}
                onClick={() => setAutoInvite((v) => !v)}
                className={`w-10 h-5.5 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
                  autoInvite ? 'bg-[#5B43F6]' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`block w-4.5 h-4.5 rounded-full bg-white shadow-xs transition-transform ${
                    autoInvite ? 'translate-x-4.5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {autoInvite && (
              <div className="space-y-2.5 pt-1">
                <div className="relative">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={memberLocation}
                    onChange={(e) => setMemberLocation(e.target.value)}
                    placeholder="Filter member city or region (optional)..."
                    className="w-full h-8 pl-8 pr-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#5B43F6]"
                  />
                </div>

                {matchedPeers.length === 0 ? (
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    No matching people for that city yet — try clearing the location filter.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {matchedPeers.map((peer) => {
                      const picked = selectedPeerIds.includes(peer.id);
                      return (
                        <button
                          key={peer.id}
                          type="button"
                          onClick={() => togglePeer(peer.id)}
                          className={`p-2 rounded-xl border flex items-center gap-2 text-left transition-colors cursor-pointer ${
                            picked
                              ? 'border-[#5B43F6] bg-indigo-50/60 dark:bg-indigo-950/40'
                              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300'
                          }`}
                        >
                          <Avatar name={peer.name} src={peer.avatar} size="xs" shape="circle" />
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                              {peer.name}
                            </div>
                            <div className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate">
                              {peer.location}
                            </div>
                          </div>
                          <span
                            className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                              picked
                                ? 'bg-[#5B43F6] text-white'
                                : 'border border-slate-300 dark:border-slate-600'
                            }`}
                          >
                            {picked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Accent Color */}
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Nest Accent Color
            </span>
            <div className="flex items-center gap-2">
              {ACCENT_OPTIONS.map((opt) => (
                <button
                  key={opt.hex}
                  type="button"
                  onClick={() => setAccentHex(opt.hex)}
                  aria-label={opt.label}
                  className={`w-6 h-6 rounded-full transition-transform cursor-pointer ${
                    accentHex === opt.hex
                      ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-slate-900 scale-105'
                      : 'opacity-80 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: opt.hex }}
                />
              ))}
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isGenerating || !name.trim() || !description.trim()}
              className="h-10 px-5 rounded-xl bg-[#4F39F6] hover:bg-[#432DD7] disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {isGenerating ? 'Matching peers & building nest...' : 'Generate Nest & Match People'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
