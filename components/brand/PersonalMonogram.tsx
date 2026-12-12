interface PersonalMonogramProps {
  size?: number;
  className?: string;
}

export function PersonalMonogram({ size = 44, className = "" }: PersonalMonogramProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label="Samuel Onyenwe monogram"
      className={className}
    >
      <rect width="64" height="64" rx="14" fill="#06111f" />
      <path d="M10 16h19v7H18c-2 0-3 1-3 3v2c0 2 1 3 3 3h8c8 0 13 5 13 13v5c0 7-5 12-13 12H9v-8h17c3 0 5-2 5-5v-4c0-3-2-5-5-5h-8c-7 0-12-5-12-12v-2c0-6 2-9 4-9z" fill="#f5f3ff" />
      <path d="M48 16c10 0 17 8 17 18S58 52 48 52 31 44 31 34s7-18 17-18zm0 8c-6 0-10 4-10 10s4 10 10 10 10-4 10-10-4-10-10-10z" fill="#f5f3ff" fillRule="evenodd" />
      <rect x="11" y="50" width="21" height="3" rx="1.5" fill="#60a5fa" />
      <rect x="32" y="50" width="21" height="3" rx="1.5" fill="#a78bfa" />
    </svg>
  );
}