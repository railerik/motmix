# MotMix

A first playable bilingual word game: one shared Daily, relaxed Unlimited, and three-life Quickfire. The name is a working title.

## Play online

**[Play MotMix](https://railerik.github.io/motmix/)** · [Source repository](https://github.com/railerik/motmix) · [Publishing status](https://github.com/railerik/motmix/actions)

The public beta is hosted on GitHub Pages. Open the game link on a computer, phone or tablet. No player login is required.

## Play immediately

Double-click **Play-MotMix.html**. This self-contained file embeds the game, dictionaries and offline meanings. No installation or running server is needed. It is intended for a desktop browser; use the hosted website for phones/tablets and home-screen installation.

For the normal website locally, double-click **START-MOTMIX.cmd** on Windows, then open the address printed in its visible console. Close that console or press Ctrl+C when done. Alternatively:

~~~sh
node scripts/serve.mjs
~~~

There are no packages to install. Node.js 22 or newer is needed only for serving, tests and maintenance—not for playing the standalone file.

## Publish on GitHub Pages

1. Create an empty GitHub repository. A public repository can use GitHub Pages on GitHub Free.
2. Add this project's files, including the hidden **.github** folder. Exclude **work** and **deliverables**, which are scratch material and generated packages and are already ignored.
3. Use **main** as the branch.
4. In the GitHub repository, open **Settings → Pages → Build and deployment → Source → GitHub Actions**.
5. Push the files or run **Actions → Publish MotMix to GitHub Pages → Run workflow**.
6. The workflow tests the game, publishes **web/**, and reports the website address.

No custom domain, API key, backend database, paid dictionary subscription or framework build is required. The website works under a repository subpath, such as a GitHub project Pages address. The project is published at https://railerik.github.io/motmix/ from the main branch of https://github.com/railerik/motmix.

Official instructions: https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages

After it is hosted, open its HTTPS address on a phone or tablet and use the browser's home-screen/install action. Android browsers may also show the in-game Install button. The site caches its game and dictionaries for offline use.

## Updating the live game

Edit the source under **web/**, run the tests, and rebuild the standalone copy:

~~~sh
node --test tests/*.test.mjs
node scripts/build-standalone.mjs
git add web scripts tests Play-MotMix.html README.md
git commit -m "Describe the game update"
git push origin main
~~~

Include any other intentionally changed project files in the commit. Every push to **main** runs the checks and publishes **web/** automatically after they pass. Follow the run in the repository's **Actions** tab. The public game keeps the same address.

Preserve released Daily calendar dates. Keep the storage key and save format compatible, or supply a migration when changing them, so existing player progress carries forward. Players may need to reload to see an update; offline players receive it after reconnecting.

## Version-one rules

- Daily: 5–10 letters, six attempts, French and English on alternating days.
- Everyone gets the same Daily, resetting at midnight in America/New_York, including daylight-saving changes.
- The first letter is given and required at 7+ letters. No first-letter hint for 5–6 letters.
- Answers use singular/base forms; all French infinitives are eligible, including FINIR and PRENDRE.
- Answers exclude ordinary plural inflections, conjugations and participles. Inherently plural nouns such as OBSÈQUES and SCISSORS are eligible.
- French words ending in accented É are excluded as answers, including LIBERTÉ. They remain valid guesses.
- Guesses use a separate broad dictionary: plurals, conjugations, participles and other dictionary forms are allowed, even when they cannot be answers. The puzzle language, exact length and revealed letters still apply.
- Accents are folded for typing; proper spelling is shown after the round. A spelling with an independent eligible noun sense can still be accepted even if it also matches a verb form: FORCE as a noun is one example.
- Incorrect lengths, invalid words and repeat guesses do not consume attempts.
- Duplicate-letter feedback accounts for the number of occurrences in the answer.
- The answer and definition open automatically after a win or loss. There are no Result & definition or Share result buttons. Quickfire collects definitions in its end-of-round recap.
- Unlimited: French, English or mixed, lengths 5–12.
- Quickfire: five minutes, three lives, six tries per word, 6–8-letter familiar answers. Only the first letter is given and fixed, including at six letters; guesses can use any ending. A failure or skip loses a life. The timer continues when the tab is backgrounded. No long tile animation consumes round time.
- Daily stats include win rate, average guesses **on wins**, streaks and guess distribution. Practice and Quickfire do not change them.
- Missing a day or losing breaks the streak. A started unfinished Daily expires as a loss at the next Eastern midnight.
- Statistics includes an Achievements tab with 23 Daily-only badges, bronze/silver/gold/platinum tiers, locked previews, milestone progress and the first unlock date. Dates are reconstructed from saved Daily history (Eastern calendar dates), so existing games and backups receive credit. Earned badges survive broken streaks.

## No-repeat and difficulty policy

The frozen calendar in **web/data/daily-calendar.json** covers 1 January 2026 through 31 December 2035. Every answer is absent from the previous **365 Daily puzzles**, including identical spellings across the two languages. Language alternation, regional participation and discovery spacing are tested over the entire calendar.

Unlimited stores the last **1,000 selected words**, including skipped/abandoned selections. The spelling is excluded across both languages. A narrow length/language filter can exhaust its unused words; the game explains this and asks you to broaden the filters instead of silently repeating.

Discoveries are separated by at least **two familiar words**. The initial playable pool retains familiar frequency-filtered candidates plus the editorially curated regional/less-everyday entries; the least-familiar unreviewed expanded candidates are not selected. Familiarity is an editorial/frequency approximation and can be refined from playtesting.

Do not regenerate a released Daily calendar casually: that would change scheduled puzzles. Preserve published dates and append future dates when maintaining the game.

## Word coverage and meanings

Initial playable pool: **2,868 answers**—**1,260 French** and **1,608 English**. The accepted-guess dictionaries contain **338,736 French** and **215,869 English** normalized spellings across lengths 5–12, including documented inflections. French coverage combines Lexique with Grammalecte 7.7; English combines WordNet with SCOWL 2026.02.25, including US, UK, Canadian and Australian spellings. These finite snapshots cannot promise every word. The supplementary JSON files, licenses and reproducible build steps are documented in **web/data/licenses/guess-dictionaries.md**.

French editorial content includes **34 Québec** and **33 France** usages. Regional labels describe a characteristic word or meaning, not exclusive geography. Examples and regional notes appear after a round.

There are **493 original curated entries** with richer definitions/examples and bilingual glosses. Expanded English words use licensed WordNet meanings, with some editorial improvements. Expanded French words have offline English dictionary equivalents from FreeDict; the UI labels these **Meaning in English / Sens en anglais**. These entries do not yet all have full French definitions. The initial dictionaries are not exhaustive, and mechanically filtered words still warrant playtesting.

All data licenses and attribution accompany the repository in **web/data/licenses/**. In particular:
- French guess data: Lexique, CC BY-SA 4.0.
- Adapted French answer data: GPL-3.0-only, with Lexique attribution and FreeDict source included.
- English source data: Princeton WordNet license.
- Supplementary French guesses: Grammalecte / Dicollecte, MPL-2.0, in a separate data file.
- Supplementary English guesses: SCOWL and contributors; full notices are retained in scowl-Copyright.txt.

Keep these notices and source/attribution files with redistributions. These licenses apply to the corresponding dictionary data; no blanket relicensing of unrelated application code is implied.

## Progress and portability

Progress is local to the browser and device. There are no accounts or automatic cross-device sync. **Settings → Save a backup / Exporter une sauvegarde** exports Daily results, preferences, Quickfire records and the 1,000-word history. Restore it on the other device to transfer progress. Clearing browser storage or switching origins starts fresh.

The standalone file, local website and deployed website have separate browser storage. Move progress with a backup if needed. Browsers differ in persistence for local files; hosted HTTPS is the recommended long-term version.

The prototype is a client-side game. Its answer data is inspectable by a technical player; it is not a server-enforced competitive system. No analytics or accounts are included.

## Development

~~~sh
node --test tests/*.test.mjs
node scripts/build-standalone.mjs
~~~

The standalone builder uses the current web source and JSON data. Rebuild it after edits. **scripts/prepare-calendar.mjs** is a maintenance tool for preparing a fresh calendar, not part of deployment.

- **web/js/engine.mjs** — feedback, rule validation, dates and statistics.
- **web/js/selection.mjs** — eligible selection and cooldowns.
- **web/js/app.mjs** — game flow and browser persistence.
- **web/js/dialogs.mjs** — results, settings, definitions and statistics.
- **web/js/i18n.mjs** — French/English interface.
- **web/data/** — vocabulary, frozen calendar and attribution.
- **tests/** — meaningful logic, vocabulary and policy checks.

The local server is loopback-only by default. It does not open the computer to the network or start automatically. For a shareable phone/tablet version, use GitHub Pages.

## Daily celebrations

The Daily result has a distinct message for each winning guess count and an encouraging loss message. A second line reacts to the round’s letter pattern. The result highlights achievements first earned by that Daily and offers Play Unlimited, View stats and Achievements; the definition still appears automatically.

Sea of Red (Sea of Green in the green palette) keeps the existing no-misplaced-letters achievement and its history. Three additional pattern badges reward an all-misplaced opening followed by a win, an entirely absent opening followed immediately by a win, and a reversed-answer opening followed by a win. They use duplicate-aware feedback and saved Daily history, including historical unlock dates. Unlimited and Quickfire do not earn these badges.

## Dot placeholders

The on-screen QWERTY/AZERTY keyboards and physical keyboard accept a period (.) as a blank in a working guess, in every mode. Pasting preserves dots and accents are still normalized. Dots occupy a tile and can be removed with Backspace. Any guess containing a dot is rejected without using an attempt; replace all dots with letters before submitting.
