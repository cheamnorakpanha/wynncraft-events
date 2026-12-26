import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";
import { WorldEventsList } from "@/components/world-events-list";
import { isSoundReady, playChime } from "@/lib/chime";
import {
  makeEvent,
  MINUTE,
  ONE_REFRESH,
  replyWith,
  SECOND,
  shownEvents,
  wait,
} from "./helpers";

vi.mock("@/lib/chime", () => ({
  unlockSound: vi.fn(),
  isSoundReady: vi.fn(),
  playChime: vi.fn(),
}));

const sent: string[] = [];
const silent: (boolean | null | undefined)[] = [];
let answer: NotificationPermission;
const requestPermission = vi.fn();

class MockNotification {
  static permission: NotificationPermission = "default";
  static requestPermission = requestPermission;
  onclick = null;
  constructor(title: string, options?: NotificationOptions) {
    sent.push(title);
    silent.push(options?.silent);
  }
  close() {}
}

beforeEach(() => {
  sent.length = 0;
  silent.length = 0;
  vi.mocked(playChime).mockReset();
  vi.mocked(isSoundReady).mockReset().mockResolvedValue(true);
  answer = "granted";
  MockNotification.permission = "default";
  requestPermission.mockReset();
  requestPermission.mockImplementation(async () => {
    MockNotification.permission = answer;
    return answer;
  });
  vi.stubGlobal("Notification", MockNotification);
});

async function open() {
  render(<WorldEventsList />);
  await wait(SECOND);
}

function getBell(name: string) {
  return screen.getByRole("button", { name: `Alerts for ${name}` });
}

async function press(button: HTMLElement) {
  fireEvent.click(button);
  await wait(0);
}

function getPageAlerts() {
  return screen.getByRole("region", { name: "Page alerts" }).textContent;
}

function isOn(name: string) {
  return getBell(name).getAttribute("aria-pressed") === "true";
}

test("the bell turns on and off, and is remembered after a reload", async () => {
  replyWith([makeEvent("Spiders", 20 * MINUTE)]);
  await open();
  expect(isOn("Spiders")).toBe(false);

  await press(getBell("Spiders"));
  expect(isOn("Spiders")).toBe(true);
  expect(getPageAlerts()).toMatch(/keep this site open/i);
  cleanup();
  await open();
  expect(isOn("Spiders")).toBe(true);

  await press(getBell("Spiders"));
  expect(isOn("Spiders")).toBe(false);
  cleanup();
  await open();
  expect(isOn("Spiders")).toBe(false);
});

test("asks for permission on the first press only", async () => {
  answer = "default"; // The question was closed without an answer.
  replyWith([makeEvent("One", 20 * MINUTE), makeEvent("Two", 20 * MINUTE)]);
  await open();
  expect(requestPermission).not.toHaveBeenCalled();

  await press(getBell("One"));
  await press(getBell("Two"));
  await press(getBell("Two"));
  await press(getBell("Two"));
  expect(requestPermission).toHaveBeenCalledTimes(1);
});

test("notifies once, 1 minute before the start", async () => {
  replyWith([makeEvent("Spiders", 5 * MINUTE), makeEvent("Other", 5 * MINUTE)]);
  await open();
  await press(getBell("Spiders"));

  await wait(3 * MINUTE + 57 * SECOND);
  expect(sent).toEqual([]);
  await wait(3 * SECOND);
  expect(sent).toEqual(["Spiders starts in 1 minute"]);

  // Not again on later ticks, after switching off and on, or after a reload.
  await press(getBell("Spiders"));
  await press(getBell("Spiders"));
  cleanup();
  await open();
  await wait(2 * MINUTE);
  expect(sent).toHaveLength(1);
});

test("notifies right away with less than 1 minute left", async () => {
  replyWith([makeEvent("Spiders", 31 * SECOND)]);
  await open();
  await press(getBell("Spiders"));
  expect(sent).toEqual(["Spiders starts in 30 seconds"]);
});

test("stays on for future runs of the same event", async () => {
  replyWith([makeEvent("Spiders", 90 * SECOND)]);
  await open();
  await press(getBell("Spiders"));
  await wait(MINUTE);
  expect(sent).toHaveLength(1);

  replyWith([makeEvent("Spiders", 10 * MINUTE)]);
  await wait(ONE_REFRESH);
  expect(isOn("Spiders")).toBe(true);
  await wait(6 * MINUTE);
  expect(sent).toHaveLength(2);
});

test("doesn't notify after the bell is turned off", async () => {
  replyWith([makeEvent("Spiders", 5 * MINUTE)]);
  await open();
  await press(getBell("Spiders"));
  await press(getBell("Spiders"));
  await wait(6 * MINUTE);
  expect(sent).toEqual([]);
});

test("notifies when filters hide the card", async () => {
  replyWith([makeEvent("Spiders", 3 * MINUTE), makeEvent("Other", MINUTE * 9)]);
  await open();
  await press(getBell("Spiders"));
  fireEvent.change(screen.getByRole("searchbox"), {
    target: { value: "other" },
  });
  expect(shownEvents()).toEqual(["Other"]);

  await wait(2 * MINUTE);
  expect(sent).toEqual(["Spiders starts in 1 minute"]);
});

test("lists alerts for events without a card, and can turn them off", async () => {
  replyWith([makeEvent("Spiders", 30 * SECOND)]);
  await open();
  await press(getBell("Spiders"));
  await wait(40 * SECOND);
  expect(shownEvents()).toEqual([]);

  const panel = within(screen.getByRole("region", { name: "Alerts on" }));
  expect(panel.getByText("Spiders")).toBeTruthy();
  expect(panel.getByText(/keep this site open/i)).toBeTruthy();
  await press(
    panel.getByRole("button", { name: "Turn off alerts for Spiders" }),
  );
  expect(screen.queryByRole("region", { name: "Alerts on" })).toBeNull();
});

test("notifies once when two tabs are open", async () => {
  replyWith([makeEvent("Spiders", 3 * MINUTE)]);
  render(<WorldEventsList />);
  await open();
  await press(screen.getAllByRole("button", { name: /^Alerts for/ })[0]);
  await wait(3 * MINUTE);
  expect(sent).toHaveLength(1);
});

test("shows an alert on the page when notifications are blocked", async () => {
  answer = "denied";
  replyWith([makeEvent("Spiders", 3 * MINUTE)]);
  await open();
  await press(getBell("Spiders"));
  expect(getPageAlerts()).toMatch(/are blocked/);

  await wait(2 * MINUTE);
  expect(sent).toEqual([]);
  expect(getPageAlerts()).toContain(
    "Spiders starts in 1 minute.",
  );
  screen.getAllByRole("button", { name: "Dismiss" }).forEach((button) => {
    fireEvent.click(button);
  });
  await wait(30 * SECOND);
  expect(getPageAlerts()).toBe("");
});

test("shows an alert on the page when notifications are unsupported", async () => {
  vi.stubGlobal("Notification", undefined);
  replyWith([makeEvent("Spiders", 31 * SECOND)]);
  await open();
  await press(getBell("Spiders"));
  const text = getPageAlerts();
  expect(text).toMatch(/doesn't support notifications/);
  expect(text).toContain("Spiders starts in 30 seconds.");
});

test("shows an alert on the page when the browser refuses to notify", async () => {
  class RefusingNotification extends MockNotification {
    constructor(title: string) {
      super(title);
      throw new TypeError("Illegal constructor");
    }
  }
  vi.stubGlobal("Notification", RefusingNotification);
  RefusingNotification.permission = "granted";
  replyWith([makeEvent("Spiders", 31 * SECOND)]);
  await open();
  await press(getBell("Spiders"));
  expect(getPageAlerts()).toContain(
    "Spiders starts in 30 seconds.",
  );
  expect(screen.getByText(/doesn't allow notifications/)).toBeTruthy();
});

function getSoundSwitch() {
  return screen.getByRole("switch", { name: /sound/i });
}

test("chimes once for alerts at the same moment, without a second sound", async () => {
  replyWith([makeEvent("One", 3 * MINUTE), makeEvent("Two", 3 * MINUTE)]);
  await open();
  await press(getBell("One"));
  await press(getBell("Two"));
  expect(playChime).not.toHaveBeenCalled();

  await wait(2 * MINUTE);
  expect(sent).toHaveLength(2);
  expect(playChime).toHaveBeenCalledTimes(1);
  expect(silent).toEqual([true, true]);
});

test("chimes for alerts shown on the page too", async () => {
  answer = "denied";
  replyWith([makeEvent("Spiders", 31 * SECOND)]);
  await open();
  await press(getBell("Spiders"));
  expect(playChime).toHaveBeenCalledTimes(1);
});

test("the sound can be turned off, and that is remembered", async () => {
  replyWith([makeEvent("Spiders", 3 * MINUTE)]);
  await open();
  await press(getBell("Spiders"));
  expect(getSoundSwitch().getAttribute("aria-checked")).toBe("true");
  await press(getSoundSwitch());
  cleanup();
  await open();
  expect(getSoundSwitch().getAttribute("aria-checked")).toBe("false");

  await wait(2 * MINUTE);
  expect(sent).toHaveLength(1);
  expect(silent).toEqual([true]);
  expect(playChime).not.toHaveBeenCalled();

  // Turning it back on plays it once.
  await press(getSoundSwitch());
  expect(playChime).toHaveBeenCalledTimes(1);
});

test("leaves the system sound on while the browser blocks the chime", async () => {
  vi.mocked(isSoundReady).mockResolvedValue(false);
  replyWith([makeEvent("Spiders", 31 * SECOND)]);
  await open();
  await press(getBell("Spiders"));
  expect(playChime).not.toHaveBeenCalled();
  expect(silent).toEqual([false]);
});
