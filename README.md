# 📢 Chrome Instant Text-to-Speech Extension (Manifest V3)

A lightweight Chrome extension that instantly reads **highlighted text aloud** using the Chrome Text-to-Speech API (TTS).  
Built with **Manifest V3**, a service worker, and debounced selection detection for smooth, real-time voice output.

Perfect for accessibility, quick reading, studying, and productivity.

---

## 🚀 Features

- ✅ **Instant Text-to-Speech** – highlight text and the extension speaks it automatically  
- ✅ **Debounced selection detection** – prevents repeated triggers while selecting  
- ✅ **Chunked playback** – handles large text by splitting it into manageable pieces  
- ✅ **Service worker–based TTS** (Manifest V3 compatible)  
- ✅ **PDF support** – works on most pages, including many PDFs opened in Chrome  
- ✅ **Customizable voice settings** (pitch, rate, voiceName)  
- ✅ **Lightweight & fast** – no external libraries required  

---

## 📁 Project Structure

```text
chrome-tts-extension/
│
├── manifest.json        # Chrome extension configuration (MV3)
├── content.js           # Detects text selection on the page
├── sw.js                # Background TTS engine (service worker)
└── README.md            # Project documentation (this file)
