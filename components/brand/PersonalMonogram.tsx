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
      <path d="M14 18h12l6 9 6-9h12l-10 14 11 14H39l-7-10-7 10H13l11-14z" fill="#f5f3ff" />
      <circle cx="20" cy="20" r="3" fill="#60a5fa" />
      <circle cx="44" cy="44" r="3" fill="#a78bfa" />
    </svg>
  );
}