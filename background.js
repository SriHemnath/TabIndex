/**
 * Edge Tab Numbers & Fast Switcher - Background Service Worker
 * Fast, event-driven, zero polling, ultra-low memory overhead.
 */

// Default settings
const DEFAULT_SETTINGS = {
  formatStyle: "brackets" // options: "brackets" -> [1], "parens" -> (1), "colon" -> 1:, "dot" -> 1.
};

// Helper to get formatted prefix
function getPrefix(number, style) {
  switch (style) {
    case "parens":
      return `(${number}) `;
    case "colon":
      return `${number}: `;
    case "dot":
      return `${number}. `;
    case "brackets":
    default:
      return `[${number}] `;
  }
}

// Get user settings from storage
async function getSettings() {
  try {
    const res = await chrome.storage.sync.get(DEFAULT_SETTINGS);
    return res;
  } catch (e) {
    return DEFAULT_SETTINGS;
  }
}

// Main function to recalculate tab numbers for a specific window
async function updateWindowTabs(windowId) {
  if (windowId === undefined || windowId === null || windowId === chrome.windows.WINDOW_ID_NONE) {
    return;
  }

  const settings = await getSettings();
  
  try {
    const tabs = await chrome.tabs.query({ windowId: windowId });
    if (!tabs || tabs.length === 0) return;

    // Tabs are returned ordered by index in window
    for (let i = 0; i < tabs.length; i++) {
      const tab = tabs[i];
      const displayIndex = i + 1; // 1-based tab index
      const prefix = getPrefix(displayIndex, settings.formatStyle);

      if (tab.id) {
        chrome.tabs.sendMessage(tab.id, {
          action: "setTabNumber",
          tabNumber: displayIndex,
          prefix: prefix
        }).catch(() => {
          // Ignore errors for restricted pages (edge://, chrome://, blank tabs, etc.)
        });
      }
    }
  } catch (err) {
    // Window may have been closed
  }
}

// Update all open windows
async function updateAllWindows() {
  try {
    const windows = await chrome.windows.getAll({ populate: false });
    for (const win of windows) {
      if (win.id) updateWindowTabs(win.id);
    }
  } catch (err) {}
}

// Event Listeners for Tab changes
chrome.tabs.onCreated.addListener((tab) => {
  if (tab.windowId) updateWindowTabs(tab.windowId);
});

chrome.tabs.onRemoved.addListener((tabId, removeInfo) => {
  if (removeInfo.windowId) updateWindowTabs(removeInfo.windowId);
});

chrome.tabs.onMoved.addListener((tabId, moveInfo) => {
  if (moveInfo.windowId) updateWindowTabs(moveInfo.windowId);
});

chrome.tabs.onAttached.addListener((tabId, attachInfo) => {
  if (attachInfo.newWindowId) updateWindowTabs(attachInfo.newWindowId);
});

chrome.tabs.onDetached.addListener((tabId, detachInfo) => {
  if (detachInfo.oldWindowId) updateWindowTabs(detachInfo.oldWindowId);
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (tab.windowId && (changeInfo.status === "complete" || changeInfo.title)) {
    updateWindowTabs(tab.windowId);
  }
});

// Listener for background commands (Alt+J hotkey)
chrome.commands.onCommand.addListener(async (command) => {
  if (command === "quick-jump") {
    try {
      const [activeTab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
      if (activeTab && activeTab.id) {
        chrome.tabs.sendMessage(activeTab.id, { action: "toggleQuickJump" }).catch(() => {});
      }
    } catch (err) {}
  }
});

// Message listener from content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "jumpToTab") {
    const targetNumber = parseInt(message.targetNumber, 10);
    if (!isNaN(targetNumber) && targetNumber > 0 && sender.tab && sender.tab.windowId) {
      const windowId = sender.tab.windowId;
      chrome.tabs.query({ windowId: windowId }).then((tabs) => {
        const targetIndex = targetNumber - 1; // 1-based to 0-based index
        if (targetIndex >= 0 && targetIndex < tabs.length) {
          const targetTab = tabs[targetIndex];
          if (targetTab && targetTab.id) {
            chrome.tabs.update(targetTab.id, { active: true });
          }
        }
      }).catch(() => {});
    }
  } else if (message.action === "requestUpdate") {
    if (sender.tab && sender.tab.windowId) {
      updateWindowTabs(sender.tab.windowId);
    }
  }
});

// Storage changes listener (when user changes settings in options page)
chrome.storage.onChanged.addListener(() => {
  updateAllWindows();
});

// Extension initialization
chrome.runtime.onInstalled.addListener(() => {
  updateAllWindows();
});

chrome.runtime.onStartup.addListener(() => {
  updateAllWindows();
});
