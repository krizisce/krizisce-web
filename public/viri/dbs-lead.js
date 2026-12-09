(() => {
  const page = document.querySelector('.dbs-resource');
  const controls = page.querySelector('.dbs-controls');
  const modes = [...controls.querySelectorAll('[data-mode]')];
  const firstMeeting = controls.querySelector('input');
  const guideContent = page.querySelectorAll('.dbs-guide, .hero .ctas, .hero .meta, .tool-related, footer');
  const returning = page.querySelectorAll('[data-returning]');
  const passage = page.querySelector('.dbs-passage');
  const choose = passage.querySelector('button');
  const reference = passage.querySelector('strong');
  const passageLabel = passage.querySelector('span');
  const dialog = page.querySelector('.dbs-dialog');
  const sets = [...dialog.querySelectorAll('[data-set]')];
  const results = dialog.querySelector('.dbs-results');
  const list = results.querySelector('ol');
  const search = results.querySelector('input');
  const empty = results.querySelector('[role="status"]');
  const custom = dialog.querySelector('.dbs-custom');
  const customInput = custom.querySelector('input');
  const clear = dialog.querySelector('.dbs-clear');
  const collections = [...page.querySelectorAll('.dbs-library .group')].map(collection =>
    [...collection.querySelectorAll('li')].map(row => ({
      topic: row.querySelector('em').textContent,
      reference: row.querySelector('span').textContent,
    }))
  );
  const stepNote = page.querySelector('#dbs-i-will-note');
  const stepNoteLink = page.querySelector('a[href="#dbs-i-will-note"]');

  let selected = '';
  let set = '0';

  function showMode(mode) {
    modes.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.mode === mode)));
    guideContent.forEach(element => { element.hidden = mode === 'facilitate'; });
  }

  function updateMeeting() {
    returning.forEach(item => { item.hidden = firstMeeting.checked; });
  }

  function openStepNote() {
    stepNote.open = true;
    stepNote.querySelector('summary').focus({ preventScroll: true });
  }

  stepNoteLink.addEventListener('click', openStepNote);
  if (location.hash === '#dbs-i-will-note') openStepNote();

  modes.forEach(button => button.addEventListener('click', () => {
    const mode = button.dataset.mode;
    if (mode === 'facilitate' && location.hash) history.replaceState(null, '', location.pathname + location.search);
    showMode(mode);
  }));
  firstMeeting.addEventListener('change', updateMeeting);

  // Accept accents, ordinary hyphens and either chapter/verse separator in search.
  function normalize(value) {
    return value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '')
      .replace(/[,.:]/g, ' ').replace(/[‐‑‒–—−]/g, '-').replace(/\s*-\s*/g, '-');
  }

  function renderResults() {
    const terms = normalize(search.value).trim().split(/\s+/);
    const matches = collections[Number(set)].filter(item =>
      set !== '0' || terms.every(term => normalize(item.topic + ' ' + item.reference).includes(term))
    );
    list.classList.toggle('dbs-journey', set === '1');
    list.replaceChildren(...matches.map(item => {
      const row = document.createElement('li');
      const button = document.createElement('button');
      const topic = document.createElement('span');
      const ref = document.createElement('strong');
      button.type = 'button';
      topic.textContent = item.topic;
      ref.textContent = item.reference;
      button.append(topic, ref);
      button.addEventListener('click', () => selectPassage(item.reference));
      row.append(button);
      return row;
    }));
    empty.hidden = matches.length > 0;
  }

  function showSet(value) {
    set = value;
    sets.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.set === set)));
    results.hidden = set === 'custom';
    custom.hidden = set !== 'custom';
    search.closest('label').hidden = set !== '0';
    if (set !== 'custom') renderResults();
  }

  function selectPassage(value) {
    selected = value;
    reference.textContent = selected;
    passageLabel.textContent = selected ? passageLabel.dataset.selected : passageLabel.dataset.optional;
    choose.textContent = selected ? choose.dataset.change : choose.dataset.choose;
    dialog.close();
  }

  choose.addEventListener('click', () => {
    clear.hidden = !selected;
    showSet(set);
    dialog.showModal();
  });
  sets.forEach(button => button.addEventListener('click', () => showSet(button.dataset.set)));
  search.addEventListener('input', renderResults);
  clear.addEventListener('click', () => selectPassage(''));
  custom.addEventListener('submit', event => {
    event.preventDefault();
    customInput.value = customInput.value.trim();
    if (customInput.reportValidity()) selectPassage(customInput.value);
  });
  dialog.addEventListener('close', () => choose.focus());

  controls.hidden = false;
  passage.hidden = false;
  updateMeeting();
  showMode(location.hash ? 'guide' : 'facilitate');
})();

(() => {
  const recap = document.querySelector('.dbs-recap');
  const entries = recap.querySelector('.dbs-entries');
  const template = recap.querySelector('template');
  const add = recap.querySelector('.dbs-add');
  const copy = recap.querySelector('.dbs-copy');
  const share = recap.querySelector('.dbs-share');
  const status = recap.querySelector('[role="status"]');
  const copyText = recap.querySelector('.dbs-copy-text');
  const meeting = recap.querySelector('[name="meeting"]');

  function label(input) {
    return input.labels[0].textContent.trim();
  }

  function recapText() {
    const people = [...entries.querySelectorAll('fieldset')].flatMap(entry => {
      const fields = [...entry.querySelectorAll('input, textarea')];
      const [name, step, person] = fields.map(field => field.value.trim());
      if (!step && !person) return [];
      return [[name, step && label(fields[1]) + ' ' + step,
        person && label(fields[2]) + ': ' + person].filter(Boolean).join('\n')];
    });
    const date = meeting.value.trim();
    const parts = [...people, date && label(meeting) + ': ' + date].filter(Boolean);
    return parts.length ? [recap.dataset.title, ...parts].join('\n\n') : '';
  }

  function updateActions() {
    copy.disabled = share.disabled = !recapText();
    copyText.hidden = true;
    status.textContent = '';
  }

  function addEntry(focus = false) {
    const entry = template.content.firstElementChild.cloneNode(true);
    entries.append(entry);
    entry.querySelector('.dbs-remove').addEventListener('click', () => {
      const next = entry.nextElementSibling || entry.previousElementSibling;
      entry.remove();
      updateActions();
      (next?.querySelector('input') || add).focus();
    });
    if (focus) entry.querySelector('input').focus();
  }

  function showCopyText(text) {
    copyText.value = text;
    copyText.hidden = false;
    copyText.focus();
    copyText.select();
    status.textContent = recap.dataset.fallback;
  }

  add.addEventListener('click', () => addEntry(true));
  recap.addEventListener('input', updateActions);
  copy.addEventListener('click', async () => {
    const text = recapText();
    try {
      await navigator.clipboard.writeText(text);
      copyText.hidden = true;
      status.textContent = recap.dataset.copied;
    } catch {
      showCopyText(text);
    }
  });
  share.addEventListener('click', async () => {
    const text = recapText();
    try {
      await navigator.share({text});
    } catch (error) {
      if (error.name !== 'AbortError') showCopyText(text);
    }
  });

  addEntry();
  share.hidden = typeof navigator.share !== 'function';
  recap.closest('.dbs-response-tools').hidden = false;
})();
