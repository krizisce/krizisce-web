// Canonical book keys and aliases shared by Scripture Sets and the meeting guides.
const BibleReference = (() => {
  const aliases = new Map();
  const key = text => text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}|[.\s]/gu, '');
  function book(names, numbers = ['']) {
    const variants = names.split('|');
    for (const n of numbers) {
      for (const name of variants) aliases.set(key(n + name), n + variants[0]);
    }
  }
  book('Genesis|Gen|Ge|Geneza|1 Mojzes|1 Mojzesova|1 Mz');
  book('Exodus|Exod|Ex|Eksodus|2 Mojzes|2 Mojzesova|2 Mz');
  book('Leviticus|Lev|Levitik|3 Mojzes|3 Mojzesova|3 Mz');
  book('Numbers|Num|Nm|Numeri|4 Mojzes|4 Mojzesova|4 Mz');
  book('Deuteronomy|Deut|Dt|Devteronomij|5 Mojzes|5 Mojzesova|5 Mz');
  book('Joshua|Josh|Jozue|Joz');
  book('Judges|Judg|Jdg|Sodniki|Sod');
  book('Ruth|Ru|Ruta|Rut');
  book('Samuel|Sam|Sa|Samuelova', [1,2]);
  book('Kings|Kgs|Ki|Kralji|Kr', [1,2]);
  book('Chronicles|Chron|Chr|Ch|Kroniška|Krn', [1,2]);
  book('Ezra|Ezr');
  book('Nehemiah|Neh|Nehemija');
  book('Esther|Esth|Est|Estera');
  book('Job|Jb');
  book('Psalm|Psalms|Ps|Psa|Psalmi');
  book('Proverbs|Prov|Pr|Pregovori|Prg');
  book('Ecclesiastes|Eccl|Ecc|Pridigar|Prd');
  book('Song of Songs|Song of Solomon|Song|SOS|Visoka pesem|Vp');
  book('Isaiah|Isa|Is|Izaija|Iz');
  book('Jeremiah|Jer|Jeremija');
  book('Lamentations|Lam|Žalostinke|Žal');
  book('Ezekiel|Ezek|Ezk|Ez');
  book('Daniel|Dan|Dn');
  book('Hosea|Hos|Ozej|Oz');
  book('Joel|Jl');
  book('Amos|Am');
  book('Obadiah|Obad|Abdija|Abd');
  book('Jonah|Jona|Jon');
  book('Micah|Mic|Mihej|Mih');
  book('Nahum|Nah');
  book('Habakkuk|Hab|Habakuk');
  book('Zephaniah|Zeph|Sofonija|Sof');
  book('Haggai|Hag|Agej|Ag');
  book('Zechariah|Zech|Zaharija|Zah');
  book('Malachi|Mal|Malahija');
  book('Matthew|Matt|Mat|Mt|Matej');
  book('Mark|Mk|Mr|Marko');
  book('Luke|Lk|Luka');
  book('John|Jn|Jhn|Janez', ['',1,2,3]);
  book('Acts|Ac|Apostolska dela|Apd');
  book('Romans|Rom|Ro|Rimljanom|Rim');
  book('Corinthians|Cor|Co|Korinčanom|Kor|Ko', [1,2]);
  book('Galatians|Gal|Galačanom');
  book('Ephesians|Eph|Efežanom|Ef');
  book('Philippians|Phil|Php|Filipljanom|Flp');
  book('Colossians|Col|Kološanom|Kol');
  book('Thessalonians|Thess|Th|Tesaloničanom|Tes', [1,2]);
  book('Timothy|Tim|Ti|Timotej|Timoteju', [1,2]);
  book('Titus|Tit|Titu');
  book('Philemon|Phlm|Phm|Filemonu|Flm');
  book('Hebrews|Heb|Hebrejcem');
  book('James|Jas|Jm|Jakob|Jak');
  book('Peter|Pet|Pe|Pt', [1,2]);
  book('Jude|Juda|Jud');
  book('Revelation|Rev|Razodetje|Raz');

  // Encode chapter and verse in a sortable position. Whole chapters extend
  // through the last verse. A semicolon starts a new chapter or book.
  function parse(text, allowBook = true) {
    if (!text || typeof text !== 'string') return null;
    const ranges = [];
    let current;
    for (let part of text.trim().replace(/[‐‑‒–—−]/g, '-').split(';')) {
      part = part.trim();
      const prefix = part.match(/^(?:[1-5]\.?\s*)?\p{L}[\p{L}.\s]*/u);
      if (prefix) {
        current = aliases.get(key(prefix[0]));
        part = part.slice(prefix[0].length);
        if (!part && current && allowBook && !ranges.length && !text.includes(';')) {
          return [{book:current, start:0, end:Infinity}];
        }
      }
      if (!current || !part) return null;
      let rest = part.replace(/\s*([:.,-])\s*/g, '$1').replace(/(\d)\s+(?=\d)/g, '$1:');
      if (rest.includes(':')) rest = rest.replaceAll(',', '|');
      else if (rest.includes(',')) rest = rest.replaceAll('.', '|');
      let chapter;
      while (rest) {
        // English commas and Slovene periods may introduce another selection.
        const match = rest.match(/^([1-9]\d{0,2})(?:[:,.]([1-9]\d{0,2}))?[ab]?(?:-(?:([1-9]\d{0,2})[:,.])?([1-9]\d{0,2})[ab]?)?(?:[|,.](?=\d)|$)/i);
        if (!match) return null;
        const [, first, verse, next, last] = match;
        const whole = !verse && !chapter;
        if (verse || whole) chapter = Number(first);
        const endChapter = Number(next || (whole && last) || chapter);
        const start = chapter * 1000 + (whole ? 0 : Number(verse || first));
        const end = endChapter * 1000 + (whole ? 999 : Number(last || verse || first));
        if (end < start || endChapter > 150) return null;
        ranges.push({book:current, start, end});
        chapter = endChapter;
        rest = rest.slice(match[0].length);
      }
    }
    return ranges;
  }
  function overlaps(a, b) {
    return a.some(x => b.some(y => x.book === y.book && x.start <= y.end && y.start <= x.end));
  }
  const normalize = value => value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  return {parse, overlaps, normalize};
})();
