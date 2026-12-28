export const MOODS = [
  { id: 'bangers', name: 'All bangers', hint: 'Loud from the first song' },
  { id: 'warmup', name: 'Warm-up', hint: 'Guests arriving, energy climbing' },
  { id: 'peak', name: 'Peak time', hint: 'The floor is full' },
  { id: 'winddown', name: 'Last songs', hint: 'Bring everyone down gently' },
];

export const CROWDS = [
  { id: 'small', name: 'Under 10', hint: 'Easy to talk over' },
  { id: 'medium', name: '10–25', hint: 'A real house party' },
  { id: 'large', name: '25+', hint: 'Full dance floor' },
];

export const FUNCTIONS = [
  { id: 'haldi', name: 'Haldi', hint: 'Bright, happy, building up' },
  { id: 'mehndi', name: 'Mehndi', hint: 'Soft and sweet' },
  { id: 'sangeet', name: 'Sangeet', hint: 'Everyone performs' },
  { id: 'baraat', name: 'Baraat', hint: 'Maximum energy' },
  { id: 'reception', name: 'Reception', hint: 'Elegant and romantic' },
];

export const ENERGY_TIERS = [
  { id: 'all', name: 'All energy', min: 1, max: 10 },
  { id: 'warmup', name: 'Warming up', min: 1, max: 5 },
  { id: 'peak', name: 'Peak', min: 6, max: 8 },
  { id: 'bangers', name: 'Only bangers', min: 9, max: 10 },
];

const nameOf = (list, id) => list.find((x) => x.id === id)?.name;

export function describe(a) {
  if (a.title) return a.title;
  const vibe = a.function
    ? [nameOf(FUNCTIONS, a.function)]
    : [nameOf(MOODS, a.mood), nameOf(CROWDS, a.crowd)];
  return [...a.languages, ...vibe].filter(Boolean).join(' · ');
}

export const clock = (s) => {
  const n = Math.max(0, Math.floor(s || 0));
  return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
};

export const formatMinutes = (seconds) => {
  const mins = Math.max(1, Math.round((seconds || 0) / 60));
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
};

export const energyTier = (value) => {
  if (value >= 9) return 'Only bangers';
  if (value >= 6) return 'Peak';
  return 'Warming up';
};

export function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
