import { formatRequirement } from "@/lib/format";
import type { ScheduledWorldEvent } from "@/types/world-events";

export function WorldEventDetails({ event }: { event: ScheduledWorldEvent }) {
  return (
    <details className="mt-3 border-t border-foreground/15 pt-3 text-sm">
      <summary className="cursor-pointer font-medium">Details</summary>
      <p className="mt-3 italic">{event.lore}</p>
      <dl className="mt-4 space-y-4">
        <div>
          <dt className="font-semibold">
            {event.location.length > 1 ? "Possible locations" : "Location"}
          </dt>
          {event.location.map(({ event: { x, y, z } }) => (
            <dd key={`${x},${y},${z}`} className="tabular-nums">
              X {x}, Y {y}, Z {z}
            </dd>
          ))}
        </div>
        <div>
          <dt className="font-semibold">Requirements</dt>
          {event.requirements.length === 0 && <dd>None</dd>}
          {event.requirements.map((requirement) => (
            <dd key={`${requirement.type}-${requirement.value}`}>
              {formatRequirement(requirement)}
            </dd>
          ))}
        </div>
        <div>
          <dt className="font-semibold">Rewards</dt>
          {Object.entries(event.rewardPerLevel).map(([level, rewards]) => (
            <dd key={level}>
              Level {level}+: {rewards.map(formatReward).join(", ")}
            </dd>
          ))}
        </div>
      </dl>
    </details>
  );
}

/** Some rewards start with "+", e.g. "+Exclusive Item". */
function formatReward(reward: string): string {
  return reward.replace(/^\+/, "");
}
