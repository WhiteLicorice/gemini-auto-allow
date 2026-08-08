(() => {
  const stateKey = "__geminiAutoAllowV12";
  const activeState = globalThis[stateKey];

  if (activeState) {
    activeState.scan();
    return;
  }

  const clickedButtons = new WeakSet();

  function normalizeText(value) {
    return value.replace(/\s+/g, " ").trim().toLowerCase();
  }

  function isAllowButton(button) {
    const labels = [
      button.textContent ?? "",
      button.getAttribute("aria-label") ?? "",
      button.getAttribute("title") ?? ""
    ].map(normalizeText);

    return labels.includes("allow");
  }

  function isVisible(button) {
    const style = window.getComputedStyle(button);

    return (
      button.getClientRects().length > 0 &&
      style.display !== "none" &&
      style.visibility !== "hidden"
    );
  }

  function approveAllButtons() {
    const buttons = document.querySelectorAll("button, [role='button']");

    for (const button of buttons) {
      if (!isAllowButton(button)) continue;
      if (button.matches(":disabled, [aria-disabled='true']")) continue;
      if (clickedButtons.has(button) || !isVisible(button)) continue;

      clickedButtons.add(button);

      window.setTimeout(() => {
        if (
          button.isConnected &&
          !button.matches(":disabled, [aria-disabled='true']")
        ) {
          button.focus({ preventScroll: true });
          button.click();
          console.info("[Gemini Auto Allow] Allow acionado automaticamente.");
        }
      }, 150);
    }
  }

  const observer = new MutationObserver(approveAllButtons);
  const intervalId = window.setInterval(approveAllButtons, 750);

  globalThis[stateKey] = {
    observer,
    intervalId,
    scan: approveAllButtons
  };

  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
    characterData: true
  });

  approveAllButtons();
})();
