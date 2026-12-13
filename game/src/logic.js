import { SPOTS, FISH, RODS, BAITS, DAY_SECONDS, FIGHT_PATTERNS, clamp, phase } from './config.js';
import { random } from './random.js';
export function createGame(seed = 73) {
  return { rng: random(seed), seed, day: 1, clock: 0, elapsed: 0, mode: 'ready', spot: 0,
    rod: 0, bait: 0, ownedRods: [0], ownedBaits: [0], coins: 24, earned: 0, spent: 0,
    catches: [], power: 0, distance: 0, timer: 0, tension: 0.42, stamina: 1,
    fightTime: 0, slack: 0, run: false, fish: null, notice: 'A new day. Find your current.', noticeTime: 5,
    shop: false, help: false, paused: false, muted: false, event: '', landed: 0, losses: 0 };
}
export function say(s, message) { s.notice = message; s.noticeTime = 4; }
export function press(s) {
  if (s.help || s.shop || s.paused || s.mode === 'end') return;
  if (s.mode === 'ready' || s.mode === 'lost') { s.mode = 'charging'; s.power = 0.08; }
  else if (s.mode === 'bite') { s.mode = 'fight'; s.fightTime = 0; s.tension = 0.42; s.stamina = 1; s.slack = 0; s.event = 'hook'; }
  else if (s.mode === 'landed') { s.mode = 'ready'; s.fish = null; }
}
export function release(s) {
  if (s.mode !== 'charging') return;
  s.distance = Math.round(RODS[s.rod].range * (0.2 + s.power * 0.8));
  s.mode = 'casting'; s.timer = 0.75; s.event = 'cast';
  const spot = SPOTS[s.spot];
  let id = spot.species[Math.floor(s.rng() * spot.species.length)];
  if (phase(s) === 'DAWN' && s.spot === 1 && s.rng() < .65) id = 3;
  if (phase(s) === 'DAY' && s.spot === 0 && s.rng() < .55) id = 0;
  if (s.bait === 1 && s.spot === 2 && s.power > 0.5) id = 4;
  if (s.bait === 2 && s.spot === 1) id = 3;
  if (phase(s) === 'DUSK' && s.spot === 2) id = 2;
  const f = FISH[id];
  const weight = +(f.low + s.rng() * (f.high - f.low) * (0.7 + s.power * 0.3)).toFixed(2);
  s.fish = { id, weight, value: Math.round(weight * f.price), spot: s.spot, time: phase(s) };
}
export function land(s) {
  const record = { ...s.fish, number: s.catches.length + 1 };
  s.catches.push(record); s.coins += record.value; s.earned += record.value;
  s.mode = 'landed'; s.timer = 0; s.landed++; s.event = 'land';
  say(s, FISH[record.id].name + ' · ' + record.weight.toFixed(2) + ' kg · +' + record.value + ' coins');
}
export function lose(s, message) { s.mode = 'lost'; s.losses++; s.event = 'escape'; say(s, message); }
export function tick(s, dt, held = false) {
  s.event = ''; if (s.paused || s.help) return;
  s.elapsed += dt; s.noticeTime = Math.max(0, s.noticeTime - dt);
  if (s.mode === 'end') return;
  s.clock = Math.min(DAY_SECONDS, s.clock + dt);
  if (s.clock >= DAY_SECONDS && !['fight', 'bite', 'casting', 'waiting', 'landed'].includes(s.mode)) { s.mode = 'end'; s.shop = false; return; }
  if (s.shop) return;
  s.timer -= dt;
  if (s.mode === 'charging') s.power = clamp(s.power + dt * 0.68);
  if (s.mode === 'casting' && s.timer <= 0) { s.mode = 'waiting'; s.timer = 2 + s.rng() * 2 + (s.power < SPOTS[s.spot].range ? 2 : 0); }
  else if (s.mode === 'waiting' && s.timer <= 0) { s.mode = 'bite'; s.timer = 1.65; s.event = 'bite'; }
  else if (s.mode === 'bite' && s.timer <= 0) lose(s, 'Missed the bite. Watch for the gold rings.');
  else if (s.mode === 'fight') {
    s.fightTime += dt;
    const pattern = FIGHT_PATTERNS[s.fish.id];
    s.run = (s.fightTime % pattern.cycle) < pattern.run;
    const heft = .9 + s.fish.weight * .035;
    s.tension = clamp(s.tension + dt * (held ? (s.run ? 0.35 * pattern.pull * heft : 0.15) : (s.run ? -0.12 : -0.25)) / (0.9 + s.rod * 0.16));
    if (s.tension < 0.08) s.slack += dt; else s.slack = 0;
    const sweet = s.tension >= 0.27 && s.tension <= 0.76;
    if (held && sweet) s.stamina = Math.max(0, s.stamina - dt * (s.run ? 0.045 : 0.17) * RODS[s.rod].strength);
    else s.stamina = Math.min(1, s.stamina + dt * 0.012);
    if (s.tension >= 0.995) lose(s, 'Line snapped. Ease off when the fish runs.');
    else if (s.slack > 2.5) lose(s, 'Too much slack. Keep a little tension.');
    else if (s.stamina <= 0) land(s);
  }
}
export function switchSpot(s, id) {
  if (!['ready', 'lost', 'landed'].includes(s.mode)) { say(s, 'Finish this cast before moving shores.'); return false; }
  s.spot = id; s.mode = 'ready'; s.fish = null; s.shop = false; say(s, SPOTS[id].hint); return true;
}
export function buy(s, kind, id) {
  const isRod = kind === 'rod', list = isRod ? RODS : BAITS, owned = isRod ? s.ownedRods : s.ownedBaits;
  if (!list[id]) return false;
  if (!owned.includes(id)) {
    if (s.coins < list[id].price) { say(s, 'Need ' + (list[id].price - s.coins) + ' more coins.'); return false; }
    s.coins -= list[id].price; s.spent += list[id].price; owned.push(id); s.event = 'buy';
  }
  s[kind] = id; say(s, list[id].name + ' equipped.'); return true;
}
export function cycleBait(s) { const next = (s.ownedBaits.indexOf(s.bait) + 1) % s.ownedBaits.length; s.bait = s.ownedBaits[next]; say(s, BAITS[s.bait].name + ' · ' + BAITS[s.bait].hint); }
export function newDay(s) {
  s.day++; s.clock = 0; s.catches = []; s.earned = 0; s.spent = 0; s.mode = 'ready'; s.fish = null; s.shop = false; say(s, 'Fresh light. A new ledger.');
}
