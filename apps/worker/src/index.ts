const intervalMs = Math.max(5_000, Number(process.env.WORKER_INTERVAL_MS ?? 60_000));
let running = false;
let stopping = false;

async function runJob() {
  if (running || stopping) return;
  running = true;
  try {
    // Replace with scheduled tasks (cleanup, reminders, queue consumers, webhook reconciliation)
    console.log(JSON.stringify({ level: "info", job: "heartbeat", at: new Date().toISOString() }));
  } catch (error) {
    console.error(JSON.stringify({ level: "error", job: "heartbeat", error: String(error) }));
  } finally {
    running = false;
  }
}

void runJob();
const timer = setInterval(() => void runJob(), intervalMs);

const shutdown = () => {
  stopping = true;
  clearInterval(timer);
  const wait = setInterval(() => {
    if (!running) {
      clearInterval(wait);
      process.exit(0);
    }
  }, 100);
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
