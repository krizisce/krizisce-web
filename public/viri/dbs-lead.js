(() => {
  const page = document.querySelector('.dbs-resource');
  const controls = page.querySelector('.dbs-controls');
  const modes = [...controls.querySelectorAll('[data-mode]')];
  const firstMeeting = controls.querySelector('input');
  const guideContent = page.querySelectorAll('.dbs-guide, .hero .ctas, .hero .meta, .tool-related, footer');
  const returning = page.querySelectorAll('[data-returning]');
  const suggestion = page.querySelector('.dbs-suggestion');
  const icon = page.querySelector('.dbs-share-guide');
  const params = new URLSearchParams(location.search);
  const reference = page.querySelector('.dbs-reference');
  let mode;

  function showMode(value) {
    mode = value;
    modes.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.mode === mode)));
    guideContent.forEach(element => { element.hidden = mode === 'facilitate'; });
    icon.hidden = mode !== 'facilitate';
    const language = page.querySelector('.lang a:not([aria-current])');
    if (language) language.search = '?mode=' + mode;
  }

  function updateMeeting() {
    returning.forEach(item => { item.hidden = firstMeeting.checked; });
    if (suggestion) suggestion.hidden = !firstMeeting.checked;
  }

  function reveal(target) {
    if (!target) return;
    if (target.closest('.dbs-guide,.tool-related,footer')) showMode('guide');
    if (target.closest('[data-returning]') && firstMeeting?.checked) {
      firstMeeting.checked = false;
      updateMeeting();
    }
    const note = target.closest('details');
    if (note) {
      note.open = true;
      note.querySelector('summary').focus({preventScroll:true});
    }
    if (target.id === 'tool-contact' && target.hidden) page.querySelector('#contact-toggle').click();
    if (target.matches('.dbs-picker') && target.hidden) page.querySelector('.dbs-choose').click();
  }

  function followHash() {
    const target = document.getElementById(location.hash.slice(1));
    if (!target) return;
    reveal(target);
    target.scrollIntoView({behavior: 'instant'});
  }

  modes.forEach(button => button.addEventListener('click', () => {
    showMode(button.dataset.mode);
    const url = new URL(location.href);
    url.hash = '';
    url.searchParams.set('mode', mode);
    history.replaceState(history.state, '', url);
  }));
  // Unhide destinations before native fragment navigation, including repeated links.
  page.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    reveal(document.getElementById(link.hash.slice(1)));
  });
  const firstInfo = controls.querySelector('.dbs-first-info');
  firstInfo?.addEventListener('click', () => {
    const help = document.getElementById(firstInfo.getAttribute('aria-controls'));
    help.hidden = !help.hidden;
    firstInfo.setAttribute('aria-expanded', String(!help.hidden));
  });
  firstMeeting?.addEventListener('change', updateMeeting);
  if (firstMeeting) updateMeeting();
  showMode(params.get('mode') === 'guide' ? 'guide' : 'facilitate');
  controls.hidden = false;
  window.addEventListener('hashchange', followHash);
  window.addEventListener('DOMContentLoaded', followHash, {once:true});

  // Generate the QR entirely on this device. Start from the canonical public URL,
  // never from the location, a form, or the stored recap.
  const dialog = page.querySelector('.tool-share');
  const link = dialog.querySelector('input');
  const canonical = link.defaultValue;
  const trigger = page.querySelector('.tool-share-open');
  icon.addEventListener('click', () => trigger.click());
  trigger.addEventListener('click', () => {
    const url = new URL(canonical);
    url.searchParams.set('mode', mode);
    if (mode === 'facilitate' && reference?.textContent && validReference(reference.textContent)) {
      url.searchParams.set('ref', reference.textContent);
    }
    link.value = url.href;
    const figure = dialog.querySelector('figure');
    figure.hidden = typeof qrcode !== 'function';
    if (figure.hidden) return;
    const qr = qrcode(0, 'M');
    qr.addData(link.value);
    qr.make();
    const size = qr.getModuleCount();
    const extent = size + 8;
    const svg = dialog.querySelector('svg');
    svg.setAttribute('viewBox', '0 0 ' + extent + ' ' + extent);
    svg.children[0].setAttribute('d', 'M0 0h' + extent + 'v' + extent + 'H0z');
    let cells = '';
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (qr.isDark(y, x)) cells += 'M' + (x+4) + ' ' + (y+4) + 'h1v1h-1z';
      }
    }
    svg.children[1].setAttribute('d', cells);
  }, {capture:true});

  if (!reference) return;
  const storageKey = 'kz-meeting:' + new URL(canonical).pathname;
  let draft = {};
  const storageError = page.querySelector('.dbs-storage-error');
  try {
    // A window opened with an opener can inherit a copy of sessionStorage.
    if (window.opener && history.length === 1 && performance.getEntriesByType('navigation')[0]?.type === 'navigate') {
      for (const key of Object.keys(sessionStorage)) {
        if (key.startsWith('kz-meeting:')) sessionStorage.removeItem(key);
      }
    }
    draft = JSON.parse(sessionStorage.getItem(storageKey)) || {};
  } catch {
    storageError.hidden = false;
  }
  const choose = page.querySelector('.dbs-choose');
  const stage = choose.closest('.dbs-stage');
  const picker = page.querySelector('.dbs-picker');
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
  // Known sets include compound references. Free text must match a book and
  // chapter/verse notation, so an arbitrary note cannot become a public URL.
  const known = new Set([...collections, ...otherCollections].flatMap(c => c.passages.map(p => p.reference)));
  const books = new Set((
    'Genesis|Exodus|Leviticus|Numbers|Deuteronomy|Joshua|Judges|Ruth|Samuel|Kings|Chronicles|Ezra|Nehemiah|Esther|Job|Psalm|Psalms|Proverbs|Ecclesiastes|Song of Songs|Song of Solomon|Isaiah|Jeremiah|Lamentations|Ezekiel|Daniel|Hosea|Joel|Amos|Obadiah|Jonah|Micah|Nahum|Habakkuk|Zephaniah|Haggai|Zechariah|Malachi|Matthew|Mark|Luke|John|Acts|Romans|Corinthians|Galatians|Ephesians|Philippians|Colossians|Thessalonians|Timothy|Titus|Philemon|Hebrews|James|Peter|Jude|Revelation|' +
    'Mojzes|Mojzesova|Geneza|Eksodus|Levitik|Numeri|Devteronomij|Jozue|Sodniki|Ruta|Kralji|Kroniška|Ezra|Nehemija|Estera|Psalmi|Pregovori|Pridigar|Visoka pesem|Izaija|Jeremija|Žalostinke|Ezekiel|Ozej|Amos|Abdija|Jona|Mihej|Nahum|Habakuk|Sofonija|Agej|Zaharija|Malahija|Matej|Marko|Luka|Janez|Apostolska dela|Rimljanom|Korinčanom|Galačanom|Efežanom|Filipljanom|Kološanom|Tesaloničanom|Timotej|Timoteju|Titu|Filemonu|Hebrejcem|Jakob|Juda|Razodetje|' +
    'Gen|Ex|Lev|Num|Deut|Josh|Judg|Sam|Kgs|Chr|Neh|Est|Ps|Prov|Eccl|Isa|Jer|Lam|Ezek|Dan|Hos|Obad|Mic|Hab|Zeph|Hag|Zech|Mal|Matt|Mt|Mk|Lk|Jn|Rom|Cor|Gal|Eph|Phil|Col|Thess|Tim|Tit|Heb|Jas|Pet|Rev|Mz|Joz|Sod|Kr|Krn|Neh|Prg|Prd|Vp|Iz|Žal|Ezk|Oz|Am|Abd|Jon|Mih|Nah|Sof|Ag|Zah|Mr|Apd|Rim|Kor|Ef|Flp|Kol|Tes|Tim|Flm|Heb|Jak|Pt|Jud|Raz'
  ).toLowerCase().split('|'));

  function validReference(value) {
    if (typeof value !== 'string') return false;
    if (known.has(value)) return true;
    if (!value || value.length > 120) return false;
    return value.split(/\s*;\s*/).every(part => {
      const match = part.match(/^(?:[1-5]\.? *)?([\p{L} ]+)\.? *([1-9]\d{0,2})(?: *[:.,–—-] *[1-9]\d{0,2}[ab]?)*$/u);
      return match && Number(match[2]) <= 150 && books.has(match[1].trim().toLowerCase());
    });
  }

  const incoming = params.get('ref');
  const initial = validReference(incoming) ? incoming : draft.reference;
  if (validReference(initial)) reference.textContent = initial;
  clear.hidden = !reference.textContent;
  suggestion?.querySelector('button').addEventListener('click', event => selectPassage(event.currentTarget.value));
  if (!singleSet) {
    cards.querySelectorAll('.group li span').forEach(cell => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'dbs-set-reference';
      button.textContent = cell.textContent;
      button.addEventListener('click', () => selectPassage(button.textContent));
      cell.replaceChildren(button);
    });
  }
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

  function selectPassage(value, focus = true) {
    // A changed or cleared selection supersedes an incoming shared reference on refresh.
    const url = new URL(location.href);
    if (url.searchParams.has('ref') || url.hash === '#b1-picker') {
      url.searchParams.delete('ref');
      if (url.hash === '#b1-picker') url.hash = '';
      history.replaceState(history.state, '', url);
    }
    reference.textContent = value;
    customInput.value = '';
    customInput.setCustomValidity('');
    updateActions();
    clear.hidden = !value;
    if (focus) setPickerOpen(false);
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
  customInput.addEventListener('input', () => customInput.setCustomValidity(''));
  custom.addEventListener('submit', event => {
    event.preventDefault();
    customInput.value = customInput.value.trim();
    if (!validReference(customInput.value)) customInput.setCustomValidity(customInput.placeholder);
    if (customInput.reportValidity()) selectPassage(customInput.value);
  });
  choose.hidden = false;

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

  function rows() {
    return [...entries.querySelectorAll('fieldset')].map(entry =>
      [...entry.querySelectorAll('input, textarea')].map(field => field.value));
  }

  function recapText() {
    const people = rows().flatMap(row => {
      const [name, step, person] = row.map(value => value.trim().replace(/\s+/g, ' '));
      if (!name && !step && !person) return [];
      const startsWithName = name && step.toLowerCase().startsWith(name.toLowerCase()) &&
        (!step[name.length] || /[\s,:.!—–-]/.test(step[name.length]));
      let line = step || name;
      if (name && step && !startsWithName) {
        const continuation = /^(will|bo)\s/i.test(step);
        line = name + (continuation ? ' ' : ' — ') + step;
      }
      return ['- ' + [line, person && '(' + person + ')'].filter(Boolean).join(' ')];
    });
    const date = meeting.value.trim();
    return [reference.textContent, people.join('\n'), date && label(meeting) + ': ' + date]
      .filter(Boolean).join('\n\n');
  }

  function updateActions() {
    const emptyRecap = !recapText();
    copy.disabled = share.disabled = emptyRecap;
    copyText.hidden = true;
    copyText.value = '';
    status.textContent = '';
    try {
      if (emptyRecap) sessionStorage.removeItem(storageKey);
      else sessionStorage.setItem(storageKey, JSON.stringify({
        reference: reference.textContent, entries: rows(), meeting: meeting.value
      }));
      storageError.hidden = true;
    } catch {
      storageError.hidden = false;
    }
  }

  function addEntry(focus = false, values = []) {
    const entry = template.content.firstElementChild.cloneNode(true);
    entry.querySelectorAll('input, textarea').forEach((field, i) => { field.value = values[i] || ''; });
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

  const reset = recap.querySelector('.dbs-reset');
  reset.addEventListener('click', () => {
    if (!window.confirm(reset.dataset.confirm)) return;
    entries.replaceChildren();
    addEntry();
    meeting.value = '';
    selectPassage('', false);
    entries.querySelector('input').focus();
  });
  if (Array.isArray(draft.entries) && draft.entries.length) {
    draft.entries.forEach(values => addEntry(false, values));
  } else addEntry();
  meeting.value = draft.meeting || '';
  recap.open = Boolean(draft.meeting || rows().some(row => row.some(Boolean)));
  draft = null;
  updateActions();
  share.hidden = typeof navigator.share !== 'function';
  recap.closest('.dbs-response-tools').hidden = false;
})();
