import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Ban,
  Check,
  CheckCircle2,
  Download,
  Eye,
  Globe,
  HelpCircle,
  Moon,
  Search,
  Send,
  Sun,
  UserX,
  VolumeX,
  X,
} from 'lucide-react';
import type { Nest, SeedPost, UserProfile } from '../types/cronium';

export type ProfileSettingsSheetKey =
  | 'blocked'
  | 'export'
  | 'language'
  | 'accessibility'
  | 'help'
  | null;

interface ProfileSettingsSheetsModalProps {
  activeSheet: ProfileSettingsSheetKey;
  onClose: () => void;
  user: UserProfile;
  nests: Nest[];
  seeds: SeedPost[];
  darkMode: boolean;
  onSetDarkMode: (dark: boolean) => void;
}

interface ManagedAccountEntry {
  id: string;
  name: string;
  handle: string;
  status: 'blocked' | 'muted';
  reason: string;
  date: string;
}

const INITIAL_MANAGED_ACCOUNTS: ManagedAccountEntry[] = [
  {
    id: 'm_1',
    name: 'Cold Pitch Bot',
    handle: '@growth_blast99',
    status: 'blocked',
    reason: 'Unsolicited mass outreach',
    date: 'Nov 18',
  },
  {
    id: 'm_2',
    name: 'Devon Park',
    handle: '@devonp_live',
    status: 'muted',
    reason: 'Muted thread notifications',
    date: 'Dec 04',
  },
];

const LANGUAGES = [
  { code: 'en-US', label: 'English (United States)', native: 'English' },
  { code: 'en-GB', label: 'English (United Kingdom)', native: 'English (UK)' },
  { code: 'es-ES', label: 'Spanish', native: 'Español' },
  { code: 'fr-FR', label: 'French', native: 'Français' },
  { code: 'de-DE', label: 'German', native: 'Deutsch' },
  { code: 'ja-JP', label: 'Japanese', native: '日本語' },
  { code: 'ko-KR', label: 'Korean', native: '한국어' },
];

const REGIONS = [
  'United States (CST · UTC-6)',
  'United States (PST · UTC-8)',
  'United Kingdom (GMT · UTC+0)',
  'European Union (CET · UTC+1)',
  'Japan (JST · UTC+9)',
  'Singapore (SGT · UTC+8)',
];

const HELP_ARTICLES = [
  {
    id: 'h1',
    title: 'Managing Nest privacy & visibility',
    summary:
      'Control who sees your joined Nests, connections, and profile insights from your profile settings.',
  },
  {
    id: 'h2',
    title: 'How Cronium verification badges work',
    summary:
      'Verified badges confirm identity, active community standing, or Cronium Pro / Ultra membership tiers.',
  },
  {
    id: 'h3',
    title: 'Exporting your Seeds, notes & archives',
    summary:
      'Download a clean JSON archive of your profile, verified links, highlights, and authored Seeds anytime.',
  },
  {
    id: 'h4',
    title: 'Session security & device lock PIN',
    summary:
      'Enable instant session lock and biometric sign-in under Session & Device Security.',
  },
];

const LANG_STORAGE_KEY = 'cronium_language_region_v1';
const A11Y_STORAGE_KEY = 'cronium_accessibility_display_v1';

export function ProfileSettingsSheetsModal({
  activeSheet,
  onClose,
  user,
  nests,
  seeds,
  darkMode,
  onSetDarkMode,
}: ProfileSettingsSheetsModalProps) {
  // Blocked & Muted state
  const [managedAccounts, setManagedAccounts] = useState<ManagedAccountEntry[]>(
    INITIAL_MANAGED_ACCOUNTS
  );
  const [blockedTab, setBlockedTab] = useState<'all' | 'blocked' | 'muted'>('all');

  // Export Data state
  const [exportOptions, setExportOptions] = useState({
    profile: true,
    nests: true,
    seeds: true,
    connections: true,
  });
  const [exportCompleted, setExportCompleted] = useState(false);

  // Language & Region state
  const [selectedLang, setSelectedLang] = useState(() => {
    if (typeof window === 'undefined') return 'en-US';
    try {
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { lang?: string };
        return parsed.lang || 'en-US';
      }
    } catch {
      // ignore
    }
    return 'en-US';
  });
  const [selectedRegion, setSelectedRegion] = useState(() => {
    if (typeof window === 'undefined') return REGIONS[0];
    try {
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { region?: string };
        return parsed.region || REGIONS[0];
      }
    } catch {
      // ignore
    }
    return REGIONS[0];
  });
  const [langSavedToast, setLangSavedToast] = useState(false);

  // Accessibility & Display state
  const [textScale, setTextScale] = useState<'standard' | 'large' | 'xlarge'>(() => {
    if (typeof window === 'undefined') return 'standard';
    try {
      const saved = window.localStorage.getItem(A11Y_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { textScale?: 'standard' | 'large' | 'xlarge' };
        return parsed.textScale || 'standard';
      }
    } catch {
      // ignore
    }
    return 'standard';
  });
  const [reduceMotion, setReduceMotion] = useState(false);
  const [highContrast, setHighContrast] = useState(false);

  // Help Center state
  const [helpQuery, setHelpQuery] = useState('');
  const [supportNote, setSupportNote] = useState('');
  const [supportSent, setSupportSent] = useState(false);

  useEffect(() => {
    setExportCompleted(false);
    setLangSavedToast(false);
    setSupportSent(false);
  }, [activeSheet]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    if (textScale === 'large') {
      root.style.fontSize = '17px';
    } else if (textScale === 'xlarge') {
      root.style.fontSize = '18px';
    } else {
      root.style.fontSize = '';
    }
    try {
      window.localStorage.setItem(
        A11Y_STORAGE_KEY,
        JSON.stringify({ textScale, reduceMotion, highContrast })
      );
    } catch {
      // ignore
    }
  }, [textScale, reduceMotion, highContrast]);

  if (!activeSheet || typeof document === 'undefined') return null;

  const filteredManaged = managedAccounts.filter((item) =>
    blockedTab === 'all' ? true : item.status === blockedTab
  );

  const filteredHelp = HELP_ARTICLES.filter((article) => {
    const q = helpQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      article.title.toLowerCase().includes(q) || article.summary.toLowerCase().includes(q)
    );
  });

  const handleDownloadArchive = () => {
    const payload: Record<string, unknown> = {
      exportedAt: new Date().toISOString(),
      account: `@${user.handle}`,
    };
    if (exportOptions.profile) {
      payload.profile = {
        name: user.name,
        handle: user.handle,
        role: user.role,
        organization: user.organization,
        location: user.location,
        bio: user.bio,
        verifiedLinks: user.verifiedLinks,
        achievements: user.achievements,
      };
    }
    if (exportOptions.nests) {
      payload.joinedNests = nests
        .filter((n) => n.joined)
        .map((n) => ({ id: n.id, name: n.name, category: n.category }));
    }
    if (exportOptions.seeds) {
      payload.authoredSeeds = seeds
        .filter((s) => s.authorId === user.id)
        .map((s) => ({ id: s.id, content: s.content, timestamp: s.timestamp }));
    }
    if (exportOptions.connections) {
      payload.networkSummary = {
        connectionsCount: user.connectionsCount,
        tier: user.tier,
      };
    }

    try {
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `cronium-${user.handle}-archive.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch {
      // Fallback confirmation without popup
    }
    setExportCompleted(true);
  };

  const handleSaveLanguageRegion = () => {
    try {
      window.localStorage.setItem(
        LANG_STORAGE_KEY,
        JSON.stringify({ lang: selectedLang, region: selectedRegion })
      );
    } catch {
      // ignore
    }
    setLangSavedToast(true);
    window.setTimeout(() => setLangSavedToast(false), 2200);
  };

  const handleSendSupport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportNote.trim()) return;
    setSupportSent(true);
    setSupportNote('');
  };

  const sheetMeta: Record<
    Exclude<ProfileSettingsSheetKey, null>,
    { title: string; subtitle: string; icon: typeof Ban }
  > = {
    blocked: {
      title: 'Blocked & Muted Users',
      subtitle: 'Manage accounts you have blocked or muted across Cronium.',
      icon: Ban,
    },
    export: {
      title: 'Export My Data & Archive',
      subtitle: 'Download a portable JSON copy of your profile, Nests, and Seeds.',
      icon: Download,
    },
    language: {
      title: 'Language & Region',
      subtitle: 'Choose your preferred display language and local timezone.',
      icon: Globe,
    },
    accessibility: {
      title: 'Accessibility & Display',
      subtitle: 'Adjust appearance, text readability, and motion comfort.',
      icon: Eye,
    },
    help: {
      title: 'Help Center & Support',
      subtitle: 'Find quick answers or send a note to the Cronium support team.',
      icon: HelpCircle,
    },
  };

  const { title, subtitle, icon: HeaderIcon } = sheetMeta[activeSheet];

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[70] bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0 mt-0.5">
              <HeaderIcon className="w-[18px] h-[18px]" />
            </div>
            <div className="min-w-0">
              <h3 className="text-[15px] font-bold text-slate-900 dark:text-white leading-tight">
                {title}
              </h3>
              <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                {subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {activeSheet === 'blocked' && (
            <>
              <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl">
                {(['all', 'blocked', 'muted'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setBlockedTab(tab)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer ${
                      blockedTab === tab
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {filteredManaged.length === 0 ? (
                <div className="py-8 text-center space-y-2">
                  <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    No {blockedTab === 'all' ? 'blocked or muted' : blockedTab} accounts
                  </p>
                  <p className="text-[11.5px] text-slate-500 dark:text-slate-400">
                    Accounts you block or mute from Nests or Direct Messages appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {filteredManaged.map((entry) => (
                    <div
                      key={entry.id}
                      className="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-950/60 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-full bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                          {entry.status === 'blocked' ? (
                            <UserX className="w-4 h-4" />
                          ) : (
                            <VolumeX className="w-4 h-4" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                              {entry.name}
                            </span>
                            <span className="text-[11px] text-slate-400">{entry.handle}</span>
                          </div>
                          <p className="text-[11.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                            {entry.reason} · {entry.date}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setManagedAccounts((prev) => prev.filter((item) => item.id !== entry.id))
                        }
                        className="h-8 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11.5px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 shrink-0 cursor-pointer"
                      >
                        {entry.status === 'blocked' ? 'Unblock' : 'Unmute'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {activeSheet === 'export' && (
            <>
              <div className="space-y-2">
                {(
                  [
                    {
                      key: 'profile',
                      label: 'Profile, Bio & Verified Links',
                      desc: 'Your display name, headline, links, and honors',
                    },
                    {
                      key: 'nests',
                      label: 'Joined Nests & Communities',
                      desc: `${nests.filter((n) => n.joined).length} active Nests in your workspace`,
                    },
                    {
                      key: 'seeds',
                      label: 'Authored Seeds & Posts',
                      desc: `${seeds.filter((s) => s.authorId === user.id).length} published updates`,
                    },
                    {
                      key: 'connections',
                      label: 'Network Summary',
                      desc: `${user.connectionsCount.toLocaleString()} connections metadata`,
                    },
                  ] as const
                ).map((item) => {
                  const checked = exportOptions[item.key];
                  return (
                    <label
                      key={item.key}
                      className="flex items-start justify-between gap-3 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 dark:text-white">
                          {item.label}
                        </div>
                        <div className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {item.desc}
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setExportOptions((prev) => ({
                            ...prev,
                            [item.key]: !prev[item.key],
                          }))
                        }
                        className="mt-1 w-4 h-4 rounded accent-[#5B43F6] cursor-pointer"
                      />
                    </label>
                  );
                })}
              </div>

              {exportCompleted && (
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-xs font-medium text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Your Cronium archive JSON has been downloaded.</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleDownloadArchive}
                disabled={!Object.values(exportOptions).some(Boolean)}
                className="w-full h-10 rounded-xl bg-[#5B43F6] hover:bg-[#4F39F6] disabled:opacity-50 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download Archive (.json)</span>
              </button>
            </>
          )}

          {activeSheet === 'language' && (
            <>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  Display Language
                </label>
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {LANGUAGES.map((lang) => {
                    const active = selectedLang === lang.code;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => setSelectedLang(lang.code)}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between transition-colors cursor-pointer ${
                          active
                            ? 'border-[#5B43F6] bg-[#F5F3FF] dark:bg-indigo-950/40 text-slate-900 dark:text-white'
                            : 'border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        <div>
                          <div className="text-xs font-semibold">{lang.label}</div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {lang.native}
                          </div>
                        </div>
                        {active && <Check className="w-4 h-4 text-[#5B43F6]" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  Region &amp; Timezone
                </label>
                <select
                  value={selectedRegion}
                  onChange={(e) => setSelectedRegion(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#5B43F6]/30"
                >
                  {REGIONS.map((region) => (
                    <option key={region} value={region}>
                      {region}
                    </option>
                  ))}
                </select>
              </div>

              {langSavedToast && (
                <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                  <Check className="w-3.5 h-3.5" />
                  <span>Language &amp; region preferences saved.</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleSaveLanguageRegion}
                className="w-full h-10 rounded-xl bg-[#5B43F6] hover:bg-[#4F39F6] text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Save Preferences
              </button>
            </>
          )}

          {activeSheet === 'accessibility' && (
            <>
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  Appearance Theme
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => onSetDarkMode(false)}
                    className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                      !darkMode
                        ? 'border-[#5B43F6] bg-[#F5F3FF] text-[#4F39F6]'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Sun className="w-4 h-4" />
                    <span>Light</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSetDarkMode(true)}
                    className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                      darkMode
                        ? 'border-[#5B43F6] bg-indigo-950/50 text-[#A5B4FC]'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Moon className="w-4 h-4" />
                    <span>Dark</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  Reading Text Size
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { key: 'standard', label: 'Standard' },
                      { key: 'large', label: 'Large' },
                      { key: 'xlarge', label: 'Extra Large' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setTextScale(opt.key)}
                      className={`py-2 px-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                        textScale === opt.key
                          ? 'border-[#5B43F6] bg-[#F5F3FF] dark:bg-indigo-950/50 text-[#4F39F6] dark:text-[#A5B4FC]'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 pt-1">
                <div className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800">
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      Reduce Motion
                    </div>
                    <div className="text-[11.5px] text-slate-500 dark:text-slate-400">
                      Minimize transitions and subtle animations
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={reduceMotion}
                    onClick={() => setReduceMotion((v) => !v)}
                    className={`relative w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 cursor-pointer ${
                      reduceMotion ? 'bg-[#5B43F6]' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                        reduceMotion ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800">
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      High Contrast Borders
                    </div>
                    <div className="text-[11.5px] text-slate-500 dark:text-slate-400">
                      Increase card and button contrast for legibility
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={highContrast}
                    onClick={() => setHighContrast((v) => !v)}
                    className={`relative w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 cursor-pointer ${
                      highContrast ? 'bg-[#5B43F6]' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                        highContrast ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </>
          )}

          {activeSheet === 'help' && (
            <>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={helpQuery}
                  onChange={(e) => setHelpQuery(e.target.value)}
                  placeholder="Search help guides..."
                  className="w-full h-9 pl-9 pr-3 rounded-xl bg-slate-100/80 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#5B43F6]/30"
                />
              </div>

              <div className="space-y-2">
                {filteredHelp.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-950/60 space-y-1"
                  >
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {item.title}
                    </div>
                    <p className="text-[11.5px] text-slate-500 dark:text-slate-400 leading-relaxed">
                      {item.summary}
                    </p>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleSendSupport}
                className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2"
              >
                <label className="text-xs font-bold text-slate-800 dark:text-slate-100 block">
                  Need direct support?
                </label>
                <textarea
                  rows={2}
                  value={supportNote}
                  onChange={(e) => setSupportNote(e.target.value)}
                  placeholder="Describe your question or issue..."
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 resize-none focus:outline-none focus:ring-2 focus:ring-[#5B43F6]/30"
                />
                {supportSent && (
                  <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-xs font-medium text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Support request received. We will reply to {user.email}.</span>
                  </div>
                )}
                <button
                  type="submit"
                  disabled={!supportNote.trim()}
                  className="w-full h-9 rounded-xl bg-[#5B43F6] hover:bg-[#4F39F6] disabled:opacity-50 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send to Support</span>
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
