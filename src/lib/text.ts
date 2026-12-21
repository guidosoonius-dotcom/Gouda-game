/** A hyphenated name stays on one line: "Sint-Jan" never breaks after its hyphen (word joiners around it). */
export const keepTogether = (text: string) => text.replace(/(\p{L})-(\p{L})/gu, "$1\u2060-\u2060$2");
