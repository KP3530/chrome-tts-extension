const MENU_READ = "read_selection_aloud";
const MENU_STOP = "stop_reading";
const MAX_CHARS = 4000;

// Create context menus (still needed for PDFs)
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: MENU_READ,
    title: "Read selection aloud",
    contexts: ["selection"]
  });
  chrome.contextMenus.create({
    id: MENU_STOP,
    title: "Stop reading",
    contexts: ["all"]
  });
});

function chunk(text, size = MAX_CHARS) {
  const parts = [];
  let remaining = (text || "").trim();
  while (remaining.length > size) {
    const windowStr = remaining.slice(0, size + 1);
    let idx =
      Math.max(windowStr.lastIndexOf(". "), windowStr.lastIndexOf("? "), windowStr.lastIndexOf("! "));
    if (idx < size * 0.6) idx = windowStr.lastIndexOf(" ");
    if (idx <= 0) idx = size;
    parts.push(remaining.slice(0, idx + 1).trim());
    remaining = remaining.slice(idx + 1).trim();
  }
  if (remaining) parts.push(remaining);
  return parts;
}

async function getTtsSettings() {
  // Updated to natural-sounding voice
  const defaults = {
    voiceName: "Google US English",
    rate: 1.05,
    pitch: 1.03,
    volume: 1.0,
    lang: "en-US"
  };
  const stored = await chrome.storage.local.get(["voiceName", "rate", "pitch", "volume", "lang"]);
  return { ...defaults, ...stored };
}

let speakingToken = 0; // used to cancel prior reads when new selection arrives

async function speak(text) {
  if (!text || !text.trim()) return;
  const myToken = ++speakingToken; // invalidate previous sessions
  const settings = await getTtsSettings();
  const parts = chunk(text);
  for (const part of parts) {
    if (myToken !== speakingToken) return;
    await new Promise((resolve, reject) => {
      chrome.tts.speak(part, {
        voiceName: settings.voiceName || undefined,
        lang: settings.lang || undefined,
        rate: settings.rate,
        pitch: settings.pitch,
        volume: settings.volume,
        enqueue: false,
        onEvent: (e) => {
          if (e.type === "end" || e.type === "interrupted" || e.type === "cancelled") resolve();
          else if (e.type === "error") reject(new Error(e.errorMessage || "TTS error"));
        }
      });
    }).catch(() => chrome.tts.stop());
  }
}

function stopSpeaking() {
  speakingToken++;
  chrome.tts.stop();
}

// Instant selection → read
chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg?.type === "SELECTION_CHANGED") {
    const txt = (msg.text || "").trim();
    if (!txt) {
      stopSpeaking(); 
      return;
    }
    if (txt.length < 2) return;
    stopSpeaking();
    speak(txt);
  }
});

// Context menu click (PDF fallback)
chrome.contextMenus.onClicked.addListener((info) => {
  if (info.menuItemId === MENU_STOP) {
    stopSpeaking();
  } else if (info.menuItemId === MENU_READ) {
    const txt = (info.selectionText || "").trim();
    if (txt) {
      stopSpeaking();
      speak(txt);
    }
  }
});

// Keyboard shortcut to stop
chrome.commands.onCommand.addListener((cmd) => {
  if (cmd === "stop-reading") stopSpeaking();
});
