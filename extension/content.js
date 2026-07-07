const FLOAT_BUTTON_ID = "ai-input-translator-button";
const SUPPORTED_EDITABLE_SELECTOR =
  'input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="file"]):not([type="hidden"]):not([disabled]):not([readonly]), textarea:not([disabled]):not([readonly]), [contenteditable]:not([contenteditable="false"])';

let activeElement = null;
let buttonElement = null;
let toastElement = null;
let statusTimer = null;
let translating = false;

init();

function init() {
  createButton();
  createToast();
  document.addEventListener("focusin", handleFocusIn, true);
  document.addEventListener("input", handleInput, true);
  document.addEventListener("click", handleDocumentClick, true);
  window.addEventListener("scroll", repositionButton, true);
  window.addEventListener("resize", repositionButton, true);
}

function createButton() {
  buttonElement = document.createElement("button");
  buttonElement.id = FLOAT_BUTTON_ID;
  buttonElement.type = "button";
  buttonElement.textContent = "译";
  buttonElement.title = "翻译当前输入";
  buttonElement.hidden = true;
  buttonElement.setAttribute("aria-label", "翻译当前输入");
  buttonElement.addEventListener("pointerdown", handleButtonPointerDown);
  buttonElement.addEventListener("click", handleTranslateClick);
  document.documentElement.appendChild(buttonElement);
}

function createToast() {
  toastElement = document.createElement("div");
  toastElement.id = "ai-input-translator-toast";
  toastElement.hidden = true;
  document.documentElement.appendChild(toastElement);
}

function handleButtonPointerDown(event) {
  event.preventDefault();
  event.stopPropagation();
}

function handleFocusIn(event) {
  const target = findEditableTarget(event.target);
  if (!target) {
    hideButton();
    return;
  }

  activeElement = target;
  updateButtonVisibility();
}

function handleInput(event) {
  const target = findEditableTarget(event.target);
  if (!target) {
    return;
  }

  activeElement = target;
  updateButtonVisibility();
}

function handleDocumentClick(event) {
  if (buttonElement.contains(event.target)) {
    return;
  }

  const target = findEditableTarget(event.target);
  if (!target) {
    hideButton();
    return;
  }

  activeElement = target;
  updateButtonVisibility();
}

function findEditableTarget(node) {
  if (!(node instanceof HTMLElement)) {
    return null;
  }

  const editable = node.closest(SUPPORTED_EDITABLE_SELECTOR);
  if (!editable) {
    return null;
  }

  if (editable instanceof HTMLInputElement) {
    const blockedTypes = new Set([
      "button",
      "submit",
      "reset",
      "color",
      "date",
      "datetime-local",
      "month",
      "number",
      "time",
      "week"
    ]);
    if (blockedTypes.has(editable.type)) {
      return null;
    }
  }

  return editable;
}

function updateButtonVisibility() {
  if (!activeElement || !document.contains(activeElement)) {
    hideButton();
    return;
  }

  const value = getEditableText(activeElement).trim();
  if (!value) {
    hideButton();
    return;
  }

  buttonElement.hidden = false;
  setButtonState("idle");
  repositionButton();
}

function repositionButton() {
  if (buttonElement.hidden || !activeElement || !document.contains(activeElement)) {
    return;
  }

  const rect = activeElement.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0) {
    hideButton();
    return;
  }

  const top = window.scrollY + rect.top + 8;
  const left = window.scrollX + rect.right - 34;

  buttonElement.style.top = `${Math.max(window.scrollY + 8, top)}px`;
  buttonElement.style.left = `${Math.max(window.scrollX + 8, left)}px`;

  toastElement.style.top = `${Math.max(window.scrollY + 44, top + 36)}px`;
  toastElement.style.left = `${Math.max(window.scrollX + 8, rect.right + window.scrollX - 220)}px`;
}

function hideButton() {
  activeElement = null;
  buttonElement.hidden = true;
  hideToast();
}

async function handleTranslateClick(event) {
  event.preventDefault();
  event.stopPropagation();

  if (!activeElement || translating) {
    return;
  }

  const originalText = getEditableText(activeElement).trim();
  if (!originalText) {
    return;
  }

  translating = true;
  setButtonState("loading");

  try {
    const response = await chrome.runtime.sendMessage({
      type: "translate-text",
      payload: {
        text: originalText
      }
    });

    if (!response?.ok) {
      throw new Error(response?.error || "翻译失败。");
    }

    const applied = applyTranslatedText(activeElement, response.result.translatedText);
    if (!applied) {
      throw new Error("当前网站的输入框不支持直接回填，请先复制结果手动粘贴。");
    }

    setButtonState("idle");
    showToast("翻译完成", "success");
  } catch (error) {
    setButtonState("idle");
    showToast(error.message, "error");

    if (/Base URL|API Key|模型|model/i.test(error.message)) {
      chrome.runtime.openOptionsPage();
    }
  } finally {
    translating = false;
  }
}

function getEditableText(element) {
  if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
    return element.value || "";
  }

  if (element.isContentEditable) {
    return element.innerText || element.textContent || "";
  }

  return "";
}

function applyTranslatedText(element, translatedText) {
  if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
    element.focus();
    element.value = translatedText;
    element.dispatchEvent(new Event("input", { bubbles: true }));
    element.dispatchEvent(new Event("change", { bubbles: true }));
    updateButtonVisibility();
    return true;
  }

  if (element.isContentEditable) {
    element.focus();
    const replaced = replaceContentEditableText(element, translatedText);
    if (!replaced) {
      return false;
    }

    updateButtonVisibility();
    return true;
  }

  return false;
}

function setButtonState(state, message = "") {
  clearTimeout(statusTimer);
  buttonElement.dataset.state = state;

  if (state === "idle") {
    buttonElement.textContent = "译";
    buttonElement.title = "翻译当前输入";
    return;
  }

  if (state === "loading") {
    buttonElement.textContent = "...";
    buttonElement.title = "正在翻译";
    showToast("正在翻译...", "loading");
    return;
  }

  if (state === "success") {
    buttonElement.textContent = "OK";
    buttonElement.title = "翻译完成";
    statusTimer = window.setTimeout(() => updateButtonVisibility(), 1500);
    return;
  }

  if (state === "error") {
    buttonElement.textContent = "!";
    buttonElement.title = message || "翻译失败";
    statusTimer = window.setTimeout(() => updateButtonVisibility(), 2500);
  }
}

function replaceContentEditableText(element, translatedText) {
  const selection = window.getSelection();
  if (!selection) {
    return false;
  }

  const range = document.createRange();
  range.selectNodeContents(element);
  selection.removeAllRanges();
  selection.addRange(range);

  const inserted = document.execCommand("insertText", false, translatedText);
  if (!inserted) {
    return false;
  }

  placeCaretAtEnd(element);
  element.dispatchEvent(new Event("input", { bubbles: true }));
  return true;
}

function placeCaretAtEnd(element) {
  const selection = window.getSelection();
  if (!selection) {
    return;
  }

  const range = document.createRange();
  range.selectNodeContents(element);
  range.collapse(false);
  selection.removeAllRanges();
  selection.addRange(range);
}

function showToast(message, kind) {
  clearTimeout(statusTimer);
  toastElement.hidden = false;
  toastElement.textContent = message;
  toastElement.dataset.kind = kind;
  repositionButton();

  if (kind !== "loading") {
    statusTimer = window.setTimeout(() => {
      hideToast();
      updateButtonVisibility();
    }, 2500);
  }
}

function hideToast() {
  toastElement.hidden = true;
  toastElement.textContent = "";
  delete toastElement.dataset.kind;
}
