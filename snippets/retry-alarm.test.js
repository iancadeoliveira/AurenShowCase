// Simplified illustration of the test style (not the production suite).
// The real tests run the extension modules against a fake `chrome.*` environment so that
// alarms, storage and time are fully controlled.
const test = require("node:test");
const assert = require("node:assert/strict");
const { scheduleRetry, restoreRetry, clearRetry } = require("./retry-alarm");

function fakeChrome() {
  const alarms = new Map();
  const store = {};
  global.chrome = {
    alarms: {
      create: async (name, info) => { alarms.set(name, info); },
      get: async (name) => alarms.get(name),
      clear: async (name) => alarms.delete(name),
    },
    storage: { local: {
      set: async (o) => Object.assign(store, o),
      get: async (k) => ({ [k]: store[k] }),
      remove: async (k) => { delete store[k]; },
    } },
  };
  return { alarms, store };
}

test("the retry is a one-shot alarm and survives a worker restart", async () => {
  const { alarms, store } = fakeChrome();

  const when = await scheduleRetry(Date.now() + 5_000);
  assert.ok(when >= Date.now() + 29_000, "never earlier than the minimum delay");
  assert.equal("periodInMinutes" in alarms.get("sync-retry"), false, "no polling");

  alarms.clear();                                  // the browser dropped the alarm
  assert.equal(await restoreRetry(), true);        // startup restores it from storage
  assert.ok(alarms.has("sync-retry"));

  await clearRetry();
  assert.equal(alarms.has("sync-retry"), false);
  assert.equal("sync_retry_at" in store, false);
});
