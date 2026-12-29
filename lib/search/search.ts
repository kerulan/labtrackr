import { RELATED_WORDS } from "./related-words";

const JOINING_WORDS: ReadonlySet<string> = new Set(["a", "an", "and", "for", "in", "of", "on", "the", "to", "with"]);
const SHORTEST_STEM_TO_RELATE = 4;
const SHORTEST_WORD_TO_FIND_INSIDE_ANOTHER = 6;
const RELATED_SCORE = 2;
const INSIDE_SCORE = 1;

/** Lower case, no accents, "R & D" as "rd", other punctuation as spaces, and a space at each end so " word" means "starts a word". */
const tidy = (text: string): string =>
  ` ${text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/(?<![\p{L}\p{N}])(\p{L})\s*&\s*(\p{L})(?![\p{L}\p{N}])/gu, "$1$2")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()} `;

/** `forms` are the spellings that count as the word itself; `text` is the first of them. */
export type SearchWord = { readonly text: string; readonly forms: ReadonlyArray<string>; readonly related: ReadonlyArray<string> };

const singular = (word: string): string => (word.length > 4 && /[^sui]s$/.test(word) ? word.slice(0, -1) : word);

/** "bursaries" also means "bursary". Both are kept, because cutting to "bursar" would turn "studies" into "stud". */
const formsOf = (word: string): ReadonlyArray<string> =>
  word.length > 4 && word.endsWith("ies") ? [singular(word), `${word.slice(0, -3)}y`] : [singular(word)];

/** Short stems ("ai", "gut") only count as whole words, so "ai" never matches "airway". */
const startsWithStem = (text: string, stem: string): boolean =>
  text.includes(stem.length < SHORTEST_STEM_TO_RELATE ? ` ${stem} ` : ` ${stem}`);

const isAboutStem = (word: string, stem: string, tidyQuery: string): boolean => {
  if (stem.includes(" ")) return startsWithStem(tidyQuery, stem) && stem.split(" ").some((part) => word.startsWith(part));
  return startsWithStem(` ${word} `, stem) || (word.length >= SHORTEST_STEM_TO_RELATE && stem.startsWith(word));
};

export const searchWords = (query: string): ReadonlyArray<SearchWord> => {
  const tidyQuery = tidy(query);
  return tidyQuery
    .split(" ")
    .filter((word) => word !== "" && !JOINING_WORDS.has(word))
    .map((word) => ({
      text: singular(word),
      forms: formsOf(word),
      related: RELATED_WORDS.filter((group) => group.some((stem) => isAboutStem(singular(word), stem, tidyQuery))).flat(),
    }));
};

/** One piece of text to look in, and how much a match there counts. */
export type Place = { readonly text: string; readonly wholeWord: number; readonly wordStart: number };

const scoreIn = (place: Place, word: string): number => {
  if (place.text.includes(` ${word} `)) return place.wholeWord;
  return place.text.includes(` ${word}`) ? place.wordStart : 0;
};

const scoreWord = (places: ReadonlyArray<Place>, topic: string, word: SearchWord): number => {
  const direct = places.reduce((total, place) => total + Math.max(...word.forms.map((form) => scoreIn(place, form))), 0);
  if (direct > 0) return direct;
  if (word.related.some((stem) => startsWithStem(topic, stem))) return RELATED_SCORE;
  const isInside =
    word.text.length >= SHORTEST_WORD_TO_FIND_INSIDE_ANOTHER && places.some(({ text }) => text.includes(word.text));
  return isInside ? INSIDE_SCORE : 0;
};

/**
 * How well something matches: 0 unless every word is found somewhere, higher for better matches.
 * Related words are only looked for in `topic`, so a place or organisation name never counts as the subject.
 */
export const matchScore = (input: {
  readonly places: ReadonlyArray<Place>;
  readonly topic: string;
  readonly words: ReadonlyArray<SearchWord>;
}): number => {
  const places = input.places.map((place) => ({ ...place, text: tidy(place.text) }));
  const topic = tidy(input.topic);
  const scores = input.words.map((word) => scoreWord(places, topic, word));
  return scores.includes(0) ? 0 : scores.reduce((total, score) => total + score, 0);
};
