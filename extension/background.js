const DEFAULT_SETTINGS = {
  baseUrl: "https://api.openai.com/v1",
  apiKey: "",
  model: "gpt-4o-mini",
  targetLanguage: "English"
};

chrome.runtime.onInstalled.addListener(async () => {
  const current = await chrome.storage.sync.get(Object.keys(DEFAULT_SETTINGS));
  const nextSettings = { ...DEFAULT_SETTINGS, ...current };
  await chrome.storage.sync.set(nextSettings);
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type !== "translate-text") {
    return false;
  }

  translateText(message.payload)
    .then((result) => sendResponse({ ok: true, result }))
    .catch((error) => sendResponse({ ok: false, error: error.message }));

  return true;
});

async function translateText(payload) {
  const settings = await chrome.storage.sync.get(Object.keys(DEFAULT_SETTINGS));
  const config = { ...DEFAULT_SETTINGS, ...settings };

  if (!config.baseUrl?.trim()) {
    throw new Error("请先在扩展设置中填写 Base URL。");
  }

  if (!config.apiKey?.trim()) {
    throw new Error("请先在扩展设置中填写 API Key。");
  }

  if (!config.model?.trim()) {
    throw new Error("请先在扩展设置中填写模型名称。");
  }

  const inputText = String(payload?.text ?? "").trim();
  if (!inputText) {
    throw new Error("没有可翻译的内容。");
  }

  const targetLanguage = String(
    payload?.targetLanguage || config.targetLanguage || DEFAULT_SETTINGS.targetLanguage
  ).trim();

  const endpoint = buildChatCompletionsUrl(config.baseUrl);
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey.trim()}`
    },
    body: JSON.stringify({
      model: config.model.trim(),
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content:
            "You are a translation engine. Translate the user's input into the requested target language. Return only the translated text, without explanations, quotes, markdown, or notes."
        },
        {
          role: "user",
          content: `Target language: ${targetLanguage}\n\nText:\n${inputText}`
        }
      ]
    })
  });

  const data = await safeJson(response);
  if (!response.ok) {
    const message =
      data?.error?.message ||
      data?.message ||
      `请求失败，状态码 ${response.status}`;
    throw new Error(message);
  }

  const translated =
    data?.choices?.[0]?.message?.content ||
    data?.choices?.[0]?.text ||
    "";

  if (!translated.trim()) {
    throw new Error("接口没有返回翻译结果。");
  }

  return {
    translatedText: translated.trim(),
    targetLanguage
  };
}

function buildChatCompletionsUrl(baseUrl) {
  const normalized = baseUrl.trim().replace(/\/+$/, "");
  return normalized.endsWith("/chat/completions")
    ? normalized
    : `${normalized}/chat/completions`;
}

async function safeJson(response) {
  const text = await response.text();
  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch (_error) {
    return { message: text };
  }
}
