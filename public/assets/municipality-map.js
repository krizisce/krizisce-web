/* Shared municipality map for the homepage and Resources. Uses groups.js and slovenia.js. */
(() => {
  const copy = {
    sl: {
      label: 'Zemljevid 212 slovenskih občin',
      missing: ['Te občine ne najdemo', 'Preveri zapis ali izberi občino na zemljevidu.'],
      e: ['Skupina že obstaja', 'V tej občini se ljudje že srečujejo in skupaj odkrivajo Jezusovo pot. Radi te povežemo z njimi.', 'Spoznajmo se'],
      f: ['Skupina se oblikuje', 'Tukaj se skupina ravno začenja. Lahko se pridružiš od samega začetka.', 'Pridruži se začetku'],
      v: ['Tukaj se lahko začne nekaj novega', 'V tej občini še ni skupine. Morda se bo začela s tabo – z nekaj prijatelji in našo podporo.', 'Začni skupino'],
    },
    en: {
      label: "Map of Slovenia's 212 municipalities",
      missing: ["We can't find that municipality", 'Check the spelling or choose a municipality on the map.'],
      e: ['A group already meets here', "People here already meet to discover the way of Jesus together. We'd love to connect you with them.", "Let's meet"],
      f: ['A group is forming', 'A group is just getting started here. You can join from the very beginning.', 'Join the start'],
      v: ['Something new could start here', "There's no group here yet. Maybe it starts with you – a few friends and our support.", 'Start a group'],
    },
  };
  // The public homepage retains its own invitations and result descriptions.
  const resourceCopy = {
    sl: {
      ...copy.sl,
      missing: [copy.sl.missing[0], 'Preverite zapis ali izberite občino na zemljevidu.'],
      e: [copy.sl.e[0], 'V tej občini se ljudje že srečujejo in skupaj odkrivajo Jezusovo pot. Z veseljem vas povežemo z njimi.', copy.sl.e[2]],
      f: [copy.sl.f[0], 'Tukaj se oblikuje nova skupina. Pridružite se ji lahko že od začetka.', 'Želim se pridružiti'],
      v: [copy.sl.v[0], 'V tej občini še ne poznamo nobene skupine. Lahko jo začnete z nekaj prijatelji. Pri tem vam z veseljem pomagamo.', 'Začnite skupino'],
    },
    en: {
      ...copy.en,
      f: [copy.en.f[0], copy.en.f[1], 'I’d like to join'],
      v: [copy.en.v[0], 'We don’t know of a group here yet. You could start one with a few friends, and we’d be glad to help.', copy.en.v[2]],
    },
  };
  const colors = {e: '#0F243F', f: '#DEA33A', v: '#8FB3D1'};
  const language = () => document.documentElement.lang === 'en' ? 'en' : 'sl';

  function resourceContact(link) {
    const site = window.KZ_SITE || {};
    const lang = language();
    const base = lang === 'en' ? site.formUrlEn || site.formUrl : site.formUrl;
    const start = link.dataset.form === 'zacenjam';
    const labels = site.interests[lang === 'en' && site.formUrlEn ? 'en' : 'sl'];
    const interest = start ? labels.zacenjam : labels.odkrivam;

    if (!base) {
      link.href = 'mailto:' + (site.email || 'info@krizisce.com') + '?subject=' + encodeURIComponent(interest + ' – ' + link.dataset.obcina);
      return;
    }
    const url = new URL(base);
    url.searchParams.set('interes', interest);
    url.searchParams.set('obcina', link.dataset.obcina);
    url.searchParams.set('jezik', lang);
    url.searchParams.set('source_page', location.pathname);
    link.href = url.href;
    link.target = '_blank';
    link.rel = 'noopener';
  }

  KZ.municipalityMap = function (root, onContact = resourceContact) {
    const messages = root.hasAttribute('data-resource-municipality-map') ? resourceCopy : copy;
    const {w, h, o: municipalities} = window.KZMAP;
    const {existing = [], forming = []} = window.KZ_GROUPS || {};
    const names = municipalities.map(municipality => municipality.n);
    for (const name of [...existing, ...forming]) {
      if (!names.includes(name)) console.warn('groups.js: unknown municipality "' + name + '" – check the spelling against the list in the README');
    }
    const state = names.map(name => existing.includes(name) ? 'e' : forming.includes(name) ? 'f' : 'v');
    const element = root.querySelector('.gmap');
    const card = root.querySelector('.mcard');
    const status = card.querySelector('#mSt');
    const detailName = card.querySelector('#mName');
    const detailText = card.querySelector('#mText');
    const contact = card.querySelector('#mBtn');
    const form = root.querySelector('.finder');
    const input = form.querySelector('input');
    const counts = {e: root.querySelector('#nE'), f: root.querySelector('#nF'), v: root.querySelector('#nV')};
    const regions = municipalities.map(({d, n}, i) => `<path class="ob" data-i="${i}" d="${d}"><title>${n}</title></path>`);
    const pins = municipalities.map(({x, y}, i) => (
      `<g class="pt ${state[i]}" data-i="${i}" transform="translate(${x} ${y})"><circle class="ring" r="4"/>` +
      `<g class="rise"><g transform="scale(${state[i] === 'v' ? .07 : .1})"><path d="${KZ.runner}"/></g></g></g>`
    ));
    element.innerHTML = `<svg viewBox="-10 -10 ${w + 20} ${h + 20}" role="img"><g>${regions.join('')}</g>` +
      `<g>${pins.join('')}</g></svg><div class="tip" aria-hidden="true"></div>`;
    for (const path of root.querySelectorAll('.legend path')) path.setAttribute('d', KZ.runner);
    for (const name of names) {
      const option = document.createElement('option');
      option.value = name;
      form.querySelector('datalist').append(option);
    }

    const svg = element.querySelector('svg');
    const markers = element.querySelectorAll('.pt');
    const outlines = element.querySelectorAll('.ob');
    const tip = element.querySelector('.tip');
    const shown = {e: 0, f: 0, v: 0};
    let selection = null;

    function show(i) {
      if (markers[i].classList.contains('in')) return;
      markers[i].classList.add('in');
      const type = state[i];
      counts[type].textContent = ++shown[type];
    }

    function pick(i) {
      selection = i;
      element.querySelectorAll('.sel').forEach(node => node.classList.remove('sel'));
      const strings = messages[language()];
      card.hidden = false;
      contact.hidden = i < 0;
      if (i < 0) {
        root.dispatchEvent(new Event('kz-municipality-cleared'));
        status.replaceChildren();
        contact.textContent = '';
        for (const attr of ['href', 'target', 'rel', 'data-obcina', 'data-form']) contact.removeAttribute(attr);
        tip.classList.remove('on');
        [detailName.textContent, detailText.textContent] = strings.missing;
        return;
      }

      const type = state[i];
      const [title, body, button] = strings[type];
      show(i);
      outlines[i].classList.add('sel');
      markers[i].classList.add('sel');
      markers[i].parentNode.append(markers[i]);
      const icon = document.createElement('i');
      icon.className = 'kz-s kz-s-ochre';
      icon.style.color = colors[type];
      icon.setAttribute('aria-hidden', 'true');
      status.replaceChildren(icon, title);
      detailName.textContent = input.value = names[i];
      detailText.textContent = body;
      contact.textContent = button;
      contact.dataset.form = type === 'v' ? 'zacenjam' : 'odkrivam';
      contact.dataset.obcina = names[i];
      onContact(contact);
    }

    function refreshLanguage() {
      svg.setAttribute('aria-label', copy[language()].label);
      if (selection !== null) pick(selection);
    }
    refreshLanguage();

    element.addEventListener('pointermove', event => {
      const outline = event.target.closest('.ob');
      if (!outline) {
        tip.classList.remove('on');
        return;
      }
      const bounds = element.getBoundingClientRect();
      tip.textContent = names[outline.dataset.i];
      tip.style.left = (event.clientX - bounds.left) + 'px';
      tip.style.top = (event.clientY - bounds.top) + 'px';
      tip.classList.add('on');
    });
    element.addEventListener('pointerleave', () => tip.classList.remove('on'));
    element.addEventListener('click', event => {
      const outline = event.target.closest('.ob');
      if (outline) pick(Number(outline.dataset.i));
    });
    function normalize(value) {
      return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
        .trim().replace(/[\s‐‑‒–—−-]+/g, ' ');
    }
    const normalizedNames = names.map(normalize);
    form.addEventListener('submit', event => {
      event.preventDefault();
      const query = normalize(input.value);
      const exact = normalizedNames.indexOf(query);
      pick(query && exact < 0 ? normalizedNames.findIndex(name => name.startsWith(query)) : exact);
    });
    return {element, markers, names, state, existing, forming, show, refreshLanguage};
  };

  for (const root of document.querySelectorAll('[data-resource-municipality-map]')) {
    const {names, show} = KZ.municipalityMap(root);
    names.forEach((_, i) => show(i));
  }
})();
