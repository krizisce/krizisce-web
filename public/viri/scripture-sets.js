(() => {
  function openLinkedSet() {
    const target = document.getElementById(location.hash.slice(1));
    const set = target?.closest('.scripture-set');
    if (!set || set.open) return;
    set.open = true;
    target.scrollIntoView({ behavior: 'instant' });
  }

  window.addEventListener('hashchange', openLinkedSet);
  openLinkedSet();

  let closedForPrint = [];
  window.addEventListener('beforeprint', () => {
    if (closedForPrint.length) return;
    closedForPrint = [...document.querySelectorAll('.scripture-set:not([open])')];
    closedForPrint.forEach(set => { set.open = true; });
  });
  window.addEventListener('afterprint', () => {
    closedForPrint.forEach(set => { set.open = false; });
    closedForPrint = [];
  });
})();
