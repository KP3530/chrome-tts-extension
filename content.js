// Runs on all pages (not inside Chrome's PDF viewer). Sends selection changes to the SW.

const IS_PDF_VIEWER =
  location.protocol === "chrome-extension:" && location.pathname.includes("pdf-viewer.html");

if (!IS_PDF_VIEWER) {
  let lastSent = "";
  let sendTimer = null;

  const getSel = () => (window.getSelection ? window.getSelection().toString() : "").trim();

  const sendSelection = () => {
    clearTimeout(sendTimer);
    // Small debounce so dragging selection doesn't spam
    sendTimer = setTimeout(() => {
      const text = getSel();
      // Only send if it actually changed (including clearing)
      if (text !== lastSent) {
        lastSent = text;
        chrome.runtime.sendMessage({ type: "SELECTION_CHANGED", text });
      }
    }, 120);
  };

  // Track common events that change selection
  document.addEventListener("selectionchange", sendSelection, { passive: true });
  document.addEventListener("mouseup", sendSelection, { passive: true });
  document.addEventListener("keyup", sendSelection, { passive: true });
  window.addEventListener("blur", sendSelection, { passive: true });

  // If page hides (e.g., you switch tabs), consider that a stop signal
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible") {
      lastSent = ""; // force update next time
      chrome.runtime.sendMessage({ type: "SELECTION_CHANGED", text: "" });
    }
  });
}
