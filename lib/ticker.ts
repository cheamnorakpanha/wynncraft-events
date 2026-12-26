/**
 * Calls back every second and returns a function to stop. Runs in a worker,
 * because browsers slow a background tab's own timers to once a minute, which
 * would make alerts late.
 */
export function startTicker(onTick: () => void): () => void {
  if (typeof Worker !== "undefined") {
    try {
      const url = URL.createObjectURL(
        new Blob(["setInterval(() => postMessage(0), 1000)"], {
          type: "text/javascript",
        }),
      );
      const worker = new Worker(url);
      URL.revokeObjectURL(url);
      worker.onmessage = onTick;
      return () => worker.terminate();
    } catch {
      // Fall through to a normal timer.
    }
  }
  const timer = setInterval(onTick, 1000);
  return () => clearInterval(timer);
}
