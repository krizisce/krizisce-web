/* Who We Are only. The shared map owns municipality selection, markers and contact links. */
(() => {
  const root = document.querySelector('[data-resource-municipality-map]');
  const map = root.querySelector('#gmap');
  const svg = map.querySelector('svg');
  const card = root.querySelector('#mcard');
  const input = root.querySelector('#obcina');
  const dialog = root.querySelector('.city-map');
  const inset = dialog.querySelector('.gmap');
  const local = dialog.querySelector('.mcard');
  const stage = root.querySelector('.mapstage');
  const viewport = stage.querySelector('.map-window');
  const zoomBar = stage.querySelector('.map-zoom');
  const zoomOut = zoomBar.querySelector('button');
  const mobile = matchMedia('(max-width: 760px)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const regions = JSON.parse(stage.dataset.regions);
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
  const markers = [...map.querySelectorAll('.pt')];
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

  function showRegion(region) {
    outlines.forEach((path, i) => path.classList.toggle('in-region', !!region && byPlace.get(places[i].n) === region));
  }

  // Use the actual outlines so the view fits detached pieces and irregular regions.
  function regionBox(region) {
    const boxes = outlines.filter((_, i) => byPlace.get(places[i].n) === region).map(path => path.getBBox());
    const left = Math.min(...boxes.map(b => b.x));
    const top = Math.min(...boxes.map(b => b.y));
    const w = Math.max(...boxes.map(b => b.x + b.width)) - left;
    const h = Math.max(...boxes.map(b => b.y + b.height)) - top;
    const width = region === city ? w * 1.03 : Math.max(w, h / 1.1) * 1.1;
    const height = region === city ? width * 704 / 1024 : Math.max(width * .76, h * 1.1);
    return [left + (w - width) / 2, top + (h - height) / 2, width, height];
  }

  function moveMap(target, done) {
    cancelAnimationFrame(animation);
    const start = svg.getAttribute('viewBox').split(' ').map(Number);
    const begin = performance.now();
    const duration = reducedMotion.matches || !mobile.matches ? 0 : 420;
    function frame(now) {
      const t = duration ? Math.min(1, Math.max(0, now - begin) / duration) : 1;
      const fraction = t * t * (3 - 2 * t);
      const box = start.map((v, i) => v + (target[i] - v) * fraction);
      svg.setAttribute('viewBox', box.join(' '));
      // Keep marks and borders readable as the land grows under them.
      map.style.setProperty('--map-weight', Math.min(1, box[2] / 430));
      map.style.setProperty('--pin-scale', Math.min(1, box[2] / 315));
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
    stage.classList.toggle('zoomed', !!region);
    stage.classList.remove('show-districts');
    if (inset.parentNode === viewport) dialog.append(inset, local);
    zoomOut.hidden = !region;
    zoomBar.querySelector('strong').textContent = region === city ? 'Ljubljana' : region?.name || '';
    map.querySelector('.tip').classList.remove('on');
    for (const nodes of [outlines, markers]) {
      for (const node of nodes) {
        const owner = byPlace.get(places[node.dataset.i].n);
        node.classList.toggle('neighbor', !!region && region !== owner);
      }
    }
    moveMap(region ? regionBox(region) : country, () => {
      // Swap in the detailed artwork at the same scale, in the same window.
      if (region === city) {
        viewport.append(inset);
        stage.append(local);
        stage.classList.add('show-districts');
      }
      if (done) done();
    });
  }

  function clearSelection() {
    card.hidden = true;
    input.value = '';
    showRegion(null);
    map.querySelectorAll('.sel').forEach(node => node.classList.remove('sel'));
  }

  function resetZoom() {
    clearSelection();
    zoom(null);
  }

  zoomOut.onclick = resetZoom;
  mobile.addEventListener('change', () => {
    if (dialog.open) dialog.close();
    resetZoom();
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
    zoom(region, () => viewport.scrollIntoView({block: 'nearest'}));
  }, true);

  // Match the national marker shapes, keeping the 17 districts out of the national legend.
  const shapes = districts.map(({n, d}, i) =>
    '<path class="ob" role="button" tabindex="0" aria-label="' + n + '" data-i="' + i + '" d="' + d + '"/>');
  const pins = districts.map(({n, x, y}, i) => {
    const active = districtGroups.has(n);
    return '<g class="pt in ' + (active ? 'e' : 'v') + '" data-i="' + i + '" transform="translate(' + x + ' ' + y + ')">' +
      '<g class="rise"><g transform="scale(' + (active ? .22 : .15) + ')">' +
      '<path d="' + KZ.runner + '"/></g></g></g>';
  });
  inset.innerHTML = '<svg viewBox="-12 -10 1024 704" role="group">' +
    shapes.join('') + pins.join('') + '</svg><div class="tip" aria-hidden="true"></div>';
  for (const name of city.places) {
    root.querySelector('datalist').append(new Option(name, name));
  }

  function district(name) {
    const index = districts.findIndex(place => place.n === name);
    inset.querySelectorAll('.ob').forEach((node, i) => {
      node.classList.toggle('sel', i === index);
      node.setAttribute('aria-pressed', String(i === index));
    });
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
    if (!mobile.matches) showRegion(region);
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
      if (mobile.matches) {
        card.hidden = true;
        input.value = neighborhood || name;
        zoom(city, () => stage.scrollIntoView({block: 'nearest'}));
        return;
      }
      const box = ljubljana.getBoundingClientRect();
      dialog.style.setProperty('--from-x', box.left + box.width / 2 - innerWidth / 2 + 'px');
      dialog.style.setProperty('--from-y', box.top + box.height / 2 - innerHeight / 2 + 'px');
      dialog.showModal();
      dialog.scrollTop = 0;
    } else if (mobile.matches) {
      zoom(region || null, () => card.scrollIntoView({block: 'nearest'}));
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
  input.form.addEventListener('submit', () => {
    if (mobile.matches) input.blur();
    selected(requested);
  });
  card.querySelector('.map-close').onclick = () => {
    clearSelection();
    if (!mobile.matches) input.focus({preventScroll:true});
  };
  inset.onkeydown = event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      district(districts[event.target.dataset.i].n);
    }
  };
  inset.onclick = event => {
    const path = event.target.closest('.ob');
    if (!path) return;
    const name = districts[path.dataset.i].n;
    district(name);
    if (mobile.matches) {
      input.value = name;
      local.scrollIntoView({block: 'nearest'});
    }
  };
  dialog.querySelector('.map-close').onclick = () => dialog.close();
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
