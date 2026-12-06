# Verification — 3 December 2026

- 16 automated tests passed.
- Tests simulate 1,600 Unlimited selections per language and check each against the preceding 1,000 words.
- Every day of the 3,652-day frozen Daily calendar is checked for 365-day no-repeat history, language alternation, eligible lengths, discovery spacing and regional inclusion.
- Eastern midnight tests include both daylight-saving transitions.
- Browser checks: French Daily win, invalid guess without consuming an attempt, duplicate-letter feedback, reload persistence, a 12-letter French Unlimited win, English practice, interface-language switch, AZERTY/QWERTY, colour themes, separate Daily stats, Quickfire skip/life exhaustion and timer expiration.
- Phone layout inspected at a 390 × 844 viewport, with long words; desktop layout also inspected. Actual iPhone/iPad Safari and Android hardware have not been tested.
- The task-owned local preview server was stopped. The browser then reloaded the game successfully from its offline cache.
- Standalone Play-MotMix.html contains embedded assets/data; its generated JavaScript passed a syntax check and contains no external module imports. The automated browser does not permit file URLs, so direct file opening was not browser-tested.
- All 19 required offline-cache assets exist.
- GitHub Pages workflow is prepared using current official action versions; it has not run against a GitHub repository yet.
- Screenshot files are in deliverables/ on D:. Temporary screenshot copies on C: were verified and removed.

## Interface follow-up

- Removed all Result & definition and Share result controls, including sharing from the result dialog.
- Browser verified that both a Daily win and a six-guess Unlimited loss automatically open the answer and definition.
- Cleared the original preview's QA games and statistics to leave a fresh Daily board at zero guesses. Follow-up gameplay checks used a separate localhost origin.
- All 16 automated checks passed again; standalone output rebuilt.

## Achievements — 4 December 2026

- 21 automated checks passed, including earliest unlock dates, future-date exclusion, streak interruptions, 365-win/streak thresholds, bilingual counts, special round criteria and translations.
- Browser verified all 20 locked badges on the phone layout and historical earned badges on a separate QA origin, including correct dates in English and French.
- Main preview progress was preserved; no QA games were played on the user's preview.
- Standalone output rebuilt and GitHub source package updated.

## Pre-launch review — 4 December 2026

Assessment: suitable for a small public beta after publishing and checking the actual HTTPS URL on a phone. Not yet a production deployment sign-off.

- All 24 automated checks pass, including new repository-subpath asset/manifest checks, scoped cache cleanup and offline dictionary delivery.
- Found and fixed cache cleanup that could delete another MotMix deployment's cache on the same origin. Cache names now include the deployment URL; offline lookups use the current cache.
- Browser playthrough at /motmix/: invalid guesses cost no attempt; a submitted guess survives reload; a second-guess Daily win automatically opens the definition; statistics show one win and a 2.00 average.
- Quickfire: a one-minute round starts, each skip loses a life, three skips open the recap, and Daily statistics remain unchanged.
- French Unlimited at 12 letters and the 360px phone layout were checked without horizontal page overflow. Interface language, AZERTY/QWERTY and colour preference controls were exercised.
- GitHub action versions and Pages permissions/environment configuration were checked against official GitHub documentation. The workflow has not actually run on GitHub.
- Standalone module syntax and all offline asset references passed.
- Backup restore worked in earlier preview reset checks. This pass could not complete a browser download/export/import round trip because the browser automation stalled waiting for the download event; do not treat that path as fully verified.
- Actual iPhone/iPad Safari, Android installation and the published HTTPS origin remain to be checked after deployment. Some French entries still have labelled English equivalents rather than full French definitions; vocabulary needs ongoing editorial playtesting.
- Main preview progress was not changed by these QA games; tests used a separate port.
- Final browser check passed with the QA server stopped: the /motmix/ site reloaded from its offline cache and restored the French 12-letter practice game. The temporary viewport was reset and the QA tab closed.

## Public GitHub Pages launch — 4 December 2026

- Created the public repository https://github.com/railerik/motmix and uploaded the project source, preserving dictionary licenses and excluding work/ and deliverables/.
- Enabled GitHub Actions publishing to https://railerik.github.io/motmix/ with HTTPS enforced.
- The initial deployment passed all 24 automated tests on GitHub's Ubuntu runner and completed successfully: https://github.com/railerik/motmix/actions/runs/47380601383.
- Opened the actual HTTPS site and verified that the game, dictionaries, Daily language/length and Unlimited controls render. Daily remained unplayed at zero guesses. The live browser error/warning log was empty.
- Saved the live preview in deliverables/published-motmix.jpg on D:; its temporary C: copy was hash-verified and removed.
- This hosted check did not repeat the earlier complete local gameplay tests. Actual phone/tablet hardware, installation and full backup export/import remain to be checked by a player.
- Future pushes to main automatically run the tests and deploy the site after success. There is no local server left running.
- Launch follow-up: a documentation-only deployment initially could not see its just-uploaded artifact. Retrying the combined build/deploy job then produced duplicate artifacts. The workflow now separates build and deployment, gives each build attempt a unique package name, and passes that name to deployment. A failed deployment can be retried without uploading the package again.

## Broad accepted guesses — 4 December 2026

- Attempts now use the union of the existing dictionaries and separate Grammalecte 7.7 / SCOWL 2026.02.25 inflected dictionaries: 338,736 French and 215,869 English normalized spellings of 5–12 letters. Plurals, conjugations, participles and French final-É words may be attempts.
- Answer pools and the frozen Daily calendar are byte-for-byte unchanged. No save format or storage-key change was made.
- All 28 automated tests pass, including real French/English inflection acceptance, exclusion from answer pools, language/length/first-letter rules, nonsense rejection and offline availability of the new dictionaries.
- Browser verified CARRIES in Daily and CHATS in French Unlimited. After stopping the task-owned server, reloading restored the saved Daily guess; returning to Unlimited restored CHATS, and FINIS was accepted offline. No browser errors were recorded.
- Corrected English and French help/error text to distinguish answer rules from allowed guesses.
- Rebuilt the standalone game (9.29 MiB), passed its JavaScript syntax check, and verified all 21 offline assets exist. Dictionary growth increases the initial download and memory use; actual phone hardware remains a player check.
- Retained full upstream licenses and documented pinned source archives, hashes and reproducible extraction steps. The MPL French supplement remains separate from Lexique-derived data.
- Verification used a separate local origin; published player progress was not touched. Task server PID 17624 was stopped, and the QA tab was closed. Screenshot: deliverables/accepted-guesses.jpg on D:.

## Five-minute Quickfire — 5 December 2026

- Quickfire now uses a fixed five-minute round, familiar 6–8-letter answers and fixed first/last letters at every length. Three lives and six guesses per word remain.
- Both hints appear in every unplayed row and on the keyboard. Middle-letter input, full-word typing, backspace and whole-word paste respect the fixed ends. Invalid pasted end letters do not consume an attempt.
- All 35 automated tests pass, including seven new checks for the exact five-minute deadline and background time gaps, real bilingual pool lengths, six-letter hints, validation, draft/paste assembly and duplicate-letter scoring. Daily and Unlimited hint rules are also checked.
- Browser playthrough: started at 05:00; entered CAUTION using only its middle letters, then typed CAPTAIN in full to solve and advance. The next six-letter puzzle displayed both hints; incorrect pasted ending MARBLY was rejected and MARBLE was accepted. Three skips consumed three lives and opened a recap with the score and five-minute duration. Daily statistics stayed unchanged.
- Verified English and French rule text. With the task-owned server stopped, the app reloaded from cache and started a French six-letter round at 05:00; DANSER was accepted offline. No browser errors were recorded. Timer expiry is covered by the automated clock checks; this pass did not wait out a full five-minute browser round.
- Rebuilt the standalone game and syntax-checked its embedded module. All 22 offline assets exist, including the new Quickfire module. Five-minute best scores are preserved by backup restore while old-duration records remain separate.
- Answer dictionaries and the frozen Daily calendar were not changed. Player storage keys and existing Daily/Unlimited saves were preserved. QA used a separate origin; server PID 11080 was stopped and the test tab closed.
- Screenshot: deliverables/quickfire-check.jpg on D:. The temporary C: screenshot was copied, hash-verified and removed.

## Daily celebrations and rare patterns — 5 December 2026

- Daily results now have six distinct win messages, an encouraging loss message and a second line reflecting a special letter pattern. Compact cards show only achievements first unlocked by the displayed Daily. The three result actions are Play Unlimited, View stats and Achievements; the answer and definition still appear automatically.
- Preserved the existing no-misplaced-letters badge ID/history and display it as Sea of Red in the classic palette, Sea of Green in the green palette, and Perfect Placement in the accessible palette.
- Added three Daily-only awards (23 total): The Great Shuffle for an all-misplaced opening followed by a win; Out of Nowhere for an all-absent opening followed immediately by a win; Mirror Image for opening with the reversed answer and then winning. Pattern messages take priority from mirror to shuffle to comeback to no misplaced letters. All earned awards still appear when patterns overlap.
- All 42 automated tests pass, including exact pattern criteria, duplicate-letter accounting, unchanged earliest historical dates, excluding prior/future badges from the result, palette-aware copy, all six translated messages and Daily-only awards. Corrected a test fixture that accidentally contained a misplaced P while expecting no yellow.
- Browser fixture checks covered first-guess, second-guess/all-yellow, sixth-guess, loss, already-earned and mirror results. Stats and Achievements shortcuts opened the right view. French text, green/accessible palette names and the 390 × 844 phone layout were checked. Test fixtures remained in ignored work/ and are not published.
- A real Daily playthrough on an isolated local origin automatically opened the new result with three earned badges. Play Unlimited opened practice. After stopping the task server, an offline reload preserved the Daily and showed the correct three unlocked badges with their date. No browser errors were recorded.
- Rebuilt and syntax-checked the standalone game; all 22 offline assets exist. Answer lists, frozen calendar, storage key and existing achievement IDs are unchanged. Existing saved histories receive the new badges at their original qualifying dates.
- Task-owned server PID 14576 was stopped; both QA tabs were closed and the temporary viewport reset. Screenshot: deliverables/daily-results-phone.jpg on D:, showing a fixture rather than the live Daily answer. Its temporary C: copy was hash-verified and removed.

## Quickfire endings and dot placeholders — 6 December 2026

- Removed the final-letter reveal, forced suffix and ending validation from Quickfire. The first letter remains given for all 6–8-letter words. Rounds still last five minutes with three lives; accepted guesses may have any ending.
- Added a period key to QWERTY and AZERTY, plus physical-keyboard period support in every mode. Dots occupy visible draft tiles, have translated accessible labels, survive paste and can be erased with Backspace. Any remaining dot blocks submission before normalization, without consuming a guess or life. Dots are never wildcards and cannot disappear to turn an incomplete draft into a valid guess.
- Updated English/French help, Quickfire instructions and errors. Full-word pastes with the wrong given first letter and overlong drafts are explicitly rejected.
- All 49 automated tests pass. Tests cover other-ending/inflected Quickfire guesses, first-letter-only keyboard clues at six letters, placeholder normalization and validation, and an offline DOM adapter running the app's real keyboard rendering and event handlers for both layouts, physical dots, paste, deletion and successful submission after editing.
- Rebuilt and syntax-checked the standalone game. All 22 offline assets exist. Answer lists, calendar, Daily statistics and stored achievement history were not changed.
- Live browser QA was unavailable: the in-app browser was not exposed to this chat. Automatic approval review rejected selecting the available native Chrome window because it contained an unrelated page and might expose private browsing. No interaction with that window occurred. The offline DOM tests do not validate actual browser layout or phone touch behavior; no new browser screenshot was captured.
- Task-owned preview server PID 26988 was stopped after the browser-access checks. No project server was left running.
