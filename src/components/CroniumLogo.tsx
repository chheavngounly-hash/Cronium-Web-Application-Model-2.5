interface CroniumLogoProps {
  size?: number;
  className?: string;
}

export function CroniumLogo({ size = 32, className = '' }: CroniumLogoProps) {
  return (
    <img
      src="/assets/aistudio/Cronium_brand_new_logo_18b0ec17.jpeg"
      alt="Cronium logo"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={`object-contain shrink-0 select-none mix-blend-multiply dark:mix-blend-normal dark:rounded-lg dark:bg-white dark:p-[2px] ${className}`}
    />
  );
}
