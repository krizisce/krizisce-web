// Run before first paint. Only an explicit preference survives navigation.
(() => {
  const key = 'kz-resource-theme';
  const root = document.documentElement;
  const device = matchMedia('(prefers-color-scheme: dark)');
  let choice = 'system';
  let control;
  function paint() {
    const dark = choice === 'system' ? device.matches : choice === 'dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    if (control) control.value = choice;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta && control) meta.content = getComputedStyle(root).getPropertyValue('--page').trim();
  }
  function restore() {
    try {
      const value = localStorage.getItem(key);
      choice = ['light', 'dark'].includes(value) ? value : 'system';
    } catch { /* Keep the in-page selection when storage is disabled. */ }
    paint();
  }
  restore();
  device.addEventListener('change', paint);
  window.addEventListener('pageshow', restore);
  window.addEventListener('storage', e => { if (!e.key || e.key === key) restore(); });
  document.addEventListener('DOMContentLoaded', () => {
    const labels = root.lang === 'sl' ? ['Tema', 'Sistemska', 'Svetla', 'Temna']
                                     : ['Theme', 'System', 'Light', 'Dark'];
    control = document.createElement('select');
    control.className = 'theme-choice';
    control.setAttribute('aria-label', labels[0]);
    ['system', 'light', 'dark'].forEach((value, i) => control.add(new Option(labels[i+1], value)));
    document.querySelector('footer .wrap a').after(control);
    control.addEventListener('change', () => {
      choice = control.value;
      paint();
      try {
        if (choice === 'system') localStorage.removeItem(key);
        else localStorage.setItem(key, choice);
      } catch { /* This page still works. */ }
    });
    paint();
  });
})();
