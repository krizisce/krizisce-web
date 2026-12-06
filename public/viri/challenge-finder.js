const searchPanel = document.querySelector('#finder-search');
const search = document.querySelector('#challenge-search');
const status = document.querySelector('#finder-status');
const clear = document.querySelector('#clear-search');
const empty = document.querySelector('#finder-empty');
const starter = document.querySelector('#getting-started');
const pluralRules = new Intl.PluralRules(document.documentElement.lang);
const groups = [...document.querySelectorAll('.challenge-group')].map(section => ({
  section,
  cards: [...section.querySelectorAll('.challenge')].map(details => ({
    details,
    text: normalize(`${section.querySelector('.head').textContent} ${details.textContent} ${details.dataset.search}`),
  })),
}));
const cards = groups.flatMap(group => group.cards);

function normalize(text) {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}

function filterChallenges() {
  const words = normalize(search.value).split(' ').filter(Boolean);
  let count = 0;
  for (const { section, cards } of groups) {
    let matches = 0;
    for (const { details, text } of cards) {
      const match = words.every(word => text.includes(word));
      details.hidden = !match;
      matches += Number(match);
    }
    section.hidden = matches === 0;
    count += matches;
  }
  clear.hidden = !search.value;
  empty.hidden = count !== 0;
  const countLabel = status.getAttribute(`data-count-${pluralRules.select(count)}`) || status.dataset.countOther;
  status.textContent = words.length ? (count ? countLabel.replace('{count}', count) : status.dataset.empty) : '';
}

function resetSearch() {
  search.value = '';
  filterChallenges();
}

searchPanel.hidden = false;
search.addEventListener('input', filterChallenges);
clear.addEventListener('click', () => {
  resetSearch();
  search.focus();
});
empty.querySelector('a').addEventListener('click', resetSearch);
for (const topic of document.querySelectorAll('.overview-nav a')) {
  topic.addEventListener('click', resetSearch);
}

function showStarter() {
  if (starter.hidden) resetSearch();
  starter.open = true;
}

document.querySelector('#starter-link').addEventListener('click', showStarter);
if (location.hash === '#getting-started') showStarter();
window.addEventListener('hashchange', () => {
  if (location.hash === '#getting-started') showStarter();
});

for (const { details } of cards) {
  details.querySelector('.challenge-back').addEventListener('click', event => {
    event.preventDefault();
    details.open = false;
    details.querySelector('summary').focus();
  });
}

let printState;
window.addEventListener('beforeprint', () => {
  printState = cards.map(({ details }) => details.open);
  for (const { section } of groups) section.hidden = false;
  for (const { details } of cards) {
    details.hidden = false;
    details.open = true;
  }
});
window.addEventListener('afterprint', () => {
  if (!printState) return;
  for (const [index, { details }] of cards.entries()) details.open = printState[index];
  printState = undefined;
  filterChallenges();
});
