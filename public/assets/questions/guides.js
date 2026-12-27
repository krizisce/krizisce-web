/* No answers, contact details or reading preferences are stored here. */
(() => {
  const language = document.documentElement.lang;
  const english = language === 'en';
  const site = window.KZ_SITE;
  const page = document.querySelector('.choices');
  const choices = [...page.querySelectorAll('.choice')];
  const options = [...document.querySelectorAll('.option')];

  // Leave the visible email fallback in place if contact is not configured.
  const form = english ? site?.formUrlEn : site?.formUrl;
  for (const link of document.querySelectorAll('[data-interest]')) {
    const interest = site?.interests?.[language]?.[link.dataset.interest];
    if (!form || !interest) continue;
    const url = new URL(form);
    url.searchParams.set('jezik', language);
    url.searchParams.set('interes', interest);
    link.href = url.href;
  }

  if (form && site?.interests?.[language]?.odkrivam) {
    document.querySelector('[data-note]').hidden = false;
  }

  function display(index) {
    options.forEach((section, i) => {
      section.hidden = i !== index;
      choices[i].setAttribute('aria-pressed', String(i === index));
    });
  }
  choices.forEach((choice, index) => {
    choice.addEventListener('click', () => display(index));
  });
  page.hidden = false;
  page.classList.add('ready');
  page.closest('.paper').classList.add('enhanced');
  display(0);

  const together = document.querySelector('a[href="#option2"]');
  if (together) {
    together.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      display(1);
      document.getElementById('practice').scrollIntoView();
      choices[1].focus({preventScroll:true});
    });
    if (location.hash === '#option2') display(1);
  }

  const field = document.querySelector('.invitation input');
  const status = document.querySelector('.status');
  document.querySelectorAll('[data-copy]').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', async () => {
      const isLink = button.dataset.copy === 'url';
      const text = isLink ? location.origin + location.pathname : document.getElementById('words').innerText;
      field.hidden = true;
      try {
        await navigator.clipboard.writeText(text);
        status.textContent = isLink
          ? (english ? 'Link copied.' : 'Povezava je kopirana.')
          : (english ? 'Text copied.' : 'Besedilo je kopirano.');
      } catch {
        field.value = text;
        field.hidden = false;
        field.focus();
        field.select();
        status.textContent = english ? 'Copy the selected text.' : 'Kopirajte označeno besedilo.';
      }
    });
  });

  if (window.KZ?.header) KZ.header(document.querySelector('.top'));
  if (window.KZ?.breaks) KZ.breaks();
})();
