/* Who We Are only. The shared map owns municipality selection, markers and contact links. */
(() => {
  const root = document.querySelector('[data-resource-municipality-map]');
  const map = root.querySelector('#gmap');
  const svg = map.querySelector('svg');
  const card = root.querySelector('#mcard');
  const input = root.querySelector('#obcina');
  const dialog = root.querySelector('.city-map');
  const inset = dialog.querySelector('.gmap');
  const picker = dialog.querySelector('select');
  const regions = JSON.parse(root.querySelector('.mapstage').dataset.regions);
  const city = regions.find(region => region.districts);
  const {o: places, boundaries, districts} = window.KZMAP;
  const {existing, forming} = window.KZ_GROUPS;
  const en = document.documentElement.lang === 'en';
  const text = (english, slovene) => en ? english : slovene;

  // Comparison counts. An entry in groups.js represents one group unless specified here.
  const districtGroups = new Map([['Bežigrad', 2], ['Šiška', 1]]);
  const totals = new Map([['Vojnik', 2], ['Ljubljana', [...districtGroups.values()].reduce((a, b) => a + b, 0)]]);
  const count = (name, list) => list.includes(name) ? totals.get(name) || 1 : 0;
  const byPlace = new Map();
  for (const region of regions) {
    const members = region.districts ? ['Ljubljana'] : region.places;
    const sum = list => members.reduce((total, name) => total + count(name, list), 0);
    region.meeting = sum(existing);
    region.forming = sum(forming);
    for (const name of members) byPlace.set(name, region);
  }

  const outlines = [...map.querySelectorAll('.ob')];
  const lines = document.createElementNS(svg.namespaceURI, 'path');
  lines.setAttribute('class', 'region-lines');
  lines.setAttribute('d', boundaries.join(''));
  svg.insertBefore(lines, svg.lastElementChild);
  const ljubljana = outlines[places.findIndex(p => p.n === 'Ljubljana')];
  const capital = ljubljana.cloneNode(false);
  capital.setAttribute('class', 'capital');
  capital.removeAttribute('data-i');
  lines.after(capital);

  function summary(container, region) {
    const row = container.querySelector('.region-count');
    const label = document.createElement('strong');
    label.textContent = region.name;
    const detail = document.createElement('span');
    detail.textContent = text(
      'Active groups: ' + region.meeting + ' · Forming: ' + region.forming,
      'Obstoječe skupine: ' + region.meeting + ' · V nastajanju: ' + region.forming
    );
    row.replaceChildren(label, detail);
  }

  function showRegion(region) {
    outlines.forEach((path, i) => path.classList.toggle('in-region', !!region && byPlace.get(places[i].n) === region));
  }

  // Match the national marker shapes, keeping the 17 districts out of the national legend.
  const shapes = districts.map(({n, d}, i) =>
    '<path class="ob" data-i="' + i + '" d="' + d + '"><title>' + n + '</title></path>');
  const pins = districts.map(({n, x, y}, i) => {
    const active = districtGroups.has(n);
    return '<g class="pt in ' + (active ? 'e' : 'v') + '" data-i="' + i + '" transform="translate(' + x + ' ' + y + ')">' +
      '<circle class="ring" r="6"/><g class="rise"><g transform="scale(' + (active ? .22 : .15) + ')">' +
      '<path d="' + KZ.runner + '"/></g></g></g>';
  });
  inset.innerHTML = '<svg viewBox="-12 -10 1024 704" role="img" aria-labelledby="city-title">' +
    shapes.join('') + pins.join('') + '</svg><div class="tip" aria-hidden="true"></div>';
  for (const name of city.places) {
    picker.add(new Option(name, name));
    root.querySelector('datalist').append(new Option(name, name));
  }

  function district(name) {
    const index = districts.findIndex(place => place.n === name);
    picker.value = name;
    inset.querySelectorAll('[data-i]').forEach(node => node.classList.toggle('sel', Number(node.dataset.i) === index));
    const local = dialog.querySelector('.mcard');
    inset.querySelector('.tip').classList.remove('on');
    const groups = name ? districtGroups.get(name) || 0 : city.meeting;
    const place = name ? 'Ljubljana – ' + name : 'Ljubljana';
    local.querySelector('b').textContent = name || 'Ljubljana';
    local.querySelector('.st').textContent = groups
      ? text('Active groups: ', 'Obstoječe skupine: ') + groups
      : text('Something new could start here', 'Tukaj se lahko začne nekaj novega');
    local.querySelector('p').textContent = groups
      ? text('We’d love to connect you with people who meet here.', 'Z veseljem vas povežemo z ljudmi, ki se tukaj srečujejo.')
      : text('We don’t know of a group in this district yet. We can help you start one.',
           'V tej četrtni skupnosti še ne poznamo nobene skupine. Z veseljem vam pomagamo začeti novo.');
    summary(local, city);
    const link = local.querySelector('a');
    link.textContent = groups ? text("Let's meet", 'Spoznajmo se') : text('Start a group', 'Začnite skupino');
    const url = new URL(card.querySelector('a').href);
    const site = window.KZ_SITE;
    const labels = site.interests[en && site.formUrlEn ? 'en' : 'sl'];
    const interest = groups ? labels.odkrivam : labels.zacenjam;
    if (url.protocol === 'mailto:') {
      url.search = '?subject=' + encodeURIComponent(interest + ' – ' + place);
    } else {
      url.searchParams.set('obcina', place);
      url.searchParams.set('interes', interest);
      link.target = '_blank';
      link.rel = 'noopener';
    }
    link.href = url.href;
  }

  // Run after the shared map has updated the result for a click or a search.
  function selected(neighborhood = '') {
    const name = card.querySelector('#mBtn').dataset.obcina;
    const region = byPlace.get(name);
    showRegion(region);
    card.querySelector('.region-count').replaceChildren();
    map.querySelector('.tip').classList.remove('on');
    if (region) {
      summary(card, region);
      const status = card.querySelector('.st');
      if (count(name, forming) > 1) {
        status.lastChild.textContent = text('Groups forming: ', 'Skupine v nastajanju: ') + count(name, forming);
        card.querySelector('p').textContent = text('New groups are getting started here. You can join from the beginning.',
          'Tukaj se oblikujejo nove skupine. Pridružite se jim lahko že od začetka.');
      } else if (count(name, existing) > 1) {
        status.lastChild.textContent = text('Active groups: ', 'Obstoječe skupine: ') + count(name, existing);
      }
    }
    if (region === city) {
      district(neighborhood);
      const box = ljubljana.getBoundingClientRect();
      dialog.style.setProperty('--from-x', box.left + box.width / 2 - innerWidth / 2 + 'px');
      dialog.style.setProperty('--from-y', box.top + box.height / 2 - innerHeight / 2 + 'px');
      dialog.showModal();
      dialog.scrollTop = 0;
    } else {
      card.scrollIntoView({block: 'nearest'});
    }
  }

  map.addEventListener('click', event => {
    if (event.target.closest('.ob')) selected();
  });
  const normalize = value => value.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
  let requested = '';
  input.form.addEventListener('submit', () => {
    const query = normalize(input.value);
    requested = city.places.find(n => normalize(n) === query) || '';
    if (requested) input.value = 'Ljubljana';
  }, true);
  input.form.addEventListener('submit', () => selected(requested));
  root.querySelector('.city-open').onclick = () => ljubljana.dispatchEvent(new MouseEvent('click', {bubbles:true}));
  root.querySelector('.map-close').onclick = () => {
    card.hidden = true;
    input.value = '';
    showRegion(null);
    map.querySelectorAll('.sel').forEach(node => node.classList.remove('sel'));
    input.focus({preventScroll:true});
  };
  picker.onchange = () => district(picker.value);
  inset.onclick = event => {
    const path = event.target.closest('.ob');
    if (path) district(districts[path.dataset.i].n);
  };
  dialog.querySelector('.city-back').onclick = () => dialog.close();
  dialog.onclick = event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  };
  for (const panel of [map, inset]) {
    const tip = panel.querySelector('.tip');
    panel.addEventListener('pointermove', event => {
      const path = event.target.closest('.ob');
      if (!path || event.pointerType === 'touch') {
        tip.classList.remove('on');
        return;
      }
      const rect = panel.getBoundingClientRect();
      if (panel === inset) {
        tip.textContent = districts[path.dataset.i].n;
        tip.classList.add('on');
      }
      const half = tip.offsetWidth / 2;
      tip.style.left = Math.max(half, Math.min(rect.width - half, event.clientX - rect.left)) + 'px';
      tip.style.top = event.clientY - rect.top + 'px';
    });
    panel.addEventListener('pointerleave', () => tip.classList.remove('on'));
  }
})();
