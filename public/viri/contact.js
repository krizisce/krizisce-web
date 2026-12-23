(function () {
  window.KZ?.breaks?.();

  const site = window.KZ_SITE || {};
  const lang = document.documentElement.lang;
  const formUrl = lang === 'en' ? site.formUrlEn || site.formUrl : site.formUrl;
  const container = document.getElementById('contact-form');
  const partnership = document.querySelector('[data-partnership]');
  const coachingGuide = document.querySelector('.dbs-coaching [data-coaching]');
  const email = document.getElementById('contact-email');

  if (site.email) {
    email.href = 'mailto:' + site.email;
    email.textContent = site.email;
  }
  function mountForm(coaching = Boolean(coachingGuide)) {
    if (!formUrl) return;
    const existing = container.querySelector('iframe');
    if (existing && existing.hasAttribute('data-coaching') === coaching) return;
    const url = new URL(formUrl);
    url.pathname = url.pathname.replace('/r/', '/embed/');
    for (const option of ['alignLeft', 'hideTitle', 'transparentBackground', 'dynamicHeight']) {
      url.searchParams.set(option, '1');
    }
    url.searchParams.set('jezik', lang);
    url.searchParams.set('source_page', window.location.pathname);

    // Both Tally forms use this hidden field as the interest checkboxes' default answer.
    const labels = site.interests[lang === 'en' && site.formUrlEn ? 'en' : 'sl'];
    if (coaching) url.searchParams.set('interes', labels.coaching);
    else if (partnership) url.searchParams.set('interes', labels.partner);

    const frame = document.createElement('iframe');
    if (coaching) frame.dataset.coaching = 'true';
    frame.title = container.dataset.title;
    frame.height = '360';
    frame.dataset.tallySrc = url.href;
    container.replaceChildren(frame);
    if (existing) {
      // The visitor may have already scrolled past the lazy-loaded form.
      if (window.Tally) window.Tally.loadEmbeds();
      else frame.src = url.href;
      return;
    }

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
  const panel = toggle && document.getElementById(toggle.getAttribute('aria-controls'));
  for (const link of document.querySelectorAll('[data-coaching], [data-partnership]')) {
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (panel) {
        event.preventDefault();
        panel.hidden = false;
        toggle.setAttribute('aria-expanded', 'true');
      }
      mountForm(link.hasAttribute('data-coaching'));
      if (panel) {
        panel.tabIndex = -1;
        panel.focus({ preventScroll: true });
        panel.scrollIntoView({ block: 'start' });
      }
    });
  }

  if (toggle) {
    toggle.addEventListener('click', function () {
      const opening = panel.hidden;
      panel.hidden = !opening;
      toggle.setAttribute('aria-expanded', String(opening));
      if (opening) mountForm(toggle.hasAttribute('data-inline-coach'));
    });
    toggle.hidden = false;
    return;
  }

  if (!formUrl) return;
  if ('IntersectionObserver' in window) {
    container.setAttribute('data-lazy-form', '');
    const observer = new IntersectionObserver(function (entries) {
      if (entries.some(function (entry) { return entry.isIntersecting; })) {
        observer.disconnect();
        if (!container.firstElementChild) mountForm();
      }
    }, { rootMargin: '400px' });
    observer.observe(container);
  } else {
    mountForm();
  }
}());
