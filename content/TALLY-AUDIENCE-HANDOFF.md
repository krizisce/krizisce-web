# Tally handoff for the audience journey update

**Published and verified on December 15, 2026** with [website release #108](https://github.com/krizisce/krizisce-web/pull/108). Both general contact forms use the four labels below. All eight direct links and both unselected defaults passed, together with the live partnership and coaching embeds. The published MyFriends forms have the new copy on both thank-you pages in each language. Both destinations opened the expanded challenge. Verification used the published form definitions and live pages without sending responses.

The instructions below document the configuration for future edits. Coordinate any further contact label changes with the website so the default answers continue to match.

## 1. General contact forms

Edit the four **existing** choices in [English contact · lad6ev](https://tally.so/forms/lad6ev/edit) and [Slovene contact · EqW5pA](https://tally.so/forms/EqW5pA/edit). Preserve the checkbox IDs, order, multiple selection, question and routing. Each cell below is the complete new label.

| Position | English | Slovene |
| --- | --- | --- |
| 1 | I'd like to explore more | Želim odkriti več |
| 2 | I'd like to start a group | Želim začeti skupino |
| 3 | I'd like to explore partnership | Rad/-a bi izvedel/-a več o partnerstvu. |
| 4 | I'd like to receive coaching | Želim si coachinga. |

- Use straight apostrophes in all four English options. The first two previously used curly apostrophes. Keep the first two Slovene labels and copy the periods on the last two.
- Replace “I represent an organization” and “Predstavljam organizacijo” in place. Partnership is open to individual leaders, churches, ministries, teams and organizations. Replace “Coaching” in place in both forms. Keep exactly four options.
- Keep the checkbox default answer mapped to the hidden field `interes`. Keep `jezik`, `source_page` and `obcina` as configured. Check any conditions, notifications or integrations that compare answer text for old labels. Update those comparisons while preserving recipients and routing.
- The [shared site settings](../public/assets/site.js) send these exact strings. Stage both form edits together and check in preview before publishing. A mismatched label can load the correct form with no choice checked.

### Check the published forms without submitting

Open each link below and verify only the named interest is selected. Then try the website invitations in both languages. Verify a generic contact form has no preselection, partnership and coaching links select the intended option, and municipality links keep their municipality. Check that editing a selection is possible. Close without submitting.

| Expected choice | English | Slovene |
| --- | --- | --- |
| 1 | [Open English](https://tally.so/r/lad6ev?jezik=en&interes=I%27d%20like%20to%20explore%20more) | [Open Slovene](https://tally.so/r/EqW5pA?jezik=sl&interes=%C5%BDelim%20odkriti%20ve%C4%8D) |
| 2 | [Open English](https://tally.so/r/lad6ev?jezik=en&interes=I%27d%20like%20to%20start%20a%20group) | [Open Slovene](https://tally.so/r/EqW5pA?jezik=sl&interes=%C5%BDelim%20za%C4%8Deti%20skupino) |
| 3 | [Open English](https://tally.so/r/lad6ev?jezik=en&interes=I%27d%20like%20to%20explore%20partnership) | [Open Slovene](https://tally.so/r/EqW5pA?jezik=sl&interes=Rad%2F-a%20bi%20izvedel%2F-a%20ve%C4%8D%20o%20partnerstvu.) |
| 4 | [Open English](https://tally.so/r/lad6ev?jezik=en&interes=I%27d%20like%20to%20receive%20coaching) | [Open Slovene](https://tally.so/r/EqW5pA?jezik=sl&interes=%C5%BDelim%20si%20coachinga.) |

## 2. MyFriends individual inquiries

Use [English MyFriends · WJABOP](https://tally.so/forms/WJABOP/edit) and [Slovene MyFriends · 7XdzR9](https://tally.so/forms/7XdzR9/edit). On **both native thank-you pages 2 and 3** of each form, replace the previous heading, text and Oikos link with the matching block below. The new wording covers both coaching choices. Remove the old extra sentence on page 3 to avoid repeating the invitation.

### English

**Thanks for getting in touch!**

We'll be in touch about upcoming training opportunities and any coaching you've requested.

In the meantime, you can begin putting MyFriends into practice today.

[Try one small step this week](https://krizisce.com/viri/en/challenges#getting-started)

### Slovene

**Hvala, da ste stopili v stik z nami!**

Oglasili se vam bomo glede prihodnjih usposabljanj in coachinga, če ste izrazili zanimanje zanj.

Že danes pa lahko naredite prvi korak in začnete živeti lajfstajl MyFriends.

[Ta teden naredite en majhen korak](https://krizisce.com/viri/izzivi#getting-started)

### Verification for future edits

Keep the existing confirmation style. Use the linked text as the action, open in a new tab and leave automatic redirects off. Keep the optional coaching checkbox and the existing branch to page 3 when selected. Page 2 remains the default. Inspect both end screens in the editor and open each link to verify the correct language and expanded challenge. Only a successful inquiry should show the invitation. Leave the host inquiry, ITGM forms, page 1 and notifications unchanged. Verify the published definitions for both end screens without sending a real inquiry.
