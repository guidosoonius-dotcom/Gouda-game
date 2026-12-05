export function Arrow({ color = "currentColor", className }: { color?: string; className?: string }) {
  return (
    <svg width="22" height="12" viewBox="0 0 22 12" aria-hidden="true" className={className}>
      <path d="M0 6h20 M15 1l5 5-5 5" fill="none" stroke={color} strokeWidth="1.6" />
    </svg>
  );
}

export function Back({ color = "currentColor" }: { color?: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M15 4l-8 8 8 8" fill="none" stroke={color} strokeWidth="1.8" />
    </svg>
  );
}

export function Satchel({ color = "currentColor", size = 22 }: { color?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M3.5 9h17v10.5H3.5z M8.5 9V6.5h7V9 M3.5 13h17 M11 13v2.5h2V13"
        fill="none"
        stroke={color}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Headphones({ color = "currentColor" }: { color?: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M4 15v-3a8 8 0 0 1 16 0v3 M4 15h3v5H4z M17 15h3v5h-3z"
        fill="none"
        stroke={color}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Speaker({ off, color = "currentColor" }: { off: boolean; color?: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
      {off ? (
        <path d="M15.5 9.5l5 5 M20.5 9.5l-5 5" stroke={color} strokeWidth="1.5" />
      ) : (
        <path d="M15.5 9a4.5 4.5 0 0 1 0 6 M18 7a7.5 7.5 0 0 1 0 10" fill="none" stroke={color} strokeWidth="1.5" />
      )}
    </svg>
  );
}

export function Bell({ color = "currentColor" }: { color?: string }) {
  return (
    <path
      d="M16 27h12 M17.5 27v-5a4.5 4.5 0 0 1 9 0v5 M22 15.5v2 M21 29.5h2"
      fill="none"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  );
}

export function Pause({ color = "currentColor" }: { color?: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <rect x="4" y="3" width="3.4" height="12" fill={color} />
      <rect x="10.6" y="3" width="3.4" height="12" fill={color} />
    </svg>
  );
}

/** An eye: "look here" (the Sporen on the map). */
export function Eye({ color = "currentColor", size = 22 }: { color?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" fill="none" stroke={color} strokeWidth="1.4" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="3" fill="none" stroke={color} strokeWidth="1.4" />
    </svg>
  );
}

/** A small house: everyday life ("Gewoon leven"). */
export function House({ color = "currentColor", size = 22 }: { color?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3.5 11.5 12 4l8.5 7.5M6 10v9.5h12V10" fill="none" stroke={color} strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M10 19.5v-5h4v5" fill="none" stroke={color} strokeWidth="1.4" />
    </svg>
  );
}

/** The glyph paths shared by the buttons, the sheet headers and the marks on the map (24-unit grid). */
export const EYE_PATHS = ["M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z", "M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z"];
export const HOUSE_PATHS = ["M3.5 11.5 12 4l8.5 7.5M6 10v9.5h12V10", "M10 19.5v-5h4v5"];
/** Sporen are ochre, gewoon leven is bone: the same pair on the map, the buttons and the lists. */
export const MARK = {
  sporen: { paths: EYE_PATHS, color: "#e2a93a" },
  gewoon: { paths: HOUSE_PATHS, color: "#c9bfa8" },
} as const;
export type MarkKind = keyof typeof MARK;

/** A glyph in a ring: the sign of the sporen (an eye) or gewoon leven (a house). `filled`: seen. */
export function Mark({ kind, size = 26, filled = false }: { kind: MarkKind; size?: number; filled?: boolean }) {
  const m = MARK[kind];
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" aria-hidden="true">
      <circle cx="13" cy="13" r="11.5" fill={filled ? m.color : "none"} stroke={m.color} strokeWidth="1.3" />
      <g transform="translate(5 5) scale(0.6667)" fill="none" stroke={filled ? "#14181d" : m.color} strokeWidth="2" strokeLinejoin="round">
        {m.paths.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </svg>
  );
}

/** The menu (settings, sound, the restore code, about the game). */
export function Gear({ color = "currentColor", size = 22 }: { color?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <g fill="none" stroke={color} strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round">
        <circle cx="12" cy="12" r="3" />
        <circle cx="12" cy="12" r="6.6" />
        <path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M5.5 18.5l1.8-1.8M16.7 7.3l1.8-1.8" />
      </g>
    </svg>
  );
}
