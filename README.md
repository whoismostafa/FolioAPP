 
<div style="display: flex; justify-content: center; width: 100%;">
  <img src="https://raw.githubusercontent.com/whoismostafa/FolioAPP/846813342889bf872994c17f8bc7fd2ec7f35050/Assets/Logo.svg" width="100" alt="Logo">
</div> 

# Folio / Local Encrypted Document Vault

**Folio** is a privacy-first, offline-capable document vault designed to scan, import, organize, and protect personal and administrative documents directly on the user's device. No cloud servers, no external telemetry, and no third-party data storage.

---

## Key Features

- **Zero-Knowledge Local Encryption:** All user profiles, metadata, and attached documents are encrypted client-side using the **Web Crypto API** (`PBKDF2` key derivation with 120,000 iterations + `AES-GCM 256-bit` authenticated encryption) and persisted locally in **IndexedDB**.
- **Built-in A4 Document Scanner:** Captures documents directly from the device camera (or imported images), performs smart corner detection, perspective correction (homography transformation), shadow removal, unsharp sharpening, auto-trimming, and builds a print-ready **A4 PDF (300 DPI)** entirely in pure JavaScript.
- **Multi-Format Document Support:** Supports importing and managing `PDF`, `Word (.doc/.docx)`, `Excel (.xls/.xlsx)`, `PowerPoint (.ppt/.pptx)`, `Text (.txt)`, and images (`JPEG`, `PNG`, `WebP`).
- **Smart Trash & Recovery:** Soft-delete workflow with a dedicated Trash view supporting long-press multi-selection, restore to original position, and permanent deletion.
- **Security Question Recovery:** Password recovery mechanism tied to an encrypted master key backup derived from the user's security answer.
- **Bilingual UI & Adaptive Theming:** Instant switching between **French** and **English**, with smooth **Dark** and **Light** theme transitions.
- **Storage Metering:** Real-time calculation of vault usage and available browser quota via the `StorageManager` API.
- **Cross-Platform Ready:** Modular web architecture for **Visual Studio Code** paired with a native Kotlin `WebView` wrapper for **Android Studio**.

---

## Tech Stack & Languages

| Layer | Technology |
| --- | --- |
| **Markup & Layout** | HTML5 (Semantic Structure, Responsive Viewport, PWA Meta Tags) |
| **Styling & UI** | CSS3 (Custom Properties, Dark/Light Themes, Flexbox/Grid, Keyframe Animations) |
| **Application Logic** | Vanilla JavaScript (ES6+, Async/Await, Modular DOM State Management) |
| **Security & Cryptography** | Web Crypto API (`AES-GCM 256-bit`, `PBKDF2`, `SHA-256`) |
| **Local Persistence** | IndexedDB (`docvault_risha_v1`) + `localStorage` for UI preferences |
| **Image & PDF Processing** | HTML5 Canvas 2D API, Custom Homography Solver & Pure-JS PDF 1.4 Generator |
| **Android Wrapper** | Kotlin, Android SDK (API 24+), `WebView` with Camera & File Chooser APIs |

---

## Project Structure

```text
Folio/
├── index.html                          # Main application entry point (Web / VS Code)
├── css/
│   └── styles.css                      # Complete styling, themes, and responsive rules
├── js/
│   └── app.js                          # Core logic, encryption, IndexedDB, and PDF scanner
├── android/                            # Ready-to-open Android Studio project
│   ├── build.gradle
│   ├── settings.gradle
│   └── app/
│       ├── build.gradle
│       └── src/main/
│           ├── AndroidManifest.xml
│           ├── java/com/folio/app/MainActivity.kt
│           ├── res/layout/activity_main.xml
│           ├── res/values/strings.xml
│           └── assets/www/             # Synced copy of index.html, css/, js/
├── .github/
│   └── ISSUE_TEMPLATE/
│       └── bug_report.md
├── .gitignore
├── CONTRIBUTING.md
├── LICENSE
└── README.md
```

---

## Getting Started

### Option 1: Visual Studio Code (Web)
1. Open the root `Folio/` folder in **Visual Studio Code**.
2. Install the **Live Server** extension (recommended for full Camera and Web Crypto API support over `localhost`).
3. Right-click `index.html` and select **Open with Live Server**.

### Option 2: Android Studio
1. Open the `Folio/android/` directory in **Android Studio**.
2. Let Gradle sync the project dependencies.
3. Connect an Android device or start an emulator (API 24+) and click **Run**.
4. Whenever you modify `index.html`, `css/styles.css`, or `js/app.js`, copy the updated files into `android/app/src/main/assets/www/`.

---

## License
This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
## App trial
<div style="display: flex; justify-content: center; align-items: center; gap: 15px; width: 100%; flex-wrap: wrap;">
  <img src="https://raw.githubusercontent.com/whoismostafa/FolioAPP/refs/heads/main/Assets/982426602_122139158055397962_8514714937331248810_n.jpg" style="width: 100px; height: 100px; object-fit: contain;" alt="Image 1">
  <img src="https://raw.githubusercontent.com/whoismostafa/FolioAPP/refs/heads/main/Assets/981863429_122139158187397962_1232793651099114508_n.jpg" style="width: 100px; height: 100px; object-fit: contain;" alt="Image 2">
  <img src="https://raw.githubusercontent.com/whoismostafa/FolioAPP/refs/heads/main/Assets/983192444_122139158103397962_4729622965587193026_n.jpg" style="width: 100px; height: 100px; object-fit: contain;" alt="Image 3">
  <img src="https://raw.githubusercontent.com/whoismostafa/FolioAPP/refs/heads/main/Assets/984200378_122139158145397962_9024568390611259699_n.jpg" style="width: 100px; height: 100px; object-fit: contain;" alt="Image 4">
</div>
APK Link Installer: <a href="https://github.com/whoismostafa/FolioAPP/raw/refs/heads/main/Folio%20V1.1.apk">Folio V1.1</a>
