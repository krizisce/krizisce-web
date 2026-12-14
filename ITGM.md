# ITGM registration

Both [Slovene](https://krizisce.com/ITGM#prijava) and [English](https://krizisce.com/en/ITGM#prijava) use the training block at the top of [public/assets/itgm.js](public/assets/itgm.js).

## Announce the next training

1. Set `start` to the first meeting in Ljubljana, using the existing ISO format. Include the local offset for that date, +01:00 in winter or +02:00 in summer. The weekly day and time follow this first meeting. Check `meetingMinutes`, `weeks`, `euros` and both `registration` links. If the curriculum changes, also review the nine-week outline and weekly commitment.
2. Set `status` to `'auto'`. Preview both languages and publish the configuration change. Registration closes at the first meeting even on a page already open. No second deployment is needed.
3. For a manual override, publish `'closed'` or `'open'` instead. An override stays in effect until changed. Restore `'auto'` for scheduled closing. Check that the Tally forms themselves accept responses for the intended period. The website switch only controls access from these pages.

For copy edits, update public/ITGM.html and content/training-en.json, then run `python3 scripts/build_training.py` to regenerate the English page.

## Registration form

In [ITGM Registration](https://tally.so/r/7XW0gP), add a required single-choice question **Which language would you like your printed workbook in?** with **English** and **Slovene**. Republish and include the answer in workbook fulfillment. Both current registration forms collect only first name, last name and email. If offering the same choice on the [Slovene form](https://tally.so/r/9NQolY), use **V katerem jeziku želiš tiskan delovni zvezek?** with **Slovenščina** and **Angleščina**.

## Future training notifications

Create two separate Tally forms with the corresponding interface language. Use these responses only for ITGM notifications. Leave payment, registration and newsletter integrations off.

| Setting | English | Slovene |
| --- | --- | --- |
| Required short text fields | First name, Last name | Ime, Priimek |
| Required email field | Email address | E-poštni naslov |
| Optional short text | Municipality | Občina |
| Explanation | We'll use your contact information to let you know about future ITGM training opportunities. | Tvoje kontaktne podatke bomo uporabili za obveščanje o prihodnjih usposabljanjih ITGM. |
| Link below explanation | [Privacy](https://krizisce.com/zasebnost) | [Zasebnost](https://krizisce.com/zasebnost) |
| Submit | Notify me | Obvestite me |
| Confirmation | Thank you! We'll let you know when the next ITGM training becomes available. | Hvala! Obvestili te bomo, ko bo znan termin naslednjega usposabljanja ITGM. |

Publish each form. Copy its public Tally link (the plain /r/ URL without query parameters) into `interest.en` or `interest.sl` in the training block. Leave a language blank for email only. Preview with registration closed, check both notification buttons, direct links and closing the panel, then publish with the desired status.
