import { render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { WorldEventsList } from "@/components/world-events-list";
import {
  fetchMock,
  makeEvent,
  MINUTE,
  ONE_REFRESH,
  replyWith,
  replyWithError,
  SECOND,
  shownEvents,
  START,
  wait,
} from "./helpers";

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
