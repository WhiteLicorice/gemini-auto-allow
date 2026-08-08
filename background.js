const GEMINI_URL_PATTERN = "https://gemini.google.com/*";
const GEMINI_ORIGIN = "https://gemini.google.com/";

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

chrome.runtime.onInstalled.addListener(() => {
  schedule(armAllGeminiTabs());
});

chrome.runtime.onStartup.addListener(() => {
  schedule(armAllGeminiTabs());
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

schedule(armAllGeminiTabs());
