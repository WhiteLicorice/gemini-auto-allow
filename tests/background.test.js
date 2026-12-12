const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT_DIR = path.resolve(__dirname, "..");
const MANIFEST_PATH = path.join(ROOT_DIR, "manifest.json");
const BACKGROUND_PATH = path.join(ROOT_DIR, "background.js");
const REFRESH_ALARM_NAME = "refresh-gemini-tabs";

async function flushPromises() {
  for (let i = 0; i < 5; i += 1) {
    await new Promise((resolve) => setImmediate(resolve));
  }
}

function createEvent() {
  const listeners = [];
  return {
    listeners,
    addListener(fn) {
      listeners.push(fn);
    },
    emit(...args) {
      for (const listener of listeners) {
        listener(...args);
      }
    }
  };
}

function loadBackground({
  initialTabs = [],
  existingAlarm = undefined,
  reloadImpl = async () => {}
} = {}) {
  const tabsState = { current: initialTabs };
  let storedAlarm = existingAlarm;

  const calls = {
    alarmsGet: [],
    alarmsCreate: [],
    tabsQuery: [],
    tabsReload: [],
    tabsUpdate: [],
    executeScript: [],
    warnings: []
  };

  const events = {
    onInstalled: createEvent(),
    onStartup: createEvent(),
    onActionClicked: createEvent(),
    onTabUpdated: createEvent(),
    onTabRemoved: createEvent(),
    onAlarm: createEvent()
  };

  const chrome = {
    runtime: {
      onInstalled: events.onInstalled,
      onStartup: events.onStartup
    },
    action: {
      onClicked: events.onActionClicked,
      setBadgeBackgroundColor: async () => {},
      setBadgeText: async () => {},
      setTitle: async () => {}
    },
    tabs: {
      onUpdated: events.onTabUpdated,
      onRemoved: events.onTabRemoved,
      query: async (queryInfo) => {
        calls.tabsQuery.push({ ...queryInfo });
        return tabsState.current;
      },
      update: async (tabId, props) => {
        calls.tabsUpdate.push({ tabId, props: { ...props } });
      },
      reload: async (tabId) => {
        calls.tabsReload.push(tabId);
        return reloadImpl(tabId);
      }
    },
    scripting: {
      executeScript: async (details) => {
        calls.executeScript.push({ ...details });
      }
    },
    alarms: {
      onAlarm: events.onAlarm,
      get: async (name) => {
        calls.alarmsGet.push(name);
        if (storedAlarm && storedAlarm.name === name) {
          return storedAlarm;
        }
        return undefined;
      },
      create: async (name, alarmInfo) => {
        const clonedInfo = { ...alarmInfo };
        calls.alarmsCreate.push({ name, alarmInfo: clonedInfo });
        storedAlarm = { name, ...clonedInfo };
      }
    }
  };

  const source = fs.readFileSync(BACKGROUND_PATH, "utf8");
  const context = vm.createContext({
    chrome,
    console: {
      warn: (...args) => calls.warnings.push(args),
      error: (...args) => calls.warnings.push(args),
      log: () => {}
    },
    Promise
  });

  const script = new vm.Script(source, { filename: "background.js" });
  script.runInContext(context);

  return {
    calls,
    events,
    setTabs(tabs) {
      tabsState.current = tabs;
    },
    setAlarm(alarm) {
      storedAlarm = alarm;
    }
  };
}

test("manifest.json requests alarms permission and bumps version to 1.3.0", () => {
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8"));

  assert.equal(manifest.version, "1.3.0");
  assert.ok(Array.isArray(manifest.permissions));
  assert.ok(manifest.permissions.includes("scripting"));
  assert.ok(manifest.permissions.includes("alarms"));
});

test("schedules periodic 30-minute refresh alarm on initial startup, onInstalled, and onStartup", async () => {
  const env = loadBackground();
  await flushPromises();

  assert.equal(env.events.onAlarm.listeners.length, 1);
  assert.deepEqual(env.calls.alarmsGet, [REFRESH_ALARM_NAME]);
  assert.deepEqual(env.calls.alarmsCreate, [
    { name: REFRESH_ALARM_NAME, alarmInfo: { periodInMinutes: 30 } }
  ]);

  // Simulate alarm cleared before onInstalled
  env.setAlarm(undefined);
  env.events.onInstalled.emit({ reason: "install" });
  await flushPromises();

  assert.equal(env.calls.alarmsGet.length, 2);
  assert.equal(env.calls.alarmsCreate.length, 2);
  assert.deepEqual(env.calls.alarmsCreate[1], {
    name: REFRESH_ALARM_NAME,
    alarmInfo: { periodInMinutes: 30 }
  });

  // Simulate alarm cleared before onStartup
  env.setAlarm(undefined);
  env.events.onStartup.emit();
  await flushPromises();

  assert.equal(env.calls.alarmsGet.length, 3);
  assert.equal(env.calls.alarmsCreate.length, 3);
  assert.deepEqual(env.calls.alarmsCreate[2], {
    name: REFRESH_ALARM_NAME,
    alarmInfo: { periodInMinutes: 30 }
  });
});

test("ensureRefreshAlarm is idempotent when alarm already exists with 30-minute period", async () => {
  const env = loadBackground({
    existingAlarm: { name: REFRESH_ALARM_NAME, periodInMinutes: 30 }
  });
  await flushPromises();

  assert.deepEqual(env.calls.alarmsGet, [REFRESH_ALARM_NAME]);
  assert.deepEqual(env.calls.alarmsCreate, []);

  env.events.onInstalled.emit({ reason: "update" });
  env.events.onStartup.emit();
  await flushPromises();

  assert.equal(env.calls.alarmsGet.length, 3);
  assert.deepEqual(env.calls.alarmsCreate, []);
});

test("ensureRefreshAlarm recreates alarm when existing alarm has a different periodInMinutes", async () => {
  const env = loadBackground({
    existingAlarm: { name: REFRESH_ALARM_NAME, periodInMinutes: 15 }
  });
  await flushPromises();

  assert.deepEqual(env.calls.alarmsGet, [REFRESH_ALARM_NAME]);
  assert.deepEqual(env.calls.alarmsCreate, [
    { name: REFRESH_ALARM_NAME, alarmInfo: { periodInMinutes: 30 } }
  ]);
});

test("onAlarm reloads eligible Gemini tabs and skips ineligible tabs", async () => {
  const env = loadBackground({
    initialTabs: [
      { id: 1, url: "https://gemini.google.com/app", discarded: false },
      { id: 2, url: "https://gemini.google.com/app/abc", discarded: true },
      { id: 3, url: "https://example.com/", discarded: false },
      { url: "https://gemini.google.com/app/no-id", discarded: false },
      { id: 4, url: "https://gemini.google.com/gem/123", discarded: false }
    ]
  });
  await flushPromises();

  env.calls.tabsQuery.length = 0;
  env.calls.tabsReload.length = 0;

  env.events.onAlarm.emit({ name: REFRESH_ALARM_NAME });
  await flushPromises();

  assert.deepEqual(env.calls.tabsQuery, [{ url: "https://gemini.google.com/*" }]);
  assert.deepEqual(env.calls.tabsReload, [1, 4]);
});

test("onAlarm ignores unrelated alarm names", async () => {
  const env = loadBackground({
    initialTabs: [{ id: 1, url: "https://gemini.google.com/app", discarded: false }]
  });
  await flushPromises();

  env.calls.tabsQuery.length = 0;
  env.calls.tabsReload.length = 0;

  env.events.onAlarm.emit({ name: "some-other-alarm" });
  await flushPromises();

  assert.deepEqual(env.calls.tabsQuery, []);
  assert.deepEqual(env.calls.tabsReload, []);
});

test("onAlarm continues reloading remaining tabs if one reload rejects", async () => {
  const reloadedOk = [];
  const env = loadBackground({
    initialTabs: [
      { id: 10, url: "https://gemini.google.com/app/1", discarded: false },
      { id: 20, url: "https://gemini.google.com/app/2", discarded: false },
      { id: 30, url: "https://gemini.google.com/app/3", discarded: false }
    ],
    reloadImpl: async (tabId) => {
      if (tabId === 20) {
        throw new Error("Tab was closed");
      }
      reloadedOk.push(tabId);
    }
  });
  await flushPromises();

  env.calls.tabsReload.length = 0;

  env.events.onAlarm.emit({ name: REFRESH_ALARM_NAME });
  await flushPromises();

  assert.deepEqual(env.calls.tabsReload, [10, 20, 30]);
  assert.deepEqual(reloadedOk, [10, 30]);
});
