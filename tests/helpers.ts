import { act, cleanup, screen } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";
import type {
  ScheduledWorldEvent,
  WorldEventsResponse,
} from "@/types/world-events";

export const START = Date.parse("2026-01-01T12:00:00Z");
export const SECOND = 1000;
export const MINUTE = 60 * SECOND;
/** Longer than any refresh delay after the mock data expires. */
export const ONE_REFRESH = 2 * MINUTE + 5 * SECOND;

export function makeEvent(name: string, startsInMs: number): ScheduledWorldEvent {
  const position = { x: 1, y: 2, z: 3 };
  return {
    name,
    internalName: name.toLowerCase(),
    lore: "Mock lore",
    difficulty: "EASY",
    level: 10,
    length: "SHORT",
    rewardPerLevel: { "1": ["Mock reward"] },
    requirements: [],
    location: [
      {
        event: position,
        spawn: position,
        reward: position,
        radius: 1,
        spawnRadius: 1,
      },
    ],
    schedule: new Date(START + startsInMs).toISOString(),
  };
}

export const fetchMock = vi.fn<typeof fetch>();

/** Each request gets the current reply, with data that lasts 2 minutes. */
export function replyWith(events: ScheduledWorldEvent[]) {
  fetchMock.mockImplementation(async () => {
    const body: WorldEventsResponse = {
      events,
      filterOptions: { difficulties: ["EASY"], lengths: ["SHORT"] },
      expiresAt: Date.now() + 2 * MINUTE,
    };
    return Response.json(body);
  });
}

export function replyWithError() {
  fetchMock.mockImplementation(async () =>
    Response.json({ error: "Mock error" }, { status: 502 }),
  );
}

export function shownEvents(): string[] {
  return screen
    .queryAllByRole("heading", { level: 3 })
    .map((heading) => heading.textContent ?? "");
}

export async function wait(ms: number) {
  // A second at a time, so the page updates on every tick as it really does.
  for (let left = ms; left >= 0; left -= SECOND) {
    await act(() => vi.advanceTimersByTimeAsync(Math.min(left, SECOND)));
  }
}

beforeEach(() => {
  vi.useFakeTimers({ now: START });
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  fetchMock.mockReset();
  localStorage.clear();
});
