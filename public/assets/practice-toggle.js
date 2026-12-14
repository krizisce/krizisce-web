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
    for (const practice of practices) practice.open = open;
    sync();
  });
  for (const practice of practices) practice.addEventListener('toggle', sync);
  sync();
  toolbar.hidden = false;
})();
