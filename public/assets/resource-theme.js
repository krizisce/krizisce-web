// Run before first paint. Only an explicit preference survives navigation.
(() => {
  const key = 'kz-resource-theme';
  const root = document.documentElement;
  // Deep links focus the opened summary for reading. Show focus on keyboard navigation.
  const linkNavigation = () => root.classList.add('link-navigation');
  linkNavigation();
  document.addEventListener('pointerdown', linkNavigation, true);
  document.addEventListener('keydown', event => {
    if (event.key === 'Tab') root.classList.remove('link-navigation');
  }, true);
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
    const pill = document.createElement('span');
    pill.className = 'theme-pill';
    pill.append(control);
    document.querySelector('footer .wrap a').after(pill);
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
