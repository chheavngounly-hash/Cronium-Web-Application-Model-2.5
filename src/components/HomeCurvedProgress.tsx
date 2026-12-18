interface HomeCurvedProgressProps {
  currentStep: 1 | 2 | 3;
  itemCount: number;
  hasInput: boolean;
  onJumpToStep?: (step: 1 | 2 | 3) => void;
  completedSteps: number[];
}

const STEP_META: Record<1 | 2 | 3, { title: string; shortLabel: string }> = {
  1: { title: 'Step 1 of 3 · Right Now', shortLabel: 'Right Now' },
  2: { title: 'Step 2 of 3 · Topics', shortLabel: 'Topics' },
  3: { title: 'Step 3 of 3 · Offline & Fun', shortLabel: 'Offline & Fun' },
};

export function HomeCurvedProgress({
  currentStep,
  itemCount,
  hasInput,
  onJumpToStep,
  completedSteps,
}: HomeCurvedProgressProps) {
  let percent = 15;
  if (currentStep === 1) {
    const boost = (hasInput ? 8 : 0) + Math.min(10, itemCount * 4);
    percent = Math.min(33, 15 + boost);
  } else if (currentStep === 2) {
    const boost = (hasInput ? 8 : 0) + Math.min(14, itemCount * 5);
    percent = Math.min(66, 45 + boost);
  } else {
    const boost = (hasInput ? 8 : 0) + Math.min(12, itemCount * 5);
    percent = Math.min(96, 76 + boost);
  }

  // Fill ratio (0..1) for each of the 3 curved arc segments
  const seg1Fill = currentStep > 1 ? 1 : Math.min(1, Math.max(0.42, percent / 33));
  const seg2Fill =
    currentStep > 2
      ? 1
      : currentStep === 2
        ? Math.min(1, Math.max(0.32, (percent - 33) / 33))
        : 0;
  const seg3Fill =
    currentStep === 3 ? Math.min(1, Math.max(0.3, (percent - 66) / 34)) : 0;

  // Approximate path lengths for the 3 gently arched segments along a subtle curve
  const SEG_LEN = 192;

  return (
    <div
      className="w-full space-y-2 select-none"
      aria-label={`Onboarding progress: ${Math.round(percent)}%`}
    >
      <div className="flex items-center justify-between gap-3 px-0.5">
        <span className="text-[13.5px] font-semibold text-slate-700 dark:text-slate-200 tracking-tight">
          {STEP_META[currentStep].title}
        </span>
        <span className="text-[13.5px] font-bold font-mono tabular-nums text-[#4F46E5] dark:text-[#818CF8]">
          {Math.round(percent)}%
        </span>
      </div>

      {/* Curved 3-step SVG Progress Bar */}
      <div className="relative w-full">
        <svg
          viewBox="0 0 620 26"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-[22px] overflow-visible"
          role="progressbar"
          aria-valuenow={Math.round(percent)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <defs>
            <linearGradient id="croniumCurveGrad1" x1="10" y1="20" x2="200" y2="8" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#5B3CF5" />
              <stop offset="100%" stopColor="#4F6AF5" />
            </linearGradient>
            <linearGradient id="croniumCurveGrad2" x1="214" y1="8" x2="406" y2="8" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#4F6AF5" />
              <stop offset="100%" stopColor="#2B8EF4" />
            </linearGradient>
            <linearGradient id="croniumCurveGrad3" x1="420" y1="8" x2="610" y2="20" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0EA5E9" />
              <stop offset="100%" stopColor="#10B981" />
            </linearGradient>
          </defs>

          {/* Segment 1: Left upward curve */}
          <path
            d="M 10 20 Q 105 9 198 7"
            stroke="currentColor"
            strokeWidth="7"
            strokeLinecap="round"
            className="text-slate-200/90 dark:text-slate-800"
          />
          <path
            d="M 10 20 Q 105 9 198 7"
            stroke="url(#croniumCurveGrad1)"
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={SEG_LEN}
            strokeDashoffset={SEG_LEN * (1 - seg1Fill)}
            className="transition-[stroke-dashoffset] duration-200 ease-out"
          />

          {/* Segment 2: Center gentle crown curve */}
          <path
            d="M 214 6.5 Q 310 3 406 6.5"
            stroke="currentColor"
            strokeWidth="7"
            strokeLinecap="round"
            className="text-slate-200/90 dark:text-slate-800"
          />
          {seg2Fill > 0 && (
            <path
              d="M 214 6.5 Q 310 3 406 6.5"
              stroke="url(#croniumCurveGrad2)"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={SEG_LEN}
              strokeDashoffset={SEG_LEN * (1 - seg2Fill)}
              className="transition-[stroke-dashoffset] duration-200 ease-out"
            />
          )}

          {/* Segment 3: Right downward curve */}
          <path
            d="M 422 7 Q 515 9 610 20"
            stroke="currentColor"
            strokeWidth="7"
            strokeLinecap="round"
            className="text-slate-200/90 dark:text-slate-800"
          />
          {seg3Fill > 0 && (
            <path
              d="M 422 7 Q 515 9 610 20"
              stroke="url(#croniumCurveGrad3)"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={SEG_LEN}
              strokeDashoffset={SEG_LEN * (1 - seg3Fill)}
              className="transition-[stroke-dashoffset] duration-200 ease-out"
            />
          )}
        </svg>

        {/* Step captions underneath the 3 curved arcs */}
        <div className="grid grid-cols-3 gap-2 pt-0.5 text-[11.5px]">
          {([1, 2, 3] as const).map((stepNum) => {
            const isActive = currentStep === stepNum;
            const isDone = completedSteps.includes(stepNum) || currentStep > stepNum;
            const clickable = Boolean(onJumpToStep) && (isDone || stepNum <= currentStep);

            return (
              <button
                key={stepNum}
                type="button"
                disabled={!clickable}
                onClick={() => clickable && onJumpToStep?.(stepNum)}
                className={`text-left sm:text-center truncate transition-colors ${
                  stepNum === 1
                    ? 'text-left'
                    : stepNum === 2
                      ? 'text-center'
                      : 'text-right'
                } ${
                  isActive
                    ? 'font-bold text-[#4F46E5] dark:text-[#818CF8]'
                    : isDone
                      ? 'font-medium text-slate-600 dark:text-slate-300 hover:text-[#4F46E5] cursor-pointer'
                      : 'font-medium text-slate-400 dark:text-slate-500 cursor-default'
                }`}
              >
                {stepNum}. {STEP_META[stepNum].shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
