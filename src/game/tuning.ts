/** Every gameplay number lives here (CLAUDE.md #6). Tune after playtests, never inline. */
export const TUNING = {
  /** Graphics switches: turn these off first if a phone cannot hold 60 fps. */
  gfx: {
    /** Seconds the opening shot of a game takes to swing to the view you play from. */
    crane: 2.8,
    /** Seconds the picture takes to fade in once the scene is built, and the longest it waits for the shaders. */
    curtainFade: 0.7,
    curtainMax: 12,
    /** After this many seconds of loading the player may read on without the game. */
    curtainSlow: 20,
    /** Moonlight casts soft shadows (one 1024 map that follows the player). */
    shadows: true,
    /** Searchlights cast shadows too (one extra map per light). */
    spotShadows: true,
    /** Procedural brick, tile, wood and stone detail in the shader. */
    detail: true,
    /** "Hoge beeldkwaliteit" (settings.hifi): relief in every material and a sharper moon shadow.
     *  Off, the materials are drawn small and flat. */
    hifi: { shadowMap: 2048 },
    /**
     * The materials of the picture library (`canal/library.ts`), in the order of its layers: the size
     * in metres of one picture, and how many metres its heights span (both from materials.py).
     */
    library: [
      { name: "brick", size: [1.1, 1.125], rise: 0.0074 },
      { name: "tiles", size: [1.23, 1.25], rise: 0.061 },
      { name: "wood", size: [0.96, 0.9], rise: 0.006 },
      { name: "stone", size: [1.8, 1.8], rise: 0.0084 },
      { name: "cobble", size: [0.849, 1.037], rise: 0.0078 },
      { name: "plaster", size: [1.6, 1.6], rise: 0.009 },
      { name: "bark", size: [0.8, 0.8], rise: 0.0121 },
      { name: "jute", size: [0.21, 0.21], rise: 0.0014 },
      { name: "rubble", size: [1.9, 1.9], rise: 0.0297 },
    ],
    /**
     * Depth between the pantiles (`canal/tiles.ts`, with relief on): whole up to `near` metres, gone at `far`; the steps down
     * the line of sight and up to the moon, and the flattest angle that line of sight is followed at.
     */
    tiles: { near: 9, far: 17, view: 6, light: 4, deepest: 0.3 },
    /** Ambient life in the bicycle chapter: extra people, aircraft, debris, embers and ash. */
    life: true,
    /** Render resolution (device pixels per CSS pixel): starts at dprStart (or the device's own if
     *  lower), climbs by dprStep up to dprMax while there is room, and steps down (to dprMin) when
     *  the frame rate stays under fpsLow. */
    dprStart: 1.5,
    dprMax: 2,
    dprMin: 1,
    dprStep: 0.25,
    fpsLow: 50,
    /** Above this for adaptRise windows in a row the resolution steps back up. */
    fpsHigh: 58,
    adaptRise: 4,
    /** Seconds per measurement window, and seconds ignored at the start (shaders, loading). */
    adaptWindow: 1,
    adaptWarmup: 2.5,
    /** Seconds without judging after a change (the resize itself costs a frame or two). */
    adaptCooldown: 2,
    /**
     * "Gloed en echte spiegelingen" (settings.extra), for fast phones: a glow around what shines (level 1), and
     * a real mirror under water and wet streets (level 2). On top of the budget of the ordinary picture.
     */
    extra: {
      /** "Automatisch": behind the curtain a whole picture must be ready within `plain` ms without the extras and
       *  within `budget` ms with them, in at most this many tries. (Drawn at full speed the processor already works
       *  on the next picture meanwhile, so 18 ms one after the other can still be 60 a second.) Rather a yes too
       *  many: play itself corrects that within a second or two, a no nobody notices. */
      plain: 12,
      budget: 18,
      tries: 8,
      /** While they are new: seconds ignored, seconds per measurement, and below how many a second they go again. */
      warmup: 0.8,
      window: 0.6,
      hold: 48,
      /** After this many seconds they have proved themselves; what fails later is the heat, not the phone. */
      proven: 20,
      /** Seconds without judging after a level went, and seconds a level takes to fade in or out. */
      cooldown: 0.5,
      fade: 0.4,
      /** Days before a phone that could not keep up is tried again. */
      again: 7,
      /** A canvas that is taken away within so many seconds after a picture went because of what was drawn. */
      blame: 1.5,
      /** Samples per pixel of the picture and of the mirror; the mirror's size against that of the picture. */
      samples: 4,
      mirrorSamples: 4,
      mirrorScale: 0.5,
      /**
       * Per game: how much light glows (`from`, 1 is a white wall in the light of the scene), how strongly, how far it
       * spreads (the weight of each of five sizes, small to wide), and the height of the water or street that mirrors.
       */
      scenes: {
        roof: { from: 0.9, strength: 0.16, spread: [0.8, 1, 1, 0.9, 0.7], mirror: null },
        canal: { from: 0.7, strength: 0.16, spread: [0.8, 1, 1, 0.9, 0.7], mirror: 0 },
        bike: { from: 1, strength: 0.16, spread: [0.8, 1, 1, 0.9, 0.7], tint: [1, 0.74, 0.46], mirror: 0 },
        ride: { from: 1.3, strength: 0.1, spread: [0.8, 1, 1, 0.8, 0.5], mirror: 0 },
      },
    },
  },
  /**
   * Hulpmodus (a setting): gentler minigames for younger or less practised players. Factors on
   * the values above; the story and its outcomes stay the same. Never for chapter 3 (no game).
   */
  assist: {
    canal: { exposureLimit: 1.6, strokeNoise: 0.8, noiseAlert: 1.15, sweepPeriod: 1.25 },
    rooftop: { time: 1.2, limit: 1.5 },
    bike: { time: 1.25, bombEvery: 1.35, bombWarn: 1.4, bellRange: 1.25 },
    packing: { rumbleInterval: 1.5 },
    toonbank: { unrestPerSecond: 0.6, tolerance: 1.5 },
    ride: { shake: 0.6, holeKick: 0.7, rein: 1.5 },
  },
  /**
   * Stars per game (`game/stars.ts`): one for finishing, two and three for playing well. They measure
   * skill only, never a choice the player made (giving bread away, taking Kees along).
   */
  stars: {
    /** Glass packing: three stars when all crates are shut by yourself after at most this many shock waves. */
    packingRumbles: 1,
    /** Orphanage rooms: moves per child placed, at most, for three and for two stars. */
    roomsMovesPerToken: [1.25, 2],
    /** The counter: wrong coupons tried, at most, for three and for two stars. */
    toonbankWrong: [0, 3],
    /** The counter: grams of margarine over the portions, at most, for three stars. */
    toonbankOver: 20,
    /** Zondag op het veld: trades over the fewest possible, at most, for three and for two stars. */
    ruilExtra: [0, 2],
    /** Zeilweek: moves (a tack counts double) over the fastest course, at most, for three and for two stars. */
    zeilExtra: [0, 3],
    /** De rit: sacks fallen off the cart, at most, for three and for two stars (given away never counts). */
    rideFallen: [0, 2],
  },
  ui: {
    /** Text size steps (multiplier on every font size): normal, large, largest. */
    textScales: [1, 1.15, 1.3],
  },
  /** Side story at the town hall: stalling orders at the messenger's desk. */
  bureau: {
    /** Suspicion runs from 0 to this; at the top the messenger is moved to another office. */
    suspicionMax: 5,
    /** From this much suspicion on, the messenger is on a list. */
    listedAt: 3,
    /** Sending an order back over something that is not wrong. */
    wrongGuess: 1,
    /** Leaving an order on the desk: costs suspicion, wins a day. */
    leave: 2,
    leaveGain: 1,
    /** Signing calms the occupier down a little. */
    signRelief: 1,
  },
  /** Side story at the Markt, March 1945: helping out behind the counter (`game/toonbank.ts`). */
  toonbank: {
    /** Loaves in the basket at the start: exactly enough for every customer and you, if nobody
     *  gets bread they have no coupon for. */
    loaves: 5,
    /** Grams of margarine on the counter at the start, and per coupon. */
    margarine: 725,
    portion: 125,
    /** The piece on the knife: grams in the whole block shown, and how far off still counts as good. */
    blockGrams: 400,
    tolerance: 15,
    /** Unrest in the queue runs from 0 to this. */
    unrestMax: 5,
    /** Unrest per second a customer waits (after `patience` seconds), per wrong cut, and the calm
     *  that a served customer brings. */
    patience: 14,
    unrestPerSecond: 0.07,
    wrongCut: 1,
    served: 1,
  },
  packing: {
    /** Seconds between distant shock waves. */
    rumbleInterval: 30,
    /** After this many shock waves Willem takes over the remaining panels. */
    rumblesBeforeHelp: 3,
    /** Finger must travel this far (px) before a press counts as a drag. */
    dragThreshold: 7,
    /** Dragged panel floats this far (px) above the finger so it stays visible. */
    fingerLift: 56,
    /** A drop snaps when the panel is within this many cells of a valid slot. */
    snapCells: 0.6,
  },
  bike: {
    /** Seconds until the raid is over and Gerrit takes over. */
    time: 95,
    /** Riding alone, and walking pace with people behind you (m/s). */
    rideSpeed: 5.0,
    walkSpeed: 2.7,
    /** Sideways steering speed (m/s). */
    steer: 3.4,
    /** People within this distance come along when the bell rings (m); whoever has just run for cover
     *  hears it from this many times as far. */
    bellRange: 7.2,
    callBack: 1.5,
    /** Riding alone you coast (m/s) from this far (m) before people who are still waiting. */
    coastFrom: 11,
    coastSpeed: 3.6,
    /** Seconds until the first bomb, between bombs, the warning before each, and how far people scatter from it. */
    firstBomb: 9.5,
    bombEvery: 7.5,
    bombWarn: 2.6,
    bombRadius: 5,
    /** This far from a burning house (m) its fire sounds half as loud as right beside it. */
    fireNear: 7,
    /** After a blast close by you stand still this long (s). */
    dazed: 1.4,
    /** Against a heap of rubble: the speed (m/s) at which you work your way around it, and how fast you slow down to it (1/s). */
    scrape: 0.9,
    scrapeRate: 14,
    /** From this far off (m) you swing out around a cart or crates on the pavement. */
    swerve: 2.5,
    /** The picture slides up, as with a shift lens, until the wheels stand above the caption: pixels
     *  kept free at the bottom, where the wheels stand without a shift, and the largest shift (both as
     *  a fraction of the height); `text` and `ask`: the shifts that make room for the story at the end and for the question on the way. */
    lens: { clear: 238, wheels: 0.835, max: 0.17, text: 0.24, ask: 0.3 },
    /** How far the camera follows sideways in the middle of the street (0..1), how far off the rider is (m), the room
     *  it keeps between the rider and the edge of the picture (m), and how fast it follows (1/s). */
    frame: { follow: 0.4, dist: 12, margin: 1.3, rate: 4.5 },
    /** Kees rides this far beside and behind you (m); he changes sides when you are this far (m) from the middle, and
     *  how fast (1/s). At the start he waits this far ahead (m) and then falls in behind you (1/s). */
    kees: { beside: 1.5, behind: 3.4, swap: 1, rate: 1.8, ahead: 2.6, pull: 2.5 },
    /** The man of the collapsed house and Gerrit set off when you are this far (m) from where they stop you, and run this
     *  fast (m/s); with the man at your wheel the camera comes closer in this many seconds. */
    cast: { from: 15, run: 4.7, close: 1.1 },
    /** The end: you roll out until the picture cuts to the door or the house (s), it is dark for this long around the cut
     *  (s), the doors take this long to shut (s), how long Gerrit looks at you, how long you see them dig, and how long
     *  the camera rises when the raid was over before you got there (s). Beside the burning house the `fire` sounds no nearer
     *  than this (0..1): there is something to read. */
    end: { cut: 0.95, dark: 0.32, shut: 0.9, look: 1.1, dig: 5.2, rise: 4.2, fire: 0.35 },
  },
  /** De rit (chapter 6): horse and cart from Boskoop to the mill, by day (`components/ride/sim.ts`). */
  ride: {
    /** Sacks on the waybill (and on the cart at the start). */
    sacks: 40,
    /** The horse: walking pace and trot (m/s), how fast it picks up below and above walking pace,
     *  and how fast it slows down with the reins in (all 1/s, as `1 - exp(-k·dt)`). */
    walk: 1.5,
    trot: 3.4,
    walkUp: 0.9,
    trotUp: 0.32,
    rein: 0.85,
    /** Below this (m/s) the cart counts as standing still at the guard post. */
    stopSpeed: 0.25,
    /** Seconds the soldier there takes to count the load. */
    countTime: 4.2,
    /** Sideways steering speed (m/s) at walking pace and above; half the cart's width (m). */
    steer: 1.7,
    cartHalfWidth: 0.95,
    /** Speeds (m/s) above which each surface works the load loose. */
    sandSafe: 3.0,
    cobbleSafe: 1.9,
    bridgeSafe: 1.6,
    /** Lean per second per m/s over the safe speed; outward lean per second per m/s while steering. */
    shake: 0.42,
    turnLean: 0.05,
    /** How fast the load settles back (1/s), at a standstill; less the faster you go. */
    settle: 0.9,
    /** Knocks: a wheel in a pothole, a bridge ramp (per m/s above walking pace), the barrier (per m/s),
     *  and the wheel scraping the verge (per second per m/s). */
    holeKick: 0.5,
    rampKick: 0.45,
    barrierKick: 0.5,
    vergeKick: 0.25,
    /** Where the load is left after a sack has fallen, and from what lean the ropes creak (every so many s). */
    afterFall: 0.45,
    creakAt: 0.6,
    creakEvery: 1.1,
    /** Someone at the roadside steps up when the wagon is this close (m), and how the horse then comes to a stand (m/s²). */
    askAhead: 5,
    halt: 2.6,
    /** A sack given away (`ride/gift.ts`): it falls in `fall` s to `beside` m from the middle of the wagon, `behind` m behind
     *  the driver; the horse sets off after `wait` s. They come for it at `hurry` m/s, bend down in `bend` s, the man has
     *  it on his shoulder in `lift` s, carries it at `carry` m/s and lays it in his cart in `lay` s. They turn round at
     *  `turn` rad/s for every m/s they walk. What is said about the answer stays on the screen for `say` s. */
    gift: { fall: 0.6, wait: 1.15, beside: 1.95, behind: -0.7, hurry: 1.9, bend: 0.45, lift: 0.95, carry: 1.2, lay: 0.8, turn: 3, say: 5 },
    /** While somebody asks, or the soldier counts, the camera comes down to them in `down` s. After a gift it draws back over
     *  the load in `back` s and looks at the sack until `hold` s after the answer, after the count until `verdict` s; then it
     *  goes up again in `up` s. It goes along (`follow`, 1/s) with whoever walks. The driver watches the sack for `watch` s. */
    close: { watch: 1.3, down: 1.6, back: 1.6, hold: 2.15, verdict: 1.2, up: 1.9, follow: 5 },
    /** After the finish the horse walks into the yard of the mill by itself (`ride/arrive.ts`), in one bend to
     *  `stop` (x, z): first `straight` m on, at the end `last` m straight at the doors, `turn` radians from the
     *  road. At `walk` m/s, braking over the last metres (`brake`, 1/s). The camera comes down in `down` s; the
     *  text comes `near` m before the wagon stands still, and the camera makes room for it in `back` s. */
    arrive: { stop: [-4.36, -279.56], straight: 6.5, last: 4.5, turn: 1.08, walk: 1.9, brake: 0.9, down: 3.4, near: 1.2, back: 3.2 },
    /** Looks only. */
    look: {
      /** The ground's pictures (`assets/textures/ride.py`): metres per picture, and metres their heights span. */
      ground: [
        { name: "weg", size: [3.68, 3.4], rise: 0.0701 },
        { name: "berm", size: [2.6, 2.6], rise: 0.0203 },
        { name: "keien", size: [1.62, 1.8], rise: 0.013 },
      ],
      /** Metres per repeat of the planks of the bridge. */
      plankTile: 1.8,
      /** The wagon bed on its springs: kick per hole or ramp, stiffness and damping, rattle per surface (m). */
      jolt: 0.9, spring: 70, springDamp: 7, rattleKeien: 0.035, rattleBrug: 0.022, rattleZand: 0.007,
      /** The horse's breath in the cold: seconds between puffs walking and trotting, and how long one lasts. */
      breathWalk: 2.1, breathTrot: 1.2, breathLife: 1.7,
      /** Seconds a sack takes from the load to the road. */
      sackFall: 0.5,
    },
    /** The soldier keeps keepBase + keepPerMissing per sack missing; from heldFrom missing he writes it up as suspect. */
    keepBase: 1,
    keepPerMissing: 2,
    /** What he keeps leaves the wagon this long after the count (s), so many sacks a second. */
    keepAfter: 1.7,
    keepRate: 6,
    heldFrom: 4,
  },
  /** How the music hears danger in the minigames (`*Danger` in each sim, `lib/music.ts`). */
  music: {
    /** The guard post this far ahead (m) starts to make the ride tense. */
    postNear: 40,
    /** A searchlight this close (m) starts to make the music tense. */
    roofNear: 6,
    canalNear: 9,
    /** A bomb this far beyond its blast radius (m) is still felt. */
    bombNear: 10,
    /** The raid itself: the music never sounds fully calm while you cycle. */
    raidFloor: 0.4,
  },
  /** Location mode (walking through Gouda). */
  location: {
    /** Unlock a chapter this close to its address (m); a manual "Ik ben er" is always there as well. */
    near: 30,
    /** Faster than this (m/s) counts as walking: minigames are blocked (a stroll is 1.0, brisk 1.4). */
    walkSpeed: 0.9,
    /** Back below this (m/s) for `calmFor` seconds and the block is lifted. */
    calmSpeed: 0.5,
    /** Speed is the distance covered over this many seconds: long enough that GPS jitter averages out. */
    window: 6,
    calmFor: 3,
    /** No fix for this long (s) means standing still: iOS only reports when you move. */
    staleAfter: 4,
    /** A fix with a worse accuracy than this (m) is too vague to judge speed by. */
    maxAccuracy: 25,
    /** The "I am sitting or standing still" override silences the block for this long (s). */
    overrideFor: 90,
  },
  rooftop: {
    /** The painted skyline beyond the row (RoofSkyline): metres ahead of the camera, sideways
     *  (negative: left), height of its centre and width, in metres; its tint. */
    skyline: { dist: 300, side: -75, y: 8, width: 300, tint: "#aab4c4" },
    /** The camera: behind and above the courier (m), to the side of them (more with Kees, who walks in between), where it
     *  looks (ahead, above their feet, and how far it turns along with them toward the street), its angle (degrees), wider in
     *  the last stretch and narrower in the last pictures; and how much it shakes when somebody has seen you (m). */
    /** (`street`: in the gutter it looks this much further to the street and down, at the boots below you.) */
    camera: { back: 5.4, up: 2.75, street: [2, 0.9], beside: 0.75, ahead: 7, high: 0.55, along: 0.72, fov: 62, rush: 9, close: 4, shake: 0.05 },
    /** Seconds until curfew (19:52 to 20:00 on the clock). */
    time: 130,
    /** Seconds in the full light until the guard is sure. */
    limit: 1.9,
    /** The thumb: below `dead` you duck and wait, up to `run` you sneak, beyond it you run. */
    thumb: { dead: 0.14, run: 0.58 },
    /** How fast (m/s), from the smallest to the largest pull of the thumb. */
    sneak: [0.75, 1.6],
    run: [3.4, 4.7],
    /** Backward you only ever go slowly (m/s). */
    back: 1.3,
    /** What is left of that speed on the tiles, in the gutter and on the ladder; and sideways, up or down the roof. */
    pace: { ridge: 1, tiles: 0.8, flat: 0.94, gutter: 0.66, ladder: 1, side: 0.7 },
    jump: {
      /** From this far before the edge (m) somebody who runs will jump; who sneaks stops this far before it. */
      from: 2.3,
      stop: 1.15,
      /** Higher than this (m) above your feet you cannot jump. */
      up: 0.75,
      /** A jump from standing still: the push gives at least this speed (m/s). */
      push: 3.2,
      /** With Kees's hand you are up this many times as fast. */
      hand: 1.9,
    },
    /** How much noise each thing makes (0 to 1); it dies away at `fade` a second. Above `heard` the searchlight comes. */
    noise: {
      fade: 1,
      heard: 0.5,
      run: 0.17,
      sneak: 0.018,
      jump: 0.2,
      land: 0.36,
      /** More for every metre you come down. */
      drop: 0.08,
      climb: 0.16,
      slip: 0.9,
      creak: 0.22,
      birds: 0.8,
      /** On zinc, and by Kees. */
      gutter: 1.3,
      kees: 0.4,
      /** The engine of the van drowns most of it. */
      engine: 0.35,
    },
    /** Pigeons fly up for whoever comes this near (m) at a run, or right through them. */
    birds: { run: 2.6, sneak: 0.8 },
    light: {
      /** Half the width of the beam where it crosses the ridge (m). */
      r: 3,
      /** Along the roofs, toward a noise, and after somebody it sees (m/s). */
      sweep: 5.6,
      turn: 13,
      follow: 5,
      /** It watches from this far behind you to this far ahead (m), and rests a moment at either end (s). */
      behind: 7,
      ahead: 15,
      rest: 0.6,
      /** How long it searches a spot (s), and how wide (m). */
      look: 2.6,
      wander: 1.7,
      /** How much of `seen` it takes before it stops and follows you, and how long it takes to lose you (s). */
      lock: 0.35,
      lose: 0.45,
      /** Whoever does not move at all is taken for a chimney after this long (s). */
      doubt: 2.6,
      /** In the last stretch it comes after you this fast (m/s), from this far behind (m). */
      chase: 3.9,
      after: 13,
    },
    seen: {
      /** Seconds in the dark until it is forgotten. */
      forget: 2.4,
      /** How much you stand out running, sneaking, ducked and hanging against a wall; who does not move never gets him surer than `most`. */
      pose: { run: 1.25, sneak: 0.85, still: 0.2, hang: 0.4 },
      most: 0.5,
      /** After the whistle: this long to get away before it counts again (s). */
      grace: 3.2,
    },
    /** Times seen before you give up the roofs and take the alley (no game over). */
    maxCaught: 3,
    patrol: {
      /** The middle of the street (z) and how fast they walk (m/s). */
      z: 7.2,
      walk: 1.3,
      behind: 9,
      ahead: 17,
      /** They hear you this far off (m), and above this much noise. */
      near: 8.5,
      heard: 0.16,
      /** First they stand and listen (s), then they shine; the torch reaches this far to either side (m). */
      halt: 0.9,
      shine: 2.8,
      r: 1.7,
      wander: 1.5,
      turn: 3.2,
    },
    /** The raid van: it turns into the street when you are this far (m along the roofs) and is at the door (x) after so many
     *  seconds; it comes from the other end, this far beyond the door (m), on this side of the street (z). */
    raid: { from: 90, time: 11.5, door: 117.6, far: 54, z: 9.4 },
    /** Kees goes this far ahead of you (m), this far beside your line and further when you come past him, and round sleeping
     *  pigeons; he looks this far ahead for what stands in the way; his speed (m/s). From `ahead` (x) on he runs to the widest alley, where he climbs up this many times as quick
     *  as you would alone; near the skylight he stops at `last`. */
    kees: { lead: 2.9, aside: 0.5, way: 0.45, birds: 0.95, sees: 6, speed: 5.2, ahead: 53.6, hand: 1.9, last: 115.5 },
    /** The last pictures (`rooftop/arrive.ts`), in seconds after the run unless it says otherwise. */
    end: {
      /** From where the run ended to the skylight: this fast at most (m/s), and for so long at most (s). */
      pace: 3,
      patience: 4.5,
      /** The clock of these pictures waits here until they are at the glass; then they go down on a knee. */
      there: 0.95,
      walk: 1.2,
      /** How long the camera takes to come round. */
      swing: 1.9,
      /** At the glass: three taps, the press (one turn every `beat`) falls silent, the curtain goes, the lamp goes out, the text. */
      taps: [1.8, 2.06, 2.32],
      beat: 0.85,
      hush: 2.7,
      curtain: 3.05,
      lamp: 5.2,
      text: 5.8,
      /** Seen: the casement goes up, somebody needs this long to climb in, and the text comes after it falls shut. */
      lift: 1.0,
      climb: 0.95,
      shut: 0.32,
      swept: 1.15,
      /** Too late: the picture goes dark and it is the alley; after that the fist on the door and the light behind it. */
      cut: 0.8,
      bangs: [0.75, 1.0, 1.25, 2.0, 2.25, 2.5],
      stir: 2.85,
      heard: 3.3,
      /** The searchlight that is sent away or comes to look (m/s). */
      beam: 13,
    },
  },
  canal: {
    /** Course length in metres from start to the lock gate. */
    length: 140,
    /** Half the navigable canal width in metres. */
    halfWidth: 5.2,
    /** Forward speed added by one stroke (m/s). */
    strokeImpulse: 1.55,
    /** Extra impulse when both oars alternate cleanly (rhythm bonus). */
    rhythmBonus: 0.35,
    /** Max seconds between alternating strokes to count as rhythm. */
    rhythmWindow: 0.9,
    /** Yaw added by one stroke (radians). */
    strokeYaw: 0.22,
    /** Velocity damping rate (1/s) while gliding. */
    glideDamping: 0.55,
    /** Velocity damping rate (1/s) while holding both oars (braking). */
    brakeDamping: 3.2,
    /** Yaw damping rate (1/s). */
    yawDamping: 2.4,
    /** How fast the bow turns toward the heading (1/s). */
    steerRate: 1.1,
    maxSpeed: 4.2,
    /** Noise added per stroke (0..1). */
    strokeNoise: 0.15,
    /** Multipliers when Marie's brother is aboard (chapter 4, choice "mee"). */
    brother: { impulse: 0.9, rhythm: 2.4, noise: 1.2 },
    /** The middle of the boat stays this far (m) off the quay; sliding along it the bow turns back this fast (1/s). */
    berth: 0.95,
    quayDamping: 21,
    /** Sideways speed (m/s) above which hitting the quay counts as a knock, and its noise. */
    bumpSpeed: 1.4,
    bumpNoise: 0.12,
    /** Noise decay per second. */
    noiseDecay: 0.14,
    /** Above this noise level the guard turns his light toward the boat. */
    noiseAlert: 0.72,
    /** The guard who hears you: seconds he holds his light still and listens, how fast he then swings it
     *  to the sound (1/s), and how long he keeps searching (s). */
    alertPause: 0.9,
    alertSwing: 2.2,
    alertSearch: 3,
    /** Seconds in the beam (unhidden) before the guard whistles, and how much longer that gets each time
     *  you were caught: whoever struggles gets a little more room, without a word about it. */
    exposureLimit: 1.2,
    mercy: 0.45,
    /** Guard light sweep: seconds per full left-right-left cycle. */
    sweepPeriod: 9,
    /** How closely the lamps follow their sweep (1/s). */
    sweepFollow: 3.5,
    /** Marie says "nu" when a crossing at both these speeds (m/s), begun this much later (s), stays this far (m)
     *  out of the light. */
    crossing: { speeds: [2.2, 3.2], start: 0.6, margin: 0.9 },
    /** Bells of the Sint-Jan: seconds between tolls and how long they mask noise. */
    bellEvery: 24,
    bellDuration: 7,
    /** Times caught before Marie takes an alternative route (no game over). */
    maxCaught: 3,
    /** Seconds without input before the boat counts as "lying still" in reeds. */
    stillSpeed: 0.35,
    /** After the finish the boat sails on by itself (`canal/outro.ts`): the gate opens after `wait` s, in `open` s;
     *  the boat lines up at `across` m/s, slips through at `through` m/s and rows out onto the river at `row` m/s,
     *  to `far` m beyond the lock. The camera lets go of it between the metres `view` beyond the lock, and
     *  the text comes at `text` metres. */
    outro: {
      wait: 0.2, open: 1.9, across: 2.5, through: 2.1, row: 2.4, far: 50, stroke: 1.7, view: [-2, 9], text: 13,
      /** Round by the ditch: black after `cut` seconds, then the boat comes along the river from `from` to `to`, `z` metres beyond the lock. */
      detour: { cut: 0.9, from: 8.4, to: -7, z: 31, text: 5.4 },
    },
  },
} as const;
