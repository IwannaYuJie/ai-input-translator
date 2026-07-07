const DEFAULT_SETTINGS = {
  baseUrl: "https://api.openai.com/v1",
  apiKey: "",
  model: "gpt-4o-mini",
  targetLanguage: "English"
};

const form = document.getElementById("settings-form");
const statusElement = document.getElementById("status");
const fields = {
  baseUrl: document.getElementById("base-url"),
  apiKey: document.getElementById("api-key"),
  model: document.getElementById("model"),
  targetLanguage: document.getElementById("target-language")
};

initialize();

async function initialize() {
  const settings = await chrome.storage.sync.get(Object.keys(DEFAULT_SETTINGS));
  const merged = { ...DEFAULT_SETTINGS, ...settings };

  fields.baseUrl.value = merged.baseUrl;
  fields.apiKey.value = merged.apiKey;
  fields.model.value = merged.model;
  fields.targetLanguage.value = merged.targetLanguage;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const nextSettings = {
    baseUrl: fields.baseUrl.value.trim(),
    apiKey: fields.apiKey.value.trim(),
    model: fields.model.value.trim(),
    targetLanguage:
      fields.targetLanguage.value.trim() || DEFAULT_SETTINGS.targetLanguage
  };

  await chrome.storage.sync.set(nextSettings);
  statusElement.textContent = "已保存。";

  window.setTimeout(() => {
    if (statusElement.textContent === "已保存。") {
      statusElement.textContent = "";
    }
  }, 2000);
});
