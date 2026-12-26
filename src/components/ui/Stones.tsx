import type { Remembered } from "@/data/names";

/** Four shades of brass: some stones have lain there longer than others, and all are walked over. */
const BRASS = ["#c9a65a, #9c7b34", "#c4a258, #9a7a36", "#d0b06a, #a1803a", "#bf9d53, #987733"];

/** Names as stones in the pavement: name and age, nothing else. As many side by side as fit at this text size. */
export function Stones({ names }: { names: Remembered[] }) {
  return (
    <ul aria-label="Namen" className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(calc(100px*var(--ts,1)),1fr))] gap-2 p-0">
      {names.map(({ name, age }, i) => (
        <li
          key={name}
          className="flex aspect-square flex-col items-center justify-center gap-1 rounded-[3px] p-1.5 text-center font-label text-[length:calc(12px*var(--ts,1))] font-bold leading-[1.3] text-[#1c160b]"
          style={{ background: `linear-gradient(145deg, ${BRASS[(i * 7 + (i >> 2)) % BRASS.length]})` }}
        >
          <span>{name}</span>
          <span className="font-semibold">{age} jaar</span>
        </li>
      ))}
    </ul>
  );
}
