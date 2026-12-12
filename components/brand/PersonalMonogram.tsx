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
      <text x="32" y="43" textAnchor="middle" fill="#f5f3ff" fontFamily="Georgia,serif" fontSize="28" fontWeight="700" letterSpacing="-2">SO</text>
      <rect x="11" y="50" width="21" height="3" rx="1.5" fill="#60a5fa" />
      <rect x="32" y="50" width="21" height="3" rx="1.5" fill="#a78bfa" />
    </svg>
  );
}