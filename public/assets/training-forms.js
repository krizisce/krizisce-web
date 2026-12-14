// Published form IDs only load when explicitly enabled. See TRAINING-FORMS.md.
const trainingForms = (() => {
  const interest = {
    myfriends: {
      en: { id: 'WJABOP', published: true },
      sl: { id: '7XdzR9', published: true }
    },
    itgm: {
      en: { id: 'gb5rRd', published: true },
      sl: { id: '7Xd5BL', published: true }
    }
  };
  const lang = document.documentElement.lang;

  // Only create an iframe and its direct link when needed.
  function embed(box, url) {
    const iframe = document.createElement('iframe');
    iframe.title = box.getAttribute('aria-label');
    iframe.height = '480';
    iframe.loading = 'lazy';
    iframe.src = url.replace('/r/', '/embed/') + '?alignLeft=1&transparentBackground=1&hideTitle=1&dynamicHeight=1';
    box.prepend(iframe);
    box.querySelector('.form-link a').href = url;
    box.querySelector('.form-link').hidden = false;
    if (!document.querySelector('script[src="https://tally.so/widgets/embed.js"]')) {
      const script = document.createElement('script');
      script.src = 'https://tally.so/widgets/embed.js';
      document.head.append(script);
    }
    return iframe;
  }

  const panel = document.querySelector('#interest');
  const triggers = document.querySelectorAll('[aria-controls="interest"]');
  const course = document.body.classList.contains('itgm-training') ? 'itgm' : 'myfriends';
  const form = interest[course][lang];
  const interestURL = form.published && form.id ? 'https://tally.so/r/' + form.id : '';
  const box = panel.querySelector('.interest-embed');
  const invitation = document.querySelector('.myfriends-training #udelezba');
  function showInterest(show, anchor) {
    if (show && interestURL && !panel.querySelector('iframe')) {
      const status = document.createElement('p');
      status.setAttribute('role', 'status');
      status.textContent = lang === 'en' ? 'Loading form…' : 'Nalaganje obrazca…';
      box.before(status);
      const iframe = embed(box, interestURL);
      // Cross-origin errors can also fire load. Always keep both fallbacks available.
      const timeout = setTimeout(() => {
        status.textContent = lang === 'en'
          ? 'Still loading? Open the form directly or email us below.'
          : 'Se obrazec še nalaga? Spodaj je povezava do obrazca in naš e-poštni naslov.';
      }, 10000);
      iframe.addEventListener('load', () => {
        clearTimeout(timeout);
        status.remove();
      }, {once: true});
    }
    panel.hidden = !show;
    triggers.forEach(button => button.setAttribute('aria-expanded', String(show)));
    const target = show ? panel : triggers[0];
    target.focus({ preventScroll: true });
    if (anchor) anchor.scrollIntoView({ block: 'start', behavior: 'instant' });
    else target.scrollIntoView({ block: show ? 'start' : 'center' });
  }
  triggers.forEach(button => {
    button.hidden = false;
    button.addEventListener('click', () => showInterest(button !== triggers[0] || panel.hidden));
  });
  panel.querySelector('button').addEventListener('click', () => showInterest(false));
  panel.querySelector('.email-instructions').hidden = Boolean(interestURL);

  if (invitation) {
    const reveal = () => {
      if (location.hash === '#udelezba') showInterest(true, invitation);
    };
    // A repeat visit to the current fragment does not fire hashchange.
    document.querySelector('.course-actions a[href="#udelezba"]').addEventListener('click', event => {
      if (location.hash !== '#udelezba' || event.defaultPrevented || event.button ||
          event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      reveal();
    });
    window.addEventListener('hashchange', reveal);
    reveal();
    // A reload can restore an old scroll offset after initial fragment navigation.
    if (location.hash === '#udelezba') {
      window.addEventListener('pageshow', async () => {
        await document.fonts.ready;
        await new Promise(requestAnimationFrame);
        if (!panel.hidden && location.hash === '#udelezba') {
          invitation.scrollIntoView({ block: 'start', behavior: 'instant' });
        }
      }, { once: true });
    }
  }

  return { embed };
})();
