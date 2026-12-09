(() => {
  const index = document.querySelector('#song-index');
  const search = index.querySelector('.hymnal-search');
  const input = search.querySelector('input');
  const status = search.querySelector('[role="status"]');

  function normalize(value) {
    return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
      .replace(/(?<=\d),(?=\d)|[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }

  const songs = [...index.querySelectorAll('li')].map(row => ({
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

  search.hidden = false;
  input.addEventListener('input', filterSongs);
  filterSongs();
})();
