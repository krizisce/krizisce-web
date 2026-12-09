(() => {
  const index = document.querySelector('#song-index');
  const browse = index.querySelector('.hymnal-browse');
  const list = index.querySelector('#hymnal-song-list');
  const search = index.querySelector('.hymnal-search');
  const input = search.querySelector('input');
  const status = search.querySelector('[role="status"]');

  function normalize(value) {
    return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
      .replace(/(?<=\d),(?=\d)|[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }

  const songs = [...list.children].map(row => ({
    row,
    versions: [...row.querySelectorAll('a')].map(link => ({
      number: normalize(link.querySelector('.hymnal-number').textContent),
      title: normalize(link.lastElementChild.textContent),
    })),
  }));

  function filterSongs() {
    const terms = normalize(input.value).split(' ').filter(Boolean);
    for (const { row, versions } of songs) {
      row.hidden = !versions.some(({ number, title }) => terms.every(term =>
        /^\d+$/.test(term) ? number === term || title.split(' ').includes(term) : title.includes(term)));
    }
    status.textContent = songs.every(({ row }) => row.hidden) ? status.dataset.empty : '';
  }

  function setListOpen(open) {
    browse.setAttribute('aria-expanded', String(open));
    list.hidden = !open;
  }

  browse.addEventListener('click', () => setListOpen(list.hidden));
  input.addEventListener('input', () => {
    filterSongs();
    setListOpen(true);
  });
  filterSongs();
  setListOpen(Boolean(normalize(input.value)));
  browse.hidden = false;
  search.hidden = false;
})();
