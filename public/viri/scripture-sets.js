(() => {
  const search = document.querySelector('.scripture-search');
  const input = search.querySelector('input');
  const clear = search.querySelector('button');
  const status = search.querySelector('[role="status"]');
  const empty = search.querySelector('.scripture-empty');
  const hint = document.querySelector('.scripture-hint');
  const browse = document.querySelector('.scripture-category-nav details');
  const categories = [...document.querySelectorAll('.scripture-category')];
  const results = document.createElement('div');
  categories[0].before(results);

  const normalize = value => value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const compact = text => normalize(text).replaceAll(' ', '');
  const items = [...document.querySelectorAll('.set-item')].map(node => {
    const home = node.parentElement;
    const set = node.querySelector('details');
    const summary = set.querySelector('summary');
    const description = summary.querySelector('.scripture-set-description');
    const preview = node.querySelector('.set-preview');
    // Keep the summary's accessible description in sync with its visible text.
    const hasIntroduction = Boolean(set.querySelector('.scripture-set-passages > p'));
    function updateSummary() {
      description.hidden = !preview.hidden || (set.open && hasIntroduction);
      if (description.hidden) summary.removeAttribute('aria-describedby');
      else summary.setAttribute('aria-describedby', description.id);
    }
    set.addEventListener('toggle', updateSummary);
    updateSummary();
    const rows = [...set.querySelectorAll('.scripture-ref')].map(link => {
      const row = link.closest('li,tr');
      const topic = row.querySelector('em,th').textContent;
      return {row, link, topic, ranges:BibleReference.parse(link.textContent) || []};
    });
    const topics = [...set.querySelectorAll('h4, li em, tbody th')];
    const prose = [description, home.querySelector('h2'), ...set.querySelectorAll('.scripture-set-passages p, td:last-child')];
    const texts = elements => elements.map(el => normalize(el.textContent)).join(' ');
    const title = normalize(summary.querySelector('span').textContent);
    const alternate = normalize(node.dataset.altTitle);
    const category = normalize(home.querySelector('h2').dataset.altTitle);
    return {node, home, set, summary, updateSummary, preview, rows, titles:[title, alternate], topics:texts(topics) + " " + normalize(node.dataset.aliases || ""),
      text:[title, alternate, category, texts(topics), texts(prose), ...rows.map(r => normalize(r.link.textContent))].join(' ')};
  });

  function rank(item, query, terms) {
    const titles = item.titles.map(compact);
    const phrase = compact(query);
    if (titles.includes(phrase)) return 1;
    if (titles.some(title => title.startsWith(phrase))) return 2;
    if (titles.some(title => title.includes(phrase))) return 3;
    const matches = text => terms.every(term => (' ' + text).includes(' ' + term)) ||
      (terms.length > 1 && compact(text).includes(phrase));
    if (item.titles.some(matches)) return 3;
    if (matches(item.topics)) return 4;
    return matches(item.text) ? 5 : 0;
  }

  function previewMatches(item, ranges) {
    item.preview.replaceChildren();
    for (const {row, link, topic, ranges:listed} of item.rows) {
      const match = Boolean(ranges && BibleReference.overlaps(ranges, listed));
      row.classList.toggle('passage-match', match);
      if (!match) continue;
      const line = document.createElement('div');
      const label = document.createElement('span');
      label.textContent = topic;
      line.append(label, link.cloneNode(true));
      const tools = row.querySelector('td:last-child');
      if (tools?.querySelector('a')) {
        const practice = document.createElement('span');
        for (const child of tools.childNodes) practice.append(child.cloneNode(true));
        line.append(practice);
      }
      item.preview.append(line);
    }
    const count = item.preview.childElementCount;
    item.preview.hidden = !count;
    item.updateSummary();
    return count;
  }

  // Move the original disclosures so each set has only one id and open state.
  // Keep adjacent results from the same category together within the ranking.
  function display(matches, filtering) {
    categories.forEach(category => { category.hidden = filtering; });
    results.replaceChildren();
    if (!filtering) {
      items.forEach(item => item.home.append(item.node));
      return;
    }
    items.forEach(item => item.node.remove());
    let previous, group;
    for (const {item} of matches.sort((a,b) => a.score - b.score)) {
      if (item.home !== previous) {
        const section = item.home.closest('section').cloneNode(false);
        section.hidden = false;
        section.removeAttribute('aria-labelledby');
        const wrap = item.home.parentElement.cloneNode(false);
        group = item.home.cloneNode(false);
        const heading = document.createElement('h2');
        heading.textContent = item.home.querySelector('h2').textContent;
        group.append(heading);
        wrap.append(group);
        section.append(wrap);
        results.append(section);
        previous = item.home;
      }
      group.append(item.node);
    }
    [...results.children].reverse().forEach((section, i) => section.classList.toggle('paper', i % 2 === 1));
  }

  function filterSets(value = input.value) {
    // Reserve room only when filtering could otherwise clamp the scroll offset.
    const bottomSpace = document.querySelector('.tool-related').offsetHeight +
      document.querySelector('footer').offsetHeight;
    results.style.minHeight = value ? Math.max(0, innerHeight - bottomSpace) + 'px' : '';
    const query = normalize(value);
    const terms = query.split(' ');
    const ranges = BibleReference.parse(value);
    const matches = [];
    for (const item of items) {
      const hits = previewMatches(item, ranges);
      const score = ranges ? hits : query && rank(item, query, terms);
      if (score) matches.push({item, score:ranges ? 1 : score});
    }
    display(matches, Boolean(query));
    clear.hidden = !value;
    hint.hidden = Boolean(query && !matches.length);
    empty.hidden = !hint.hidden;
    status.textContent = query ? (matches.length ? status.dataset.count.replace('{count}', matches.length) : status.dataset.empty) : '';
  }

  function reset() {
    input.value = '';
    filterSets();
  }
  input.addEventListener('input', () => filterSets());
  empty.querySelector('a').addEventListener('click', event => {
    event.preventDefault();
    reset();
    input.focus();
  });
  clear.addEventListener('click', () => {
    reset();
    input.focus({preventScroll:true});
  });
  search.hidden = false;

  function reveal(id) {
    const target = document.getElementById(id);
    if (!target?.closest('.scripture-category')) return;
    const set = target.closest('.scripture-set');
    if (set) {
      set.open = true;
      set.querySelector('summary').focus({preventScroll:true});
    }
    target.scrollIntoView({behavior:'instant'});
  }
  document.querySelectorAll('.handbook-nav-intro a[href^="#"],.scripture-category-nav a').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      if (input.value) reset();
      browse.open = false;
      reveal(link.hash.slice(1));
    });
  });
  window.addEventListener('hashchange', () => {
    if (input.value) reset();
    reveal(location.hash.slice(1));
  });

  // History entries are private to the navigation, never part of a shared URL.
  window.addEventListener('pagehide', () => {
    const library = {query:input.value, browse:browse.open, top:window.scrollY,
      open:items.filter(item => item.set.open).map(item => item.summary.id)};
    history.replaceState({...history.state, library}, '');
  });
  const back = performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
  const saved = back && history.state?.library;
  if (saved) {
    input.value = saved.query;
    browse.open = saved.browse;
    items.forEach(item => { item.set.open = saved.open.includes(item.summary.id); });
  }
  filterSets();
  window.addEventListener('pageshow', async event => {
    if (event.persisted) return;
    await document.fonts.ready;
    requestAnimationFrame(() => {
      if (saved) window.scrollTo({top:saved.top, behavior:'instant'});
      else if (location.hash) reveal(location.hash.slice(1));
    });
  }, {once:true});

  let closedForPrint;
  window.addEventListener('beforeprint', () => {
    if (closedForPrint) return;
    closedForPrint = items.filter(item => !item.set.open);
    filterSets('');
    closedForPrint.forEach(item => { item.set.open = true; });
  });
  window.addEventListener('afterprint', () => {
    if (!closedForPrint) return;
    closedForPrint.forEach(item => { item.set.open = false; });
    closedForPrint = null;
    filterSets();
  });
})();
