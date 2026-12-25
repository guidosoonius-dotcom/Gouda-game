"use client";

import { Mishap } from "@/components/ui/Mishap";

/** The last net, for an error outside the screens (`Safe` in `Game.tsx` catches the ones inside). */
export default function PageError({ error }: { error: Error }) {
  return (
    <main className="fixed inset-0 flex justify-center bg-[#050608]">
      <div className="relative h-dvh w-full max-w-[430px] overflow-hidden bg-night">
        <Mishap error={error} />
      </div>
    </main>
  );
}
