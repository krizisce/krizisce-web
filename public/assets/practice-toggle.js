(() => {
  const toolbar = document.querySelector('.practice-bulk');
  const button = toolbar.querySelector('button');
  const practices = [...document.querySelectorAll('details.practice')];
  const allOpen = () => practices.every(item => item.open);

  function sync() {
    button.textContent = allOpen() ? button.dataset.collapse : button.dataset.expand;
  }
  button.addEventListener('click', () => {
    const open = !allOpen();
    const top = button.getBoundingClientRect().top;
    for (const practice of practices) practice.open = open;
    sync();
    // With the control below the list, the content above it can change by
    // many screens. Start reading at the first practice or retain the button.
    if (open) {
      const first = practices[0].querySelector('summary');
      first.focus({preventScroll: true});
      first.scrollIntoView({behavior: 'instant', block: 'start'});
    } else {
      const rect = button.getBoundingClientRect();
      const header = document.querySelector('.top').getBoundingClientRect().bottom;
      const visibleTop = Math.max(header + 8, Math.min(top, innerHeight - rect.height - 8));
      window.scrollBy({top: rect.top - visibleTop, behavior: 'instant'});
    }
  });
  for (const practice of practices) practice.addEventListener('toggle', sync);
  sync();
  toolbar.hidden = false;
})();
