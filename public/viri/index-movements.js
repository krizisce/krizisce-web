{
  function openToolSection(hash) {
    const target = document.getElementById(hash.slice(1));
    const disclosure = target?.closest('.movement, #leaders');
    if (disclosure) disclosure.open = true;
  }

  document.querySelectorAll('.pathway-art a').forEach(link => {
    link.addEventListener('click', () => openToolSection(link.getAttribute('href')));
  });
  window.addEventListener('hashchange', () => openToolSection(window.location.hash));
  openToolSection(window.location.hash);
}
