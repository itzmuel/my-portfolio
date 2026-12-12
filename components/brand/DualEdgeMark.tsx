import { useId } from "react";

interface DualEdgeMarkProps {
  className?: string;
}

export function DualEdgeMark({ className = "" }: DualEdgeMarkProps) {
  const uniqueId = useId();
  return (
    <svg
      viewBox="0 0 320 420"
      role="img"
      aria-labelledby={`${uniqueId}-title ${uniqueId}-description`}
      className={className}
    >
      <title id={`${uniqueId}-title`}>Dual Edge professional philosophy</title>
      <desc id={`${uniqueId}-description`}>
        An abstract geometric sword with a blue engineering edge, a purple strategy edge, a neutral central spine, and a guarded handle.
      </desc>
      <path d="M160 18 204 82 184 282 160 282 136 282 116 82Z" fill="#0e1a31" stroke="#eef2ff" strokeWidth="2" />
      <path d="M160 18 160 282 136 282 116 82Z" fill="#60a5fa" opacity="0.92" />
      <path d="M160 18 204 82 184 282 160 282Z" fill="#a78bfa" opacity="0.92" />
      <rect x="114" y="282" width="92" height="18" rx="9" fill="#eef2ff" />
      <rect x="148" y="300" width="24" height="82" rx="12" fill="#0e1a31" stroke="#eef2ff" strokeWidth="2" />
      <circle cx="160" cy="382" r="12" fill="#f5f3ff" />
    </svg>
  );
}
