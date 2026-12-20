import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  Camera,
  ChevronDown,
  ChevronRight,
  Film,
  Hash,
  Image as ImageIcon,
  Link2,
  MapPin,
  Pencil,
  Play,
  Send,
  Upload,
  Users,
  Video,
  X,
} from 'lucide-react';
import { SEED_MEDIA_PRESETS } from '../data/croniumData';
import type { Nest, SeedAudience } from '../types/cronium';

interface StudioClipPreset {
  id: string;
  label: string;
  duration: string;
  url: string;
  caption: string;
}

const PHOTO_QUICK_PICKS: Array<{ id: string; label: string; url: string; caption: string }> = [
  {
    id: 'pick-forest',
    label: 'Botanical Walk',
    url: '/src/assets/images/photo_botanical_walk_1797521431998.jpg',
    caption: 'Sunlit canopy light study during a calm morning field walk',
  },
  {
    id: 'pick-code',
    label: 'Systems Workstation',
    url: '/src/assets/images/seed_ebpf_probe_1797501607334.jpg',
    caption: 'Live latency profiler and clean workspace build log',
  },
  {
    id: 'pick-night',
    label: 'Observatory Twilight',
    url: '/src/assets/images/photo_desert_observatory_1797521430397.jpg',
    caption: 'Clear-sky dusk framing right before night calibration',
  },
  {
    id: 'pick-robotics',
    label: 'Robotics Rig',
    url: '/src/assets/images/seed_robotics_loop_1797501611879.jpg',
    caption: 'Hardware bench prototype ready for weekend field trials',
  },
  ...SEED_MEDIA_PRESETS.slice(0, 4).map((preset, idx) => ({
    id: `seed-preset-${idx}`,
    label: preset.label,
    url: preset.url,
    caption: preset.caption,
  })),
];

const VIDEO_STUDIO_CLIPS: StudioClipPreset[] = [
  {
    id: 'clip-alpine',
    label: 'Alpine Ridge Sweep',
    duration: '0:42',
    url: '/src/assets/images/cover_alpine_sunrise_1797521339260.jpg',
    caption: 'Early-morning ridge telemetry walk and camera sweep',
  },
  {
    id: 'clip-optics',
    label: 'Optics Bench Macro',
    duration: '1:15',
    url: '/src/assets/images/seed_orbital_optics_1797501608119.jpg',
    caption: 'Close-up lens alignment and bench calibration demo',
  },
  {
    id: 'clip-audio',
    label: 'Studio Soundcheck',
    duration: '0:58',
    url: '/src/assets/images/cover_audio_studio_1797521383711.jpg',
    caption: 'Warm condenser mic test and room-acoustics walkthrough',
  },
  {
    id: 'clip-shader',
    label: 'Real-Time Shader Clip',
    duration: '0:34',
    url: '/src/assets/images/seed_webgpu_shader_1797501611308.jpg',
    caption: '60fps real-time GPU simulation clip captured from our lab',
  },
  {
    id: 'clip-maker',
    label: 'Hardware Assembly',
    duration: '1:08',
    url: '/src/assets/images/photo_maker_bench_1797521433016.jpg',
    caption: 'Time-lapse sensor enclosure assembly at the community bench',
  },
  {
    id: 'clip-waterfront',
    label: 'Corridor Walk-Through',
    duration: '0:49',
    url: '/src/assets/images/photo_waterfront_trail_1797521433028.jpg',
    caption: 'Golden-hour waterfront pedestrian study clip',
  },
];

interface ShareMediaModalProps {
  open: boolean;
  mode: 'photo' | 'video';
  nests: Nest[];
  initialTag?: string;
  onClose: () => void;
  onPublish: (payload: {
    nestId: string;
    content: string;
    tags: string[];
    audience: SeedAudience;
    mediaImage: string;
    mediaCaption: string;
    mediaType: 'image' | 'video';
    mediaDuration?: string;
  }) => void;
}

export function ShareMediaModal({
  open,
  mode,
  nests,
  initialTag = '',
  onClose,
  onPublish,
}: ShareMediaModalProps) {
  const isVideo = mode === 'video';
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedUrl, setSelectedUrl] = useState<string | null>(null);
  const [selectedLabel, setSelectedLabel] = useState<string>('');
  const [selectedDuration, setSelectedDuration] = useState<string>('0:42');
  const [urlInputOpen, setUrlInputOpen] = useState(false);
  const [urlDraft, setUrlDraft] = useState('');
  const [showAllPicks, setShowAllPicks] = useState(false);
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');
  const [audience, setAudience] = useState<SeedAudience>('anyone');
  const [tagsInput, setTagsInput] = useState(initialTag);

  useEffect(() => {
    if (open) {
      setSelectedUrl(null);
      setSelectedLabel('');
      setSelectedDuration('0:42');
      setUrlInputOpen(false);
      setUrlDraft('');
      setShowAllPicks(false);
      setCaption('');
      setLocation('');
      setAudience('anyone');
      setTagsInput(initialTag);
    }
  }, [open, mode, initialTag]);

  if (!open) return null;

  const photoItems = showAllPicks ? PHOTO_QUICK_PICKS : PHOTO_QUICK_PICKS.slice(0, 4);
  const videoItems = showAllPicks ? VIDEO_STUDIO_CLIPS : VIDEO_STUDIO_CLIPS.slice(0, 4);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (isVideo && file.type.startsWith('video/')) {
      // Use a clean studio poster for video file previews while keeping the user's filename caption
      const fallbackPoster = VIDEO_STUDIO_CLIPS[0].url;
      setSelectedUrl(fallbackPoster);
      setSelectedLabel(file.name.replace(/\.[^.]+$/, ''));
      setSelectedDuration('0:45');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSelectedUrl(reader.result);
        setSelectedLabel(file.name.replace(/\.[^.]+$/, ''));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleApplyUrl = () => {
    const trimmed = urlDraft.trim();
    if (!trimmed) return;
    setSelectedUrl(trimmed);
    setSelectedLabel(isVideo ? 'Linked video clip' : 'Linked photo');
    setUrlInputOpen(false);
    setUrlDraft('');
  };

  const canSubmit = Boolean(selectedUrl || caption.trim());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    const targetNestId = nests.find((n) => n.joined)?.id ?? nests[0]?.id ?? '';
    const fallbackUrl = isVideo ? VIDEO_STUDIO_CLIPS[0].url : PHOTO_QUICK_PICKS[0].url;
    const finalUrl = selectedUrl || fallbackUrl;

    const parsedTags = tagsInput
      .split(',')
      .map((t) => t.trim().replace(/^#/, ''))
      .filter(Boolean);

    const defaultTags = isVideo
      ? ['Video', 'Demo', 'Engineering']
      : ['Photography', 'Lab', 'BuildInPublic'];

    const trimmedCaption = caption.trim();
    const locationSuffix = location.trim() ? `\n📍 ${location.trim()}` : '';
    const finalContent =
      (trimmedCaption ||
        selectedLabel ||
        (isVideo
          ? 'Sharing a quick studio walkthrough clip from today’s session.'
          : 'Sharing a fresh snapshot from the studio today.')) + locationSuffix;

    onPublish({
      nestId: targetNestId,
      content: finalContent,
      tags: parsedTags.length > 0 ? parsedTags : defaultTags,
      audience,
      mediaImage: finalUrl,
      mediaCaption: selectedLabel || (isVideo ? 'Studio clip' : 'Shared photo'),
      mediaType: isVideo ? 'video' : 'image',
      mediaDuration: isVideo ? selectedDuration : undefined,
    });
    onClose();
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isVideo ? 'Share a Video' : 'Share a Photo'}
      className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-start justify-center pt-8 sm:pt-14 px-4 pb-6 overflow-y-auto"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[460px] bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-[28px] shadow-2xl overflow-hidden"
      >
        {/* Soft Lavender Header matching Screenshots 1 & 2 */}
        <div className="px-5 py-4 bg-gradient-to-b from-[#F5F3FF]/85 to-white dark:from-indigo-950/35 dark:to-slate-900 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-[18px] h-[18px]" />
          </button>

          <span className="w-10 h-10 rounded-full bg-slate-100/90 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0">
            {isVideo ? <Film className="w-[18px] h-[18px]" /> : <Camera className="w-[18px] h-[18px]" />}
          </span>

          <div className="min-w-0 flex-1">
            <h2 className="text-[16px] font-extrabold text-slate-900 dark:text-white leading-tight">
              {isVideo ? 'Share a Video' : 'Share a Photo'}
            </h2>
            <p className="text-[12px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
              {isVideo
                ? 'Upload a clip, add a caption, and share with your network.'
                : 'Upload a snapshot, add a caption, and share with your network.'}
            </p>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          {/* Hidden Device File Input */}
          <input
            ref={fileInputRef}
            type="file"
            accept={isVideo ? 'video/*,image/*' : 'image/*'}
            onChange={handleFileChange}
            className="hidden"
          />

          {/* Dashed Purple Upload Dropzone */}
          <div className="rounded-[22px] border-[1.5px] border-dashed border-[#C4B5FD] dark:border-indigo-700/70 bg-[#FAF9FF]/70 dark:bg-indigo-950/20 p-5 text-center">
            {selectedUrl ? (
              <div className="space-y-3">
                <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden bg-slate-950 border border-slate-200 dark:border-slate-700">
                  <img
                    src={selectedUrl}
                    alt={selectedLabel || (isVideo ? 'Selected video preview' : 'Selected photo preview')}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  {isVideo && (
                    <>
                      <span className="absolute inset-0 bg-slate-950/25 flex items-center justify-center">
                        <span className="w-11 h-11 rounded-full bg-white/90 text-slate-900 flex items-center justify-center shadow-lg">
                          <Play className="w-5 h-5 fill-current ml-0.5" />
                        </span>
                      </span>
                      <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-md bg-slate-950/75 text-white text-[11px] font-mono font-bold">
                        {selectedDuration}
                      </span>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedUrl(null);
                      setSelectedLabel('');
                    }}
                    aria-label="Remove selected media"
                    className="absolute top-2.5 right-2.5 h-7 px-2.5 rounded-full bg-slate-950/70 hover:bg-slate-950 text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                    <span>Change</span>
                  </button>
                </div>
                {selectedLabel && (
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 truncate">
                    {selectedLabel}
                  </p>
                )}
              </div>
            ) : (
              <div>
                <div className="w-12 h-12 rounded-full bg-slate-100/95 dark:bg-slate-800 text-slate-600 dark:text-slate-300 mx-auto flex items-center justify-center">
                  {isVideo ? (
                    <Video className="w-5 h-5" />
                  ) : (
                    <ImageIcon className="w-5 h-5" />
                  )}
                </div>

                <p className="mt-3 text-[15px] font-bold text-slate-900 dark:text-white">
                  {isVideo ? 'Add a video from your device' : 'Add a photo from your device'}
                </p>

                <div className="mt-4 flex items-center justify-center gap-2.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="h-10 px-5 rounded-full bg-[#6B33FA] hover:bg-[#5A24E8] text-white text-[13px] font-bold shadow-[0_6px_16px_rgba(107,51,250,0.28)] inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    <span>{isVideo ? 'Upload Video' : 'Upload Photo'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setUrlInputOpen((prev) => !prev)}
                    className="h-10 px-5 rounded-full bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-[13px] font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Link2 className="w-4 h-4 text-slate-500" />
                    <span>{isVideo ? 'Video URL' : 'Image URL'}</span>
                  </button>
                </div>

                {urlInputOpen && (
                  <div className="mt-3.5 flex items-center gap-2">
                    <input
                      type="url"
                      value={urlDraft}
                      onChange={(e) => setUrlDraft(e.target.value)}
                      placeholder={
                        isVideo
                          ? 'Paste a video or cover image URL...'
                          : 'Paste an image URL (https://...)...'
                      }
                      className="flex-1 h-9 px-3.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#6B33FA]"
                    />
                    <button
                      type="button"
                      onClick={handleApplyUrl}
                      className="h-9 px-4 rounded-full bg-[#6B33FA] hover:bg-[#5A24E8] text-white text-xs font-bold cursor-pointer shrink-0"
                    >
                      Apply
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Quick Gallery Picks / Quick Studio Clips */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[13.5px] font-bold text-slate-900 dark:text-white">
                {isVideo ? 'Quick studio clips' : 'Quick gallery picks'}
              </span>
              <button
                type="button"
                onClick={() => setShowAllPicks((prev) => !prev)}
                className="text-[12.5px] font-semibold text-slate-600 dark:text-slate-300 hover:text-[#6B33FA] dark:hover:text-[#A5B4FC] inline-flex items-center gap-0.5 cursor-pointer"
              >
                <span>{showAllPicks ? 'Show less' : 'See all'}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-4 gap-2.5">
              {isVideo
                ? videoItems.map((clip) => {
                    const active = selectedUrl === clip.url;
                    return (
                      <button
                        key={clip.id}
                        type="button"
                        onClick={() => {
                          setSelectedUrl(clip.url);
                          setSelectedLabel(clip.caption);
                          setSelectedDuration(clip.duration);
                        }}
                        title={clip.label}
                        className={`relative aspect-square rounded-[16px] overflow-hidden bg-slate-900 transition-all cursor-pointer ${
                          active
                            ? 'ring-2 ring-[#6B33FA] ring-offset-2 dark:ring-offset-slate-900 scale-[0.98]'
                            : 'hover:opacity-90'
                        }`}
                      >
                        <img
                          src={clip.url}
                          alt={clip.label}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-slate-950/75 text-white text-[10px] font-mono font-bold tabular-nums leading-none">
                          {clip.duration}
                        </span>
                      </button>
                    );
                  })
                : photoItems.map((photo) => {
                    const active = selectedUrl === photo.url;
                    return (
                      <button
                        key={photo.id}
                        type="button"
                        onClick={() => {
                          setSelectedUrl(photo.url);
                          setSelectedLabel(photo.caption);
                        }}
                        title={photo.label}
                        className={`relative aspect-square rounded-[16px] overflow-hidden bg-slate-100 dark:bg-slate-800 transition-all cursor-pointer ${
                          active
                            ? 'ring-2 ring-[#6B33FA] ring-offset-2 dark:ring-offset-slate-900 scale-[0.98]'
                            : 'hover:opacity-90'
                        }`}
                      >
                        <img
                          src={photo.url}
                          alt={photo.label}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </button>
                    );
                  })}
            </div>
          </div>

          {/* Caption Box */}
          <div className="rounded-[20px] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/60 px-3.5 pt-3 pb-2.5 focus-within:border-[#6B33FA] focus-within:ring-2 focus-within:ring-[#6B33FA]/15 transition-all">
            <div className="flex items-start gap-2.5">
              <Pencil className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
              <textarea
                rows={3}
                maxLength={500}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder={
                  isVideo
                    ? 'Write a caption for your video...'
                    : 'Write a caption for your photo...'
                }
                className="w-full bg-transparent text-[13.5px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none resize-none leading-relaxed"
              />
            </div>
            <div className="text-right text-[11px] font-mono tabular-nums text-slate-400 mt-1">
              {caption.length}/500
            </div>
          </div>

          {/* Location + Audience Selector Row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="h-[54px] px-3.5 rounded-[18px] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/60 flex items-center gap-2.5 focus-within:border-[#6B33FA]">
              <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Add location"
                className="w-full min-w-0 bg-transparent text-[13px] font-medium text-slate-800 dark:text-slate-100 placeholder:text-slate-500 focus:outline-none"
              />
            </div>

            <div className="relative h-[54px] px-3.5 rounded-[18px] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/60 flex items-center gap-2.5 focus-within:border-[#6B33FA]">
              <Users className="w-4 h-4 text-slate-400 shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="text-[10px] font-medium text-slate-400 leading-none">
                  Who can see this?
                </div>
                <select
                  aria-label="Who can see this"
                  value={audience}
                  onChange={(e) => setAudience(e.target.value as SeedAudience)}
                  className="w-full appearance-none bg-transparent text-[13px] font-bold text-slate-900 dark:text-white focus:outline-none mt-0.5 pr-4 cursor-pointer"
                >
                  <option value="anyone">Public</option>
                  <option value="community">Community</option>
                  <option value="connections">Connections</option>
                </select>
              </div>
              <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none shrink-0" />
            </div>
          </div>

          {/* Hashtags Row */}
          <div className="flex items-center gap-2.5 px-1.5 py-1">
            <Hash className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder={
                isVideo
                  ? 'Video, Demo, Engineering'
                  : 'Photography, Lab, BuildInPublic'
              }
              className="w-full bg-transparent text-[13px] font-medium text-slate-800 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none"
            />
          </div>

          {/* Footer Buttons */}
          <div className="pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 rounded-full text-[13.5px] font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!canSubmit}
              className="h-10 px-6 rounded-full bg-[#6B33FA] hover:bg-[#5A24E8] disabled:bg-[#BFA6FC] dark:disabled:bg-indigo-900/60 text-white text-[13.5px] font-bold inline-flex items-center gap-2 shadow-[0_6px_16px_rgba(107,51,250,0.24)] transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isVideo ? 'Post Video' : 'Post Photo'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>,
    document.body
  );
}
