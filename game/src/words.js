// The word bank: every word the game can ask for, with the clue the player sees.
// Words are grouped by length; the game works through the lengths as the player finishes
// words. Clues are short on purpose — they fit on one line above the board.

export const WORDS = [
  // 3 letters
  { word: 'CAT', clue: 'It purrs and naps in sunbeams' },
  { word: 'DOG', clue: 'Man’s best friend, wags its tail' },
  { word: 'SUN', clue: 'It rises in the east every morning' },
  { word: 'BEE', clue: 'A striped insect that makes honey' },
  { word: 'EGG', clue: 'It hatches, or you fry it for breakfast' },
  { word: 'ICE', clue: 'Frozen water that cools your drink' },
  { word: 'SEA', clue: 'Where the waves roll in' },
  { word: 'SKY', clue: 'Blue above you, full of clouds' },
  // 4 letters
  { word: 'MOON', clue: 'It lights the night sky' },
  { word: 'STAR', clue: 'It twinkles far above us' },
  { word: 'FISH', clue: 'It swims and never blinks' },
  { word: 'BIRD', clue: 'It sings at dawn and can fly' },
  { word: 'CAKE', clue: 'Candles on top, eaten on birthdays' },
  { word: 'BOOK', clue: 'Pages full of a story' },
  { word: 'TREE', clue: 'It grows leaves and gives shade' },
  { word: 'RAIN', clue: 'It falls from grey clouds' },
  // 5 letters
  { word: 'APPLE', clue: 'One a day keeps the doctor away' },
  { word: 'BREAD', clue: 'Baked in an oven, best with butter' },
  { word: 'HONEY', clue: 'Sweet and golden, made by bees' },
  { word: 'TIGER', clue: 'A big striped cat of the jungle' },
  { word: 'RIVER', clue: 'It flows to the sea' },
  { word: 'OCEAN', clue: 'The biggest water on Earth' },
  { word: 'PIANO', clue: '88 keys, played with ten fingers' },
  { word: 'DANCE', clue: 'Move to the music' },
  // 6 letters
  { word: 'BANANA', clue: 'A yellow fruit monkeys love' },
  { word: 'GUITAR', clue: 'Six strings, strummed or plucked' },
  { word: 'CASTLE', clue: 'A king lives here, with a moat' },
  { word: 'ROCKET', clue: 'It blasts off into space' },
  { word: 'DRAGON', clue: 'It breathes fire in fairy tales' },
  { word: 'PLANET', clue: 'Earth is one; Mars is another' },
  { word: 'JUNGLE', clue: 'Dense green forest full of life' },
  { word: 'PUZZLE', clue: 'Pieces that fit together to show a picture' },
  // 7 letters
  { word: 'RAINBOW', clue: 'Colours arched across the sky after rain' },
  { word: 'POPCORN', clue: 'It pops at the cinema' },
  { word: 'PENGUIN', clue: 'A bird that swims and waddles on ice' },
  { word: 'OCTOPUS', clue: 'Eight arms and a clever brain' },
  { word: 'VOLCANO', clue: 'A mountain that erupts with lava' },
  { word: 'MYSTERY', clue: 'A puzzle nobody has solved yet' },
  { word: 'LIBRARY', clue: 'A quiet room full of books to borrow' },
  { word: 'JOURNEY', clue: 'A long trip from here to there' },
  // 8 letters
  { word: 'FIREWORK', clue: 'It bursts in colours on celebration nights' },
  { word: 'STARFISH', clue: 'A five-armed creature of the sea' },
  { word: 'SANDWICH', clue: 'Bread with something tasty between' },
  // 9 letters
  { word: 'MOONLIGHT', clue: 'It silvers the ground at night' },
  { word: 'CHOCOLATE', clue: 'Sweet, brown, and hard to resist' },
  { word: 'BUTTERFLY', clue: 'A caterpillar’s colourful second life' },
  { word: 'SNOWFLAKE', clue: 'No two of these are ever alike' },
  { word: 'TELESCOPE', clue: 'It brings faraway stars close' },
];

/** Words of one length, shuffled with the game's random source. */
export function pickWord(length, random, used) {
  const pool = WORDS.filter((entry) => entry.word.length === length && !used.has(entry.word));
  const fresh = pool.length > 0 ? pool : WORDS.filter((entry) => entry.word.length === length);
  if (fresh.length === 0) return WORDS[0];
  const choice = fresh[Math.floor(random() * fresh.length)];
  used.add(choice.word);
  return choice;
}
