/** A short chime made in code, so there's no audio file to load. */

/** Three rising notes: pitch in Hz, and start in seconds. */
const NOTES = [
  { pitch: 659, start: 0 },
  { pitch: 880, start: 0.14 },
  { pitch: 1319, start: 0.28 },
];
const NOTE_SECONDS = 0.6;
const VOLUME = 0.2;
const READY_TIMEOUT_MS = 500;

let context: AudioContext | null = null;

/** Call from a click or key press. Browsers block sound until then. */
export function unlockSound() {
  if (typeof AudioContext === "undefined") return;
  context ??= new AudioContext();
  if (context.state !== "running") context.resume().catch(() => {});
}

/** Whether the chime can be heard. Waits a moment if it's just unlocking. */
export async function isSoundReady(): Promise<boolean> {
  if (!context) return false;
  if (context.state !== "running") {
    await Promise.race([
      context.resume().catch(() => {}),
      new Promise((resolve) => setTimeout(resolve, READY_TIMEOUT_MS)),
    ]);
  }
  return context.state === "running";
}

export function playChime() {
  if (!context) return;
  for (const { pitch, start } of NOTES) {
    const at = context.currentTime + start;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "triangle";
    oscillator.frequency.value = pitch;
    // A quick rise and a slow fade, like a bell.
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(VOLUME, at + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + NOTE_SECONDS);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(at);
    oscillator.stop(at + NOTE_SECONDS);
  }
}
