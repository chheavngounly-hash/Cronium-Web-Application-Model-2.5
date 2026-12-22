import type { PlanTier, UserProfile } from '../types/cronium';

export type VerifyBadgeVariant = 'purple' | 'gold';

interface ScallopedVerifyBadgeProps {
  variant: VerifyBadgeVariant;
  size?: 'xs' | 'sm' | 'md';
  title?: string;
  className?: string;
}

/**
 * Outlined scalloped rosette seal with bold rounded checkmark.
 * - `purple` (#633BF5): Cronium Pro (2nd tier) verification badge
 * - `gold` (#F59E0B): Cronium Ultra (3rd tier) verification badge
 */
export function ScallopedVerifyBadge({
  variant,
  size = 'sm',
  title,
  className = '',
}: ScallopedVerifyBadgeProps) {
  const dim =
    size === 'xs'
      ? 'w-4 h-4'
      : size === 'md'
        ? 'w-5 h-5'
        : 'w-[18px] h-[18px]';

  const strokeColor =
    variant === 'gold'
      ? 'text-[#F59E0B] dark:text-[#FBBF24]'
      : 'text-[#633BF5] dark:text-[#818CF8]';

  const resolvedTitle =
    title ??
    (variant === 'gold'
      ? 'Cronium Ultra Gold Verified'
      : 'Cronium Pro Purple Verified');

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 ${dim} ${strokeColor} ${className}`}
      title={resolvedTitle}
      aria-label={resolvedTitle}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="w-full h-full"
        aria-hidden="true"
      >
        <path
          d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"
          stroke="currentColor"
          strokeWidth="2.35"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="m9 12 2 2 4-4"
          stroke="currentColor"
          strokeWidth="2.45"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

/**
 * Resolves the verification badge variant for a user profile.
 * Users on the Free tier (no subscription) or slate badge have NO badge (`null`).
 */
export function resolveUserBadgeVariant(
  tier?: PlanTier,
  verifiedColor?: UserProfile['verifiedColor']
): VerifyBadgeVariant | null {
  if (tier === 'free') return null;
  if (tier === 'pro') return 'gold';
  if (tier === 'plus') return 'purple';
  if (verifiedColor === 'amber') return 'gold';
  if (verifiedColor === 'emerald') return 'purple';
  return null;
}
