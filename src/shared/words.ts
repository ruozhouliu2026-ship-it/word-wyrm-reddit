// The word list: common English words by length, each with a category clue.
// A round draws one word of each length in ROUND_WORDS, never repeating a
// word within the round. The lists are built so a round can always chain:
// every word's last letter is the first letter of some word of the next
// length, so each word after the first starts with the previous word's last
// letter (CAT -> TIGER -> RIVER -> ...).

export type WordEntry = {
  word: string;
  clue: string;
};

const WORDS_BY_LENGTH: Record<number, WordEntry[]> = {
  3: [
    { word: 'CAT', clue: 'ANIMAL' },
    { word: 'DOG', clue: 'ANIMAL' },
    { word: 'SUN', clue: 'NATURE' },
    { word: 'EGG', clue: 'FOOD' },
    { word: 'HAT', clue: 'THING' },
    { word: 'KEY', clue: 'THING' },
    { word: 'MAP', clue: 'THING' },
    { word: 'PIE', clue: 'FOOD' },
    { word: 'SEA', clue: 'NATURE' },
    { word: 'SKY', clue: 'NATURE' },
    { word: 'ANT', clue: 'ANIMAL' },
    { word: 'BEE', clue: 'ANIMAL' },
    { word: 'COW', clue: 'ANIMAL' },
    { word: 'FOX', clue: 'ANIMAL' },
    { word: 'HEN', clue: 'ANIMAL' },
    { word: 'JAM', clue: 'FOOD' },
    { word: 'MUD', clue: 'NATURE' },
    { word: 'BAT', clue: 'ANIMAL' },
    { word: 'PIG', clue: 'ANIMAL' },
    { word: 'RAT', clue: 'ANIMAL' },
    { word: 'OWL', clue: 'ANIMAL' },
    { word: 'ICE', clue: 'NATURE' },
    { word: 'TEA', clue: 'FOOD' },
    { word: 'CAR', clue: 'THING' },
    { word: 'BUS', clue: 'THING' },
    { word: 'BED', clue: 'THING' },
    { word: 'CUP', clue: 'THING' },
    { word: 'BOX', clue: 'THING' },
    { word: 'PEN', clue: 'THING' },
    { word: 'WEB', clue: 'THING' },
  ],
  4: [
    { word: 'TIDE', clue: 'NATURE' },
    { word: 'TOAD', clue: 'ANIMAL' },
    { word: 'TENT', clue: 'THING' },
    { word: 'GAME', clue: 'THING' },
    { word: 'GOLD', clue: 'THING' },
    { word: 'GOAT', clue: 'ANIMAL' },
    { word: 'NEST', clue: 'THING' },
    { word: 'NOSE', clue: 'THING' },
    { word: 'NAIL', clue: 'THING' },
    { word: 'YARN', clue: 'THING' },
    { word: 'YOGA', clue: 'THING' },
    { word: 'YETI', clue: 'ANIMAL' },
    { word: 'PARK', clue: 'PLACE' },
    { word: 'POND', clue: 'NATURE' },
    { word: 'PEAR', clue: 'FRUIT' },
    { word: 'EAST', clue: 'PLACE' },
    { word: 'ECHO', clue: 'THING' },
    { word: 'EDGE', clue: 'THING' },
    { word: 'ATOM', clue: 'THING' },
    { word: 'APEX', clue: 'THING' },
    { word: 'ANTS', clue: 'ANIMAL' },
    { word: 'WIND', clue: 'NATURE' },
    { word: 'WOLF', clue: 'ANIMAL' },
    { word: 'WING', clue: 'THING' },
    { word: 'XRAY', clue: 'THING' },
    { word: 'MILK', clue: 'FOOD' },
    { word: 'MOON', clue: 'NATURE' },
    { word: 'MOTH', clue: 'ANIMAL' },
    { word: 'DOOR', clue: 'THING' },
    { word: 'DUSK', clue: 'NATURE' },
    { word: 'DOVE', clue: 'ANIMAL' },
    { word: 'LEAF', clue: 'NATURE' },
    { word: 'LION', clue: 'ANIMAL' },
    { word: 'LAMP', clue: 'THING' },
    { word: 'RAIN', clue: 'NATURE' },
    { word: 'ROCK', clue: 'NATURE' },
    { word: 'ROSE', clue: 'NATURE' },
    { word: 'STAR', clue: 'NATURE' },
    { word: 'SNOW', clue: 'NATURE' },
    { word: 'SWAN', clue: 'ANIMAL' },
    { word: 'BEAR', clue: 'ANIMAL' },
    { word: 'BOAT', clue: 'THING' },
    { word: 'BIRD', clue: 'ANIMAL' },
  ],
  5: [
    { word: 'EAGLE', clue: 'ANIMAL' },
    { word: 'EARTH', clue: 'NATURE' },
    { word: 'ELBOW', clue: 'THING' },
    { word: 'DELTA', clue: 'PLACE' },
    { word: 'DREAM', clue: 'THING' },
    { word: 'DANCE', clue: 'THING' },
    { word: 'DIVER', clue: 'PERSON' },
    { word: 'TIGER', clue: 'ANIMAL' },
    { word: 'TABLE', clue: 'THING' },
    { word: 'TOWER', clue: 'PLACE' },
    { word: 'LEMON', clue: 'FRUIT' },
    { word: 'LIGHT', clue: 'NATURE' },
    { word: 'LLAMA', clue: 'ANIMAL' },
    { word: 'LUNCH', clue: 'FOOD' },
    { word: 'NIGHT', clue: 'NATURE' },
    { word: 'NOBLE', clue: 'PERSON' },
    { word: 'NURSE', clue: 'PERSON' },
    { word: 'APPLE', clue: 'FRUIT' },
    { word: 'ARROW', clue: 'THING' },
    { word: 'ANGEL', clue: 'PERSON' },
    { word: 'IVORY', clue: 'THING' },
    { word: 'IGLOO', clue: 'PLACE' },
    { word: 'IMAGE', clue: 'THING' },
    { word: 'KOALA', clue: 'ANIMAL' },
    { word: 'KIOSK', clue: 'PLACE' },
    { word: 'KNIFE', clue: 'THING' },
    { word: 'RIVER', clue: 'NATURE' },
    { word: 'ROBIN', clue: 'ANIMAL' },
    { word: 'RADIO', clue: 'THING' },
    { word: 'OCEAN', clue: 'NATURE' },
    { word: 'ORBIT', clue: 'THING' },
    { word: 'ONION', clue: 'FOOD' },
    { word: 'MAGIC', clue: 'THING' },
    { word: 'MANGO', clue: 'FRUIT' },
    { word: 'MAPLE', clue: 'NATURE' },
    { word: 'XENON', clue: 'THING' },
    { word: 'SNAKE', clue: 'ANIMAL' },
    { word: 'STONE', clue: 'NATURE' },
    { word: 'SHARK', clue: 'ANIMAL' },
    { word: 'FLAME', clue: 'NATURE' },
    { word: 'FROST', clue: 'NATURE' },
    { word: 'FERRY', clue: 'THING' },
    { word: 'GRAPE', clue: 'FRUIT' },
    { word: 'GHOST', clue: 'THING' },
    { word: 'GLOBE', clue: 'THING' },
    { word: 'YOUTH', clue: 'PERSON' },
    { word: 'YACHT', clue: 'THING' },
    { word: 'YEAST', clue: 'FOOD' },
    { word: 'HEART', clue: 'THING' },
    { word: 'HONEY', clue: 'FOOD' },
    { word: 'HORSE', clue: 'ANIMAL' },
    { word: 'PIANO', clue: 'THING' },
    { word: 'PEACH', clue: 'FRUIT' },
    { word: 'PLANT', clue: 'NATURE' },
    { word: 'WHALE', clue: 'ANIMAL' },
    { word: 'WHEAT', clue: 'FOOD' },
    { word: 'WATER', clue: 'NATURE' },
    { word: 'BERRY', clue: 'FRUIT' },
    { word: 'BREAD', clue: 'FOOD' },
    { word: 'BRICK', clue: 'THING' },
    { word: 'CLOUD', clue: 'NATURE' },
    { word: 'CROWN', clue: 'THING' },
    { word: 'CHAIR', clue: 'THING' },
  ],
  6: [
    { word: 'EMBERS', clue: 'NATURE' },
    { word: 'ENGINE', clue: 'THING' },
    { word: 'ELBOWS', clue: 'THING' },
    { word: 'HARBOR', clue: 'PLACE' },
    { word: 'HAMMER', clue: 'THING' },
    { word: 'HEROIC', clue: 'THING' },
    { word: 'HUNTER', clue: 'PERSON' },
    { word: 'WALNUT', clue: 'FOOD' },
    { word: 'WINDOW', clue: 'THING' },
    { word: 'WANDER', clue: 'THING' },
    { word: 'ANCHOR', clue: 'THING' },
    { word: 'ARCADE', clue: 'PLACE' },
    { word: 'ANIMAL', clue: 'ANIMAL' },
    { word: 'MEADOW', clue: 'NATURE' },
    { word: 'MIRROR', clue: 'THING' },
    { word: 'MARKET', clue: 'PLACE' },
    { word: 'RIDDLE', clue: 'THING' },
    { word: 'ROCKET', clue: 'THING' },
    { word: 'RANGER', clue: 'PERSON' },
    { word: 'TEMPLE', clue: 'PLACE' },
    { word: 'TURTLE', clue: 'ANIMAL' },
    { word: 'TICKET', clue: 'THING' },
    { word: 'NUGGET', clue: 'FOOD' },
    { word: 'NATURE', clue: 'NATURE' },
    { word: 'NEEDLE', clue: 'THING' },
    { word: 'LAPTOP', clue: 'THING' },
    { word: 'LADDER', clue: 'THING' },
    { word: 'LIZARD', clue: 'ANIMAL' },
    { word: 'YOGURT', clue: 'FOOD' },
    { word: 'YELLOW', clue: 'THING' },
    { word: 'ORANGE', clue: 'FRUIT' },
    { word: 'ONIONS', clue: 'FOOD' },
    { word: 'OYSTER', clue: 'ANIMAL' },
    { word: 'CASTLE', clue: 'PLACE' },
    { word: 'CANDLE', clue: 'THING' },
    { word: 'CIRCLE', clue: 'THING' },
    { word: 'KITTEN', clue: 'ANIMAL' },
    { word: 'KETTLE', clue: 'THING' },
    { word: 'SADDLE', clue: 'THING' },
    { word: 'SUNSET', clue: 'NATURE' },
    { word: 'SPIDER', clue: 'ANIMAL' },
    { word: 'FALCON', clue: 'ANIMAL' },
    { word: 'FOREST', clue: 'NATURE' },
    { word: 'FOSSIL', clue: 'THING' },
    { word: 'GARDEN', clue: 'PLACE' },
    { word: 'GUITAR', clue: 'THING' },
    { word: 'PEANUT', clue: 'FOOD' },
    { word: 'PENCIL', clue: 'THING' },
    { word: 'PLANET', clue: 'NATURE' },
    { word: 'BANANA', clue: 'FRUIT' },
    { word: 'BRIDGE', clue: 'PLACE' },
    { word: 'BASKET', clue: 'THING' },
    { word: 'DRAGON', clue: 'ANIMAL' },
    { word: 'DANGER', clue: 'THING' },
    { word: 'DESERT', clue: 'PLACE' },
  ],
  7: [
    { word: 'SAILING', clue: 'THING' },
    { word: 'SUNRISE', clue: 'NATURE' },
    { word: 'SPARROW', clue: 'ANIMAL' },
    { word: 'EMERALD', clue: 'THING' },
    { word: 'ECLIPSE', clue: 'NATURE' },
    { word: 'EARRING', clue: 'THING' },
    { word: 'RAINBOW', clue: 'NATURE' },
    { word: 'ROCKETS', clue: 'THING' },
    { word: 'CAPTAIN', clue: 'PERSON' },
    { word: 'CASCADE', clue: 'NATURE' },
    { word: 'COMPASS', clue: 'THING' },
    { word: 'THUNDER', clue: 'NATURE' },
    { word: 'TORNADO', clue: 'NATURE' },
    { word: 'TICKETS', clue: 'THING' },
    { word: 'WARRIOR', clue: 'PERSON' },
    { word: 'WALNUTS', clue: 'FOOD' },
    { word: 'WINDOWS', clue: 'THING' },
    { word: 'LANTERN', clue: 'THING' },
    { word: 'LEOPARD', clue: 'ANIMAL' },
    { word: 'LIBRARY', clue: 'PLACE' },
    { word: 'PENGUIN', clue: 'ANIMAL' },
    { word: 'POPCORN', clue: 'FOOD' },
    { word: 'PLANETS', clue: 'NATURE' },
    { word: 'DOLPHIN', clue: 'ANIMAL' },
    { word: 'DIAMOND', clue: 'THING' },
    { word: 'DESERTS', clue: 'NATURE' },
    { word: 'NETWORK', clue: 'THING' },
    { word: 'NOTEPAD', clue: 'THING' },
    { word: 'NUMBERS', clue: 'THING' },
    { word: 'KINGDOM', clue: 'PLACE' },
    { word: 'KITCHEN', clue: 'PLACE' },
    { word: 'KEYHOLE', clue: 'THING' },
    { word: 'AVOCADO', clue: 'FRUIT' },
    { word: 'AIRPORT', clue: 'PLACE' },
    { word: 'ANCHORS', clue: 'THING' },
  ],
};

export function wordsOfLength(length: number): WordEntry[] {
  return WORDS_BY_LENGTH[length] ?? [];
}

/**
 * Pick the round's words as a chain: one of each length in `lengths`, none
 * repeated, and every word after the first starts with the last letter of the
 * word before it. If no unused word of a length starts with the required
 * letter, any unused word of that length is used instead, so the round is
 * always complete.
 */
export function pickChainWords(
  random: () => number,
  lengths: number[]
): WordEntry[] {
  const used = new Set<string>();
  const words: WordEntry[] = [];
  let needStart: string | null = null;
  for (const length of lengths) {
    const pool = wordsOfLength(length).filter(
      (entry) => !used.has(entry.word)
    );
    const chained: WordEntry[] =
      needStart === null
        ? pool
        : pool.filter((entry) => entry.word[0] === needStart);
    const pickFrom: WordEntry[] = chained.length > 0 ? chained : pool;
    const picked: WordEntry | undefined =
      pickFrom[Math.floor(random() * pickFrom.length)];
    if (!picked) {
      throw new Error(`No word of length ${length} to pick`);
    }
    used.add(picked.word);
    words.push(picked);
    needStart = picked.word[picked.word.length - 1] ?? null;
  }
  return words;
}

/** A decoy letter: any letter except `avoid`, weighted toward the middle. */
export function decoyLetter(random: () => number, avoid: string): string {
  const letters = 'ABCDEFGHJKLMNPRSTUVWXYZ';
  let letter = letters[Math.floor(random() * letters.length)] ?? 'A';
  while (letter === avoid) {
    letter = letters[Math.floor(random() * letters.length)] ?? 'A';
  }
  return letter;
}
