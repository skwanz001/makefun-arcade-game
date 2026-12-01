// Orbit Rush tuning: one file holds every number the game balances on,
// so a wave or a score change is a one-line edit, never a hunt.
// Canvas is a fixed logical stage, letterboxed to the window.
export const STAGE_W = 1280;
export const STAGE_H = 800;
export const CENTER_X = STAGE_W / 2;
export const CENTER_Y = STAGE_H / 2 + 20;

// The star and its five orbit bands. Band 0 hugs the star (fast, rich,
// dangerous); band 4 is the calm outer dark.
export const STAR_RADIUS = 46;
export const BAND_RADII = [120, 185, 250, 315, 380];
export const BAND_MULTIPLIER = [5, 4, 3, 2, 1];
export const BAND_NAMES = ['EMBER', 'GOLD', 'GREEN', 'BLUE', 'DARK'];
export const MIN_RADIUS = 96;
export const MAX_RADIUS = 400;

// The spark (player): angular speed follows a Kepler-ish curve, so diving
// in feels fast and rising out feels like a breather.
export const BASE_ANGULAR_SPEED = 150; // px of arc per second at r = 150
export const DIVE_SPEED = 150; // px of radius per second while holding
export const RISE_SPEED = 95; // px of radius per second while released
export const PLAYER_RADIUS = 13;
export const START_LIVES = 3;
export const INVULN_SECONDS = 2.0;

// Stardust: worth 10 points times the band multiplier; a chain of quick
// pickups adds a combo bonus.
export const DUST_VALUE = 10;
export const COMBO_WINDOW = 3.0; // seconds to keep a chain alive
export const COMBO_BONUS = 5; // per combo step, added to the pickup
export const NEAR_MISS_VALUE = 25;
export const NEAR_MISS_DISTANCE = 34;

// Waves: every WAVE_SECONDS survived, or every WAVE_DUST pickups,
// the belt thickens. Difficulty is a curve, not a cliff.
export const WAVE_SECONDS = 25;
export const WAVE_DUST = 15;
export const ASTEROID_BASE_INTERVAL = 1.6; // seconds between spawns, wave 1
export const ASTEROID_MIN_INTERVAL = 0.45;
export const ASTEROID_BASE_SPEED = 55; // radial drift px/s
export const DUST_BASE_INTERVAL = 0.9;
export const DUST_MIN_INTERVAL = 0.55;

// Palette: one amber accent on near-black, cyan for the player,
// gold for stardust, slate rock with an ember rim for danger.
export const PALETTE = {
  spaceTop: '#0a0f24',
  spaceBottom: '#04050c',
  starCore: '#fff3c4',
  starMid: '#ffc93c',
  starEdge: '#ff7a1a',
  orbitLine: 'rgba(148, 163, 255, 0.16)',
  orbitHot: 'rgba(255, 201, 60, 0.30)',
  player: '#8ef6ff',
  playerCore: '#ffffff',
  trail: 'rgba(142, 246, 255, 0.55)',
  dust: '#ffd75e',
  dustCore: '#fff8d6',
  rock: '#7d7468',
  rockDark: '#4c463f',
  rockRim: '#ff8c42',
  danger: '#ff4d4d',
  text: '#f4f6ff',
  muted: '#9aa5c8',
  panel: 'rgba(8, 12, 30, 0.82)',
  panelEdge: '#2b3a6b',
};
