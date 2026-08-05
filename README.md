# Edge Tab Numbers & Fast Switcher Extension

An ultra-lightweight, high-performance Microsoft Edge (Manifest V3) extension built for personal use and ready for publication on the Microsoft Edge Add-ons Store.

## Features

- 🔢 **Dynamic Tab Prefixing:** Prefixes open tabs sequentially (`[1] `, `[2] `, ..., `[10] `, `[11] `) directly in your browser tab bar.
- ⚡ **Zero Overhead & Memory Safe:** Runs entirely event-driven. Reads **zero** content/data from your pages for complete privacy.
- ⌨️ **Fast Tab Switching:**
  - **Tabs 1 – 8:** Press `Ctrl + 1` through `Ctrl + 8` to jump to tabs 1 through 8.
  - **Last Tab:** Press `Ctrl + 9` to jump to the rightmost tab.
  - **Tab 10+ Quick Jump:** Press **`Alt + J`** (or `Ctrl + Shift + J`), type the tab number (e.g. `11`), and hit `Enter` to switch instantly!
- 🎨 **Customizable Formatting:** Choose between Brackets `[1]`, Parentheses `(1)`, Colon `1:`, or Dot `1.` in the settings page.

---

## Installation (Local / Developer Mode)

1. Open Microsoft Edge and navigate to `edge://extensions`.
2. Enable **Developer mode** toggle in the bottom left sidebar.
3. Click **Load unpacked** at the top.
4. Select the project folder:
   ```
   /Users/hemnathjaishankar/Documents/EdgeExtension
   ```
5. Your extension is now installed and active!

---

## How to Publish to Microsoft Edge Add-ons Store

1. **Create a ZIP Archive:**
   Select all files in the `EdgeExtension` folder and compress them into a `.zip` file (excluding developer scratch files).
2. **Register Developer Account:**
   Go to the [Microsoft Edge Partner Center](https://partner.microsoft.com/dashboard/microsoftedge/overview) and sign in.
3. **Submit Extension:**
   - Click **Create new extension**.
   - Upload your `.zip` package.
   - Fill in store listing details (Title, Description, Screenshots, Privacy policy).
   - Submit for certification review (typically approved in 1–3 business days).
