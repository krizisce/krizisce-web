// Run in the browser console on a local /viri/ preview (scripts/preview_resources.py).
// Use a disposable tab. All navigation stays in the frame and sharing is stubbed.
(async () => {
  const frame = document.createElement('iframe');
  frame.width = 375;
  frame.height = 812;

  const check = (condition, message) => {
    if (!condition) throw Error(frame.contentWindow.location.href + ' — ' + message);
  };
  const get = selector => frame.contentDocument.querySelector(selector);
  const all = selector => [...frame.contentDocument.querySelectorAll(selector)];
  const language = () => get('#language,.lang a:not([aria-current])');
  async function visit(path) {
    frame.remove();
    await new Promise(resolve => {
      frame.onload = resolve;
      frame.src = '/viri/' + path;
      document.body.prepend(frame);
    });
    const win = frame.contentWindow;
    await win.document.fonts.ready;
    await new Promise(resolve => win.requestAnimationFrame(() => win.requestAnimationFrame(resolve)));
    return win;
  }

  try {
    for (const [path, cases] of [
      ['en/discovery-bible-study', [
        ['Matthew 6:30', 'Matthew 6:25–34'], ['Mt 6,25', 'Matthew 6:25–34'],
        ['John 3:1', 'John 3:1–21'], ['Jn 3:17', 'John 3:16–21'],
      ]],
      ['odkrivanje-svetega-pisma', [['Matej 6,30', 'Matej 6,25–34'], ['Jn 3,16', 'Janez 3,16–21']]],
      ['en/family-table', [['John 3:1', 'John 3:1–21'], ['Luke 19:5', 'Luke 19:1–10']]],
      ['druzinska-miza', [['Janez 3,16', 'Janez 3,1–21'], ['Luka 19,5', 'Luka 19,1–10']]],
      ['en/mentor-coaching', []], ['mentorski-coaching', []],
    ]) {
      const win = await visit(path + '?mode=facilitate&first=1#b1-stage-1');
      const length = win.history.length;
      for (const first of ['0', '1', '0']) {
        get('#first,.dbs-first input').click();
        for (const url of [new URL(win.location.href), new URL(language().href)]) {
          check((url.searchParams.get('first')||'0') === first, 'first=' + first);
          check(url.searchParams.get('mode') === 'facilitate', 'mode preserved');
        }
        check(win.location.hash === '#b1-stage-1' && win.history.length === length, 'replace in place');
        check(all('.returning,[data-returning]').some(el => el.getClientRects().length>0) === (first === '0'), 'returning prompts');
      }
      if (!cases.length) continue;
      get('#b1-picker[data-open],.dbs-choose').click();
      const input = get('#query,.dbs-results input');
      for (const [query, expected] of cases) {
        input.value = query;
        input.dispatchEvent(new Event('input'));
        const values=all('.dbs-results strong,#life-principles + .highlights u,#genesis-to-jesus + .highlights u').map(el=>el.textContent);
        check(expected?values.includes(expected):!values.length,query);
      }
      if (path === 'en/discovery-bible-study') {
        for (const [query, passage, match] of [
          ['John 3:12', '1 John 3:11–24', false],
          ['1 John 3:12', '1 John 3:11–24', true],
          ['Mark 12:5', 'Mark 11:27–12:12', true],
          ['Luke 14:29', 'Luke 9:18–27; Luke 14:25–33', true],
          ['John 13:20', 'John 13:1–17, 34–35', false],
          ['John 13:34', 'John 13:1–17, 34–35', true],
        ]) {
          input.value = query;
          input.dispatchEvent(new Event('input'));
          check(all('.highlights u').some(el => el.textContent === passage) === match, query);
        }
      }
    }

    for (const [path, id] of [
      ['en/disciple-making-pathway', 'grow'], ['pot-delanja-ucencev', 'harvest'],
      ['en/scripture-sets', 'sets-women'], ['en/', 'root'], ['en/hymnal', 'jesus-paid-it-all-en'],
    ]) {
      await visit(path + '#' + id);
      // Inspect the destination after the header's click handlers, before navigation.
      frame.contentDocument.addEventListener('click', event => event.preventDefault(), {once:true});
      language().click();
      check(language().hash === '#' + id, 'selected fragment');
      await visit(language().href.split('/viri/')[1]);
      const heading = get('#' + id + ' .movement-title') || get('#' + id);
      const offset = heading.getBoundingClientRect().top - (get('.searchbar')||get('header.top,.top,header')).getBoundingClientRect().bottom;
      check(offset >= -1 && offset < 50, 'translated heading below navigation');
      if (id === 'root') check(get('#root').open, 'Root expanded');
    }

    for (const [path, count] of [
      ['en/abide-myfriends', 3], ['en/sow-myfriends', 4], ['en/root-myfriends', 4],
      ['pot-voditeljstva', 8], ['prakse-mikrocerkve', 8], ['en/gatherings', 0],
    ]) {
      const win = await visit(path);
      let shared;
      Object.defineProperty(win.navigator, 'canShare', {value: () => true});
      Object.defineProperty(win.navigator, 'share', {value: ({url}) => { shared = url; }});
      const buttons = all('details.pathway-role > .section-share');
      check(buttons.length === count && !get('summary .section-share'), 'eligible panels only');
      for (const button of buttons) {
        const panel = button.parentElement;
        check(!button.getClientRects().length, 'collapsed button hidden');
        panel.querySelector('summary').click();
        const id = panel.querySelector('summary h2')?.id || panel.closest('section').id;
        button.click();
        check(shared === 'https://krizisce.com/viri/' + path + '#' + id, 'localized public link');
        check(panel.open && button.getClientRects().length, 'share leaves panel open');
      }
    }
    return 'Resource interaction checks passed';
  } finally {
    frame.remove();
  }
})();
