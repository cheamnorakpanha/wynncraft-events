import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { WorldEventsList } from "@/components/world-events-list";
import type {
  ScheduledWorldEvent,
  WorldEventsResponse,
} from "@/types/world-events";

const START = Date.parse("2026-01-01T12:00:00Z");
const SECOND = 1000;
const MINUTE = 60 * SECOND;
/** Longer than any refresh delay after the mock data expires. */
const ONE_REFRESH = 2 * MINUTE + 5 * SECOND;

function makeEvent(name: string, startsInMs: number): ScheduledWorldEvent {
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

const fetchMock = vi.fn<typeof fetch>();

/** Each request gets the current reply, with data that lasts 2 minutes. */
function replyWith(events: ScheduledWorldEvent[]) {
  fetchMock.mockImplementation(async () => {
    const body: WorldEventsResponse = {
      events,
      filterOptions: { difficulties: ["EASY"], lengths: ["SHORT"] },
      expiresAt: Date.now() + 2 * MINUTE,
    };
    return Response.json(body);
  });
}

function replyWithError() {
  fetchMock.mockImplementation(async () =>
    Response.json({ error: "Mock error" }, { status: 502 }),
  );
}

function shownEvents(): string[] {
  return screen
    .queryAllByRole("heading", { level: 3 })
    .map((heading) => heading.textContent ?? "");
}

async function wait(ms: number) {
  await act(() => vi.advanceTimersByTimeAsync(ms));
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
});

test("removes an event when its start time passes, and not before", async () => {
  replyWith([makeEvent("First", 30 * SECOND), makeEvent("Second", MINUTE)]);
  render(<WorldEventsList />);
  await wait(28 * SECOND);
  expect(shownEvents()).toEqual(["First", "Second"]);

  await wait(3 * SECOND);
  expect(shownEvents()).toEqual(["Second"]);
});

test("keeps the last good list when a request fails, then recovers", async () => {
  const later = makeEvent("Later", 20 * MINUTE);
  replyWith([later]);
  render(<WorldEventsList />);
  await wait(SECOND);

  replyWithError();
  await wait(ONE_REFRESH);
  expect(shownEvents()).toEqual(["Later"]);
  expect(screen.getByRole("alert").textContent).toMatch(/couldn't refresh/i);

  replyWith([later, makeEvent("New", 25 * MINUTE)]);
  await wait(ONE_REFRESH);
  expect(shownEvents()).toEqual(["Later", "New"]);
  expect(screen.queryByRole("alert")).toBeNull();
});

test("keeps an event that is missing from one response", async () => {
  const kept = makeEvent("Kept", 20 * MINUTE);
  const other = makeEvent("Other", 25 * MINUTE);
  replyWith([kept, other]);
  render(<WorldEventsList />);
  await wait(SECOND);

  replyWith([other]);
  await wait(ONE_REFRESH);
  expect(shownEvents()).toEqual(["Kept", "Other"]);

  replyWith([kept, other]);
  await wait(ONE_REFRESH);
  expect(shownEvents()).toEqual(["Kept", "Other"]);
});

test("drops an event that is missing from two responses in a row", async () => {
  const other = makeEvent("Other", 25 * MINUTE);
  replyWith([makeEvent("Cancelled", 20 * MINUTE), other]);
  render(<WorldEventsList />);
  await wait(SECOND);

  replyWith([other]);
  await wait(2 * ONE_REFRESH);
  expect(shownEvents()).toEqual(["Other"]);
});

test("keeps the list when one response is empty", async () => {
  replyWith([makeEvent("Kept", 20 * MINUTE)]);
  render(<WorldEventsList />);
  await wait(SECOND);

  replyWith([]);
  await wait(ONE_REFRESH);
  expect(shownEvents()).toEqual(["Kept"]);
});

test("uses the new time when an event is rescheduled", async () => {
  replyWith([makeEvent("Moved", 20 * MINUTE)]);
  render(<WorldEventsList />);
  await wait(SECOND);

  replyWith([makeEvent("Moved", 30 * MINUTE)]);
  await wait(ONE_REFRESH);
  expect(shownEvents()).toEqual(["Moved"]);
  expect(document.querySelector("time")?.dateTime).toBe(
    new Date(START + 30 * MINUTE).toISOString(),
  );
});

test("refreshes straight away after the computer was asleep", async () => {
  replyWith([makeEvent("Old", MINUTE)]);
  render(<WorldEventsList />);
  await wait(SECOND);

  // Asleep: the clock moves on, but timers don't run.
  replyWith([makeEvent("New", 65 * MINUTE)]);
  vi.setSystemTime(START + 60 * MINUTE);
  await wait(3 * SECOND);
  expect(shownEvents()).toEqual(["New"]);
});

test("keeps refreshing after a request that never finishes", async () => {
  const later = makeEvent("Later", 20 * MINUTE);
  replyWith([later]);
  render(<WorldEventsList />);
  await wait(SECOND);

  fetchMock.mockImplementation(
    (_url, options) =>
      new Promise((_resolve, reject) => {
        options?.signal?.addEventListener("abort", () =>
          reject(new Error("Aborted")),
        );
      }),
  );
  await wait(ONE_REFRESH);

  replyWith([later, makeEvent("New", 25 * MINUTE)]);
  await wait(ONE_REFRESH);
  expect(shownEvents()).toEqual(["Later", "New"]);
});
