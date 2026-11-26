import { ART, type ArtKey } from './art';

export type Kind = 'film' | 'series' | 'original' | 'destination' | 'live' | 'learn' | 'created';
export type Intensity = 'gentle' | 'balanced' | 'vivid';
export type SoundscapeId = 'rain' | 'ocean' | 'forest' | 'space' | 'pad';

export interface Experience {
  id: string;
  title: string;
  franchise?: string;
  kind: Kind;
  category: string;
  art: string;
  tagline: string;
  description: string;
  duration: number; // minutes of guided experience before rest mode
  intensity: Intensity;
  soundscape: SoundscapeId;
  tags: string[];
  illustrative?: boolean;
  trailer: string[];
  focus?: string; // object-position for hero crops
  /** Supplied key art with the title baked in. When present, our own title text is not overlaid on it. */
  keyArt?: { wide?: string; poster?: string; heroMobile?: string; widePos?: string };
}

export const SOUNDSCAPES: Record<SoundscapeId, { name: string; blurb: string }> = {
  rain: { name: 'Warm rain', blurb: 'Soft rainfall on leaves and glass' },
  ocean: { name: 'Ocean swell', blurb: 'Slow tides breathing with you' },
  forest: { name: 'Night forest', blurb: 'Wind in high canopies, distant life' },
  space: { name: 'Deep space', blurb: 'A low, vast harmonic drone' },
  pad: { name: 'Dream pad', blurb: 'Warm evolving chords, almost still' },
};

export const INTENSITY_LABEL: Record<Intensity, string> = {
  gentle: 'Gentle',
  balanced: 'Balanced',
  vivid: 'Vivid',
};

const a = (k: ArtKey) => ART[k];

export const EXPERIENCES: Experience[] = [
  // ——— Illustrative future licensing concepts ———
  {
    id: 'pandora', title: 'A Night on Pandora', franchise: 'Avatar', kind: 'film', category: 'Blockbuster world',
    art: '/art/pandora_clean.webp', keyArt: { wide: '/art/key_avatar_wide.webp', widePos: '14% 50%' }, tagline: 'Drift through a forest that glows when you breathe.',
    description: 'Wander a bioluminescent rainforest where every footstep lights the moss beneath you. Floating seeds drift like slow snow, rivers hum, and the canopy pulses gently with the rhythm of your own breathing.',
    duration: 95, intensity: 'balanced', soundscape: 'forest', tags: ['Fantasy', 'Nature', 'Wonder'], illustrative: true,
    trailer: ['The forest is listening.', 'Every breath, a new light.', 'Tonight, you belong here.'],
  },
  {
    id: 'hogwarts', title: 'An Evening at Hogwarts', franchise: 'Harry Potter', kind: 'film', category: 'Blockbuster world',
    art: a('hogwarts'), tagline: 'Candlelight, snowfall and a castle that remembers you.',
    description: 'Arrive by lantern-lit boat across a black lake, climb the winding staircases and settle by a common-room fire as snow gathers on the tall windows. A quiet, cosy night inside a castle full of wonder.',
    duration: 90, intensity: 'gentle', soundscape: 'pad', tags: ['Fantasy', 'Cosy', 'Magic'], illustrative: true,
    trailer: ['The lake is still.', 'The castle lights are waiting.', 'Welcome back.'],
  },
  {
    id: 'interstellar', title: 'Beyond the Stars', franchise: 'Interstellar', kind: 'film', category: 'Blockbuster world',
    art: a('interstellar'), tagline: 'Float past a ringed giant in perfect silence.',
    description: 'Drift alone through deep space as a colossal ringed planet fills the window. Time slows. Distances grow vast and calm. A meditation on scale, set to the low hum of the cosmos.',
    duration: 110, intensity: 'balanced', soundscape: 'space', tags: ['Sci-fi', 'Space', 'Awe'], illustrative: true,
    trailer: ['Out here, time moves differently.', 'Let go of the ground.', 'Beyond the stars.'],
  },
  {
    id: 'jurassic', title: 'The Lost Island', franchise: 'Jurassic Park', kind: 'film', category: 'Blockbuster world',
    art: a('jurassic'), tagline: 'Dawn over a primeval island. Something ancient stirs.',
    description: 'Glide over waterfalls and giant ferns on an island untouched for sixty million years. Gentle giants graze in the mist below. Adventure tuned for wonder, never fear.',
    duration: 85, intensity: 'vivid', soundscape: 'forest', tags: ['Adventure', 'Nature'], illustrative: true,
    trailer: ['Life finds a way.', 'Into the mist.', 'The lost island awaits.'],
  },
  {
    id: 'dune', title: 'Sands of Arrakis', franchise: 'Dune', kind: 'film', category: 'Blockbuster world',
    art: a('dune'), tagline: 'Endless dunes beneath two moons.',
    description: 'Walk the crest of monumental dunes as twin moons rise over a violet desert. Wind sculpts the sand around you in slow, hypnotic waves.',
    duration: 100, intensity: 'balanced', soundscape: 'space', tags: ['Sci-fi', 'Desert', 'Epic'], illustrative: true,
    trailer: ['The desert breathes at night.', 'Two moons rising.', 'Walk without rhythm.'],
  },
  {
    id: 'middleearth', title: 'A Night in Rivendell', franchise: 'The Lord of the Rings', kind: 'series', category: 'Blockbuster world',
    art: '/art/middleearth_clean.webp', keyArt: { wide: '/art/key_lotr_wide.webp', poster: '/art/key_lotr_poster.webp', heroMobile: '/art/key_lotr_poster_rivendell.webp', widePos: '12% 50%' },
    tagline: 'Autumn in the Last Homely House, where every waterfall sings you to sleep.',
    description: 'Rest in the elven valley as golden light fades over the waterfalls. A multi-night journey through Middle-earth that picks up wherever your last night ended.',
    duration: 120, intensity: 'balanced', soundscape: 'forest', tags: ['Fantasy', 'Series', 'Epic'], illustrative: true,
    trailer: ['Not all who wander are lost.', 'Night one of seven.', 'The road goes ever on.'],
  },
  {
    id: 'starwars', title: 'A Night on Tatooine', franchise: 'Star Wars', kind: 'series', category: 'Blockbuster world',
    art: '/art/starwars_clean.webp', keyArt: { wide: '/art/key_starwars_wide.webp', widePos: '14% 50%' },
    tagline: 'Watch the twin suns set over a quiet desert, then drift off beneath its stars.',
    description: 'Sit on a warm ridge as two suns sink into the dunes and the desert cools to silence. A gentle space odyssey that continues across eight nights.',
    duration: 105, intensity: 'vivid', soundscape: 'space', tags: ['Sci-fi', 'Series', 'Space'], illustrative: true,
    trailer: ['A long time ago...', 'The stars are calling.', 'Your journey begins tonight.'],
  },

  // ——— EIGHT Originals ———
  {
    id: 'city-above-clouds', title: 'The City Above the Clouds', kind: 'original', category: 'EIGHT Original',
    art: a('cityclouds'), tagline: 'Hanging gardens. Warm rain. No one else around.',
    description: 'A serene city floats above an endless sea of cloud. Walk through terraced gardens in warm summer rain, past quiet white towers glowing gold in the last of the light.',
    duration: 90, intensity: 'gentle', soundscape: 'rain', tags: ['Original', 'Peaceful', 'Futuristic'],
    trailer: ['Above everything.', 'The rain is warm here.', 'An EIGHT Original.'],
  },
  {
    id: 'last-lighthouse', title: 'The Last Lighthouse', kind: 'original', category: 'EIGHT Original',
    art: a('lighthouse'), tagline: 'Keep the light burning on the edge of the world.',
    description: 'You are the keeper of the last lighthouse. The storm outside is beautiful and harmless; inside, the lamp turns slowly and the kettle is warm.',
    duration: 80, intensity: 'balanced', soundscape: 'ocean', tags: ['Original', 'Mystery', 'Sea'],
    trailer: ['The sea is restless.', 'The light must turn.', 'An EIGHT Original.'],
  },
  {
    id: 'infinite-ocean', title: 'The Infinite Ocean', kind: 'original', category: 'EIGHT Original',
    art: a('ocean'), tagline: 'Breathe underwater. Swim with giants.',
    description: 'Sink gently into a boundless blue. A humpback circles slowly beside you as moonlight falls in long ribbons through the water.',
    duration: 95, intensity: 'gentle', soundscape: 'ocean', tags: ['Original', 'Ocean', 'Peaceful'],
    trailer: ['Deeper.', 'Slower.', 'An EIGHT Original.'],
  },
  {
    id: 'forgotten-kingdom', title: 'The Forgotten Kingdom', kind: 'original', category: 'EIGHT Original',
    art: a('kingdom'), tagline: 'A kingdom asleep for a thousand years.',
    description: 'Explore the overgrown halls of a castle hidden in a mountain valley. Moonlight finds the throne room; ivy hides old stories waiting to be found.',
    duration: 100, intensity: 'vivid', soundscape: 'forest', tags: ['Original', 'Adventure', 'Series'],
    trailer: ['Some places wait for you.', 'The gates are open.', 'An EIGHT Original.'],
  },
  {
    id: 'midnight-kyoto', title: 'Midnight in Kyoto', kind: 'original', category: 'EIGHT Original',
    art: a('kyoto'), tagline: 'Lanterns, soft rain and an empty street.',
    description: 'Wander the quiet lanes of Gion after midnight. Paper lanterns glow, rain taps on wooden eaves, and a temple bell rings once in the distance.',
    duration: 75, intensity: 'gentle', soundscape: 'rain', tags: ['Original', 'Travel', 'Calm'],
    trailer: ['The city sleeps.', 'You do not have to.', 'An EIGHT Original.'],
  },
  {
    id: 'library-of-dreams', title: 'The Library of Dreams', kind: 'original', category: 'EIGHT Original',
    art: a('library'), tagline: 'Every book is a world. Choose one.',
    description: 'An infinite library spirals beneath a starry dome. Pull any book from the shelf and its story unfolds softly around you.',
    duration: 110, intensity: 'balanced', soundscape: 'pad', tags: ['Original', 'Fantasy', 'Series'],
    trailer: ['Every story ever told.', 'One for tonight.', 'An EIGHT Original.'],
  },
  {
    id: 'cloud-whales', title: 'Whales of the Upper Sky', kind: 'original', category: 'EIGHT Original',
    art: a('cloudwhales'), tagline: 'Drift with gentle giants through twilight clouds.',
    description: 'A pod of whales swims slowly through rose-coloured clouds. You float among them, weightless, as the sky turns to violet.',
    duration: 80, intensity: 'gentle', soundscape: 'pad', tags: ['Original', 'Surreal', 'Peaceful'],
    trailer: ['Higher than birds.', 'Slower than time.', 'An EIGHT Original.'],
  },
  {
    id: 'neo-city', title: 'Neon Rain', kind: 'original', category: 'EIGHT Original',
    art: a('neotokyo'), tagline: 'A future city, softened by rain.',
    description: 'Ride a silent tram through a city of the future at night. Rain blurs the lights into watercolour as the towers hum quietly above.',
    duration: 85, intensity: 'balanced', soundscape: 'rain', tags: ['Original', 'Futuristic', 'City'],
    trailer: ['Tomorrow, tonight.', 'Let the city carry you.', 'An EIGHT Original.'],
  },

  // ——— Destinations ———
  { id: 'aurora-fjord', title: 'Aurora over the Fjord', kind: 'destination', category: 'Destination', art: a('aurora'), tagline: 'Northern Norway, 2am.', description: 'Lie back on a quiet shore as the aurora ripples across a mirror-still fjord.', duration: 80, intensity: 'gentle', soundscape: 'space', tags: ['Travel', 'Nature'], trailer: ['Seventy degrees north.', 'The sky is moving.'] },
  { id: 'moon-lagoon', title: 'Moonlit Lagoon', kind: 'destination', category: 'Destination', art: a('island'), tagline: 'Maldives, under a full moon.', description: 'Warm water, soft sand and a lagoon that glows faintly beneath a full moon.', duration: 75, intensity: 'gentle', soundscape: 'ocean', tags: ['Travel', 'Island'], trailer: ['Warm water.', 'No tomorrow.'] },
  { id: 'paris-rain', title: 'Paris After Rain', kind: 'destination', category: 'Destination', art: a('paris'), tagline: 'Le Marais, midnight.', description: 'Stroll wet cobbles past glowing cafés and quiet balconies in the gentlest corner of Paris.', duration: 70, intensity: 'gentle', soundscape: 'rain', tags: ['Travel', 'City'], trailer: ['The cafés are closing.', 'The city is yours.'] },
  { id: 'venice-blue', title: 'Venice at Blue Hour', kind: 'destination', category: 'Destination', art: a('venice'), tagline: 'A gondola, a lamp, the water.', description: 'Glide through hushed canals as the last light fades over centuries-old palazzi.', duration: 70, intensity: 'gentle', soundscape: 'ocean', tags: ['Travel', 'City'], trailer: ['The water is still.', 'Glide.'] },
  { id: 'amalfi-dusk', title: 'Amalfi at Dusk', kind: 'destination', category: 'Destination', art: a('amalfi'), tagline: 'Lemon trees and a warm sea.', description: 'Watch the cliffside lights come on one by one above a calm Mediterranean evening.', duration: 70, intensity: 'gentle', soundscape: 'ocean', tags: ['Travel', 'Coast'], trailer: ['Golden hour, extended.'] },
  { id: 'earthrise', title: 'Earthrise', kind: 'destination', category: 'Destination', art: a('earthrise'), tagline: 'Watch home rise over the Moon.', description: 'Stand on the silent lunar surface as Earth climbs slowly over the horizon.', duration: 90, intensity: 'balanced', soundscape: 'space', tags: ['Space', 'Awe'], trailer: ['384,400 km from home.', 'There it is.'] },
  { id: 'snow-cabin', title: 'The Snow Cabin', kind: 'destination', category: 'Destination', art: a('cabin'), tagline: 'A fire, a blanket, falling snow.', description: 'A cosy cabin deep in a snowy pine forest. The stove crackles, the snow falls, and nothing needs doing.', duration: 75, intensity: 'gentle', soundscape: 'pad', tags: ['Cosy', 'Nature'], trailer: ['Snowed in.', 'Perfectly.'] },
  { id: 'zen-garden', title: 'Moon Garden', kind: 'destination', category: 'Destination', art: a('zen'), tagline: 'Kyoto temple garden after dark.', description: 'Sit beside a still pond as stone lanterns glow and maple leaves drift onto the water.', duration: 60, intensity: 'gentle', soundscape: 'forest', tags: ['Calm', 'Travel'], trailer: ['Still water.', 'Still mind.'] },
  { id: 'ice-cave', title: 'Inside the Glacier', kind: 'destination', category: 'Destination', art: a('icecave'), tagline: 'Iceland, beneath the ice.', description: 'Walk through a cathedral of translucent blue ice as light filters softly from above.', duration: 70, intensity: 'balanced', soundscape: 'space', tags: ['Nature', 'Awe'], trailer: ['Ten thousand years of ice.'] },
  { id: 'savanna', title: 'Savanna Twilight', kind: 'destination', category: 'Destination', art: a('safari'), tagline: 'Elephants under an emerging sky.', description: 'The savanna cools as elephants pass slowly beneath an immense, star-filled sky.', duration: 80, intensity: 'gentle', soundscape: 'forest', tags: ['Nature', 'Travel'], trailer: ['The plains go quiet.'] },
];

export interface LiveEvent {
  id: string;
  title: string;
  competition: string;
  art: string;
  venue: string;
  offsetMinutes: number; // relative to now — negative = in progress
  status: 'live' | 'upcoming';
  description: string;
  sport: string;
}

export const LIVE_EVENTS: LiveEvent[] = [
  { id: 'ucl', title: 'Champions League Final', competition: 'UEFA Champions League', art: a('football'), venue: 'Illustrative fixture', offsetMinutes: -38, status: 'live', sport: 'Football', description: 'Fall asleep to the atmosphere of a European night. A gentle summary of the result could be prepared for the morning.' },
  { id: 'f1', title: 'Under the Lights', competition: 'Formula 1', art: a('f1'), venue: 'Street circuit · illustrative', offsetMinutes: 95, status: 'upcoming', sport: 'Motorsport', description: 'Lights out while you sleep. Wake to a calm, spoiler-safe replay summary on your terms.' },
  { id: 'wimbledon', title: 'Centre Court', competition: 'Wimbledon', art: a('tennis'), venue: 'Illustrative fixture', offsetMinutes: 60 * 13 + 20, status: 'upcoming', sport: 'Tennis', description: 'The rhythm of a rally, translated into something closer to a lullaby.' },
  { id: 'nba', title: 'NBA Finals · Game 7', competition: 'NBA Finals', art: a('basketball'), venue: 'Illustrative fixture', offsetMinutes: 60 * 26 + 5, status: 'upcoming', sport: 'Basketball', description: 'Tip-off is in the middle of your night. Sleep through it and wake to the story.' },
  { id: 'worldcup', title: 'World Cup Opening Night', competition: 'FIFA World Cup', art: a('worldcup'), venue: 'Illustrative fixture', offsetMinutes: 60 * 50 + 40, status: 'upcoming', sport: 'Football', description: 'The opening ceremony and first match, held gently in the background of your sleep.' },
  { id: 'gala', title: 'Museum Late', competition: 'Cultural events', art: a('art'), venue: 'Illustrative event', offsetMinutes: 60 * 74, status: 'upcoming', sport: 'Culture', description: 'An after-hours opening night among the masters, translated into a hushed walk through moonlit galleries.' },
  { id: 'concert', title: 'Live from the Arena', competition: 'Live concerts', art: a('concert'), venue: 'Illustrative event', offsetMinutes: -12, status: 'live', sport: 'Music', description: 'The final encore, softened into a slow ambient rendering to carry you into sleep.' },
];

export interface LearnCard { prompt: string; answer: string; options: string[] }
export interface Subject {
  id: string;
  name: string;
  native?: string;
  art: string;
  kind: 'language' | 'knowledge';
  headline: string;
  level: string;
  unit: string;
  cards: LearnCard[];
}

const opts = (answer: string, ...others: string[]) => [answer, ...others];

export const SUBJECTS: Subject[] = [
  { id: 'spanish', name: 'Spanish', headline: 'Learn Spanish in Barcelona', native: 'Español', art: a('spain'), kind: 'language', level: 'A2', unit: 'An Evening in Barcelona', cards: [
    { prompt: 'la luna', answer: 'the moon', options: opts('the moon', 'the night', 'the star', 'the sun') },
    { prompt: 'soñar', answer: 'to dream', options: opts('to dream', 'to sleep', 'to sing', 'to wake') },
    { prompt: 'la estrella', answer: 'the star', options: opts('the star', 'the street', 'the sea', 'the sky') },
    { prompt: 'tranquilo', answer: 'calm', options: opts('calm', 'tired', 'happy', 'quiet street') },
    { prompt: 'buenas noches', answer: 'good night', options: opts('good night', 'good morning', 'see you soon', 'thank you') },
  ] },
  { id: 'french', name: 'French', headline: 'Practise French in Paris', native: 'Français', art: a('france'), kind: 'language', level: 'A1', unit: 'Paris at Dawn', cards: [
    { prompt: 'le rêve', answer: 'the dream', options: opts('the dream', 'the river', 'the king', 'the rain') },
    { prompt: 'doucement', answer: 'gently', options: opts('gently', 'quickly', 'sweetly', 'loudly') },
    { prompt: 'le ciel', answer: 'the sky', options: opts('the sky', 'the key', 'the sea', 'the cellar') },
    { prompt: 'la nuit', answer: 'the night', options: opts('the night', 'the cloud', 'the nose', 'the news') },
    { prompt: 'dormir', answer: 'to sleep', options: opts('to sleep', 'to dream', 'to door', 'to rest') },
  ] },
  { id: 'italian', name: 'Italian', headline: 'Speak Italian in Florence', native: 'Italiano', art: a('italy'), kind: 'language', level: 'A1', unit: 'Florence at Sunset', cards: [
    { prompt: 'il tramonto', answer: 'the sunset', options: opts('the sunset', 'the tram', 'the tower', 'the sunrise') },
    { prompt: 'la stella', answer: 'the star', options: opts('the star', 'the street', 'the stairs', 'the stable') },
    { prompt: 'piano', answer: 'softly', options: opts('softly', 'piano', 'loudly', 'quickly') },
    { prompt: 'sognare', answer: 'to dream', options: opts('to dream', 'to sing', 'to know', 'to sleep') },
    { prompt: 'il mare', answer: 'the sea', options: opts('the sea', 'the mayor', 'the market', 'the mountain') },
  ] },
  { id: 'japanese', name: 'Japanese', headline: 'Japanese Beneath Mount Fuji', native: '日本語', art: a('japan'), kind: 'language', level: 'Beginner', unit: 'Spring by Mount Fuji', cards: [
    { prompt: '夢 (yume)', answer: 'dream', options: opts('dream', 'snow', 'mountain', 'night') },
    { prompt: '月 (tsuki)', answer: 'moon', options: opts('moon', 'tree', 'month', 'sun') },
    { prompt: '桜 (sakura)', answer: 'cherry blossom', options: opts('cherry blossom', 'river', 'temple', 'lantern') },
    { prompt: '静か (shizuka)', answer: 'quiet', options: opts('quiet', 'cold', 'fast', 'warm') },
    { prompt: 'おやすみ (oyasumi)', answer: 'good night', options: opts('good night', 'thank you', 'welcome', 'goodbye') },
  ] },
  { id: 'history', name: 'History', headline: 'Discover Ancient Rome', art: a('history'), kind: 'knowledge', level: 'Unit 3', unit: 'Ancient Rome by Night', cards: [
    { prompt: 'Traditional founding year of Rome', answer: '753 BC', options: opts('753 BC', '44 BC', '410 AD', '1066 AD') },
    { prompt: 'First emperor of Rome', answer: 'Augustus', options: opts('Augustus', 'Julius Caesar', 'Nero', 'Hadrian') },
    { prompt: 'Rome’s central public square', answer: 'The Forum', options: opts('The Forum', 'The Senate', 'The Colosseum', 'The Pantheon') },
    { prompt: 'Roman god of the sea', answer: 'Neptune', options: opts('Neptune', 'Mars', 'Mercury', 'Jupiter') },
  ] },
  { id: 'science', name: 'Science', headline: 'Inside the Living Cell', art: a('science'), kind: 'knowledge', level: 'Unit 2', unit: 'The Living Cell', cards: [
    { prompt: 'Powerhouse of the cell', answer: 'Mitochondria', options: opts('Mitochondria', 'Nucleus', 'Ribosome', 'Golgi body') },
    { prompt: 'Shape of a DNA molecule', answer: 'Double helix', options: opts('Double helix', 'Single strand', 'Triple ring', 'Sphere') },
    { prompt: 'Sleep stage most linked to vivid dreams', answer: 'REM sleep', options: opts('REM sleep', 'Stage N1', 'Stage N2', 'Wakefulness') },
    { prompt: 'Hormone that rises in darkness', answer: 'Melatonin', options: opts('Melatonin', 'Adrenaline', 'Insulin', 'Cortisol') },
  ] },
  { id: 'astronomy', name: 'Astronomy', headline: 'Explore the Solar System', art: a('astronomy'), kind: 'knowledge', level: 'Unit 1', unit: 'The Solar System', cards: [
    { prompt: 'Our galaxy', answer: 'The Milky Way', options: opts('The Milky Way', 'Andromeda', 'Triangulum', 'Sombrero') },
    { prompt: 'Closest star to the Sun', answer: 'Proxima Centauri', options: opts('Proxima Centauri', 'Sirius', 'Betelgeuse', 'Vega') },
    { prompt: 'Largest planet', answer: 'Jupiter', options: opts('Jupiter', 'Saturn', 'Neptune', 'Earth') },
    { prompt: 'Light from the Sun reaches Earth in about', answer: '8 minutes', options: opts('8 minutes', '8 seconds', '8 hours', '8 days') },
  ] },
  { id: 'art', name: 'Art', headline: 'Masters of Light', art: a('art'), kind: 'knowledge', level: 'Unit 1', unit: 'Masters of Light', cards: [
    { prompt: 'Painted The Starry Night', answer: 'Vincent van Gogh', options: opts('Vincent van Gogh', 'Claude Monet', 'Rembrandt', 'Turner') },
    { prompt: 'Movement associated with Monet', answer: 'Impressionism', options: opts('Impressionism', 'Cubism', 'Baroque', 'Surrealism') },
    { prompt: 'Painted the Mona Lisa', answer: 'Leonardo da Vinci', options: opts('Leonardo da Vinci', 'Raphael', 'Michelangelo', 'Botticelli') },
    { prompt: 'Rembrandt’s celebrated night scene', answer: 'The Night Watch', options: opts('The Night Watch', 'The Kiss', 'Water Lilies', 'Guernica') },
  ] },
];

export function learnExperience(s: Subject): Experience {
  return {
    id: `learn-${s.id}`, title: s.headline, kind: 'learn', category: 'EIGHT Learn · overnight reinforcement',
    art: s.art, tagline: 'Reinforce what you practised today.',
    description: `A quiet replay of the ${s.cards.length} items you practised this evening, designed around the concept of targeted memory reactivation. This session reinforces material you have already studied while awake. It does not attempt to teach new material during sleep.`,
    duration: 45, intensity: 'gentle', soundscape: 'pad', tags: ['Learn', s.name], trailer: ['Practise awake.', 'Reinforce overnight.', 'Recall in the morning.'],
  };
}

export function liveExperience(e: LiveEvent): Experience {
  return {
    id: `live-${e.id}`, title: e.title, kind: 'live', category: `EIGHT Live · ${e.competition}`,
    art: e.art, tagline: e.description,
    description: `${e.description} In this concept, the atmosphere of the event sets the tone of your soundscape as you fall asleep. Translating live event data into adaptive cues during sleep is a future research direction, not an existing capability.`,
    duration: 60, intensity: 'balanced', soundscape: 'pad', tags: ['Live', e.sport], trailer: ['Live tonight.', e.competition + '.'],
  };
}

export const FEATURED_ID = 'pandora';
