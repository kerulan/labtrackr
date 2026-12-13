const HIDDEN_BLOCKS = /<(script|style|noscript|svg)\b[^>]*>[\s\S]*?<\/\1\s*>/gi;
const COMMENTS = /<!--[\s\S]*?-->/g;
const TAGS = /<\/?[a-z][^>]*>/gi;

const NAMED_ENTITIES: Readonly<Record<string, string>> = {
  nbsp: " ",
  quot: '"',
  lt: "<",
  gt: ">",
  ndash: "–",
  mdash: "—",
};

const fromCodePoint = (codePoint: number, original: string) =>
  Number.isInteger(codePoint) && codePoint > 0 && codePoint <= 0x10ffff ? String.fromCodePoint(codePoint) : original;

const decodeEntities = (text: string) =>
  text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (entity, body: string) => {
    if (body.toLowerCase() === "amp") return "&";
    if (body.toLowerCase().startsWith("#x")) return fromCodePoint(parseInt(body.slice(2), 16), entity);
    if (body.startsWith("#")) return fromCodePoint(parseInt(body.slice(1), 10), entity);
    return NAMED_ENTITIES[body.toLowerCase()] ?? entity;
  });

export const pageText = (html: string): string =>
  decodeEntities(html.replace(HIDDEN_BLOCKS, " ").replace(COMMENTS, " ").replace(TAGS, " "))
    .replace(/\s+/g, " ")
    .trim();
