(() => {
  const page = document.querySelector('.dbs-resource');
  const controls = page.querySelector('.dbs-controls');
  const modes = [...controls.querySelectorAll('[data-mode]')];
  const firstMeeting = controls.querySelector('input');
  const guideContent = page.querySelectorAll('.dbs-guide, .hero .ctas, .hero .meta, .tool-related, footer');
  const returning = page.querySelectorAll('[data-returning]');
  function showMode(mode) {
    modes.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.mode === mode)));
    guideContent.forEach(element => { element.hidden = mode === 'facilitate'; });
  }

  function updateMeeting() {
    returning.forEach(item => { item.hidden = firstMeeting.checked; });
  }

  function openLinkedNote() {
    const target = document.getElementById(location.hash.slice(1));
    if (!target?.matches('.dbs-note, .dbs-guide li')) return;
    showMode('guide');
    if (target.matches('.dbs-note')) {
      target.open = true;
      target.querySelector('summary').focus({ preventScroll: true });
    }
    // Include the question above the note, even after the browser jumps to the fragment.
    requestAnimationFrame(() => target.closest('li').scrollIntoView({ behavior: 'instant' }));
  }
  window.addEventListener('hashchange', openLinkedNote);
  window.addEventListener('load', openLinkedNote, { once: true });
  page.querySelector('a[href="#dbs-i-will-note"]')?.addEventListener('click', () => {
    if (location.hash === '#dbs-i-will-note') openLinkedNote();
  });

  modes.forEach(button => button.addEventListener('click', () => {
    const mode = button.dataset.mode;
    if (mode === 'facilitate' && location.hash) history.replaceState(null, '', location.pathname + location.search);
    showMode(mode);
  }));
  firstMeeting?.addEventListener('change', updateMeeting);
  if (firstMeeting) updateMeeting();
  showMode(location.hash ? 'guide' : 'facilitate');
  controls.hidden = false;
})();

(() => {
  const page = document.querySelector('.dbs-resource');
  const choose = page.querySelector('.dbs-choose');
  if (!choose) return;
  const stage = choose.closest('.dbs-stage');
  const reference = page.querySelector('.dbs-reference');
  const picker = page.querySelector('.dbs-picker');
  if (!picker) return;
  const source = picker.querySelector('.dbs-source-select');
  const results = picker.querySelector('.dbs-results');
  const list = results.querySelector('ol');
  const search = results.querySelector('input');
  const searchLabel = search.closest('label');
  const searchCaption = searchLabel.querySelector('[data-other-label]');
  const defaultCaption = searchCaption?.textContent;
  const scope = results.querySelector('select');
  const otherData = results.querySelector('.dbs-other-data');
  const otherCollections = otherData ? JSON.parse(otherData.textContent) : [];
  const empty = results.querySelector('[role="status"]');
  const custom = picker.querySelector('.dbs-custom');
  const customInput = custom.querySelector('input');
  const clear = page.querySelector('.dbs-clear');
  const cards = page.querySelector('.dbs-library .scripture-cards');
  const singleSet = cards.classList.contains('single-set');
  const setsInGuide = singleSet ? [cards] : [...cards.children];
  const collections = setsInGuide.map(collection => ({
    numbered: Boolean(collection.querySelector('.scripture-numbered')),
    passages: [...collection.querySelectorAll('.group li, .group tbody tr')].map(row => ({
      topic: row.querySelector('em, th').textContent,
      reference: row.querySelector('span, td').textContent,
      theme: singleSet ? row.closest('.group').querySelector('h3')?.textContent : undefined,
    })),
  }));
  let set = '0';
  const queries = {};

  // Accept accents, ordinary hyphens and either chapter/verse separator in search.
  function normalize(value) {
    return value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '')
      .replace(/[,.:]/g, ' ').replace(/[‐‑‒–—−]/g, '-').replace(/\s*-\s*/g, '-');
  }

  function renderResults() {
    const terms = normalize(search.value).trim().split(/\s+/).filter(Boolean);
    const searchingAll = set === 'other' && scope.value === '';
    const active = searchingAll ? (terms.length ? otherCollections : []) :
      [set === 'other' ? otherCollections[Number(scope.value)] : collections[Number(set)]];
    list.classList.toggle('dbs-journey', !searchingAll && active[0].numbered);
    const matches = active.flatMap(collection => collection.passages.flatMap((item, index) => {
      const text = normalize([collection.title, item.theme, item.topic, item.reference].join(' '));
      if (!searchLabel.hidden && !terms.every(term => text.includes(term))) return [];
      const allSetsCaption = collection.grouped ? `${collection.title} · ${item.theme}` : collection.title;
      return [{ item, position: index + 1, subtitle: searchingAll ? allSetsCaption : item.theme }];
    }));
    list.replaceChildren(...matches.map(({ item, position, subtitle }) => {
      const row = document.createElement('li');
      const button = document.createElement('button');
      const topic = document.createElement('span');
      const ref = document.createElement('strong');
      button.type = 'button';
      topic.textContent = item.topic;
      ref.textContent = item.reference;
      button.append(topic);
      if (subtitle) {
        const caption = document.createElement('small');
        caption.textContent = subtitle;
        button.append(caption);
      }
      button.append(ref);
      if (list.classList.contains('dbs-journey')) row.value = position;
      button.addEventListener('click', () => selectPassage(item.reference));
      row.append(button);
      return row;
    }));
    list.scrollTop = 0;
    empty.hidden = matches.length > 0 || (searchingAll && terms.length === 0);
  }

  function showSet(value) {
    queries[set] = search.value;
    set = value;
    search.value = queries[set] ?? '';
    results.hidden = set === 'custom';
    custom.hidden = set !== 'custom';
    searchLabel.hidden = set !== '0' && set !== 'other';
    if (searchCaption) searchCaption.textContent = set === 'other' ? searchCaption.dataset.otherLabel : defaultCaption;
    if (scope) scope.closest('label').hidden = set !== 'other';
    if (set !== 'custom') renderResults();
  }

  function setPickerOpen(open) {
    picker.hidden = !open;
    choose.setAttribute('aria-expanded', String(open));
    if (open) {
      showSet(source.value);
      source.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    } else {
      choose.focus();
    }
  }

  function selectPassage(value) {
    reference.textContent = value;
    clear.hidden = !value;
    setPickerOpen(false);
    if (value) stage.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  choose.addEventListener('click', () => setPickerOpen(picker.hidden));
  choose.closest('.dbs-prompt-with-picker').addEventListener('keydown', event => {
    if (event.key === 'Escape' && !picker.hidden && !event.defaultPrevented) {
      event.preventDefault();
      setPickerOpen(false);
    }
  });
  source.addEventListener('change', () => showSet(source.value));
  search.addEventListener('input', renderResults);
  scope?.addEventListener('change', () => {
    search.value = '';
    renderResults();
  });
  clear.addEventListener('click', () => selectPassage(''));
  custom.addEventListener('submit', event => {
    event.preventDefault();
    customInput.value = customInput.value.trim();
    if (customInput.reportValidity()) selectPassage(customInput.value);
  });
  choose.hidden = false;
})();

(() => {
  const recap = document.querySelector('.dbs-recap');
  if (!recap) return;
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
