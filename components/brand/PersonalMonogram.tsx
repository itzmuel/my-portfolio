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
      <rect x="2" y="2" width="60" height="60" rx="15" fill="#06111f" stroke="#64748b" strokeWidth="1.5" />
      <path d="M28 18 H20 C11 18 11 31 20 31 H21 C31 31 31 44 21 44 H12" stroke="#EEF2FF" strokeWidth="4.5" strokeLinecap="round" fill="none" />
      <rect x="36" y="18" width="16" height="26" rx="8" stroke="#EEF2FF" strokeWidth="4.5" fill="none" />
      <rect x="11" y="50" width="21" height="3" rx="1.5" fill="#60a5fa" />
      <rect x="32" y="50" width="21" height="3" rx="1.5" fill="#a78bfa" />
    </svg>
  );
}