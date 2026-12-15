/* Who We Are only. The shared map owns municipality selection, markers and contact links. */
(() => {
  const root = document.querySelector('[data-resource-municipality-map]');
  const map = root.querySelector('#gmap');
  const svg = map.querySelector('svg');
  const card = root.querySelector('#mcard');
  const input = root.querySelector('#obcina');
  const local = root.querySelector('#district-card');
  const tip = map.querySelector('.tip');
  const stage = root.querySelector('.mapstage');
  const viewport = stage.querySelector('.map-window');
  const zoomBar = stage.querySelector('.map-zoom');
  const zoomOut = zoomBar.querySelector('button');
  const mobile = matchMedia('(max-width: 760px)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const regions = JSON.parse(stage.dataset.regions);
  const city = regions.find(region => region.districts);
  const {o: places, boundaries, perimeter, districts} = window.KZMAP;
  const {existing, forming} = window.KZ_GROUPS;
  const en = document.documentElement.lang === 'en';
  const text = (english, slovene) => en ? english : slovene;

  // Confirmed group counts. Each place listed in groups.js has one known group unless specified here.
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
  function addBorder(className, d) {
    const path = document.createElementNS(svg.namespaceURI, 'path');
    path.setAttribute('class', className);
    path.setAttribute('d', d);
    path.setAttribute('aria-hidden', 'true');
    svg.insertBefore(path, svg.lastElementChild);
    return path;
  }
  const lines = addBorder('region-lines', boundaries.join(''));
  addBorder('country-outline', perimeter);
  const capital = places.findIndex(place => place.n === 'Ljubljana');
  outlines[capital].classList.add('capital');
  map.querySelector('.pt[data-i="' + capital + '"]').classList.add('capital');
  const central = regions.find(region => region.name === 'Osrednjeslovenska');
  const country = svg.getAttribute('viewBox').split(' ').map(Number);
  let zoomed = null;
  let animation;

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

  // The regional directory keeps MOL separate for counts. Only its shading is shared.
  function showRegion(region) {
    outlines.forEach((path, i) => {
      const match = byPlace.get(places[i].n) === region || (region === central && i === capital);
      path.classList.toggle('in-region', !!region && match);
    });
  }

  // Use the actual outlines so the view fits detached pieces and irregular regions.
  function regionBox(region) {
    const boxes = outlines.filter((_, i) => byPlace.get(places[i].n) === region).map(path => path.getBBox());
    const left = Math.min(...boxes.map(b => b.x));
    const top = Math.min(...boxes.map(b => b.y));
    const w = Math.max(...boxes.map(b => b.x + b.width)) - left;
    const h = Math.max(...boxes.map(b => b.y + b.height)) - top;
    // Leave surrounding municipalities visible at the edges of the city view.
    const width = region === city ? w * (mobile.matches ? 1.24 : 1.42) : Math.max(w, h / 1.1) * 1.1;
    const height = region === city ? h * 1.34 : Math.max(width * .76, h * 1.1);
    return [left + (w - width) / 2, top + (h - height) / 2, width, height];
  }

  function moveMap(target, done) {
    cancelAnimationFrame(animation);
    const start = svg.getAttribute('viewBox').split(' ').map(Number);
    const begin = performance.now();
    const duration = reducedMotion.matches ? 0 : 460;
    const pinWidth = mobile.matches ? 315 : 660;
    const lineWidth = mobile.matches ? 430 : 630;
    function frame(now) {
      const t = duration ? Math.min(1, Math.max(0, now - begin) / duration) : 1;
      const fraction = t * t * (3 - 2 * t);
      const box = start.map((v, i) => v + (target[i] - v) * fraction);
      svg.setAttribute('viewBox', box.join(' '));
      // Keep marks and borders readable as the land grows under them.
      map.style.setProperty('--map-weight', Math.min(1, box[2] / lineWidth));
      map.style.setProperty('--pin-scale', Math.min(1, box[2] / pinWidth));
      if (t < 1) animation = requestAnimationFrame(frame);
      else if (done) done();
    }
    frame(begin);
  }

  function zoom(region, done) {
    if (region === zoomed) {
      if (done) done();
      return;
    }
    zoomed = region;
    const inCity = region === city;
    stage.classList.toggle('zoomed', !!region);
    stage.classList.toggle('show-districts', inCity);
    svg.setAttribute('role', inCity ? 'group' : 'img');
    local.hidden = !inCity;
    zoomOut.hidden = !region;
    zoomBar.querySelector('strong').textContent = inCity ? 'Ljubljana' : region?.name || '';
    tip.classList.remove('on');
    moveMap(region ? regionBox(region) : country, done);
  }

  function clearSelection() {
    card.hidden = true;
    input.value = '';
    showRegion(zoomed);
    map.querySelectorAll('.sel').forEach(node => node.classList.remove('sel'));
  }

  function resetZoom() {
    zoom(null);
    clearSelection();
  }

  zoomOut.onclick = resetZoom;
  mobile.addEventListener('change', () => {
    if (zoomed === city) moveMap(regionBox(city));
    else if (zoomed) resetZoom();
  });
  root.addEventListener('keydown', event => {
    if (event.key === 'Escape' && zoomed) resetZoom();
  });

  // Intercept the first tap before the shared map opens a municipality card.
  viewport.addEventListener('click', event => {
    if (!mobile.matches) return;
    const path = event.target.closest('#gmap .ob');
    if (!path) return;
    const region = byPlace.get(places[path.dataset.i].n);
    if (region === city || region === zoomed) return;
    event.stopPropagation();
    clearSelection();
    showRegion(region);
    zoom(region, () => viewport.scrollIntoView({block: 'nearest'}));
  }, true);

  // District paths share the national coordinates and Ljubljana's exact perimeter.
  // Keep them separate from the shared map's .ob click targets and national totals.
  const inset = document.createElementNS(svg.namespaceURI, 'g');
  inset.id = 'district-map';
  inset.setAttribute('role', 'group');
  inset.setAttribute('aria-label', stage.dataset.districts);
  const shapes = districts.map(({n, d}, i) =>
    '<path class="district" role="button" tabindex="0" aria-label="' + n + '" data-i="' + i + '" d="' + d + '"/>');
  const pins = districts.map(({n, x, y}) => {
    const active = districtGroups.has(n);
    return '<g aria-hidden="true" class="pt in ' + (active ? 'e' : 'v') + '" transform="translate(' + x + ' ' + y + ')">' +
      '<g class="rise"><g transform="scale(' + (active ? .1 : .07) + ')">' +
      '<path d="' + KZ.runner + '"/></g></g></g>';
  });
  inset.innerHTML = shapes.join('') + pins.join('');
  svg.insertBefore(inset, lines);
  for (const name of city.places) {
    root.querySelector('datalist').append(new Option(name, name));
  }

  function district(name) {
    const index = districts.findIndex(place => place.n === name);
    inset.querySelectorAll('.district').forEach((node, i) => {
      node.classList.toggle('sel', i === index);
      node.setAttribute('aria-pressed', String(i === index));
    });
    tip.classList.remove('on');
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
    tip.classList.remove('on');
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
      card.hidden = true;
      input.value = neighborhood || name;
      zoom(city, () => stage.scrollIntoView({block: 'nearest'}));
    } else {
      zoom(mobile.matches ? region || null : null, () => card.scrollIntoView({block: 'nearest'}));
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
  input.form.addEventListener('submit', () => {
    if (mobile.matches) input.blur();
    selected(requested);
  });
  card.querySelector('.map-close').onclick = () => {
    clearSelection();
    if (!mobile.matches) input.focus({preventScroll:true});
  };
  function chooseDistrict(path) {
    const name = districts[path.dataset.i].n;
    district(name);
    input.value = name;
    local.scrollIntoView({block: 'nearest'});
  }
  inset.onkeydown = event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      chooseDistrict(event.target);
    }
  };
  inset.onclick = event => {
    const path = event.target.closest('.district');
    if (path) chooseDistrict(path);
  };

  map.addEventListener('pointermove', event => {
    const path = event.target.closest('.ob,.district');
    if (!path || event.pointerType === 'touch') {
      tip.classList.remove('on');
      return;
    }
    const rect = map.getBoundingClientRect();
    if (path.classList.contains('district')) {
      tip.textContent = districts[path.dataset.i].n;
      tip.classList.add('on');
    }
    const half = tip.offsetWidth / 2;
    tip.style.left = Math.max(half, Math.min(rect.width - half, event.clientX - rect.left)) + 'px';
    const y = event.clientY - rect.top;
    tip.classList.toggle('below', y < tip.offsetHeight + 14);
    tip.style.top = y + 'px';
  });
})();
