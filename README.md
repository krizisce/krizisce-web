# krizisce.com

Static website for Križišče (Krščansko društvo Novo življenje). No build step, no database, no CMS.

## Files you will edit

| File | What it is |
|---|---|
| `public/assets/groups.js` | Where groups are (`existing`, `forming`). |
| `public/assets/site.js` | Your Tally form link (`formUrl`) and contact email. |
| `index.html` | All homepage text (Slovene in the page, English in the `EN` dictionary near the bottom). |
| `zasebnost.html` | Privacy notice. |

## Before going live: fill in

1. ~~Legal details~~ (done).
2. ~~Data retention~~ (24 months, done).
3. **Tally form**: see below, then paste its link into `public/assets/site.js`. Until then, every contact button opens an email to info@krizisce.com.
4. ~~Groups~~ (done; update `public/assets/groups.js` as things change).

## Launch steps (Cloudflare Pages)

1. **GitHub**: create a private repository (e.g. `krizisce-web`) and upload the contents of this folder (README, the `public` folder and the email draft). Only `public/` is published.
2. **Cloudflare**: Workers & Pages → Create → Pages → *Connect to Git* → choose the repository.
   Deployed as a Cloudflare **Worker** with static assets (`wrangler.jsonc` points to `public/`). Build command: empty · Deploy command: `npx wrangler deploy` · Preview command: `npx wrangler versions upload`. The Worker name must be `krizisce-web` (as in `wrangler.jsonc`).
3. **Domain**: in the Pages project → Custom domains → add `krizisce.com` and `www.krizisce.com`.
   The root domain requires Cloudflare to run the DNS for krizisce.com (the registrar can stay Domenca):
   - Add the site to Cloudflare first. It imports existing DNS records. **Before switching nameservers, compare the imported list with Domenca's and make sure these exist:**
     - all **MX** records and email **TXT** records (SPF, DKIM, DMARC) so email keeps working;
     - the records for **multiply.krizisce.com**;
     - anything else currently in use.
   - Then change the nameservers at Domenca to the two Cloudflare gives you.
   - In Pages, set `www.krizisce.com` to redirect to `krizisce.com` (Bulk Redirects or a Redirect Rule).
4. **Analytics**: Pages project → Metrics → enable **Web Analytics**. It uses no cookies and needs no code.
5. **Check**: open krizisce.com on a phone; try the language switch, a contact button and the municipality search; paste the link into a messaging app to see the preview image.

Every later change committed to GitHub redeploys automatically within a minute or two.

## Editing groups

Open `public/assets/groups.js` on GitHub → pencil icon → edit → *Commit changes*.

```js
window.KZ_GROUPS = {
  existing: ["Ljubljana", "Kranj"],
  forming:  ["Novo mesto"]
};
```

- Use exact names from the list below (with č, š, ž; joint municipalities use " - ", e.g. "Hoče - Slivnica").
- A misspelled name is ignored. The browser console shows a warning naming it.
- This file is public: **no people's names, contacts or meeting addresses.**
- All other municipalities automatically show the faint "something new could start here" marker.
- The animated arrow from the "multiplication" section lands on up to five of your existing/forming groups.

## Tally form setup

Create a form at tally.so with: **Ime**, **E-pošta**, **Kaj te zanima?** (options: Želim odkriti več / Želim začeti skupino / Predstavljam organizacijo), **Občina** (optional), **Sporočilo** (optional, short).
Add three **hidden fields** named exactly `interes`, `obcina` and `jezik`. The website fills them in automatically:
`interes` = odkrivam / zacenjam / partner, `obcina` = the municipality chosen on the map, `jezik` = sl / en.
In Tally settings, turn on email notifications to info@krizisce.com. Jordan or Rok replies from info@krizisce.com within 24 hours (the site promises this).
Keep the form short; don't ask about personal or spiritual matters in writing.

## Content and permissions

- **Scripture (Slovene)**: SSP, credited in the footer; quoted under ZASP Article 51 (short quotations). Courtesy email to Svetopisemska družba: `email-svetopisemska-druzba.txt`.
- **Scripture (English)**: ESV, notice in the English footer (within Crossway's quotation limits).
- **Fonts**: Poppins, Newsreader and Schibsted Grotesk, self-hosted (SIL Open Font License). No requests to Google.
- **Map**: geoBoundaries (CC BY 4.0), credited in the footer.
- **Hidden until real content exists**: stories ("Zgodbe s poti") and photographs. When you have real ones (with written consent), ask to have them added back.

## Municipality names (212)

Ajdovščina, Ankaran, Apače, Beltinci, Benedikt, Bistrica ob Sotli, Bled, Bloke, Bohinj, Borovnica, Bovec, Braslovče, Brda, Brezovica, Brežice, Cankova, Celje, Cerklje na Gorenjskem, Cerknica, Cerkno, Cerkvenjak, Cirkulane, Destrnik, Divača, Dobje, Dobrepolje, Dobrna, Dobrova - Polhov Gradec, Dobrovnik, Dol pri Ljubljani, Dolenjske Toplice, Domžale, Dornava, Dravograd, Duplek, Gorenja vas - Poljane, Gorišnica, Gorje, Gornja Radgona, Gornji Grad, Gornji Petrovci, Grad, Grosuplje, Hajdina, Hodoš, Horjul, Hoče - Slivnica, Hrastnik, Hrpelje - Kozina, Idrija, Ig, Ilirska Bistrica, Ivančna Gorica, Izola, Jesenice, Jezersko, Juršinci, Kamnik, Kanal, Kidričevo, Kobarid, Kobilje, Komen, Komenda, Koper, Kostanjevica na Krki, Kostel, Kozje, Kočevje, Kranj, Kranjska Gora, Križevci, Krško, Kungota, Kuzma, Laško, Lenart, Lendava, Litija, Ljubljana, Ljubno, Ljutomer, Log - Dragomer, Logatec, Lovrenc na Pohorju, Loška dolina, Loški Potok, Lukovica, Luče, Majšperk, Makole, Maribor, Markovci, Medvode, Mengeš, Metlika, Mežica, Miklavž na Dravskem polju, Miren - Kostanjevica, Mirna, Mirna Peč, Mislinja, Mokronog - Trebelno, Moravce, Moravske Toplice, Mozirje, Murska Sobota, Muta, Naklo, Nazarje, Nova Gorica, Novo mesto, Odranci, Oplotnica, Ormož, Osilnica, Pesnica, Piran, Pivka, Podlehnik, Podvelka, Podčetrtek, Poljčane, Polzela, Postojna, Prebold, Preddvor, Prevalje, Ptuj, Puconci, Radenci, Radeče, Radlje ob Dravi, Radovljica, Ravne na Koroškem, Razkrižje, Rače - Fram, Renče - Vogrsko, Rečica ob Savinji, Ribnica, Ribnica na Pohorju, Rogatec, Rogaška Slatina, Rogašovci, Ruše, Selnica ob Dravi, Semic, Sevnica, Sežana, Slovenj Gradec, Slovenska Bistrica, Slovenske Konjice, Sodražica, Solčava, Središče ob Dravi, Starše, Straža, Sveta Ana, Sveta Trojica v Slovenskih goricah, Sveti Andraž v Slov. goricah, Sveti Jurij ob Ščavnici, Sveti Jurij v Slovenskih goricah, Sveti Tomaž, Tabor, Tišina, Tolmin, Trbovlje, Trebnje, Trnovska vas, Trzin, Tržič, Turnišče, Velenje, Velika Polana, Velike Lašče, Veržej, Videm, Vipava, Vitanje, Vodice, Vojnik, Vransko, Vrhnika, Vuzenica, Zagorje ob Savi, Zavrč, Zreče, Črenšovci, Črna na Koroškem, Črnomelj, Šalovci, Šempeter - Vrtojba, Šentilj, Šentjernej, Šentjur, Šentrupert, Šenčur, Škocjan, Škofja Loka, Škofljica, Šmarje pri Jelšah, Šmarješke Toplice, Šmartno ob Paki, Šmartno pri Litiji, Šoštanj, Štore, Žalec, Železniki, Žetale, Žiri, Žirovnica, Žužemberk

## Resources pages (/viri, hidden for now)

`/viri/` (Slovene) and `/viri/en/` (English) are generated from `content/tools.json` (the tool list and which part of the Disciple-Making Pathway each belongs to). After editing that file run `python3 scripts/build_viri.py` and commit the result. Tool pages (e.g. `public/viri/en/fivefold-ministry.html`) are hand-built for now. All of `/viri/*` is noindex (see `public/_headers`) and not linked from the site.

Tool pages: `content/tools/<id>.json` holds the Slovene and English text of one tool. `python3 scripts/build_tool.py <id>` writes both pages (`public/viri/<slug>.html` and `public/viri/en/<slug>.html`) and `python3 scripts/build_viri.py` refreshes the two index pages. Put each tool's PDFs in `public/viri/pdf/` (SL) and `public/viri/en/pdf/` (EN).
