(() => {
  const search = document.querySelector('.scripture-search');
  const input = search.querySelector('input');
  const clear = search.querySelector('.scripture-search-clear');
  const status = search.querySelector('[role="status"]');
  const navigation = document.querySelector('.scripture-category-nav');
  const divider = document.querySelector('.handbook-nav-divider');

  function normalize(value) {
    return value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '')
      .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  }

  const categories = [...document.querySelectorAll('.scripture-category')].map(category => {
    const title = category.querySelector('h2').textContent;
    const sets = [...category.querySelectorAll('.scripture-set')].map(set => {
      const fields = set.querySelectorAll(
        'summary h3 > span:not(.pm), .scripture-set-passages p, .group :is(h4, li em, li span, tbody th, tbody td)'
      );
      const text = ` ${normalize([title, ...Array.from(fields, field => field.textContent)].join(' '))} `;
      return { set, text };
    });
    return { category, sets };
  });

  function filterSets() {
    const query = normalize(input.value);
    const terms = query ? query.split(' ') : [];
    const phrase = /\d/.test(query) ? ` ${query} ` : '';
    let count = 0;
    for (const { category, sets } of categories) {
      let visible = 0;
      for (const { set, text } of sets) {
        set.hidden = !(phrase ? text.includes(phrase) : terms.every(term => text.includes(` ${term}`)));
        if (!set.hidden) visible++;
      }
      category.hidden = visible === 0;
      count += visible;
    }
    navigation.hidden = Boolean(query);
    if (divider) divider.hidden = Boolean(query);
    clear.hidden = input.value.length === 0;
    status.textContent = query ? (count ? status.dataset.count.replace('{count}', count) : status.dataset.empty) : '';
  }

  input.addEventListener('input', filterSets);
  clear.addEventListener('click', () => {
    input.value = '';
    filterSets();
    input.focus();
  });
  search.hidden = false;
  filterSets();

  function openLinkedSet() {
    const target = document.getElementById(location.hash.slice(1));
    const set = target?.closest('.scripture-set');
    const filtered = target?.closest('.scripture-category[hidden], .scripture-set[hidden]');
    if (filtered) {
      input.value = '';
      filterSets();
    }
    if (set && !set.open) {
      set.open = true;
    } else if (!filtered) {
      return;
    }
    target.scrollIntoView({ behavior: 'instant' });
  }

  window.addEventListener('hashchange', openLinkedSet);
  openLinkedSet();

  let closedForPrint = [];
  window.addEventListener('beforeprint', () => {
    if (closedForPrint.length) return;
    closedForPrint = [...document.querySelectorAll('.scripture-set:not([open])')];
    closedForPrint.forEach(set => { set.open = true; });
  });
  window.addEventListener('afterprint', () => {
    closedForPrint.forEach(set => { set.open = false; });
    closedForPrint = [];
  });
})();
