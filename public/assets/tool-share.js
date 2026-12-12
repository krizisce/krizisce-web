(() => {
  const trigger = document.querySelector(".tool-share-open");
  const dialog = document.querySelector(".tool-share");
  const link = dialog.querySelector("input");
  const copy = dialog.querySelector("[data-copy-link]");
  const status = dialog.querySelector("[role=status]");
  let pointerStartedOutside = false;

  function isBackdrop(event) {
    if (event.target !== dialog) return false;
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    return event.clientX < left || event.clientX >= right ||
      event.clientY < top || event.clientY >= bottom;
  }

  trigger.addEventListener("click", () => {
    status.textContent = "";
    pointerStartedOutside = false;
    dialog.showModal();
  });

  dialog.addEventListener("pointerdown", (event) => {
    pointerStartedOutside = isBackdrop(event);
  });

  dialog.addEventListener("click", (event) => {
    if (pointerStartedOutside && isBackdrop(event)) dialog.close();
  });

  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(link.value);
      status.textContent = copy.dataset.copied;
    } catch {
      link.focus();
      link.select();
      status.textContent = copy.dataset.copyFallback;
    }
  });
})();
