# ITGM registration

Both [Slovene](https://krizisce.com/ITGM#prijava) and [English](https://krizisce.com/en/ITGM#prijava) use the training block at the top of [public/assets/itgm.js](public/assets/itgm.js).

## Announce the next training

1. Set `start` to the first meeting in Ljubljana, using the existing ISO format. Include the local offset for that date, +01:00 in winter or +02:00 in summer. The weekly day and time follow this first meeting. Check `meetingMinutes`, `weeks`, `euros` and both `registration` links. If the curriculum changes, also review the nine-week outline and weekly commitment.
2. Set `status` to `'auto'`. Preview both languages and publish the configuration change. Registration closes at the first meeting even on a page already open. No second deployment is needed.
3. For a manual override, publish `'closed'` or `'open'` instead. An override stays in effect until changed. Restore `'auto'` for scheduled closing. Check that the Tally forms themselves accept responses for the intended period. The website switch only controls access from these pages.

For copy edits, update public/ITGM.html and content/training-en.json, then run `python3 scripts/build_training.py` to regenerate the English page.

## Registration form

[ITGM Registration](https://tally.so/r/7XW0gP) includes a required single-choice question **Which language would you like your printed workbook in?** with **English** and **Slovene**. Use that answer when mailing workbooks. The [Slovene registration form](https://tally.so/r/9NQolY) collects first name, last name and email.

## Future training notifications

The [English](https://tally.so/r/gb5rRd) and [Slovene](https://tally.so/r/7Xd5BL) forms are separate from registration. Use these responses only for ITGM notifications. Review both lists when announcing the next training. The forms collect requests and do not send announcements automatically.

See [the shared interest form checklist](TRAINING-FORMS.md) for the updated drafts, coaching questions, confirmations and configuration in public/assets/training-forms.js.
