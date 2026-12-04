# English vocabulary provenance and editing notes

## Files

- `en.json`: 255 hand-selected answers, with original English definitions, original example sentences, and short French glosses.
- `en-pool.json`: the curated answers plus a larger pool drawn from WordNet 3.0. Each generated entry carries `definitionSource: "WordNet 3.0"`; its definition is reused under the WordNet license. Curated entries replace generated entries for the same spelling.
- `en-guesses.json`: normalized uppercase strings accepted as dictionary guesses. This list is deliberately wider than the answer pool.
- `wordnet-LICENSE.txt`: the complete license accompanying the downloaded database, retained unchanged.
- `wordnet-citation.bib`: the citation supplied with the database.

## Source

Princeton University WordNet 3.0, copyright 2006 by Princeton University. This database is no longer updated by Princeton; the bundled snapshot is intentionally pinned for a reproducible prototype.

Documentation: https://wordnet.princeton.edu/documentation

License: https://wordnet.princeton.edu/license-and-commercial-use

Project and citation guidance: https://wordnet.princeton.edu/

Download used: https://raw.githubusercontent.com/nltk/nltk_data/gh-pages/packages/corpora/wordnet.zip

The NLTK data repository distributes the WordNet database; the original license is inside that package. All reuse of the derived data must retain the supplied WordNet license and attribution.

## Filtering

The build reads the original `data.noun`, `data.verb`, and `data.adj` files, retaining lowercase single-word lemmas of 5–12 letters. Proper-name-only uppercase senses, hyphens, apostrophes, numbers, and multiword phrases are not eligible. A spelling with a separate valid common-noun sense can still be eligible.

Noun exception lists and known singular bases remove ordinary plural inflections. A documented exception set retains inherent plurals, such as SCISSORS, TROUSERS, and CLOTHES, and invariant nouns such as SPECIES. Base verbs are eligible; adjective senses that are identifiable verb inflections are removed. Lexicalized nouns may share a spelling with a verb form: BUILDING is eligible as a concrete noun, for example. The expanded answer pool is more conservative than the guess list and drops many ambiguous gerund-only entries.

For expanded answers, each candidate sense must occur at least four times in WordNet's tagged corpus. The most-attested eligible sense is selected. Entries described as archaic, obsolete, vulgar, slurs, or specialized taxonomic/chemical terms are excluded, along with an explicit small editorial exclusion list. A count of at least twelve is labelled `familiar`; lower eligible counts are labelled `discovery`. All curated entries are labelled `familiar`.

## Limits

The familiar/discovery label is a frequency-based approximation, not a promise that every player knows a word. The underlying tagged corpus is old and does not perfectly represent current Canadian or British usage. British and American spellings present in WordNet are accepted; the prototype does not claim complete coverage of all regional variants or recent vocabulary.

Morphological homographs require judgment: a spelling can be an inflected verb and also an independent noun. Valid independent dictionary senses are allowed. The filter intentionally favours excluding ambiguous auto-generated answers rather than forcing users to guess inflected-looking forms.

The accepted-guess list includes uncommon words that are never selected as answers. The answer pool is broad enough for a 1,000-result history when the entire language/length range is available. A single length may contain fewer than 1,001 candidates, so the game must report an exhausted filter or broaden the selection instead of silently repeating a recent answer.

Generated answers have English definitions but no promised French translation or example. The 255 curated answers include those extra fields. No external API is needed during play.

## Reproduction

The source snapshot and two build scripts are retained in the project's `work` directory during development. These are scratch/research materials; the published browser game needs only the JSON and license files under `web/data`.

## Prototype editorial refinement

A final review labelled 34 existing curated words `discovery`, choosing recognizable but less everyday vocabulary such as AFTERGLOW, BLUEPRINT, NIMBLE, TRANQUIL, and WHIMSICAL. The other 221 curated answers remain `familiar`. These labels are copied into the matching expanded-pool entries; no new obscure answers were added to reach a target count.

A spread of 55 expanded familiar entries was inspected with definitions, and the full familiar word list was scanned for conspicuous specialist vocabulary. Nineteen unsuitable entries were removed from the answer pool: ANODE, AQUEOUS, AUTONOMIC, BINOMIAL, BRONCHIOLE, EFFLUENT, HYPOTHALAMIC, HYPOTHALAMUS, MUSKETRY, NILPOTENT, NONSPECIFIC, PARAMAGNETIC, POLYNOMIAL, PURSUANT, REDCOAT, GREATER, LARGER, SMALLER, and LATER. The final four were additionally poor fits for the base-adjective rule. These removals affect answers, not broad accepted dictionary guesses.

Twelve circular, overly technical, or unhelpfully selected definitions were replaced with original plain-English editorial definitions: ATTRIBUTE, BEHAVE, FUNCTION, GRADE, HELIUM, OPERATOR, PROCLAIM, RELATIONSHIP, RESPECT, TRANSFORM, CORRECT, and SCOPE. They are marked `definitionSource: "MotMix editorial"`.

After this pass the expanded pool contains 3,974 answers. Production selection using only familiar entries plus the curated list contains 1,608 answers: 1,574 familiar and 34 curated discovery answers. Thus the production selection exceeds 1,200 English answers without depending on automatically selected low-frequency discovery entries. These counts reflect the static snapshot; the game's selected length/language filters can still narrow it.

The reproducible refinement step during development is `work/en-refine.mjs`, run after the two earlier build scripts. This pass is an editorial sample and broad word-list screen, not a claim of exhaustive dictionary proofreading.

## Expanded attempts — 4 December 2026

The app now also loads a separate inflected-form dictionary. See [guess-dictionaries.md](guess-dictionaries.md) for sources, licenses, filters and reproduction. Answer restrictions do not apply to attempts. The answer pools and released calendar are unchanged.
