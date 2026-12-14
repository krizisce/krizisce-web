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
const otherLanguage = document.querySelector('.lang a[hreflang]:not([aria-current])');

const feedback = document.querySelector('.challenge-feedback');
let feedbackTimer;

function confirmCopy(message) {
  clearTimeout(feedbackTimer);
  feedback.textContent = message;
  feedbackTimer = setTimeout(() => { feedback.textContent = ''; }, 2000);
}

async function shareChallenge(event) {
  const { url } = event.currentTarget.dataset;
  if (navigator.share && (!navigator.canShare || navigator.canShare({ url }))) {
    try {
      await navigator.share({ url });
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }

  try {
    await navigator.clipboard.writeText(url);
    confirmCopy(feedback.dataset.copied);
  } catch {
    // Older browsers may support copy only during a user gesture.
    const input = document.createElement('input');
    input.value = url;
    input.readOnly = true;
    input.style.cssText = 'position:fixed;top:0;opacity:0';
    const previous = document.activeElement;
    document.body.append(input);
    input.select();
    try {
      confirmCopy(document.execCommand('copy') ? feedback.dataset.copied : feedback.dataset.failed);
    } catch {
      confirmCopy(feedback.dataset.failed);
    } finally {
      input.remove();
      previous?.focus({ preventScroll: true });
    }
  }
}

for (const button of document.querySelectorAll('.challenge-share')) {
  button.hidden = false;
  button.addEventListener('click', shareChallenge);
}

function normalize(text) {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}

function filterChallenges() {
  const words = normalize(search.value).split(' ').filter(Boolean);
  let count = 0;
  for (const { section, cards } of groups) {
    let matches = 0;
    for (const { details, text } of cards) {
      const match = (!activeTopic || activeTopic === section.id) && words.every(word => text.includes(word));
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

function openChallenge(card, focus = false) {
  if (card.details.hidden) {
    search.value = '';
    activeTopic = '';
    filterChallenges();
  }
  card.details.open = true;
  otherLanguage.hash = card.details.id;
  if (focus) card.summary.focus({ preventScroll: true });
  card.details.scrollIntoView();
}

function showHashTarget() {
  const id = location.hash.slice(1);
  const target = document.getElementById(id)?.closest('.challenge');
  const card = cards.find(({ details }) => details === target);
  otherLanguage.hash = '';
  if (card) openChallenge(card);
  else if (groups.some(({ section }) => section.id === id)) {
    const section = document.getElementById(id);
    if (section.hidden) {
      activeTopic = id;
      search.value = '';
      filterChallenges();
      section.scrollIntoView();
    }
  }
}

// After the visitor moves on, let the shared header preserve their new reading position.
otherLanguage.addEventListener('click', () => {
  const linked = document.getElementById(location.hash.slice(1))?.closest('.challenge');
  const bounds = linked?.getBoundingClientRect();
  const viewing = linked?.open && bounds.top < window.innerHeight &&
    bounds.bottom > document.querySelector('.top').getBoundingClientRect().bottom;
  otherLanguage.hash = viewing ? linked.id : '';
});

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
  openChallenge(cards.find(({ details }) => details.id === starter.hash.slice(1)), true);
});
// Keep each visit on its own history entry. Shared links never inherit filters.
function saveVisit() {
  const visit = {
    hash: location.hash, query: search.value, topic: activeTopic, y: window.scrollY,
    open: cards.filter(card => card.details.open).map(card => card.details.id),
  };
  history.replaceState({ ...history.state, visit }, '');
}

function restoreVisit(visit) {
  search.value = visit.query;
  activeTopic = visit.topic;
  for (const { details } of cards) details.open = visit.open.includes(details.id);
  filterChallenges();
  const linked = document.getElementById(visit.hash.slice(1))?.closest('.challenge');
  otherLanguage.hash = linked?.open && !linked.hidden ? linked.id : '';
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
  showHashTarget();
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
