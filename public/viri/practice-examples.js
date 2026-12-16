(() => {
  const language = document.querySelector('.lang a[hreflang]:not([aria-current])');
  const examples = [...document.querySelectorAll('.practice-example button')];
  const active = () => examples.find(button => location.hash === '#' + button.id);

  // On reload, an example's saved pixel offset is unreliable until the parent
  // and fonts are ready. Let the practice navigator position these visits once.
  function syncScrollRestoration() {
    history.scrollRestoration = active() ? 'manual' : 'auto';
  }

  function expand(button, open) {
    button.setAttribute('aria-expanded', String(open));
    document.getElementById(button.getAttribute('aria-controls')).hidden = !open;
  }

  function replaceFragment(id) {
    const url = new URL(location.href);
    url.hash = id;
    history.replaceState(history.state, '', url);
    syncScrollRestoration();
    language.hash = id;
  }

  for (const button of examples) {
    const heading = button.closest('details.practice').querySelector('summary h2');
    // Let the shared practice navigator do the initial scroll after font layout.
    // A visible fragment target would also invite an earlier native scroll.
    if (active() === button) {
      document.fonts.ready.then(() => { button.parentElement.hidden = false; });
    } else {
      button.parentElement.hidden = false;
    }
    button.addEventListener('click', () => {
      const open = button.getAttribute('aria-expanded') !== 'true';
      expand(button, open);
      if (open || active() === button) replaceFragment(open ? button.id : heading.id);
      button.focus({preventScroll: true});
    });
  }

  // Open both levels before the shared practice navigator positions the question.
  function followFragment() {
    syncScrollRestoration();
    const button = active();
    if (button) {
      button.closest('details.practice').open = true;
      expand(button, true);
      language.hash = button.id;
    } else {
      const practice = document.getElementById(location.hash.slice(1))?.closest('details.practice');
      const example = practice?.querySelector('.practice-example button');
      if (example) expand(example, false);
    }
  }
  window.addEventListener('hashchange', followFragment);
  window.addEventListener('pageshow', event => {
    if (event.persisted) followFragment();
  });
  followFragment();

  // Run after the shared practice handlers, which select another open practice
  // for the language link when a summary closes. An active story takes priority.
  document.addEventListener('DOMContentLoaded', () => {
    for (const practice of document.querySelectorAll('details.practice')) {
      const button = practice.querySelector('.practice-example button');
      practice.addEventListener('toggle', () => {
        if (button && !practice.open) {
          expand(button, false);
          if (active() === button) replaceFragment('');
        }
        if (active()) language.hash = location.hash;
      });
    }
  }, {once: true});

  // Supply the public story URL before the existing dialog builds its QR code.
  const link = document.querySelector('.tool-share input');
  document.querySelector('.tool-share-open').addEventListener('click', () => {
    link.value = link.defaultValue + (active() ? location.hash : '');
  }, {capture: true});
})();
