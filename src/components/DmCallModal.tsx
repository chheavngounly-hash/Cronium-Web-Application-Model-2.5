import { useEffect, useState } from 'react';
import {
  ChevronDown,
  Headphones,
  Mic,
  MicOff,
  PhoneOff,
  RefreshCw,
  ShieldCheck,
  SwitchCamera,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Avatar } from './Avatar';

interface DmCallModalProps {
  mode: 'voice' | 'video';
  peerName: string;
  peerRole: string;
  peerAvatar?: string;
  userName: string;
  userAvatar?: string;
  elapsedSeconds: number;
  muted: boolean;
  onToggleMute: () => void;
  onSwitchMode: (nextMode: 'voice' | 'video') => void;
  onMinimize: () => void;
  onEndCall: () => void;
}

function formatCallDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function DmCallModal({
  mode,
  peerName,
  peerRole,
  peerAvatar,
  userName,
  userAvatar,
  elapsedSeconds,
  muted,
  onToggleMute,
  onSwitchMode,
  onMinimize,
  onEndCall,
}: DmCallModalProps) {
  const [speakerOn, setSpeakerOn] = useState(true);
  const [audioOutput, setAudioOutput] = useState<'airpods' | 'speaker'>('airpods');
  const [cameraMirrored, setCameraMirrored] = useState(false);
  const [cameraBanner, setCameraBanner] = useState('Camera turned on · 1080p HD');

  useEffect(() => {
    if (mode === 'video') {
      setCameraBanner('Camera turned on · 1080p HD');
    }
  }, [mode]);

  const handleFlipCamera = () => {
    setCameraMirrored((prev) => {
      const next = !prev;
      setCameraBanner(next ? 'Rear camera · 1080p HD' : 'Camera turned on · 1080p HD');
      return next;
    });
  };

  const formattedTime = formatCallDuration(elapsedSeconds);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'video' ? `Video call with ${peerName}` : `Voice call with ${peerName}`}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm view-enter"
    >
      <div className="relative w-full max-w-[392px] h-[min(710px,90vh)] rounded-[34px] overflow-hidden bg-[#15192B] border border-white/12 shadow-[0_28px_80px_rgba(2,6,23,0.75)] flex flex-col text-white select-none">
        {/* TOP HEADER BAR (shared structure for both Voice & Video calls) */}
        <div className="relative z-20 px-4 pt-4 pb-3.5 bg-[#151A2D] border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={onMinimize}
            aria-label="Minimize call to chat"
            title="Minimize call"
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/18 flex items-center justify-center text-white transition-colors cursor-pointer shrink-0"
          >
            <ChevronDown className="w-5 h-5" />
          </button>

          <div className="min-w-0 flex-1 text-center">
            <div className="inline-flex items-center justify-center gap-1.5 max-w-full">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" strokeWidth={2.2} />
              <span className="text-[14.5px] font-bold text-white truncate tracking-tight">
                {peerName}
              </span>
            </div>
            <div className="text-[12px] text-slate-300/85 font-medium tabular-nums mt-0.5">
              {formattedTime} · {mode === 'video' ? '1080p' : 'HD Voice'}
            </div>
          </div>

          {mode === 'video' ? (
            <button
              type="button"
              onClick={handleFlipCamera}
              aria-label="Flip camera"
              title="Flip camera"
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/18 flex items-center justify-center text-white transition-colors cursor-pointer shrink-0"
            >
              <SwitchCamera className="w-[18px] h-[18px]" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSpeakerOn((prev) => !prev)}
              aria-label={speakerOn ? 'Turn speaker off' : 'Turn speaker on'}
              title={speakerOn ? 'Speaker on' : 'Speaker off'}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                speakerOn
                  ? 'bg-white/14 hover:bg-white/20 text-white'
                  : 'bg-white/6 hover:bg-white/12 text-slate-400'
              }`}
            >
              {speakerOn ? (
                <Volume2 className="w-[18px] h-[18px]" />
              ) : (
                <VolumeX className="w-[18px] h-[18px]" />
              )}
            </button>
          )}
        </div>

        {/* MAIN STAGE: VOICE CALL (Image 1) vs VIDEO CALL (Image 2) */}
        {mode === 'voice' ? (
          <div className="relative flex-1 flex flex-col items-center justify-between px-5 pt-10 pb-5 bg-gradient-to-b from-[#171C31] via-[#1C1F3A] to-[#131727]">
            {/* Subtle ambient indigo glow behind avatar */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[34%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-[#633BF5]/18 blur-3xl"
            />

            <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center -mt-6">
              {/* Concentric purple voice rings + circular peer avatar */}
              <div className="relative flex items-center justify-center">
                <div
                  className={`w-44 h-44 rounded-full border border-[#7C5CFF]/25 bg-[#633BF5]/8 flex items-center justify-center transition-transform duration-500 ${
                    muted ? 'scale-95 opacity-60' : 'scale-100'
                  }`}
                >
                  <div className="w-36 h-36 rounded-full border border-[#8B74FF]/30 bg-[#633BF5]/14 flex items-center justify-center">
                    <div className="w-28 h-28 rounded-full overflow-hidden ring-2 ring-white/20 shadow-2xl bg-slate-800">
                      <Avatar
                        name={peerName}
                        src={peerAvatar}
                        size="lg"
                        shape="circle"
                        className="w-full h-full"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <h2 className="mt-6 text-[23px] font-bold tracking-tight text-white">
                {peerName}
              </h2>
              <p className="mt-1 text-[13px] text-slate-300/80 max-w-[260px] truncate">
                {peerRole}
              </p>

              {/* Animated 5-bar voice equalizer */}
              <div
                aria-label={muted ? 'Microphone muted' : 'Voice audio active'}
                className="mt-6 h-7 flex items-center justify-center gap-1.5"
              >
                {[
                  { height: 'h-3.5', color: 'bg-[#8B7BFF]', delay: '0ms' },
                  { height: 'h-5', color: 'bg-[#B3A8FF]', delay: '140ms' },
                  { height: 'h-7', color: 'bg-white', delay: '260ms' },
                  { height: 'h-5', color: 'bg-[#B3A8FF]', delay: '180ms' },
                  { height: 'h-3.5', color: 'bg-[#8B7BFF]', delay: '80ms' },
                ].map((bar, idx) => (
                  <span
                    key={idx}
                    className={`w-[3.5px] rounded-full transition-all ${bar.color} ${
                      muted ? 'h-1.5 opacity-35' : `${bar.height} voice-wave-bar`
                    }`}
                    style={muted ? undefined : { animationDelay: bar.delay }}
                  />
                ))}
              </div>
              {muted && (
                <span className="mt-2 text-[11px] font-medium text-amber-300/90">
                  Microphone muted
                </span>
              )}
            </div>

            {/* Bottom Floating Control Bar (Voice Call) */}
            <div className="relative z-10 w-full rounded-[26px] bg-[#1E2438]/92 backdrop-blur-md border border-white/10 px-4 py-3.5 shadow-2xl">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={onToggleMute}
                  className="flex-1 flex flex-col items-center gap-1.5 cursor-pointer group"
                >
                  <span
                    className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                      muted
                        ? 'bg-white text-slate-900 shadow-md'
                        : 'bg-transparent group-hover:bg-white/10 text-white'
                    }`}
                  >
                    {muted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                  </span>
                  <span className="text-[11.5px] font-medium text-slate-200">
                    {muted ? 'Muted' : 'Mute'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onSwitchMode('video')}
                  className="flex-1 flex flex-col items-center gap-1.5 cursor-pointer group"
                >
                  <span className="w-12 h-12 rounded-full bg-transparent group-hover:bg-white/10 text-white flex items-center justify-center transition-all">
                    <VideoOff className="w-5 h-5" />
                  </span>
                  <span className="text-[11.5px] font-medium text-slate-200">Video</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSpeakerOn((prev) => !prev)}
                  className="flex-1 flex flex-col items-center gap-1.5 cursor-pointer group"
                >
                  <span
                    className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                      speakerOn
                        ? 'bg-white text-slate-900 shadow-md'
                        : 'bg-white/10 group-hover:bg-white/15 text-white'
                    }`}
                  >
                    {speakerOn ? (
                      <Volume2 className="w-5 h-5" />
                    ) : (
                      <VolumeX className="w-5 h-5" />
                    )}
                  </span>
                  <span className="text-[11.5px] font-medium text-slate-200">Speaker</span>
                </button>

                <div className="w-px h-10 bg-white/12 shrink-0" aria-hidden="true" />

                <button
                  type="button"
                  onClick={onEndCall}
                  className="flex-1 flex flex-col items-center gap-1.5 cursor-pointer group"
                >
                  <span className="w-12 h-12 rounded-full bg-[#E11D48] hover:bg-[#BE123C] text-white flex items-center justify-center shadow-[0_6px_22px_rgba(225,29,72,0.5)] transition-all active:scale-95">
                    <PhoneOff className="w-5 h-5" />
                  </span>
                  <span className="text-[11.5px] font-medium text-slate-200">End</span>
                </button>
              </div>
            </div>

            {/* Subtle iOS-style home indicator bar matching screenshot */}
            <div className="mt-3 w-28 h-1 rounded-full bg-white/25" aria-hidden="true" />
          </div>
        ) : (
          /* FULL-BLEED VIDEO CALL STAGE (Image 2) */
          <div className="relative flex-1 bg-slate-900 overflow-hidden flex flex-col justify-between">
            {/* Full-bleed peer video portrait */}
            {peerAvatar ? (
              <img
                src={peerAvatar}
                alt={peerName}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-slate-800 via-indigo-950 to-slate-950 flex items-center justify-center">
                <Avatar name={peerName} size="lg" shape="circle" className="w-28 h-28" />
              </div>
            )}

            {/* Top & bottom subtle gradient scrims for readability */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-slate-950/50 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-slate-950/70 via-slate-950/25 to-transparent"
            />

            {/* Top overlay: Status Pill + Self-view PiP card */}
            <div className="relative z-10 pt-3 px-3.5 flex items-start justify-between gap-2">
              <div className="flex-1 flex justify-center pt-0.5 pl-4">
                <div className="px-3.5 py-1.5 rounded-full bg-slate-950/55 backdrop-blur-md border border-white/15 text-[11.5px] font-medium text-white shadow-lg whitespace-nowrap">
                  {cameraBanner}
                </div>
              </div>

              {/* Picture-in-Picture Self Video Card ("You") */}
              <div className="relative w-[96px] h-[132px] rounded-2xl overflow-hidden border border-white/25 shadow-[0_12px_30px_rgba(0,0,0,0.45)] bg-slate-800 shrink-0">
                {userAvatar ? (
                  <img
                    src={userAvatar}
                    alt={userName}
                    referrerPolicy="no-referrer"
                    className={`w-full h-full object-cover object-top transition-transform duration-300 ${
                      cameraMirrored ? '-scale-x-100' : ''
                    }`}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-indigo-950 text-white text-sm font-bold">
                    {userName.slice(0, 2).toUpperCase()}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleFlipCamera}
                  aria-label="Switch self camera"
                  title="Flip camera"
                  className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-slate-950/55 hover:bg-slate-950/75 backdrop-blur-xs text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                </button>

                <div className="absolute inset-x-0 bottom-0 px-2 py-1 bg-gradient-to-t from-black/70 to-transparent">
                  <span className="text-[11px] font-semibold text-white">You</span>
                </div>
              </div>
            </div>

            {/* Bottom Floating Control Dock (Video Call) */}
            <div className="relative z-10 px-4 pb-3 flex flex-col items-center">
              <div className="w-full rounded-[26px] bg-[#1E2438]/88 backdrop-blur-md border border-white/15 px-4 py-3.5 shadow-2xl">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={onToggleMute}
                    className="flex-1 flex flex-col items-center gap-1.5 cursor-pointer group"
                  >
                    <span
                      className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                        muted
                          ? 'bg-white text-slate-900 shadow-md'
                          : 'bg-transparent group-hover:bg-white/12 text-white'
                      }`}
                    >
                      {muted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                    </span>
                    <span className="text-[11.5px] font-medium text-slate-100">
                      {muted ? 'Muted' : 'Mute'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onSwitchMode('voice')}
                    className="flex-1 flex flex-col items-center gap-1.5 cursor-pointer group"
                  >
                    <span className="w-12 h-12 rounded-full bg-white hover:bg-slate-100 text-slate-900 flex items-center justify-center shadow-md transition-all">
                      <Video className="w-5 h-5" />
                    </span>
                    <span className="text-[11.5px] font-medium text-slate-100">Video</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setAudioOutput((prev) => (prev === 'airpods' ? 'speaker' : 'airpods'))
                    }
                    className="flex-1 flex flex-col items-center gap-1.5 cursor-pointer group"
                  >
                    <span className="w-12 h-12 rounded-full bg-white hover:bg-slate-100 text-slate-900 flex items-center justify-center shadow-md transition-all">
                      {audioOutput === 'airpods' ? (
                        <Headphones className="w-5 h-5" />
                      ) : (
                        <Volume2 className="w-5 h-5" />
                      )}
                    </span>
                    <span className="text-[11.5px] font-medium text-slate-100 whitespace-nowrap">
                      {audioOutput === 'airpods' ? 'AirPods Pro' : 'Speaker'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={onEndCall}
                    className="flex-1 flex flex-col items-center gap-1.5 cursor-pointer group"
                  >
                    <span className="w-12 h-12 rounded-full bg-[#E11D48] hover:bg-[#BE123C] text-white flex items-center justify-center shadow-[0_6px_22px_rgba(225,29,72,0.5)] transition-all active:scale-95">
                      <PhoneOff className="w-5 h-5" />
                    </span>
                    <span className="text-[11.5px] font-medium text-slate-100">End</span>
                  </button>
                </div>
              </div>

              <div className="mt-2.5 w-28 h-1 rounded-full bg-white/35" aria-hidden="true" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
