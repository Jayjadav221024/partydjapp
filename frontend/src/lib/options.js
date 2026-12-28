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
