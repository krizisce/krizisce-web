(() => {
  const page = document.querySelector('.dbs-resource');
  const controls = page.querySelector('.dbs-controls');
  const modes = [...controls.querySelectorAll('[data-mode]')];
  const firstMeeting = controls.querySelector('input');
  const stages = [...page.querySelectorAll('.dbs-stage')];
  const dock = page.querySelector('.dbs-dock');
  const stageLinks = [...dock.querySelectorAll('a')];
  const guideContent = page.querySelectorAll('.dbs-guide, .hero .crumb, .hero .label, .hero .ctas, .hero .meta, .more, footer');
  const returning = page.querySelectorAll('[data-returning]');
  const advance = dock.querySelector('.dbs-advance');
  const actions = advance.dataset.labels.split('|');
  const passage = page.querySelector('.dbs-passage');
  const recap = page.querySelector('.dbs-recap');
  const choose = passage.querySelector('button');
  const reference = passage.querySelector('strong');
  const passageLabel = passage.querySelector('span');
  const dialog = page.querySelector('.dbs-picker');
  const sets = [...dialog.querySelectorAll('[data-name]')];
  const results = dialog.querySelector('.dbs-results');
  const list = results.querySelector('ol');
  const empty = results.querySelector('[role="status"]');
  const custom = dialog.querySelector('.dbs-custom');
  const customInput = custom.querySelector('input');
  const clear = dialog.querySelector('.dbs-clear');
  const collections = [...page.querySelectorAll('.dbs-collection')].map(collection =>
    [...collection.querySelectorAll('li')].map(row => ({
      collection: collection.querySelector('h3').textContent,
      topic: row.querySelector('span').textContent,
      reference: row.querySelector('strong').textContent,
    }))
  );

  const library = JSON.parse(dialog.querySelector('.dbs-library-data').textContent);
  for (const group of library) {
    collections.push(group.passages.map(item => ({...item, collection: group.title})));
  }

  const linkedStage = stages.findIndex(stage => '#' + stage.id === location.hash);
  let current = Math.max(0, linkedStage);
  let mode = location.hash ? 'guide' : 'lead';
  let selected = '';
  const setup = controls.querySelector('.dbs-setup');
  const dockSize = new ResizeObserver(() => {
    document.documentElement.style.setProperty('--dock-height', dock.offsetHeight + 'px');
  });
  dockSize.observe(dock);
  page.querySelector('.lang [aria-current]').removeAttribute('href');

  function updateView() {
    const leading = mode === 'lead';
    page.classList.toggle('dbs-leading', leading);
    modes.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.mode === mode)));
    guideContent.forEach(element => { element.hidden = leading; });
    setup.hidden = !leading || current !== 0;
    returning.forEach(item => { item.hidden = leading && firstMeeting.checked; });
    stages.forEach((stage, index) => { stage.hidden = leading && index !== current; });
    stageLinks.forEach((link, index) => {
      if (index === current) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
    });
    advance.firstElementChild.textContent = actions[current];
    if (current === stages.length - 1) {
      advance.setAttribute('aria-haspopup', 'dialog');
      advance.setAttribute('aria-controls', recap.id);
    } else {
      advance.removeAttribute('aria-haspopup');
      advance.removeAttribute('aria-controls');
    }
    dock.dataset.stage = String(current + 1);
    dock.hidden = !leading;
    passage.hidden = !leading;

  }

  function showStage(id) {
    current = stages.findIndex(stage => stage.id === id);
    updateView();
    const heading = stages[current].querySelector('h2');
    heading.focus({ preventScroll: true });
    const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'auto';
    window.scrollTo({top: 0, behavior});
  }

  function syncGuideStage() {
    const target = stages.findIndex(stage => '#' + stage.id === location.hash);
    if (mode === 'guide' && target >= 0) current = target;
  }
  window.addEventListener('hashchange', syncGuideStage);
  modes.forEach(button => button.addEventListener('click', () => {
    syncGuideStage();
    mode = button.dataset.mode;
    if (mode === 'lead' && location.hash) history.replaceState(null, '', location.pathname + location.search);
    updateView();
  }));
  firstMeeting.addEventListener('change', updateView);
  stageLinks.forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    showStage(link.hash.slice(1));
  }));
  advance.addEventListener('click', () => {
    if (current < stages.length - 1) return showStage(stages[current + 1].id);
    const recapReference = recap.querySelector('.dbs-recap-reference');
    recapReference.textContent = selected;
    recapReference.hidden = !selected;
    recap.dispatchEvent(new Event('passagechange'));
    recap.showModal();
  });

  // Accept accents, ordinary hyphens and either chapter/verse separator in search.
  function normalize(value) {
    return value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '')
      .replace(/[,.:]/g, ' ').replace(/[‐‑‒–—−]/g, '-').replace(/\s*-\s*/g, '-')
      .replace(/\s+/g, ' ').trim();
  }

  // Match a chapter or a verse inside a reading, including "Matej 5,22".
  // An entry can include a second reading with the book name omitted.
  function parseReference(value) {
    const parts = value.match(/^(?:(.+?\p{L})\s*)?(\d+)(?: (\d+)(?:-(\d+))?)?$/u);
    if (!parts) return null;
    return {book: parts[1], chapter: parts[2], first: Number(parts[3]), last: Number(parts[4] || parts[3])};
  }

  function containsReference(key, target) {
    let book;
    return key.split(';').some(part => {
      const ref = parseReference(part.trim());
      if (!ref) return false;
      book = ref.book || book;
      if (book !== target.book || ref.chapter !== target.chapter) return false;
      return !target.first || !ref.first || (ref.first <= target.first && ref.last >= target.last);
    });
  }

  const globalSearch = dialog.querySelector('.dbs-global-search input');
  const searchLabel = globalSearch.closest('label');
  const setMenu = dialog.querySelector('.dbs-sets');
  const setHeading = dialog.querySelector('.dbs-set-context');
  const resultsHeading = dialog.querySelector('.dbs-match-label');
  const back = dialog.querySelector('.dbs-all-sets');
  const manual = dialog.querySelector('[data-set="custom"]');
  const pickerTitle = dialog.querySelector('h2');
  const extra = dialog.querySelector('.dbs-extra');
  const moreLabel = extra.querySelector('summary');
  let browsingExpanded = false;
  let previousButton;
  let previousScroll = 0;

  function renderReadings(matches, across) {
    list.replaceChildren(...matches.map(item => {
      const row = document.createElement('li');
      const button = document.createElement('button');
      const topic = document.createElement('span');
      const ref = document.createElement('strong');
      button.type = 'button';
      topic.textContent = item.topic;
      if (item.theme) button.title = item.theme;
      ref.textContent = across ? item.reference + ' · ' + item.collection : item.reference;
      button.append(topic, ref);
      button.addEventListener('click', () => selectPassage(item.reference));
      row.append(button);
      return row;
    }));
    resultsHeading.hidden = !across || !matches.length;
    empty.hidden = matches.length > 0;
  }

  function searchLibrary() {
    const query = normalize(globalSearch.value);
    const target = parseReference(query);
    const terms = query.split(/\s+/);
    const matches = text => {
      const normalized = normalize(text);
      return terms.every(term => normalized.split(/[^\p{L}\p{N}]+/u).some(word => word.startsWith(term)));
    };
    sets.forEach(button => {
      button.hidden = !matches(button.dataset.name + ' ' + button.dataset.keywords);
    });
    if (!moreLabel.hidden) browsingExpanded = extra.open;
    moreLabel.hidden = Boolean(query);
    extra.open = Boolean(query) || browsingExpanded;
    extra.hidden = !extra.querySelector('button:not([hidden])');
    const anySets = sets.some(button => !button.hidden);
    setHeading.hidden = setMenu.hidden = !anySets;
    const readings = new Map();
    if (query) {
      for (const item of collections.flat()) {
        const key = normalize(item.reference);
        const found = target?.book ? containsReference(key, target)
          : matches([item.topic, item.reference, item.theme].filter(Boolean).join(' '));
        if (found && !readings.has(key)) readings.set(key, item);
      }
    }
    results.hidden = !query || (anySets && !readings.size);
    list.classList.remove('dbs-journey');
    renderReadings([...readings.values()], true);
  }

  function browseSets() {
    searchLabel.hidden = manual.hidden = false;
    back.hidden = custom.hidden = true;
    clear.hidden = !selected;
    pickerTitle.textContent = pickerTitle.dataset.title;
    searchLibrary();
  }

  function showSet(button) {
    previousButton = button;
    previousScroll = dialog.scrollTop;
    searchLabel.hidden = setMenu.hidden = setHeading.hidden = manual.hidden = clear.hidden = true;
    back.hidden = false;
    const isManual = button === manual;
    custom.hidden = !isManual;
    results.hidden = isManual;
    pickerTitle.textContent = button.dataset.name || manual.firstElementChild.textContent;
    if (isManual) {
      const query = globalSearch.value.trim();
      customInput.value = /[0-9]/.test(query) ? query.slice(0, customInput.maxLength) : '';
    } else {
      list.classList.toggle('dbs-journey', button.hasAttribute('data-ordered'));
      renderReadings(collections[Number(button.dataset.set)], false);
    }
    dialog.scrollTop = 0;
    (isManual ? customInput : back).focus({preventScroll:true});
  }

  back.addEventListener('click', () => {
    browseSets();
    dialog.scrollTop = previousScroll;
    previousButton.focus({preventScroll:true});
  });
  globalSearch.addEventListener('input', searchLibrary);
  for (const button of [...sets, manual]) {
    button.addEventListener('click', () => showSet(button));
  }

  function selectPassage(value) {
    selected = value;
    reference.textContent = selected;
    passageLabel.textContent = selected ? passageLabel.dataset.selected : passageLabel.dataset.optional;
    choose.textContent = selected ? choose.dataset.change : choose.dataset.choose;
    dialog.close();
  }

  choose.addEventListener('click', () => {
    globalSearch.value = '';
    browsingExpanded = false;
    extra.open = false;
    browseSets();
    dialog.showModal();
    dialog.scrollTop = 0;
  });
  clear.addEventListener('click', () => selectPassage(''));
  custom.addEventListener('submit', event => {
    event.preventDefault();
    customInput.value = customInput.value.trim();
    if (customInput.reportValidity()) selectPassage(customInput.value);
  });
  dialog.addEventListener('close', () => choose.focus());

  controls.hidden = false;
  updateView();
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
      const commitment = step && label(fields[1]).replace(/…$/, '').trim() + ' ' + step;
      const response = [commitment, person].filter(Boolean).join(' // ');
      return [[name, response].filter(Boolean).join(' - ')];
    });
    const date = meeting.value.trim();
    const parts = [...people, date && label(meeting) + ': ' + date].filter(Boolean);
    const passage = recap.querySelector('.dbs-recap-reference').textContent;
    return parts.length ? [recap.dataset.title, passage, ...parts].filter(Boolean).join('\n\n') : '';
  }

  function updateActions() {
    copy.disabled = share.disabled = !recapText();
    copyText.hidden = true;
    status.textContent = '';
  }

  function confirmLeaving(event) {
    event.preventDefault();
    event.returnValue = true;
  }
  function trackDraft() {
    const hasDraft = [...recap.querySelectorAll('[name]')].some(field => field.value.trim());
    if (hasDraft) window.addEventListener('beforeunload', confirmLeaving);
    else window.removeEventListener('beforeunload', confirmLeaving);
  }
  function addEntry(focus = false) {
    const entry = template.content.firstElementChild.cloneNode(true);
    entries.append(entry);
    entry.querySelector('.dbs-remove').addEventListener('click', () => {
      const next = entry.nextElementSibling || entry.previousElementSibling;
      entry.remove();
      trackDraft();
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
  recap.addEventListener('passagechange', updateActions);
  recap.addEventListener('input', updateActions);
  recap.addEventListener('input', trackDraft);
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
})();
