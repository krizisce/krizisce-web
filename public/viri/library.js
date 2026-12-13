(() => {
  const byId = id => document.getElementById(id);
  const input = byId('tool-search');
  const results = byId('tool-search-results');
  const resultList = results.querySelector(':scope > ul');
  const related = byId('related');
  const groups = [...document.querySelectorAll('details.need')];
  const toggle = byId('expand');
  const expandLabel = toggle.textContent;
  const lang = document.documentElement.lang;
  const formUrl = (lang === 'en' && window.KZ_SITE?.formUrlEn) || window.KZ_SITE?.formUrl;
  if (formUrl) byId('contact').href = formUrl;

  const normalize = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const catalog = [...document.querySelectorAll('.items li[data-id]'), byId('challenge').content.querySelector('li')].map(row => {
    const title = normalize(row.querySelector('strong').textContent);
    return {row, title, words: normalize(row.dataset.terms + ' ' + title + ' ' + row.querySelector('small').textContent).split(' ')};
  });
  const score = (tool, query, terms) => {
    if (tool.title === query) return 5;
    if (tool.title.startsWith(query)) return 4;
    if (tool.title.includes(query)) return 3;
    if (terms.every(term => tool.words.includes(term))) return 2;
    return terms.every(term => tool.words.some(word => word.startsWith(term))) ? 1 : 0;
  };

  function filter() {
    const query = normalize(input.value);
    const terms = query.split(' ').filter(term => !['a','an','the','for','to','my','with','za','s','z'].includes(term));
    if (!terms.length) terms.push(query);
    const matches = !query ? [] : catalog.map(tool => ({...tool, score:score(tool, query, terms)}))
      .filter(tool => tool.score).sort((a,b) => b.score - a.score);
    resultList.replaceChildren(...matches.map(match => match.row.cloneNode(true)));
    related.hidden = matches.length !== 1 || matches[0].row.dataset.id !== 'odkrivanje-svetega-pisma';
    if (!related.hidden) {
      const sets = catalog.find(tool => tool.row.dataset.id === 'svetopisemski-sklopi');
      if (sets) related.querySelector('ul').replaceChildren(sets.row.cloneNode(true));
      else related.hidden = true;
    }
    results.hidden = !query;
    byId('clear').hidden = !input.value;
    byId('count').textContent = '(' + matches.length + ')';
    byId('no-results').hidden = matches.length > 0;
    byId('status').textContent = !query ? '' : matches.length ?
      results.querySelector('h2').textContent : byId('no-results').textContent;
    for (const el of document.querySelectorAll('.shortcuts, #tool-library, .next')) el.hidden = Boolean(query);
  }

  function sync() {
    const open = groups.every(el => el.open);
    toggle.textContent = open ? toggle.dataset.close : expandLabel;
  }
  // No query in the URL or device storage. Back restores this history entry.
  function remember() {
    history.replaceState({...history.state, library: {query: input.value,
      expanded: [...document.querySelectorAll('details[open]')].map(d => d.id)}}, '');
  }
  function restore() {
    const saved = history.state?.library;
    if (saved) {
      input.value = saved.query;
      for (const el of document.querySelectorAll('details')) el.open = saved.expanded.includes(el.id);
    }
    filter();
    sync();
  }
  function clear(focusTarget) {
    input.value = '';
    filter();
    remember();
    focusTarget.focus();
  }
  function openSection() {
    const id = location.hash.slice(1);
    const alias = {serve:'leaders',steward:'leaders',collaborate:'leaders','start':'pathway-tools'};
    const target = byId(alias[id] || id);
    if (!target) return;
    if (input.value) {
      input.value = '';
      filter();
    }
    const detail = target.closest('details');
    if (detail) {
      detail.open = true;
      detail.querySelector('summary').focus({preventScroll:true});
      detail.scrollIntoView({block:'start'});
    }
  }

  input.closest('[role=search]').hidden = toggle.hidden = false;
  input.addEventListener('input', () => { filter(); remember(); });
  input.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); clear(input); }
    if (e.key === 'Enter' && !results.hidden) {
      e.preventDefault();
      (resultList.querySelector('a') || results.querySelector('h2')).focus();
    }
  });
  byId('clear').addEventListener('click', () => clear(input));
  byId('reset').addEventListener('click', () => clear(document.querySelector('.shortcut')));
  toggle.addEventListener('click', () => {
    const expand = !groups.every(el => el.open);
    for (const group of groups) group.open = expand;
    sync();
  });
  for (const group of document.querySelectorAll('details')) {
    group.addEventListener('toggle', () => {sync(); remember()});
  }
  document.querySelectorAll('.pathway a').forEach(anchor => {
    anchor.addEventListener('click', () => {
      if (anchor.getAttribute('href') === location.hash) openSection();
    });
  });
  window.addEventListener('hashchange', openSection);
  window.addEventListener('pageshow', restore);
  restore();
  openSection();
})();
