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
      <rect x="2" y="2" width="60" height="60" rx="15" fill="#06111f" stroke="#64748b" strokeWidth="3" />
      <path d="M28 16H15c-5 0-8 3-8 8v3c0 5 3 8 8 8h10c5 0 8 3 8 8v3c0 5-3 8-8 8H8v8h25c9 0 15-6 15-15v-4c0-9-6-15-15-15H18c-2 0-3-1-3-3v-1c0-2 1-3 3-3h10z" fill="#f5f3ff" />
      <path d="M49 14c-12 0-20 9-20 23v5c0 14 8 23 20 23s20-9 20-23v-5c0-14-8-23-20-23zm0 9c7 0 11 6 11 14v5c0 8-4 14-11 14s-11-6-11-14v-5c0-8 4-14 11-14z" fill="#f5f3ff" fillRule="evenodd" />
      <rect x="11" y="50" width="21" height="3" rx="1.5" fill="#60a5fa" />
      <rect x="32" y="50" width="21" height="3" rx="1.5" fill="#a78bfa" />
    </svg>
  );
}