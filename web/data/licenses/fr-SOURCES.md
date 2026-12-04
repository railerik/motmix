# French vocabulary: provenance and editorial rules

Prepared for MotMix on 3 December 2026.

## Files

- ../fr.json: 238 curated answer entries, including 34 with a Québec/Canada usage or sense and 33 with a France/Europe usage or sense. Definitions, examples and short English glosses are original text prepared for MotMix. These regional labels are relative usage labels, not claims that a word is exclusive to one territory.
- ../fr-guesses.json: normalized uppercase allowed guesses derived from Lexique 4.15, plus curated entries.
- ../fr-pool.json: expanded answer pool. The file combines curated entries with selected Lexique base forms and FreeDict English meanings. It includes definitionLang so that English translations are not presented as French definitions.

## Lexique 4.15

Authors: Boris New, Christophe Pallier, Gauvain Schalchli, Jessica Bourgin, Manuel Gimenes, and contributors.
Source: https://www.lexique.org/
Downloaded archive: https://www.lexique.org/databases/Lexique/Lexique415.zip
Publication: New et al. (2026), Lexique 4: A major upgrade of the "Lexique" French lexical database, Behavior Research Methods.
License: Creative Commons Attribution-ShareAlike 4.0 International.
Full text: fr-lexique-CC-BY-SA-4.0.txt

Modifications: selected lowercase, single-word base forms (IsLem=1 and surface form equals lemma) tagged noun, adjective, verb or auxiliary. Length is 5–12 after accent folding and expansion of œ/æ. Verbs must carry the infinitive marker. Plural inflections are excluded, with a small explicit allowance for inherently plural lexical nouns. Present and past participle forms are excluded, including their ambiguous nominal/adjectival homographs unless explicitly curated. French words ending in accented é are excluded before folding. Ordinary finite verb homographs can remain when independently valid as a noun or adjective, e.g. FORCE as a noun. Deduplication uses the game spelling.

The broader accepted-guess list is an automatically filtered research lexicon, not a fully hand-reviewed commercial dictionary. Its source may contain annotation errors or uncommon words. Eligibility should be corrected through editorial overrides rather than guessing from suffixes.

For expanded answers, the additional thresholds are lemma frequency at least 10 per million and prevalence at least 85 percent, as recorded in Lexique. Candidates also require an offline FreeDict meaning. A short editorial exclusion list removes unsuitable target entries and some awkward loans. Curated regional entries bypass the frequency filter. This matters because subtitle frequency and prevalence are not a neutral measure of Québec usage.

Expanded entries with frequency at least 20 per million are labelled familiar; those below are discovery. Curated common entries are familiar, and curated regional entries are discovery. The application should limit consecutive discovery selections; the classification itself is only a first approximation.

## FreeDict French–English 0.4.1

Copyright: authors/compilers, including Horst Eyermann (1999/2000), Michael Bunk (2005), John Darrington (2010), and FreeDict contributors (2017).
Source: https://github.com/freedict/fd-dictionaries/tree/master/fra-eng
Project downloads: https://freedict.org/downloads/
Official archive: https://download.freedict.org/dictionaries/fra-eng/0.4.1/freedict-fra-eng-0.4.1.src.tar.xz
License in the TEI header: GNU GPL version 2 or any later version.
Original license text: fr-freedict-GPL-2.0.txt
Authors: fr-freedict-AUTHORS.txt
Complete upstream editable dictionary source: fr-freedict-source.tei

Modifications: extracted up to five distinct translation strings for eligible headwords, removed XML markup, joined meanings with semicolons, and intersected with the eligible Lexique candidate list. These are English dictionary equivalents, not newly invented French definitions. FreeDict is a historical bilingual dictionary and some glosses may be dated or broad; the curated definitions take precedence.

The adapted combined data in fr-pool.json is distributed under GPL version 3 only; see fr-pool-GPL-3.0.txt. Lexique's CC BY-SA 4.0 contribution retains its attribution. CC identifies GPLv3 as a compatible adaptation license: https://creativecommons.org/compatible-licenses/
This data notice does not assign a license to unrelated application code.
The JSON files are editable source form; upstream source and the extraction script accompany this notice.

## Regional references

Usito, Université de Sherbrooke, was consulted to verify regional labels and selected senses. No dictionary definition or example was copied verbatim.
- Québec/Canada: https://usito.usherbrooke.ca/index/particularismes/qu%C3%A9b%C3%A9cismes and its b, c, g, p, t indexes.
- France/Europe: https://usito.usherbrooke.ca/index/particularismes/francismes and its b, c, m, p, s indexes.

Each curated regional entry links to the relevant verified alphabetical index. Regional usage in the supplied definition may differ from the meaning familiar in the other region. For example, CABARET means a serving tray in the selected Québec sense, whereas PAPILLON means a parking ticket in the selected France sense.

## Practical limits

The curated answer set is a first editorial selection, not an exhaustive survey of either region. Five-to-ten-letter puzzles use the shorter subset; 11–12-letter entries are for extended practice. All gameplay and meanings work offline once cached. No paid dictionary service, credentials, or live API is required.


## Expanded attempts — 4 December 2026

The app now also loads a separate inflected-form dictionary. See [guess-dictionaries.md](guess-dictionaries.md) for sources, licenses, filters and reproduction. Answer restrictions do not apply to attempts. The answer pools and released calendar are unchanged.
