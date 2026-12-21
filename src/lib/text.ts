/**
 * Splits a title so that a hyphenated name stays on one line: every second part ("Sint-Jan") goes in a
 * `whitespace-nowrap` span. The text itself stays untouched, for search, copy and screen readers.
 */
export const hyphenated = (text: string) => text.split(/(\p{L}+(?:-\p{L}+)+)/u);
