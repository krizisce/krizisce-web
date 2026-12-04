{
  const movements = Array.from(document.querySelectorAll('.movements > details'));
  const toggleMovements = document.querySelector('.toggle-movements');

  function openToolSection(hash) {
    const target = document.getElementById(hash.slice(1));
    const disclosure = target?.closest('.movement');
    if (disclosure) disclosure.open = true;
  }

  if (toggleMovements) {
    const allOpen = () => movements.every(movement => movement.open);
    const updateLabel = () => {
      toggleMovements.textContent = allOpen() ? toggleMovements.dataset.collapse : toggleMovements.dataset.expand;
    };

    toggleMovements.addEventListener('click', () => {
      const open = !allOpen();
      movements.forEach(movement => { movement.open = open; });
      updateLabel();
    });
    movements.forEach(movement => movement.addEventListener('toggle', updateLabel));
    updateLabel();
    toggleMovements.hidden = false;
  }

  document.querySelectorAll('.pathway-art a, .finder-choices a').forEach(link => {
    link.addEventListener('click', () => openToolSection(link.getAttribute('href')));
  });
  window.addEventListener('hashchange', () => openToolSection(window.location.hash));
  openToolSection(window.location.hash);
}
