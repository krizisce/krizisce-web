/* Who We Are only. The shared map owns municipality selection, markers and contact links. */
(() => {
  const root = document.querySelector('[data-resource-municipality-map]');
  const map = root.querySelector('#gmap');
  const svg = map.querySelector('svg');
  const card = root.querySelector('#mcard');
  const input = root.querySelector('#obcina');
  const status = card.querySelector('#mSt');
  const title = card.querySelector('#mName');
  const description = card.querySelector('#mText');
  const contact = card.querySelector('#mBtn');
  const close = card.querySelector('.map-close');
  const legend = card.querySelector('.legend');
  const rows = [...legend.children];
  const countryName = title.textContent;
  const countryLabels = rows.map(row => row.querySelector('span').textContent);
  const countryCounts = rows.map(row => row.querySelector('strong').textContent);
  const countryBack = close.getAttribute('aria-label');
  const tip = map.querySelector('.tip');
  const header = document.querySelector('.top');
  const stage = root.querySelector('.mapstage');
  const mobile = matchMedia('(max-width: 760px)');
  const phone = matchMedia('(max-width: 500px)');
  const narrow = matchMedia('(max-width: 380px)');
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
    region.empty = region.places.filter(name => region.districts ? !districtGroups.has(name)
      : !existing.includes(name) && !forming.includes(name)).length;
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
  const countryOutline = addBorder('country-outline', perimeter);
  const capital = places.findIndex(place => place.n === 'Ljubljana');
  outlines[capital].classList.add('capital');
  map.querySelector('.pt[data-i="' + capital + '"]').classList.add('capital');
  const central = regions.find(region => region.name === 'Osrednjeslovenska');
  const country = svg.getAttribute('viewBox').split(' ').map(Number);
  // A desktop detail can be open while the camera still shows the whole country.
  let current = {};
  let cityContact;
  let targetBox = country;
  let animation;

  function setStatus(label) {
    const triangle = document.createElement('i');
    triangle.className = 'kz-s kz-s-ochre';
    triangle.setAttribute('aria-hidden', 'true');
    status.replaceChildren(triangle, label);
  }

  // Only the visible heading changes. Search, contact links and the map keep the full name.
  function fitLabels() {
    const {place, region} = current;
    title.classList.toggle('long-name', !!place && place.length > 22);
    if (!place) return;
    if (phone.matches && /v Slov(enskih|\.) goricah$/.test(place)) {
      const short = document.createElement('abbr');
      short.title = place;
      short.setAttribute('aria-label', place);
      short.textContent = place.replace(/^Svet[ai] /, 'Sv. ').replace('Slovenskih', 'Slov.');
      title.replaceChildren(short);
    } else {
      title.textContent = place;
    }
    const empty = region === city ? !districtGroups.has(place)
      : !existing.includes(place) && !forming.includes(place);
    if (empty) {
      status.lastChild.textContent = text(
        narrow.matches ? 'Start something new' : 'Something new could start here',
        phone.matches ? 'Začnite nekaj novega' : 'Tukaj se lahko začne nekaj novega'
      );
    } else if (en && count(place, existing) === 1) {
      status.lastChild.textContent = narrow.matches ? 'A group meets here' : 'A group already meets here';
    }
  }
  phone.addEventListener('change', fitLabels);
  narrow.addEventListener('change', fitLabels);

  function summary(region) {
    const row = card.querySelector('.region-count');
    const label = document.createElement('button');
    label.type = 'button';
    label.textContent = region.name;
    label.setAttribute('aria-label', text('Show region – ', 'Prikažite regijo – ') + region.name);
    label.setAttribute('aria-controls', 'gmap');
    label.onclick = () => {
      overview(region);
      close.focus({preventScroll:true});
    };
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
  function regionBox(region, place) {
    const boxes = outlines.filter((_, i) => byPlace.get(places[i].n) === region).map(path => path.getBBox());
    const left = Math.min(...boxes.map(b => b.x));
    const top = Math.min(...boxes.map(b => b.y));
    const w = Math.max(...boxes.map(b => b.x + b.width)) - left;
    const h = Math.max(...boxes.map(b => b.y + b.height)) - top;
    // Leave surrounding municipalities visible at the edges of the city view.
    const width = region === city ? w * (mobile.matches ? 1.24 : 1.42) : Math.max(w, h / 1.1) * 1.1;
    const height = region === city ? h * 1.34 : Math.max(width * .76, h * 1.1);
    // On phones, move a little closer while keeping adjacent municipalities in reach.
    if (mobile.matches && place && region !== city) {
      const box = outlines[places.findIndex(p => p.n === place)].getBBox();
      const scale = Math.min(1, Math.max(.60, box.width * 1.3 / width, box.height * 1.3 / height));
      return [box.x + (box.width - width * scale) / 2, box.y + (box.height - height * scale) / 2,
        width * scale, height * scale];
    }
    return [left + (w - width) / 2, top + (h - height) / 2, width, height];
  }

  function moveMap(target, done) {
    const unchanged = target.every((n, i) => n === targetBox[i]);
    targetBox = target;
    cancelAnimationFrame(animation);
    const start = svg.getAttribute('viewBox').split(' ').map(Number);
    const begin = performance.now();
    const duration = reducedMotion.matches || unchanged ? 0 : 460;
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
      else {
        animation = null;
        if (done) done();
      }
    }
    frame(begin);
  }

  // Move freely over land. Beyond the border keep a municipality within reach.
  function panTo(x, y) {
    const [, , w, h] = targetBox;
    const cx = x + w / 2, cy = y + h / 2;
    if (!countryOutline.isPointInFill(new DOMPoint(cx, cy))) {
      const radius = Math.min(w, h) * .32;
      let nearest, distance = Infinity;
      for (const point of places) {
        const d = Math.hypot(point.x - cx, point.y - cy);
        if (d < distance) {
          nearest = point;
          distance = d;
        }
        if (distance <= radius) break;
      }
      if (distance > radius) {
        x += (nearest.x - cx) * (1 - radius / distance);
        y += (nearest.y - cy) * (1 - radius / distance);
      }
    }
    targetBox = [x, y, w, h];
    svg.setAttribute('viewBox', targetBox.join(' '));
  }

  let drag = null;
  let dragged = false;
  function endDrag() {
    drag = null;
    map.classList.remove('dragging');
  }
  root.addEventListener('pointerdown', event => {
    if (event.isPrimary) dragged = false;
  }, true);
  svg.addEventListener('pointerdown', event => {
    if (!current.zoomed || event.button !== 0 || !event.isPrimary) return;
    drag = {id: event.pointerId, x: event.clientX, y: event.clientY};
    // Capture on the original shape so a tap still activates that municipality.
    event.target.setPointerCapture(event.pointerId);
  });
  svg.addEventListener('pointermove', event => {
    if (event.pointerId !== drag?.id) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (!dragged) {
      if (Math.hypot(dx, dy) < 7) return;
      dragged = true;
      map.classList.add('dragging');
      if (animation) moveMap(targetBox);
      drag.scale = svg.getScreenCTM().a;
    }
    panTo(targetBox[0] - dx / drag.scale, targetBox[1] - dy / drag.scale);
    drag.x = event.clientX;
    drag.y = event.clientY;
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    svg.addEventListener(type, event => {
      if (event.pointerId === drag?.id) endDrag();
    });
  }

  function display(region, place, zoomed, scroll = true) {
    endDrag();
    current = {region, place, zoomed};
    fitLabels();
    showRegion(region);
    stage.classList.toggle('zoomed', zoomed);
    stage.classList.toggle('show-districts', region === city);
    svg.setAttribute('role', region === city ? 'group' : 'img');
    tip.classList.remove('on');
    inset.querySelectorAll('.district').forEach((node, i) => {
      const selected = region === city && districts[i].n === place;
      node.classList.toggle('sel', selected);
      node.setAttribute('aria-pressed', String(selected));
    });
    close.hidden = !region && !legend.hidden;
    const parent = region === city ? 'Ljubljana' : region?.name;
    close.setAttribute('aria-label', place
      ? text('Show region – ', 'Prikažite regijo – ') + parent : countryBack);
    moveMap(zoomed ? regionBox(region, place) : country, () => {
      if (!scroll) return;
      const topPadding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const target = stage.offsetHeight + topPadding + 24 <= window.innerHeight ? stage : card;
      target.scrollIntoView({block: 'nearest'});
    });
  }

  function overview(region = null, scroll = true) {
    map.querySelectorAll('.sel').forEach(node => node.classList.remove('sel'));
    card.querySelector('.region-count').replaceChildren();
    const inCity = region === city;
    const size = region ? region.places.length : places.length;
    setStatus(size + ' ' + (inCity ? text('districts', 'četrtnih skupnosti')
      : text('municipalities', size === 4 ? 'občine' : 'občin')));
    title.textContent = inCity ? 'Ljubljana' : region?.name || countryName;
    input.value = inCity ? 'Ljubljana' : '';
    description.textContent = inCity ? text('Select a district.', 'Izberite četrtno skupnost.')
      : !region && mobile.matches ? text('Tap a region to zoom in.', 'Za povečavo se dotaknite regije.')
      : text('Select a municipality.', 'Izberite občino.');
    const labels = region ? [
      text('Active groups', 'Obstoječe skupine'), text('Groups forming', 'Skupine v nastajanju'),
      inCity ? text('Districts without groups', 'Četrtne skupnosti brez skupin')
        : text('Municipalities without groups', 'Občine brez skupin')
    ] : countryLabels;
    const counts = region ? [region.meeting, region.forming, region.empty] : countryCounts;
    rows.forEach((row, i) => {
      row.querySelector('span').textContent = labels[i];
      row.querySelector('strong').textContent = counts[i];
    });
    legend.hidden = false;
    contact.hidden = !inCity;
    if (inCity) {
      contact.href = cityContact.href;
      contact.textContent = cityContact.label;
      contact.dataset.obcina = 'Ljubljana';
      contact.dataset.form = 'odkrivam';
    } else {
      contact.removeAttribute('href');
      delete contact.dataset.obcina;
      delete contact.dataset.form;
    }
    display(region, null, !!region, scroll);
  }

  function back() {
    overview(current.place ? current.region : null);
    if (close.hidden) input.focus({preventScroll:true});
  }
  close.onclick = back;
  root.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !close.hidden) {
      event.preventDefault();
      back();
    }
  });
  mobile.addEventListener('change', () => {
    if (!legend.hidden) overview(current.region, false);
    else display(current.region, current.place, !!current.region && (mobile.matches || current.zoomed), false);
  });

  // Handle navigation before the shared map opens a municipality result.
  root.addEventListener('click', event => {
    if (event.target.closest('.mcard,.maphead')) return;
    // Some browsers generate a click after a drag. Keep keyboard activation intact.
    if (dragged && event.detail) {
      dragged = false;
      event.stopPropagation();
      return;
    }
    if (event.target.closest('.district')) return;
    const path = event.target.closest('.ob');
    if (!path) {
      if (!close.hidden) overview();
      return;
    }
    const name = places[path.dataset.i].n;
    const region = byPlace.get(name);
    if (name === current.place) {
      event.stopPropagation();
      overview(region);
    } else if (region !== city && (mobile.matches || current.zoomed) && region !== current.region) {
      event.stopPropagation();
      overview(region);
    }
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
    const groups = districtGroups.get(name) || 0;
    const place = 'Ljubljana – ' + name;
    input.value = title.textContent = name;
    setStatus(groups ? text('Active groups: ', 'Obstoječe skupine: ') + groups : '');
    description.textContent = groups
      ? text('We’d love to connect you with people who meet here.', 'Z veseljem vas povežemo z ljudmi, ki se tukaj srečujejo.')
      : text('We don’t know of a group in this district yet. We can help you start one.',
           'V tej četrtni skupnosti še ne poznamo nobene skupine. Z veseljem vam pomagamo začeti novo.');
    legend.hidden = true;
    summary(city);
    contact.textContent = groups ? text("Let's meet", 'Spoznajmo se') : text('Start a group', 'Začnite skupino');
    contact.dataset.obcina = place;
    contact.dataset.form = groups ? 'odkrivam' : 'zacenjam';
    const url = new URL(cityContact.href);
    const site = window.KZ_SITE;
    const labels = site.interests[en && site.formUrlEn ? 'en' : 'sl'];
    const interest = groups ? labels.odkrivam : labels.zacenjam;
    if (url.protocol === 'mailto:') {
      url.search = '?subject=' + encodeURIComponent(interest + ' – ' + place);
    } else {
      url.searchParams.set('obcina', place);
      url.searchParams.set('interes', interest);
    }
    contact.href = url.href;
    display(city, name, true);
  }

  // Run after the shared map has updated the result for a click or a search.
  function selected(neighborhood = '', fromSearch = false) {
    const name = contact.dataset.obcina;
    const region = byPlace.get(name);
    if (region === city) {
      cityContact = {href: contact.href, label: contact.textContent};
      if (neighborhood) district(neighborhood);
      else overview(city);
      return;
    }
    legend.hidden = true;
    card.querySelector('.region-count').replaceChildren();
    if (region) {
      summary(region);
      if (count(name, forming) > 1) {
        status.lastChild.textContent = text('Groups forming: ', 'Skupine v nastajanju: ') + count(name, forming);
        description.textContent = text('New groups are getting started here. You can join from the beginning.',
          'Tukaj se oblikujejo nove skupine. Pridružite se jim lahko že od začetka.');
      }
    }
    display(region, name, !!region && (mobile.matches || (!fromSearch && current.zoomed)));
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
    selected(requested, true);
  });
  function chooseDistrict(path) {
    const name = districts[path.dataset.i].n;
    if (name === current.place) overview(city);
    else district(name);
  }
  overview(null, false);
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
    if (!path || event.pointerType === 'touch' || (drag && dragged)) {
      tip.classList.remove('on');
      return;
    }
    const rect = map.getBoundingClientRect();
    if (path.classList.contains('district')) {
      tip.textContent = districts[path.dataset.i].n;
      tip.classList.add('on');
    }
    // Zoomed paths extend beyond the SVG box to the edges of the blue section.
    const bounds = root.getBoundingClientRect();
    const margin = tip.offsetWidth / 2 + 8;
    const x = Math.max(bounds.left + margin, Math.min(bounds.right - margin, event.clientX));
    const top = Math.max(bounds.top, header?.getBoundingClientRect().bottom || 0);
    tip.style.left = x - rect.left + 'px';
    tip.classList.toggle('below', event.clientY - top < tip.offsetHeight + 14);
    tip.style.top = event.clientY - rect.top + 'px';
  });
})();
