/**
 * Edge Tab Numbers & Fast Switcher - Options Page Logic
 */

document.addEventListener("DOMContentLoaded", () => {
  const radios = document.querySelectorAll('input[name="formatStyle"]');
  const toast = document.getElementById("statusToast");

  // Load saved preference
  chrome.storage.sync.get({ formatStyle: "brackets" }, (items) => {
    const selected = document.querySelector(`input[name="formatStyle"][value="${items.formatStyle}"]`);
    if (selected) {
      selected.checked = true;
    }
  });

  // Save preference on change
  radios.forEach((radio) => {
    radio.addEventListener("change", (e) => {
      const value = e.target.value;
      chrome.storage.sync.set({ formatStyle: value }, () => {
        toast.style.display = "block";
        setTimeout(() => {
          toast.style.display = "none";
        }, 1500);
      });
    });
  });
});
