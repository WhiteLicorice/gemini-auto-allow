const GEMINI_URL_PATTERN = "https://gemini.google.com/*";
const GEMINI_ORIGIN = "https://gemini.google.com/";
const REFRESH_ALARM_NAME = "refresh-gemini-tabs";
const REFRESH_INTERVAL_MINUTES = 30;

function isGeminiUrl(url) {
  return typeof url === "string" && url.startsWith(GEMINI_ORIGIN);
}

function schedule(task) {
  void task.catch((error) => {
    console.warn("[Gemini Auto Allow] Não foi possível reativar uma aba.", error);
  });
}

async function armTab(tab) {
  if (!tab.id || !isGeminiUrl(tab.url) || tab.discarded) return false;

  await chrome.tabs.update(tab.id, { autoDiscardable: false });
  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    files: ["content.js"]
  });

  return true;
}

async function armAllGeminiTabs() {
  const tabs = await chrome.tabs.query({ url: GEMINI_URL_PATTERN });
  const results = await Promise.allSettled(tabs.map(armTab));
  const armedTabs = results.filter(
    (result) => result.status === "fulfilled" && result.value
  ).length;

  await chrome.action.setBadgeBackgroundColor({ color: "#2563eb" });
  await chrome.action.setBadgeText({ text: armedTabs ? String(armedTabs) : "" });
  await chrome.action.setTitle({
    title: `${armedTabs} aba(s) do Gemini monitorada(s)`
  });
}

async function ensureRefreshAlarm() {
  const existing = await chrome.alarms.get(REFRESH_ALARM_NAME);
  if (existing && existing.periodInMinutes === REFRESH_INTERVAL_MINUTES) return;

  await chrome.alarms.create(REFRESH_ALARM_NAME, {
    periodInMinutes: REFRESH_INTERVAL_MINUTES
  });
}

async function refreshTab(tab) {
  if (!tab.id || !isGeminiUrl(tab.url) || tab.discarded) return false;

  await chrome.tabs.reload(tab.id);
  return true;
}

async function refreshAllGeminiTabs() {
  const tabs = await chrome.tabs.query({ url: GEMINI_URL_PATTERN });
  await Promise.allSettled(tabs.map(refreshTab));
}

chrome.runtime.onInstalled.addListener(() => {
  schedule(armAllGeminiTabs());
  schedule(ensureRefreshAlarm());
});

chrome.runtime.onStartup.addListener(() => {
  schedule(armAllGeminiTabs());
  schedule(ensureRefreshAlarm());
});

chrome.action.onClicked.addListener(() => {
  schedule(armAllGeminiTabs());
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status !== "complete" || !isGeminiUrl(tab.url)) return;

  schedule(armTab({ ...tab, id: tabId }).then(() => armAllGeminiTabs()));
});

chrome.tabs.onRemoved.addListener(() => {
  schedule(armAllGeminiTabs());
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name !== REFRESH_ALARM_NAME) return;

  schedule(refreshAllGeminiTabs());
});

schedule(armAllGeminiTabs());
schedule(ensureRefreshAlarm());
