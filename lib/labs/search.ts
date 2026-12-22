import { fieldLabel } from "@/lib/board";
import type { Lab } from "@/lib/data";
import { RELATED_WORDS } from "./related-words";

const JOINING_WORDS: ReadonlySet<string> = new Set(["a", "an", "and", "for", "in", "of", "on", "the", "to", "with"]);
const SHORTEST_STEM_TO_RELATE = 4;
const SHORTEST_WORD_TO_FIND_INSIDE_ANOTHER = 6;
const RELATED_SCORE = 2;
const INSIDE_SCORE = 1;

/** Lower case, no accents, punctuation as spaces, and a space at each end so " word" means "starts a word". */
const tidy = (text: string): string =>
  ` ${text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()} `;

type SearchWord = { readonly text: string; readonly related: ReadonlyArray<string> };

const singular = (word: string): string => (word.length > 4 && /[^sui]s$/.test(word) ? word.slice(0, -1) : word);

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
    .map(singular)
    .map((text) => ({
      text,
      related: RELATED_WORDS.filter((group) => group.some((stem) => isAboutStem(text, stem, tidyQuery))).flat(),
    }));
};

type Place = { readonly text: string; readonly wholeWord: number; readonly wordStart: number };

const placesIn = (lab: Lab): ReadonlyArray<Place> => [
  { text: tidy(lab.piName), wholeWord: 20, wordStart: 16 },
  { text: tidy(lab.labName), wholeWord: 12, wordStart: 10 },
  { text: tidy(lab.researchSummary), wholeWord: 9, wordStart: 7 },
  { text: tidy(lab.fields.map(fieldLabel).join(" ")), wholeWord: 4, wordStart: 4 },
  { text: tidy(`${lab.department} ${lab.section}`), wholeWord: 3, wordStart: 3 },
];

const scoreIn = (place: Place, word: string): number => {
  if (place.text.includes(` ${word} `)) return place.wholeWord;
  return place.text.includes(` ${word}`) ? place.wordStart : 0;
};

const scoreWord = (places: ReadonlyArray<Place>, research: string, word: SearchWord): number => {
  const direct = places.reduce((total, place) => total + scoreIn(place, word.text), 0);
  if (direct > 0) return direct;
  if (word.related.some((stem) => startsWithStem(research, stem))) return RELATED_SCORE;
  const isInside =
    word.text.length >= SHORTEST_WORD_TO_FIND_INSIDE_ANOTHER && places.some(({ text }) => text.includes(word.text));
  return isInside ? INSIDE_SCORE : 0;
};

/** How well a lab matches: 0 unless every word is found somewhere, higher for better matches. */
export const matchScore = (lab: Lab, words: ReadonlyArray<SearchWord>): number => {
  const places = placesIn(lab);
  const research = tidy(`${lab.labName} ${lab.researchSummary}`);
  const scores = words.map((word) => scoreWord(places, research, word));
  return scores.includes(0) ? 0 : scores.reduce((total, score) => total + score, 0);
};
