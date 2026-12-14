(() => {
  // Edit this block for both languages. See ITGM.md for the Tally checklist.
  const training = {
    status: 'auto', // auto | open | closed
    start: '2027-02-08T20:15:00+01:00', // Ljubljana offset: +01:00 winter, +02:00 summer
    timeZone: 'Europe/Ljubljana',
    meetingMinutes: 75, // weekly, starting at the same local time as the first session
    weeks: 9,
    euros: 20,
    registration: { sl: 'https://tally.so/r/9NQolY', en: 'https://tally.so/r/7XW0gP' },
    interest: { sl: 'https://tally.so/r/7Xd5BL', en: 'https://tally.so/r/gb5rRd' } // Leave blank for email inquiries.
  };

  const lang = document.documentElement.lang;
  const en = lang === 'en';
  const start = new Date(training.start);
  const end = new Date(start.getTime() + training.meetingMinutes * 60000);
  const format = (date, options) => date.toLocaleString(en ? 'en-US' : 'sl-SI', {
    timeZone: training.timeZone, ...options
  });
  const day = format(start, { weekday: 'long' });
  const weekly = en ? day + 's' : {
    ponedeljek: 'Ob ponedeljkih', torek: 'Ob torkih', sreda: 'Ob sredah',
    četrtek: 'Ob četrtkih', petek: 'Ob petkih', sobota: 'Ob sobotah', nedelja: 'Ob nedeljah'
  }[day];
  function time(date) {
    return format(date, { hour: en ? 'numeric' : '2-digit', minute: '2-digit' })
      .replace(/\s*([AP])M/i, (_, a) => ' ' + a.toLowerCase() + '.m.')
      .replace(':', en ? ':' : '.');
  }
  const from = time(start);
  const until = time(end);
  const shortFrom = en && from.slice(-4) === until.slice(-4) ? from.slice(0, -5) : from;
  const set = (key, value) => document.querySelectorAll('[data-itgm="' + key + '"]')
    .forEach(el => { el.textContent = value; });
  set('price', en ? '€' + training.euros : training.euros + ' €');
  set('weeks', training.weeks);

  // Only create an iframe and its direct link when needed.
  function embed(box, url) {
    const iframe = document.createElement('iframe');
    iframe.title = box.getAttribute('aria-label');
    iframe.height = '480';
    iframe.loading = 'lazy';
    iframe.src = url.replace('/r/', '/embed/') + '?alignLeft=1&transparentBackground=1&hideTitle=1&dynamicHeight=1';
    box.prepend(iframe);
    box.querySelector('.form-link a').href = url;
    box.querySelector('.form-link').hidden = false;
    if (!document.querySelector('script[src="https://tally.so/widgets/embed.js"]')) {
      const script = document.createElement('script');
      script.src = 'https://tally.so/widgets/embed.js';
      document.head.append(script);
    }
  }

  const panel = document.querySelector('#interest');
  const triggers = document.querySelectorAll('[aria-controls="interest"]');
  const interestURL = training.interest[lang];
  function showInterest(show) {
    if (show && interestURL && !panel.querySelector('iframe')) {
      embed(panel.querySelector('.interest-embed'), interestURL);
    }
    panel.hidden = !show;
    triggers.forEach(button => button.setAttribute('aria-expanded', String(show)));
    const target = show ? panel : triggers[0];
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: show ? 'start' : 'center' });
  }
  triggers.forEach(button => {
    button.hidden = false;
    button.addEventListener('click', () => showInterest(button !== triggers[0] || panel.hidden));
  });
  panel.querySelector('button').addEventListener('click', () => showInterest(false));
  panel.querySelector('.email-instructions').hidden = Boolean(interestURL);

  let previous, timer;
  function refresh() {
    clearTimeout(timer);
    const remaining = start.getTime() - Date.now();
    const auto = training.status === 'auto';
    const open = auto ? remaining > 0 : training.status === 'open';
    if (auto && open) timer = setTimeout(refresh, Math.min(remaining, 2147483647));
    if (previous === open) return;
    previous = open;
    document.querySelectorAll('[data-open]').forEach(el => { el.hidden = !open; });
    document.querySelectorAll('[data-closed]').forEach(el => { el.hidden = open; });
    set('date', open ? format(start, { dateStyle: 'full' }) : '');
    set('time', open ? from : '');
    set('schedule', open ? weekly + ', ' + shortFrom + '–' + until : '');
    set('meeting', en
      ? `We meet on Zoom for ${training.meetingMinutes} minutes ${open ? 'on ' + weekly : 'each week'}.`
      : `${open ? weekly : 'Vsak teden'} se za ${training.meetingMinutes} minut srečamo prek Zooma.`);
    set('call', en
      ? (open ? 'On ' + day + '’s Zoom call,' : 'On our weekly Zoom call,')
      : (open && day === 'ponedeljek' ? 'Na ponedeljkovem srečanju' : 'Na tedenskem srečanju'));
    const box = document.querySelector('#registration-form');
    if (open) {
      embed(box, training.registration[lang]);
    } else {
      box.querySelector('iframe')?.remove();
      box.querySelector('a').removeAttribute('href');
    }
  }
  refresh();
  window.addEventListener('pageshow', refresh);
  document.addEventListener('visibilitychange', refresh);
})();
