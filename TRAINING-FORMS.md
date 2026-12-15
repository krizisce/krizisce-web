# Training interest forms

The [audience journey handoff](content/TALLY-AUDIENCE-HANDOFF.md) supersedes the MyFriends thank-you text below for the next release. Both MyFriends end screens will use the same new message. The checklist and text below describe the previous release. ITGM stays unchanged.

## Release checklist

- [x] Prepare two new MyFriends drafts and update the two ITGM notification forms as unpublished changes. Keep ITGM registration and general contact forms separate.
- [x] Check the three required fields, optional questions, unchecked coaching box, thank-you pages and conditional rule in each editor.
- [x] Publish all four forms and verify each localized public embed.
- [x] In [public/assets/training-forms.js](public/assets/training-forms.js), use the part following /r/ in each public link as its `id`. Set `published` to `true` only for confirmed live forms. A false flag or empty ID displays email instructions.
- [x] Check the two buttons on closed ITGM, the MyFriends individual button, automatic sizing, Close, direct links and email fallback in both languages. Release the website only with approval.
- [ ] Verify both confirmation paths in an isolated test copy before relying on them. Check that the coaching response is recorded separately, the resource opens outside the frame and no personal data appears in a URL. No live test responses were sent.

| Training | Language | Tally editor | Configuration under interest |
| --- | --- | --- | --- |
| MyFriends | English | [WJABOP](https://tally.so/forms/WJABOP/edit) | myfriends.en |
| MyFriends | Slovene | [7XdzR9](https://tally.so/forms/7XdzR9/edit) | myfriends.sl |
| ITGM | English | [gb5rRd](https://tally.so/forms/gb5rRd/edit) | itgm.en |
| ITGM | Slovene | [7Xd5BL](https://tally.so/forms/7Xd5BL/edit) | itgm.sl |

## Fields and routing

Set the form language to English or Slovenian. Include [Privacy](https://krizisce.com/zasebnost) or [Zasebnost](https://krizisce.com/zasebnost) below the purpose statement.

| English | Slovene | Type | Required |
| --- | --- | --- | --- |
| First name | Ime | Short answer | Yes |
| Last name | Priimek | Short answer | Yes |
| Email address | E-poštni naslov | Email | Yes |
| Municipality | Občina | Short answer | No |
| Preferred training format | Želena oblika usposabljanja | MyFriends only, multiple choice with one answer | No |
| Coaching invitation below | Localized invitation below | Checkboxes with one unchecked option | No |

MyFriends format options are In person / Online / Either and V živo / Na spletu / Vseeno mi je. Leave all unselected. ITGM has no format field.

Put the coaching question, explanation and single checkbox after the other inputs. Keep it independent of the contact fields. It requests a conversation only. No enrollment, payment, general mailing list or extra form is involved.

Use two native Tally thank-you pages. Page 2 is the default. On page 1, use **When** the coaching question **Contains** the single localized coaching option, **Then** **Jump to page** 3. Only page 3 includes the personal contact sentence, directly after the training information. Both pages end with the same practical prompt and link. Open the link in a new tab and leave automatic redirects off.

**Notifications.** Keep the coaching answer visible in the submissions table. Filter for the selected option when preparing personal follow-up. If enabled by the ministry, route new-response alerts to an authorized team inbox with the training, language and coaching flag visible. Avoid personal details in the subject. No notification recipients or automations were changed.

## Exact form text

### MyFriends · English

**MyFriends training interest**

We'll use your contact information to let you know about MyFriends training opportunities and to contact you about coaching if you request it.

**Want to get started in the meantime?**

You don't have to wait for the next training to begin. We'd love to connect with you personally and help you take your next steps in helping your friends discover Jesus.

☐ I'm interested in connecting with someone for individual coaching.

Submit button **I'm interested**

#### Thank-you pages 2 and 3

**Thank you for your interest!**

We'll be in touch about upcoming MyFriends training opportunities.

> **Only on page 3**
> We'll also contact you personally to talk about individual coaching.

In the meantime, take five minutes to prayerfully consider the people God has already placed in your life.

[Create your Oikos Map →](https://krizisce.com/viri/en/oikos-map)

### MyFriends · Slovene

**Zanimanje za usposabljanje MyFriends**

Vaše kontaktne podatke bomo uporabili za obveščanje o možnostih usposabljanja MyFriends in, če boste to želeli, za pogovor o individualnem mentorstvu.

**Bi radi začeli že zdaj?**

Ni vam treba čakati na naslednje usposabljanje. Z veseljem se osebno povežemo z vami in vam pomagamo pri naslednjih korakih, da bi vaši prijatelji lahko odkrivali Jezusa.

☐ Zanima me individualno mentorstvo.

Submit button **Zanima me**

#### Thank-you pages 2 and 3

**Hvala za vaše zanimanje!**

Obvestili vas bomo o prihodnjih možnostih usposabljanja MyFriends.

> **Only on page 3**
> Z vami se bomo tudi osebno povezali za pogovor o individualnem mentorstvu.

Medtem si vzemite pet minut in v molitvi razmislite o ljudeh, ki jih je Bog že postavil v vaše življenje.

[Ustvarite svoj zemljevid oikosa →](https://krizisce.com/viri/zemljevid-oikos)

### ITGM · English

**Future ITGM training**

We'll use your contact information to let you know about future ITGM training opportunities and to contact you about coaching if you request it.

**Want to get started in the meantime?**

You don't have to wait for the next training to begin. We'd love to connect with you personally and explore what your next steps could look like in making disciples and reaching your community.

☐ I'm interested in connecting with someone for individual coaching.

Submit button **Notify me**

#### Thank-you pages 2 and 3

**Thank you for your interest!**

We'll let you know when the next ITGM training becomes available.

> **Only on page 3**
> We'll also contact you personally to talk about individual coaching.

In the meantime, take some time to prayerfully consider what you long to see God do in your town or community.

[Explore the Vision tool →](https://krizisce.com/viri/en/vision)

### ITGM · Slovene

**Prihodnja usposabljanja ITGM**

Tvoje kontaktne podatke bomo uporabili za obveščanje o prihodnjih usposabljanjih ITGM in, če boš to želel, za pogovor o individualnem mentorstvu.

**Bi rad začel že zdaj?**

Ni ti treba čakati na naslednje usposabljanje. Z veseljem se osebno povežemo s teboj in skupaj razmislimo, kako lahko narediš naslednje korake pri delanju učencev in doseganju ljudi v svojem okolju.

☐ Zanima me individualno mentorstvo.

Submit button **Obvestite me**

#### Thank-you pages 2 and 3

**Hvala za tvoje zanimanje!**

Obvestili te bomo, ko bo znan termin naslednjega usposabljanja ITGM.

> **Only on page 3**
> S teboj se bomo tudi osebno povezali za pogovor o individualnem mentorstvu.

Medtem si vzemi nekaj časa in v molitvi razmisli, kaj si želiš, da bi Bog naredil v tvojem kraju ali skupnosti.

[Razišči pripomoček Vizija →](https://krizisce.com/viri/vizija)
