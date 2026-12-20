import { useEffect, useState } from 'react';

interface AvatarProps {
  name: string;
  src?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  shape?: 'rounded' | 'circle';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
};

const TONE_PALETTE = [
  'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200',
  'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200',
  'bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-200',
  'bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-200',
  'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200',
];

function getInitials(name: string): string {
  const parts = name
    .replace(/^(dr\.?|prof\.?)\s+/i, '')
    .trim()
    .split(/\s+/);
  if (parts.length === 0) return 'CR';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getToneIndex(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) % TONE_PALETTE.length;
  }
  return Math.abs(hash);
}

export function Avatar({
  name,
  src,
  size = 'md',
  shape = 'rounded',
  className = '',
}: AvatarProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const sizeClass = SIZE_CLASSES[size];
  const radiusClass = shape === 'circle' ? 'rounded-full' : 'rounded-xl';

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${sizeClass} ${radiusClass} object-cover shrink-0 border border-slate-200/80 dark:border-slate-700/80 ${className}`}
      />
    );
  }

  return (
    <div
      aria-label={name}
      className={`${sizeClass} ${TONE_PALETTE[getToneIndex(name)]} ${radiusClass} font-bold flex items-center justify-center shrink-0 border border-slate-200/70 dark:border-slate-700/70 select-none ${className}`}
    >
      {getInitials(name)}
    </div>
  );
}
