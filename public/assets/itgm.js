(() => {
  // Edit this block for both languages. See ITGM.md for the Tally checklist.
  const training = {
    status: 'auto', // auto | open | closed
    start: '2027-02-08T20:15:00+01:00', // Ljubljana offset: +01:00 winter, +02:00 summer
    timeZone: 'Europe/Ljubljana',
    meetingMinutes: 75, // weekly, starting at the same local time as the first session
    weeks: 9,
    euros: 20,
    registration: { sl: 'https://tally.so/r/9NQolY', en: 'https://tally.so/r/7XW0gP' }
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
      trainingForms.embed(box, training.registration[lang]);
    } else {
      box.querySelector('iframe')?.remove();
      box.querySelector('a').removeAttribute('href');
    }
  }
  refresh();
  window.addEventListener('pageshow', refresh);
  document.addEventListener('visibilitychange', refresh);
})();
