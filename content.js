/**
 * Edge Tab Numbers & Fast Switcher - Content Script
 * Modifies page title with tab number prefix and provides Quick Jump HUD overlay.
 */

(function () {
  let currentPrefix = "";
  let isUpdatingTitle = false;
  let titleObserver = null;
  let quickJumpHost = null;

  // Pattern to match existing prefixes e.g. [1], (1), 1:, 1.
  const PREFIX_REGEX = /^(\[\d+\]|\(\d+\)|\d+:|\d+\.)\s*/;

  // Apply tab number prefix to document.title
  function updateTitle(prefix) {
    if (prefix !== undefined) {
      currentPrefix = prefix;
    }

    if (!currentPrefix) return;

    const currentTitle = document.title || "";
    // Clean existing prefix if present
    const cleanTitle = currentTitle.replace(PREFIX_REGEX, "");
    const newTitle = currentPrefix + cleanTitle;

    if (document.title !== newTitle) {
      isUpdatingTitle = true;
      document.title = newTitle;
      setTimeout(() => {
        isUpdatingTitle = false;
      }, 50);
    }
  }

  // Setup MutationObserver on <title> tag
  function observeTitle() {
    if (titleObserver) return;

    const targetNode = document.querySelector("title") || document.head || document.documentElement;
    if (!targetNode) return;

    titleObserver = new MutationObserver(() => {
      if (!isUpdatingTitle && currentPrefix) {
        updateTitle();
      }
    });

    titleObserver.observe(targetNode, {
      subtree: true,
      characterData: true,
      childList: true
    });
  }

  // Quick Jump HUD (Shadow DOM for style isolation)
  function toggleQuickJumpModal() {
    if (quickJumpHost) {
      closeQuickJumpModal();
      return;
    }

    quickJumpHost = document.createElement("div");
    quickJumpHost.id = "edge-tab-quick-jump-host";
    quickJumpHost.style.position = "fixed";
    quickJumpHost.style.top = "0";
    quickJumpHost.style.left = "0";
    quickJumpHost.style.width = "100vw";
    quickJumpHost.style.height = "100vh";
    quickJumpHost.style.zIndex = "2147483647"; // Max z-index
    quickJumpHost.style.pointerEvents = "auto";

    const shadow = quickJumpHost.attachShadow({ mode: "closed" });

    shadow.innerHTML = `
      <style>
        .overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0, 0, 0, 0.4);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: flex-start;
          justify-content: center;
          padding-top: 15vh;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        }
        .dialog {
          background: #1e1e2e;
          color: #cdd6f4;
          border: 1px solid #45475a;
          border-radius: 12px;
          padding: 20px 24px;
          width: 320px;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
          display: flex;
          flex-direction: column;
          gap: 12px;
          animation: fadeIn 0.15s ease-out;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-weight: 600;
          font-size: 15px;
          color: #89b4fa;
        }
        .input-group {
          display: flex;
          gap: 8px;
        }
        input {
          flex: 1;
          background: #313244;
          border: 1px solid #45475a;
          border-radius: 6px;
          padding: 10px 12px;
          color: #fff;
          font-size: 18px;
          font-weight: bold;
          outline: none;
          text-align: center;
        }
        input:focus {
          border-color: #89b4fa;
          box-shadow: 0 0 0 2px rgba(137, 180, 250, 0.3);
        }
        .hint {
          font-size: 12px;
          color: #a6adc8;
          text-align: center;
        }
      </style>
      <div class="overlay" id="overlay">
        <div class="dialog">
          <div class="header">
            <span>🚀 Jump to Tab</span>
            <span style="font-size:12px; color:#a6adc8;">Esc to cancel</span>
          </div>
          <div class="input-group">
            <input type="number" id="tabInput" min="1" placeholder="e.g. 11" autofocus />
          </div>
          <div class="hint">Type tab number & press Enter</div>
        </div>
      </div>
    `;

    document.documentElement.appendChild(quickJumpHost);

    const input = shadow.getElementById("tabInput");
    const overlay = shadow.getElementById("overlay");

    input.focus();

    function submit() {
      const val = input.value.trim();
      if (val) {
        chrome.runtime.sendMessage({ action: "jumpToTab", targetNumber: val });
      }
      closeQuickJumpModal();
    }

    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        submit();
      } else if (e.key === "Escape") {
        e.preventDefault();
        closeQuickJumpModal();
      }
    });

    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) {
        closeQuickJumpModal();
      }
    });
  }

  function closeQuickJumpModal() {
    if (quickJumpHost) {
      quickJumpHost.remove();
      quickJumpHost = null;
    }
  }

  // Listen for direct Alt+J keypress inside content script as fallback
  document.addEventListener("keydown", (e) => {
    if (e.altKey && (e.key === "j" || e.key === "J")) {
      e.preventDefault();
      toggleQuickJumpModal();
    }
  }, true);

  // Message listener from background.js
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === "setTabNumber") {
      updateTitle(message.prefix);
      observeTitle();
    } else if (message.action === "toggleQuickJump") {
      toggleQuickJumpModal();
    }
  });

  // Request title update when content script loads
  chrome.runtime.sendMessage({ action: "requestUpdate" }).catch(() => {});
})();
