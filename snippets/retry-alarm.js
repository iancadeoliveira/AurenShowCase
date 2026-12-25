// Simplified illustration (not production code).
// Manifest V3 service workers are killed when idle, so a retry cannot be a setTimeout or
// a periodic timer. It is a single persistent alarm, plus the deadline kept in storage so
// it can be restored if the alarm is lost.

const ALARM = "sync-retry";
const DEADLINE_KEY = "sync_retry_at";
const MIN_DELAY_MS = 30_000; // Chrome's practical floor for alarms

async function scheduleRetry(dueAtMs) {
  const when = Math.max(dueAtMs, Date.now() + MIN_DELAY_MS);
  await chrome.alarms.clear(ALARM);
  await chrome.alarms.create(ALARM, { when }); // one-shot: no periodInMinutes
  await chrome.storage.local.set({ [DEADLINE_KEY]: when });
  return when;
}

// Called on worker startup: bring the alarm back if it vanished.
async function restoreRetry() {
  const { [DEADLINE_KEY]: when } = await chrome.storage.local.get(DEADLINE_KEY);
  if (!when) return false;
  if (await chrome.alarms.get(ALARM)) return true;
  await chrome.alarms.create(ALARM, { when: Math.max(when, Date.now() + 1000) });
  return true;
}

async function clearRetry() {
  await chrome.alarms.clear(ALARM);
  await chrome.storage.local.remove(DEADLINE_KEY);
}

module.exports = { scheduleRetry, restoreRetry, clearRetry };
