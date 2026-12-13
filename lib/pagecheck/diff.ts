export type FingerprintDiff = {
  readonly added: ReadonlyArray<string>;
  readonly removed: ReadonlyArray<string>;
};

const onlyIn = (from: ReadonlyArray<string>, other: ReadonlyArray<string>) => {
  const otherSet = new Set(other);
  return [...new Set(from)].filter((entry) => !otherSet.has(entry)).sort();
};

export const diffFingerprints = (before: ReadonlyArray<string>, after: ReadonlyArray<string>): FingerprintDiff => ({
  added: onlyIn(after, before),
  removed: onlyIn(before, after),
});
