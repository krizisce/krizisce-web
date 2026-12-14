(() => {
  const library = document.querySelector('.hymnal-library');
  const index = library.querySelector('#song-index');
  const browse = index.querySelector('.hymnal-browse');
  const list = index.querySelector('#hymnal-song-list');
  const search = index.querySelector('.hymnal-search');
  const input = search.querySelector('input');
  const clear = search.querySelector('.hymnal-search-clear');
  const status = search.querySelector('[role="status"]');
  const header = document.querySelector('.top');

  function normalize(value) {
    return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
      .replace(/(?<=\d),(?=\d)|[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }

  const songs = [...library.querySelectorAll('.hymnal-song')].map(song => ({
    song,
    versions: [...song.querySelectorAll('.hymnal-translation h2')].map(heading => ({
      number: normalize(heading.querySelector('.hymnal-number').textContent),
      title: normalize(heading.lastElementChild.textContent),
    })),
  }));

  function setTitlesOpen(open) {
    list.hidden = !open;
    browse.setAttribute('aria-expanded', String(open));
  }

  function filterSongs() {
    const terms = normalize(input.value).split(' ').filter(Boolean);
    const searching = terms.length > 0;
    let count = 0;
    for (const { song, versions } of songs) {
      const scores = versions.map(({number, title}) => {
        if (!terms.every(term => /^\d+$/.test(term)
          ? number === term || title.split(' ').includes(term) : title.includes(term))) return 0;
        if (number === terms.join(' ')) return 3;
        return title === terms.join(' ') ? 2 : 1;
      });
      song.hidden = !scores.some(Boolean);
      song.classList.toggle('english-first', searching && scores[1] > scores[0]);
      if (!song.hidden) count++;
    }
    // Alternate only visible songs, ending on the page surface before Next Steps.
    let remaining = count;
    for (const { song } of songs) {
      if (!song.hidden) song.classList.toggle('paper', --remaining % 2 === 1);
    }
    if (searching && !library.classList.contains('is-searching')) setTitlesOpen(false);
    library.classList.toggle('is-searching', searching);
    clear.hidden = input.value.length === 0;
    status.textContent = searching ? (count ? status.dataset.found.replace('{count}', count) : status.dataset.empty) : '';
  }

  function updateSearch() {
    const scrolledPastSearch = library.getBoundingClientRect().top < header.getBoundingClientRect().bottom;
    filterSongs();
    if (scrolledPastSearch) library.scrollIntoView({ behavior: 'instant' });
  }

  browse.addEventListener('click', () => setTitlesOpen(list.hidden));
  list.addEventListener('click', event => {
    if (!library.classList.contains('is-searching') || !event.target.closest('a')) return;
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    input.value = '';
    setTitlesOpen(false);
    filterSongs();
  });
  input.addEventListener('input', updateSearch);
  input.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.isComposing) input.blur();
  });
  clear.addEventListener('click', () => {
    input.value = '';
    updateSearch();
    input.focus({ preventScroll: true });
  });

  function showLinkedSong() {
    const target = document.getElementById(location.hash.slice(1));
    if (!target?.closest('.hymnal-song[hidden]')) return;
    input.value = '';
    filterSongs();
    target.scrollIntoView({ behavior: 'instant' });
  }

  setTitlesOpen(false);
  browse.hidden = false;
  search.hidden = false;
  filterSongs();
  showLinkedSong();
  window.addEventListener('hashchange', showLinkedSong);
})();
