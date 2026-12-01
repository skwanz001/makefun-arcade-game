// The things that fly: the spark, the rocks, the dust, and the sparks
// a death leaves behind. No drawing here — render.js owns every pixel —
// so the rules can be read without wading through canvas calls.
import {
  BAND_MULTIPLIER,
  BAND_RADII,
  BASE_ANGULAR_SPEED,
  CENTER_X,
  CENTER_Y,
  DIVE_SPEED,
  MAX_RADIUS,
  MIN_RADIUS,
  PLAYER_RADIUS,
  RISE_SPEED,
} from './config.js';
import { angleDelta, clamp, rangeRandom } from './random.js';

export function makePlayer() {
  return {
    angle: -Math.PI / 2, // start at the top of the orbit
    radius: BAND_RADII[3],
    trail: [], // past {x, y} points, newest last
    invuln: 0, // seconds of post-hit blinking left
    alive: true,
  };
}

// Angular speed: closer to the star, faster around it. The number is
// px of arc per second, divided by the radius to get radians.
export function playerAngularSpeed(player) {
  return BASE_ANGULAR_SPEED / player.radius;
}

export function updatePlayer(player, diving, dt) {
  const target = diving ? player.radius - DIVE_SPEED * dt : player.radius + RISE_SPEED * dt;
  player.radius = clamp(target, MIN_RADIUS, MAX_RADIUS);
  player.angle += playerAngularSpeed(player) * dt;
  if (player.invuln > 0) player.invuln -= dt;
  const x = playerX(player);
  const y = playerY(player);
  player.trail.push({ x, y });
  if (player.trail.length > 26) player.trail.shift();
}

export function playerX(player) {
  return CENTER_X + Math.cos(player.angle) * player.radius;
}

export function playerY(player) {
  return CENTER_Y + Math.sin(player.angle) * player.radius;
}

export function playerBand(player) {
  let best = 0;
  let bestDist = Infinity;
  for (let i = 0; i < BAND_RADII.length; i++) {
    const d = Math.abs(BAND_RADII[i] - player.radius);
    if (d < bestDist) {
      bestDist = d;
      best = i;
    }
  }
  return best;
}

export function makeAsteroid(rng, wave) {
  // Rocks ride their own slow orbit and drift across bands, so they cross
  // the player's path instead of sitting on it.
  const band = Math.floor(rng() * BAND_RADII.length);
  const radius = BAND_RADII[band] + rangeRandom(rng, -28, 28);
  return {
    angle: rng() * Math.PI * 2,
    radius,
    radialDrift: rangeRandom(rng, -1, 1) * (18 + wave * 4),
    angularSpeed: rangeRandom(rng, 0.12, 0.3) * (rng() < 0.5 ? 1 : -1),
    size: rangeRandom(rng, 15, 30) + Math.min(wave, 6),
    spin: rangeRandom(rng, -1.2, 1.2),
    rotation: rng() * Math.PI * 2,
    craters: Array.from({ length: 3 }, () => ({
      x: rangeRandom(rng, -0.5, 0.5),
      y: rangeRandom(rng, -0.5, 0.5),
      r: rangeRandom(rng, 0.12, 0.28),
    })),
    scoredNearMiss: false,
  };
}

export function updateAsteroid(a, dt) {
  a.angle += a.angularSpeed * dt;
  a.radius += a.radialDrift * dt;
  a.rotation += a.spin * dt;
  if (a.radius < 70 || a.radius > 430) a.radialDrift *= -1;
}

export function asteroidX(a) {
  return CENTER_X + Math.cos(a.angle) * a.radius;
}

export function asteroidY(a) {
  return CENTER_Y + Math.sin(a.angle) * a.radius;
}

export function makeStardust(rng) {
  const band = Math.floor(rng() * BAND_RADII.length);
  return {
    angle: rng() * Math.PI * 2,
    radius: BAND_RADII[band] + rangeRandom(rng, -18, 18),
    band,
    value: 10 * BAND_MULTIPLIER[band],
    pulse: rng() * Math.PI * 2,
    life: 9, // seconds before it winks out uncaught
  };
}

export function updateStardust(d, dt) {
  d.angle += 0.08 * dt; // dust drifts slowly along its band
  d.pulse += dt * 4;
  d.life -= dt;
}

export function stardustX(d) {
  return CENTER_X + Math.cos(d.angle) * d.radius;
}

export function stardustY(d) {
  return CENTER_Y + Math.sin(d.angle) * d.radius;
}

export function makeBurst(x, y, color, count, speed) {
  const parts = [];
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.3 + Math.random() * 0.7);
    parts.push({
      x, y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      life: 0.5 + Math.random() * 0.5,
      maxLife: 1,
      size: 2 + Math.random() * 3,
      color,
    });
  }
  for (const p of parts) p.maxLife = p.life;
  return parts;
}

export function updateParticles(parts, dt) {
  for (const p of parts) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.98;
    p.vy *= 0.98;
    p.life -= dt;
  }
  return parts.filter((p) => p.life > 0);
}

// Circle hit test in stage coordinates; the spark's radius is forgiving
// on purpose — a graze should feel like a graze, not a death.
export function circlesHit(x1, y1, r1, x2, y2, r2) {
  const dx = x1 - x2;
  const dy = y1 - y2;
  const reach = r1 + r2;
  return dx * dx + dy * dy < reach * reach;
}

export function playerHitRadius() {
  return PLAYER_RADIUS - 3;
}

// A near miss is a rock that swept close by without touching: the game
// pays for the nerve, and says so on screen.
export function checkNearMiss(player, asteroid) {
  if (asteroid.scoredNearMiss) return false;
  const dx = playerX(player) - asteroidX(asteroid);
  const dy = playerY(player) - asteroidY(asteroid);
  const dist = Math.hypot(dx, dy);
  const gap = dist - asteroid.size - PLAYER_RADIUS;
  if (gap > 0 && gap < 34) {
    asteroid.scoredNearMiss = true;
    return true;
  }
  return false;
}

export { angleDelta };
