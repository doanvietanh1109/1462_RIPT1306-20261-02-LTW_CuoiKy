/** Create deterministic React keys from an item's stable data identity. */
export const withStableKeys = <T,>(
  items: readonly T[],
  getIdentity: (item: T) => unknown = (item) => item,
): Array<{ item: T; key: string }> => {
  const occurrences = new Map<string, number>();

  return items.map((item) => {
    const identity = String(getIdentity(item));
    const occurrence = occurrences.get(identity) || 0;
    occurrences.set(identity, occurrence + 1);

    return {
      item,
      key: occurrence === 0 ? identity : `${identity}::${occurrence}`,
    };
  });
};
