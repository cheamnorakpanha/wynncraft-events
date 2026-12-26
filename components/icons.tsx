/** Small decorative icons on an 8x8 block grid. The text beside them says the same. */

export function DifficultyIcon({ level }: { level: 1 | 2 | 3 }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 26 8"
      shapeRendering="crispEdges"
      className="h-4 w-13"
    >
      {[0, 1, 2].map((index) => (
        <path
          key={index}
          transform={`translate(${index * 9} 0)`}
          fill={index < level ? "var(--foreground)" : "var(--line)"}
          d="M3 0h2v1h1v1h1v1h1v2h-1v1h-1v1h-1v1h-2v-1h-1v-1h-1v-1h-1v-2h1v-1h1v-1h1z"
        />
      ))}
    </svg>
  );
}

export function HourglassIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 8 8"
      shapeRendering="crispEdges"
      className="size-4"
    >
      <path
        fill="var(--foreground)"
        d="M0 0h8v1h-1v2h-1v2h1v2h1v1h-8v-1h1v-2h1v-2h-1v-2h-1z"
      />
      <path fill="var(--panel)" d="M2 1h4v1h-4zM3 5h2v1h-2z" />
    </svg>
  );
}

export function ShieldIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 14 14"
      shapeRendering="crispEdges"
      className="absolute inset-0 size-full"
    >
      <path
        fill="var(--line)"
        d="M0 1h5v-1h4v1h5v8h-1v2h-2v2h-2v1h-4v-1h-2v-2h-2v-2h-1z"
      />
      <path
        fill="var(--background)"
        d="M1 2h5v-1h2v1h5v6h-1v2h-2v2h-2v1h-2v-1h-2v-2h-2v-2h-1z"
      />
    </svg>
  );
}
