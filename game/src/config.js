export const TITLE = 'GILDED CURRENT';
export const SPOTS = [
  { name: 'Sunlit Pier', depth: 'SHALLOWS · 2 m', hint: 'Perch & bluegill · short casts', species: [0, 0, 1, 3], range: 0.25 },
  { name: 'Willow Reeds', depth: 'REED EDGE · 3 m', hint: 'Bass patrol the lilies at dawn', species: [3, 1, 3, 2], range: 0.48 },
  { name: 'Granite Reach', depth: 'DROP-OFF · 8 m', hint: 'Trout out deep · catfish at dusk', species: [4, 4, 2, 0], range: 0.7 },
];
export const FISH = [
  { name: 'Golden perch', short: 'PERCH', low: 0.7, high: 2.8, price: 15, color: '#e6ba50' },
  { name: 'Copper bluegill', short: 'BLUEGILL', low: 0.4, high: 1.5, price: 18, color: '#d4a766' },
  { name: 'River catfish', short: 'CATFISH', low: 1.8, high: 5.8, price: 13, color: '#92b4ad' },
  { name: 'Largemouth bass', short: 'BASS', low: 1.2, high: 4.6, price: 18, color: '#9cb66a' },
  { name: 'Rainbow trout', short: 'TROUT', low: 1.0, high: 3.9, price: 21, color: '#c2cbb7' },
];
export const RODS = [
  { name: 'Willow cane', price: 0, range: 24, strength: 1 },
  { name: 'River graphite', price: 80, range: 38, strength: 1.27 },
  { name: 'Golden glass', price: 180, range: 52, strength: 1.56 },
];
export const BAITS = [
  { name: 'Garden worm', price: 0, hint: 'Perch · bluegill' },
  { name: 'Copper spinner', price: 28, hint: 'Trout · long casts' },
  { name: 'Silver minnow', price: 45, hint: 'Bass · catfish' },
];
export const DAY_SECONDS = 240;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export function phase(s) { return s.clock < 72 ? 'DAWN' : s.clock < 165 ? 'DAY' : 'DUSK'; }
export function timeLabel(s) {
  const min = Math.floor(360 + s.clock / DAY_SECONDS * 840);
  return String(Math.floor(min / 60)).padStart(2, '0') + ':' + String(min % 60).padStart(2, '0');
}
