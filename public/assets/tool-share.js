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

  function updateQR() {
    const figure = dialog.querySelector('figure');
    figure.hidden = typeof qrcode !== 'function';
    if (figure.hidden) return;
    const qr = qrcode(0, 'M');
    qr.addData(link.value);
    qr.make();
    const size = qr.getModuleCount();
    const extent = size + 8;
    const svg = dialog.querySelector('svg');
    svg.setAttribute('viewBox', '0 0 ' + extent + ' ' + extent);
    svg.children[0].setAttribute('d', 'M0 0h' + extent + 'v' + extent + 'H0z');
    let cells = '';
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (qr.isDark(y, x)) cells += 'M' + (x+4) + ' ' + (y+4) + 'h1v1h-1z';
      }
    }
    svg.children[1].setAttribute('d', cells);
  }

  function openDialog() {
    if (link.value !== link.defaultValue || dialog.dataset.dynamic) {
      updateQR();
      dialog.dataset.dynamic = 'true';
    }
    status.textContent = "";
    pointerStartedOutside = false;
    dialog.showModal();
  }

  trigger.addEventListener("click", () => {
    if (document.querySelector('.scripture-directory')) link.value = link.defaultValue;
    openDialog();
  });

  document.querySelectorAll('.set-share').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', () => {
      link.value = link.defaultValue + '#' + button.parentElement.querySelector('summary').id;
      openDialog();
    });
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
