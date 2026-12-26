export function AlertBell({
  eventName,
  isOn,
  onToggle,
  className = "",
}: {
  eventName: string;
  isOn: boolean;
  onToggle: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={isOn}
      aria-label={`Alerts for ${eventName}`}
      title={isOn ? "Alerts on" : "Alerts off"}
      onClick={onToggle}
      className={`flex size-11 cursor-pointer items-center justify-center border-2 ${
        isOn
          ? "border-background bg-accent text-background hover:bg-foreground"
          : "border-foreground/70 bg-background text-foreground hover:border-accent hover:text-accent"
      } ${className}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 14 14"
        shapeRendering="crispEdges"
        className="size-7"
        fill="currentColor"
      >
        {isOn ? (
          // Solid and ringing
          <path d="M6 1h2v1h1v1h1v5h1v2h-8v-2h1v-5h1v-1h1zM6 11h2v2h-2zM1 2h1v4h-1zM12 2h1v4h-1z" />
        ) : (
          // Outline only
          <path
            fillRule="evenodd"
            d="M6 1h2v1h1v1h1v5h1v2h-8v-2h1v-5h1v-1h1zM6 3h2v1h1v5h-4v-5h1zM6 11h2v2h-2z"
          />
        )}
      </svg>
    </button>
  );
}
