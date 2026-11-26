// Deterministic "generation" for EIGHT Create and Morning Replay.
// No AI API is required: outputs are composed from a curated library of
// pre-generated artwork and hand-written language, keyed by the user's words.
import { ART, type ArtKey } from '../data/art';
import type { Intensity, SoundscapeId } from '../data/catalog';
import { hash } from './sleep';

export interface CreateOptions {
  environment: string;
  mood: string;
  characters: string;
  adventure: number; // 0-100
  atmosphere: string;
  soundscape: SoundscapeId | 'auto';
}

export const CREATE_CHOICES = {
  environment: ['Surprise me', 'Sky', 'Ocean', 'Forest', 'Mountains', 'City', 'Space', 'Snow'],
  mood: ['Serene', 'Wondrous', 'Nostalgic', 'Romantic', 'Adventurous'],
  characters: ['Nobody else', 'Someone I love', 'A gentle guide', 'Friendly creatures'],
  atmosphere: ['Golden hour', 'Moonlit', 'Aurora', 'Warm rain', 'Starlight'],
};

interface Theme {
  art: ArtKey;
  words: string[];
  env: string[];
  titles: string[];
  opening: string;
  sound: SoundscapeId;
}

const THEMES: Theme[] = [
  { art: 'create_garden', words: ['cloud', 'clouds', 'float', 'floating', 'garden', 'gardens', 'terrace', 'sky', 'rain', 'utopia'], env: ['Sky'],
    titles: ['The Garden in the Sky', 'Terraces of Warm Rain', 'Where the Clouds Grow Flowers'], sound: 'rain',
    opening: 'You arrive on a terrace of warm, wet stone. Gardens spill over every edge and waterfalls fall softly into the clouds below.' },
  { art: 'cityclouds', words: ['city', 'futuristic', 'tower', 'towers', 'future', 'above'], env: ['Sky', 'City'],
    titles: ['A City Above Everything', 'The Quiet Spires', 'Altitude'], sound: 'pad',
    opening: 'White towers rise from a sea of cloud, their windows glowing gold. The streets are wide, warm and entirely yours.' },
  { art: 'create_crystal', words: ['crystal', 'crystals', 'glow', 'glowing', 'gem', 'cave', 'magic', 'magical'], env: ['Forest'],
    titles: ['The Crystal Hollow', 'A Forest of Light', 'Where Light Grows'], sound: 'space',
    opening: 'Giant crystals hum quietly in the dark, each one glowing as you pass. A still pool reflects a violet sky.' },
  { art: 'create_palace', words: ['underwater', 'ocean', 'sea', 'palace', 'fish', 'deep', 'swim', 'swimming', 'mermaid', 'reef'], env: ['Ocean'],
    titles: ['The Glass Palace', 'Beneath the Quiet Sea', 'A House of Tides'], sound: 'ocean',
    opening: 'A palace of glass rests on the sea floor. Silver fish drift past its glowing windows and you breathe the water easily.' },
  { art: 'create_monastery', words: ['mountain', 'mountains', 'monastery', 'temple', 'peak', 'sunrise', 'himalaya', 'calm', 'meditate'], env: ['Mountains'],
    titles: ['The Monastery Above the Clouds', 'First Light at the Summit', 'A Thousand Steps Up'], sound: 'pad',
    opening: 'Prayer flags move slowly in the morning air. Below you, the clouds glow gold as the sun begins to rise.' },
  { art: 'create_meadow', words: ['meadow', 'flowers', 'field', 'fireflies', 'tree', 'aurora', 'grass', 'summer', 'childhood'], env: ['Forest', 'Snow'],
    titles: ['The Firefly Meadow', 'Under a Moving Sky', 'The Last Summer Night'], sound: 'forest',
    opening: 'You lie in a meadow of wildflowers as the aurora moves overhead. Fireflies rise around an ancient tree.' },
  { art: 'create_train', words: ['train', 'journey', 'travel', 'snow', 'winter', 'railway', 'sleeper', 'cosy', 'cozy'], env: ['Snow'],
    titles: ['The Night Train North', 'Sleeper to the Stars', 'A Winter Crossing'], sound: 'pad',
    opening: 'A vintage sleeper train crosses a viaduct through snowy peaks. Your cabin is warm and the stars feel close enough to touch.' },
  { art: 'cloudwhales', words: ['whale', 'whales', 'fly', 'flying', 'surreal', 'dream', 'pink'], env: ['Sky'],
    titles: ['Swimming with Sky Whales', 'The Slow Migration', 'Weightless'], sound: 'pad',
    opening: 'A pod of whales glides through rose-coloured cloud, and you are floating right beside them.' },
  { art: 'earthrise', words: ['space', 'moon', 'planet', 'earth', 'stars', 'astronaut', 'galaxy', 'cosmos'], env: ['Space'],
    titles: ['Earthrise, Alone', 'The Silent Shore of the Moon', 'Orbit'], sound: 'space',
    opening: 'You stand on silver dust as the Earth rises slowly over the lunar horizon, blue and impossibly calm.' },
  { art: 'neotokyo', words: ['neon', 'cyberpunk', 'metropolis', 'lights', 'rain', 'tram', 'skyline'], env: ['City'],
    titles: ['Neon Lullaby', 'The City at 3am', 'Afterglow'], sound: 'rain',
    opening: 'Rain blurs a future city into watercolour. A silent tram carries you between towers of soft light.' },
  { art: 'island', words: ['beach', 'island', 'tropical', 'lagoon', 'palm', 'warm', 'sand'], env: ['Ocean'],
    titles: ['The Moonlit Lagoon', 'An Island of One', 'Low Tide, High Moon'], sound: 'ocean',
    opening: 'Warm water laps at white sand under a full moon. A single lamp glows at the end of a wooden jetty.' },
  { art: 'cabin', words: ['cabin', 'fire', 'fireplace', 'snowfall', 'forest', 'pine', 'blanket'], env: ['Snow', 'Forest'],
    titles: ['Snowbound', 'The Cabin at the End of the Path', 'Hearthlight'], sound: 'pad',
    opening: 'Snow falls softly over a pine forest. Inside the cabin the stove crackles and there is nowhere you need to be.' },
];

const MOOD_LINES: Record<string, string> = {
  Serene: 'Everything moves slowly here, tuned to the pace of your breathing.',
  Wondrous: 'Around every corner there is something quietly astonishing.',
  Nostalgic: 'It feels like somewhere you have been before, a long time ago.',
  Romantic: 'The light is soft and golden, the air warm and unhurried.',
  Adventurous: 'A path leads onward, inviting you to see what lies beyond.',
};

const CHAR_LINES: Record<string, string> = {
  'Nobody else': 'There is nobody else around. The whole world is yours.',
  'Someone I love': 'Someone you love walks beside you, unhurried.',
  'A gentle guide': 'A gentle guide appears when you need one, and fades when you don’t.',
  'Friendly creatures': 'Curious, gentle creatures keep you quiet company.',
};

const ATMOS_LINES: Record<string, string> = {
  'Golden hour': 'The light holds at golden hour, as if the sun forgot to set.',
  Moonlit: 'A full moon silvers every surface.',
  Aurora: 'Ribbons of aurora drift overhead.',
  'Warm rain': 'Warm rain falls, soft enough to listen to.',
  Starlight: 'The sky is crowded with more stars than you have ever seen.',
};

function words(s: string) {
  return s.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(Boolean);
}

function pickTheme(prompt: string, env: string) {
  const w = words(prompt);
  let best = THEMES[0];
  let bestScore = -1;
  THEMES.forEach((t, i) => {
    let score = t.words.reduce((acc, k) => acc + (w.includes(k) ? 2 : 0), 0);
    if (t.env.includes(env)) score += 2.5;
    score += ((hash(prompt) >> i) & 1) * 0.1; // deterministic tie-break
    if (score > bestScore) { best = t; bestScore = score; }
  });
  return best;
}

export function generateExperience(prompt: string, o: CreateOptions) {
  const clean = prompt.trim() || 'A peaceful place where I can rest';
  const theme = pickTheme(clean, o.environment);
  const h = hash(clean + o.mood + o.atmosphere);
  const title = theme.titles[h % theme.titles.length];
  const intensity: Intensity = o.adventure < 34 ? 'gentle' : o.adventure < 67 ? 'balanced' : 'vivid';
  const soundscape: SoundscapeId = o.soundscape === 'auto' ? theme.sound : o.soundscape;
  const description = [theme.opening, ATMOS_LINES[o.atmosphere], MOOD_LINES[o.mood], CHAR_LINES[o.characters]].filter(Boolean).join(' ');
  const tagline = clean.length > 90 ? clean.slice(0, 88).replace(/\s+\S*$/, '') + '…' : clean;
  return {
    id: `created-${h.toString(36)}`,
    title,
    art: ART[theme.art],
    description,
    tagline,
    intensity,
    soundscape,
    duration: 70 + (h % 5) * 10,
  };
}

// ——— Morning Replay ———
const REPLAY_THEMES: { art: ArtKey; words: string[] }[] = [
  { art: 'replay_1', words: ['door', 'doorway', 'stars', 'field', 'walking', 'light', 'portal', 'space'] },
  { art: 'replay_2', words: ['sea', 'ocean', 'house', 'home', 'waves', 'water', 'beach', 'grandmother', 'family', 'cloud'] },
  { art: 'replay_3', words: ['flying', 'fly', 'city', 'lanterns', 'lantern', 'street', 'night', 'rooftops', 'rain'] },
  { art: 'replay_4', words: ['forest', 'tree', 'trees', 'stairs', 'staircase', 'river', 'glow', 'glowing', 'climb'] },
];

export function replayFor(text: string) {
  const w = words(text);
  let best = REPLAY_THEMES[hash(text) % REPLAY_THEMES.length];
  let bestScore = 0;
  REPLAY_THEMES.forEach((t) => {
    const s = t.words.reduce((acc, k) => acc + (w.includes(k) ? 1 : 0), 0);
    if (s > bestScore) { best = t; bestScore = s; }
  });
  const nouns = w.filter((x) => x.length > 4 && !STOP.has(x));
  const key = nouns[0] ? nouns[0][0].toUpperCase() + nouns[0].slice(1) : 'Night';
  const titles = [`The ${key} Dream`, `A Night of ${key}s`, `Somewhere ${key}`, `${key}, Remembered`];
  return { art: ART[best.art], title: nouns[0] ? titles[hash(text) % 2 === 0 ? 0 : 3] : 'Untitled Dream' };
}

const STOP = new Set(['there', 'their', 'about', 'which', 'would', 'could', 'should', 'remember', 'something', 'someone', 'really', 'think', 'thought', 'where', 'after', 'before', 'being', 'every', 'everything', 'while', 'again', 'still', 'other', 'these', 'those', 'felt', 'feeling', 'completely', 'little']);
