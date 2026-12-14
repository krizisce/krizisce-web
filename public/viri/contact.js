(function () {
  window.KZ?.breaks?.();

  const site = window.KZ_SITE || {};
  const lang = document.documentElement.lang;
  const formUrl = lang === 'en' ? site.formUrlEn || site.formUrl : site.formUrl;
  const container = document.getElementById('contact-form');
  const invitation = document.querySelector('[data-coaching], [data-partnership]');
  const email = document.getElementById('contact-email');

  if (site.email) {
    email.href = 'mailto:' + site.email;
    email.textContent = site.email;
  }
  function mountForm() {
    if (!formUrl || container.firstElementChild) return;
    const url = new URL(formUrl);
    url.pathname = url.pathname.replace('/r/', '/embed/');
    for (const option of ['alignLeft', 'hideTitle', 'transparentBackground', 'dynamicHeight']) {
      url.searchParams.set(option, '1');
    }
    // Set the default at first mount. Reopening the iframe must preserve edits.
    if (invitation) {
      const organization = lang === 'en' ? 'I represent an organization' : 'Predstavljam organizacijo';
      url.searchParams.set('interes', invitation.hasAttribute('data-partnership') ? organization : 'Coaching');
    }
    url.searchParams.set('jezik', lang);
    url.searchParams.set('source_page', window.location.pathname);

    const frame = document.createElement('iframe');
    frame.title = container.dataset.title;
    frame.height = '360';
    frame.dataset.tallySrc = url.href;
    container.appendChild(frame);

    const widget = document.createElement('script');
    widget.src = 'https://tally.so/widgets/embed.js';
    widget.onload = function () {
      if (window.Tally) window.Tally.loadEmbeds();
      else frame.src = url.href;
    };
    widget.onerror = function () { frame.src = url.href; };
    document.body.appendChild(widget);
  }

  const toggle = document.getElementById('contact-toggle');
  if (toggle) {
    const panel = document.getElementById(toggle.getAttribute('aria-controls'));
    toggle.addEventListener('click', function () {
      const opening = panel.hidden;
      panel.hidden = !opening;
      toggle.setAttribute('aria-expanded', String(opening));
      if (opening) mountForm();
    });
    invitation?.addEventListener('click', event => {
      event.preventDefault();
      if (panel.hidden) toggle.click();
      panel.scrollIntoView({block:'start'});
    });
    toggle.hidden = false;
    return;
  }

  if (!formUrl) return;
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(function (entries) {
      if (entries.some(function (entry) { return entry.isIntersecting; })) {
        observer.disconnect();
        mountForm();
      }
    }, { rootMargin: '400px' });
    observer.observe(container);
  } else {
    mountForm();
  }
}());
