interface DualEdgeMarkProps {
  engineeringActive?: boolean;
  strategyActive?: boolean;
  className?: string;
}

export function DualEdgeMark({ engineeringActive = false, strategyActive = false, className = "" }: DualEdgeMarkProps) {
  return (
    <svg
      viewBox="0 0 320 420"
      role="img"
      aria-labelledby="dual-edge-title dual-edge-description"
      className={className}
    >
      <title id="dual-edge-title">Dual Edge professional philosophy</title>
      <desc id="dual-edge-description">
        An abstract geometric sword with a blue engineering edge, a purple strategy edge, a neutral central spine, and a guarded handle.
      </desc>
      <path d="M160 18 204 82 184 286 160 352 136 286 116 82Z" fill="#0e1a31" stroke="#eef2ff" strokeWidth="2" />
      <path d="M160 18 160 352 136 286 116 82Z" fill={engineeringActive ? "#60a5fa" : "#3b82f6"} opacity={engineeringActive ? "1" : "0.78"} />
      <path d="M160 18 204 82 184 286 160 352Z" fill={strategyActive ? "#c4b5fd" : "#8b5cf6"} opacity={strategyActive ? "1" : "0.78"} />
      <rect x="114" y="282" width="92" height="18" rx="9" fill="#eef2ff" />
      <rect x="148" y="300" width="24" height="82" rx="12" fill="#0e1a31" stroke="#eef2ff" strokeWidth="2" />
      <circle cx="160" cy="382" r="12" fill="#f5f3ff" />
    </svg>
  );
}
