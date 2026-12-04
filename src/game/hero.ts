/**
 * Boy or girl: the player chooses at the start. Fiction is written with `{boy word|girl word}` where it
 * differs ("{jongen|meisje}", "lieve {broertje|zusje}") and runs through `heroText` before it is shown.
 * The choice is stored as the flag `hero`, so the recovery code and a replay carry it like the rest of
 * the story. No choice yet (an old save): the text as it was written first, the boy's words.
 */
import type { Flags } from "./choices";

export type Hero = "jongen" | "meisje";
export const HERO_FLAG = "hero";

export const heroOf = (flags: Flags): Hero => (flags[HERO_FLAG] === "meisje" ? "meisje" : "jongen");

const SPLIT = /\{([^{}|]*)\|([^{}|]*)\}/g;

/** Pick the boy's or the girl's words in `text`; text without braces comes back unchanged. */
export const heroText = (text: string, flags: Flags): string => {
  const girl = heroOf(flags) === "meisje";
  return text.replace(SPLIT, (_, boy: string, g: string) => (girl ? g : boy));
};
