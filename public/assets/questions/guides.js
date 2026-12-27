/* No answers, contact details or reading preferences are stored here. */
(() => {
  const language = document.documentElement.lang;
  const english = language === 'en';
  const site = window.KZ_SITE;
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

  if (window.KZ?.header) KZ.header(document.querySelector('.top'));
  if (window.KZ?.breaks) KZ.breaks();
  const page = document.querySelector('.choices');
  if (!page) return; // Question index
  const choices = [...page.querySelectorAll('.choice')];
  const options = [...document.querySelectorAll('.option')];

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

  // A passage identifier is the only part of the exercise carried between pages.
  const passage = document.querySelector('#passage');
  const worksheet = document.querySelector('.worksheet');
  const parts = [...worksheet.querySelectorAll('[data-part]')];
  const step = worksheet.querySelector('[data-part="will"]');
  const langLinks = [...document.querySelectorAll('.languages a')];
  const shareUrl = () => location.origin + location.pathname + (passage ? '#' + passage.value : '');

  function setReading() {
    const option = passage.selectedOptions[0];
    document.querySelectorAll('[data-selected]').forEach(link => {
      link.href = option.dataset.url;
      link.querySelector('.book-name').textContent = (english ? 'Read ' : 'Preberite ') + option.dataset.ref;
    });
    langLinks.forEach(link => { link.hash = option.value; });
    const opener = document.querySelector('.hero .btn');
    opener.firstChild.textContent = option.dataset.ref + ' ';
    document.querySelectorAll('[data-example]').forEach(example => {
      example.hidden = example.dataset.example !== option.value;
    });
    document.querySelector('[data-next]').hidden = option.value !== 'mark-2';
  }
  if (passage) {
    passage.closest('.reader').hidden = false;
    const initial = () => {
      const match = [...passage.options].find(opt => opt.value === location.hash.slice(1));
      if (!match) return;
      passage.value = match.value;
      setReading();
    };
    setReading();
    initial();
    passage.addEventListener('change', () => {
      setReading();
      history.replaceState(null, '', '#' + passage.value);
    });
    window.addEventListener('hashchange', () => {
      initial();
      if (location.hash === '#' + passage.value) document.querySelector('#start').scrollIntoView();
    });
  }

  function buildStep() {
    const lines = [passage ? passage.selectedOptions[0].dataset.ref : document.querySelector('h1').textContent.trim()];
    for (const field of parts) {
      const value = field.value.trim();
      if (!value) continue;
      if (field === step) {
        const prefix = english ? 'I will ' : 'Jaz bom ';
        const complete = english ? /^(i will|i['’]ll)\b/i : /^(jaz\s+)?bom\b/i;
        lines.push(complete.test(value) ? value : prefix + value);
      } else {
        lines.push(field.parentElement.firstChild.textContent + ' ' + value);
      }
    }
    lines.push(shareUrl());
    return lines.join('\n');
  }

  function resetNotice(area) {
    area.querySelector('.status').textContent = '';
    const fallback = area.querySelector('.fallback');
    fallback.hidden = true;
    fallback.value = '';
  }
  worksheet.addEventListener('input', () => resetNotice(worksheet));
  passage?.addEventListener('change', () => document.querySelectorAll('[data-clip]').forEach(resetNotice));
  const clear = worksheet.querySelector('[data-clear]');
  clear.hidden = false;
  clear.addEventListener('click', () => {
    parts.forEach(item => { item.value = ''; });
    resetNotice(worksheet);
    parts[0].focus();
  });
  document.querySelectorAll('[data-copy]').forEach(button => {
    const area = button.closest('[data-clip]');
    const status = area.querySelector('.status');
    const fallback = area.querySelector('.fallback');
    button.hidden = false;
    button.addEventListener('click', async () => {
      resetNotice(area);
      const kind = button.dataset.copy;
      if (kind === 'step' && !step.value.trim()) {
        status.textContent = english ? 'Write your “I will” step first.' : 'Najprej napišite svoj korak »Jaz bom …«.';
        step.focus();
        return;
      }
      const text = kind === 'step' ? buildStep() : kind === 'url' ? shareUrl() : document.getElementById('words').innerText;
      try {
        await navigator.clipboard.writeText(text);
        const messages = english
          ? {url:'Link copied.', words:'Text copied.', step:'Step copied. Paste it into your notes.'}
          : {url:'Povezava je kopirana.', words:'Besedilo je kopirano.', step:'Korak je kopiran. Prilepite ga v svoje zapiske.'};
        status.textContent = messages[kind];
      } catch {
        fallback.value = text;
        fallback.hidden = false;
        fallback.focus();
        fallback.select();
        status.textContent = english ? 'Copy the selected text.' : 'Kopirajte označeno besedilo.';
      }
    });
  });
})();
