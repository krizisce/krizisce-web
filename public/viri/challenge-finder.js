const searchPanel = document.querySelector('#finder-search');
const search = document.querySelector('#challenge-search');
const status = document.querySelector('#finder-status');
const clear = document.querySelector('#clear-search');
const empty = document.querySelector('#finder-empty');
const topics = [...document.querySelectorAll('.finder-topics a')];
const starter = document.querySelector('#starter-link');
const pluralRules = new Intl.PluralRules(document.documentElement.lang);
const groups = [...document.querySelectorAll('.challenge-group')].map(section => ({
  section,
  cards: [...section.querySelectorAll('.challenge')].map(details => ({
    details,
    summary: details.querySelector('summary'),
    text: normalize([section.querySelector('.head'), details.querySelector('summary'),
      details.querySelector('.challenge-guidance p'), details.querySelector('.challenge-resources')].map(element => element.textContent)
      .concat(details.dataset.search).join(' ')),
  })),
}));
const cards = groups.flatMap(group => group.cards);
let activeTopic = '';

function normalize(text) {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}

function filterChallenges() {
  const words = normalize(search.value).split(' ').filter(Boolean);
  let count = 0;
  for (const { section, cards } of groups) {
    let matches = 0;
    for (const { details, text } of cards) {
      const match = (!activeTopic || activeTopic === (section.dataset.parent || section.id)) && words.every(word => text.includes(word));
      details.hidden = !match;
      matches += Number(match);
    }
    section.hidden = matches === 0;
    count += matches;
  }
  for (const topic of topics) {
    if (topic.dataset.topic === activeTopic) topic.setAttribute('aria-current', 'true');
    else topic.removeAttribute('aria-current');
  }
  clear.hidden = !search.value;
  empty.hidden = count !== 0;
  const countLabel = status.getAttribute(`data-count-${pluralRules.select(count)}`) || status.dataset.countOther;
  status.textContent = !count ? status.dataset.empty : words.length || activeTopic
    ? countLabel.replace('{count}', count) : '';
}

function positionChallenge(card) {
  // Native fragment navigation can move focus again at the end of this task.
  requestAnimationFrame(() => {
    if (!card.details.open || card.details.hidden) return;
    card.summary.focus({ preventScroll: true });
    card.details.scrollIntoView({ behavior: 'instant' });
  });
}

function openChallenge(card) {
  if (card.details.hidden) {
    search.value = '';
    activeTopic = '';
    filterChallenges();
  }
  card.details.open = true;
  positionChallenge(card);
}

function showHashTarget() {
  const id = location.hash.slice(1);
  const target = document.getElementById(id)?.closest('.challenge');
  const card = cards.find(({ details }) => details === target);
  if (card) {
    openChallenge(card);
    return card;
  }
  if (groups.some(({ section }) => section.id === id)) {
    const section = document.getElementById(id);
    if (section.hidden) {
      activeTopic = id;
      search.value = '';
      filterChallenges();
      section.scrollIntoView();
    }
  }
}

searchPanel.hidden = false;
search.addEventListener('input', filterChallenges);
clear.addEventListener('click', () => {
  search.value = '';
  filterChallenges();
  search.focus();
});
empty.querySelector('a').addEventListener('click', event => {
  event.preventDefault();
  search.value = '';
  activeTopic = '';
  filterChallenges();
  search.focus();
});
for (const topic of topics) {
  topic.hidden = false;
  topic.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    activeTopic = topic.dataset.topic;
    filterChallenges();
  });
}

starter.addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (location.hash !== starter.hash) {
    saveVisit();
    history.pushState(null, '', starter.hash);
  }
  openChallenge(cards.find(({ details }) => details.id === starter.hash.slice(1)));
});
// Keep each visit on its own history entry. Shared links never inherit filters.
const queries = new Map();
function saveVisit() {
  const entry = history.state?.visit?.entry ?? queries.size;
  queries.set(entry, search.value);
  const visit = {
    hash: location.hash, entry, topic: activeTopic, y: window.scrollY,
    open: cards.filter(card => card.details.open).map(card => card.details.id),
  };
  history.replaceState({ ...history.state, visit }, '');
}

function restoreVisit(visit) {
  search.value = queries.get(visit.entry) ?? search.value;
  activeTopic = visit.topic;
  for (const { details } of cards) details.open = visit.open.includes(details.id);
  filterChallenges();
  const scroll = () => window.scrollTo({ top: visit.y, behavior: 'instant' });
  scroll();
  document.fonts.ready.then(() => requestAnimationFrame(scroll));
}

document.querySelector('#challenge-results').addEventListener('click', event => {
  const link = event.target.closest('a[href]');
  if (link && !link.hasAttribute('data-coaching')) saveVisit();
});
window.addEventListener('pagehide', saveVisit);
window.addEventListener('popstate', event => {
  if (event.state?.visit?.hash === location.hash) restoreVisit(event.state.visit);
  else showHashTarget();
});

const visit = history.state?.visit;
if (performance.getEntriesByType('navigation')[0]?.type === 'back_forward' && visit?.hash === location.hash) {
  restoreVisit(visit);
} else {
  filterChallenges();
  const linked = showHashTarget();
  if (linked) window.addEventListener('pageshow', async event => {
    if (event.persisted) return;
    await document.fonts.ready;
    positionChallenge(linked);
  }, {once:true});
}

let printState;
window.addEventListener('beforeprint', () => {
  if (printState) return;
  printState = cards.map(({ details }) => details.open);
  for (const { section } of groups) section.hidden = false;
  for (const { details } of cards) {
    details.hidden = false;
    details.open = true;
  }
});
window.addEventListener('afterprint', () => {
  if (!printState) return;
  for (const [index, { details }] of cards.entries()) {
    details.open = printState[index];
  }
  printState = undefined;
  filterChallenges();
});
