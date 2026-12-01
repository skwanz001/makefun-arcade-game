// Orbit Rush's state machine: title -> playing -> gameover, plus pause.
// It owns score, lives, combo and collisions; render.js owns pixels,
// waves.js owns difficulty, entities.js owns the things that fly.
import {
  COMBO_BONUS,
  COMBO_WINDOW,
  INVULN_SECONDS,
  NEAR_MISS_VALUE,
  PALETTE,
  START_LIVES,
} from './config.js';
import { SoundEngine } from './audio.js';
import {
  asteroidX,
  asteroidY,
  checkNearMiss,
  circlesHit,
  makeBurst,
  makePlayer,
  playerHitRadius,
  playerX,
  playerY,
  stardustX,
  stardustY,
  updateAsteroid,
  updateParticles,
  updatePlayer,
  updateStardust,
} from './entities.js';
import { WaveDirector } from './waves.js';
import { mulberry32 } from './random.js';

export class Game {
  constructor(seed = 20261201) {
    this.rng = mulberry32(seed);
    this.sound = new SoundEngine();
    this.state = 'title'; // title | playing | paused | gameover
    this.player = makePlayer();
    this.asteroids = [];
    this.dust = [];
    this.particles = [];
    this.popups = [];
    this.director = new WaveDirector(this.rng);
    this.score = 0;
    this.lives = START_LIVES;
    this.wave = 1;
    this.combo = 0;
    this.comboTimer = 0;
    this.bestCombo = 0;
    this.dustCaught = 0;
    this.best = 0;
    this.time = 0;
    this.shake = 0;
    this.deathCause = '';
  }

  get playing() {
    return this.state === 'playing';
  }

  startRun() {
    this.player = makePlayer();
    this.asteroids = [];
    this.dust = [];
    this.particles = [];
    this.popups = [];
    this.director.reset();
    this.score = 0;
    this.lives = START_LIVES;
    this.wave = 1;
    this.combo = 0;
    this.comboTimer = 0;
    this.bestCombo = 0;
    this.dustCaught = 0;
    this.shake = 0;
    this.state = 'playing';
  }

  togglePause() {
    if (this.state === 'playing') this.state = 'paused';
    else if (this.state === 'paused') this.state = 'playing';
  }

  addPopup(x, y, text, color) {
    this.popups.push({ x, y, text, color, life: 1.1, maxLife: 1.1 });
  }

  collectDust(d, index) {
    const px = playerX(this.player);
    const py = playerY(this.player);
    this.combo = this.comboTimer > 0 ? this.combo + 1 : 1;
    this.comboTimer = COMBO_WINDOW;
    if (this.combo > this.bestCombo) this.bestCombo = this.combo;
    const gained = d.value + (this.combo - 1) * COMBO_BONUS;
    this.score += gained;
    this.dustCaught += 1;
    this.director.noteDustCollected();
    this.sound.pickup(this.combo);
    this.addPopup(px, py - 26, `+${gained}`, this.combo > 2 ? PALETTE.dust : PALETTE.text);
    this.particles.push(...makeBurst(px, py, PALETTE.dust, 10, 130));
    this.dust.splice(index, 1);
  }

  hitAsteroid(a) {
    const px = playerX(this.player);
    const py = playerY(this.player);
    this.lives -= 1;
    this.combo = 0;
    this.comboTimer = 0;
    this.player.invuln = INVULN_SECONDS;
    this.shake = 0.45;
    this.deathCause = 'ROCK IMPACT';
    this.sound.hit();
    this.particles.push(...makeBurst(px, py, PALETTE.player, 26, 260));
    this.particles.push(...makeBurst(px, py, PALETTE.rockRim, 14, 180));
    // The rock that hit is spent too — a death always has a visible cause,
    // and the field clears for the relaunch.
    const i = this.asteroids.indexOf(a);
    if (i >= 0) this.asteroids.splice(i, 1);
    if (this.lives <= 0) this.endRun();
  }

  endRun() {
    this.state = 'gameover';
    if (this.score > this.best) this.best = this.score;
    this.sound.gameOver();
  }

  update(dt, diving) {
    this.time += dt;
    if (this.shake > 0) this.shake -= dt;
    this.particles = updateParticles(this.particles, dt);
    for (const p of this.popups) p.life -= dt;
    this.popups = this.popups.filter((p) => p.life > 0);
    if (this.state !== 'playing') return;

    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }
    updatePlayer(this.player, diving, dt);
    this.director.update(dt, this.asteroids, this.dust, (wave) => {
      this.wave = wave;
      this.sound.waveUp();
    });

    const px = playerX(this.player);
    const py = playerY(this.player);

    for (let i = this.asteroids.length - 1; i >= 0; i--) {
      const a = this.asteroids[i];
      updateAsteroid(a, dt);
      if (a.radius < 60 || a.radius > 440) {
        this.asteroids.splice(i, 1);
        continue;
      }
      // Real hit test, using the asteroid's live position.
      const ax = asteroidX(a);
      const ay = asteroidY(a);
      if (this.player.invuln <= 0 && circlesHit(px, py, playerHitRadius(), ax, ay, a.size * 0.86)) {
        this.hitAsteroid(a);
        if (this.state !== 'playing') return;
        continue;
      }
      if (checkNearMiss(this.player, a)) {
        this.score += NEAR_MISS_VALUE;
        this.sound.nearMiss();
        this.addPopup(px, py - 26, `CLOSE! +${NEAR_MISS_VALUE}`, PALETTE.danger);
      }
    }

    for (let i = this.dust.length - 1; i >= 0; i--) {
      const d = this.dust[i];
      updateStardust(d, dt);
      if (d.life <= 0) {
        this.dust.splice(i, 1);
        continue;
      }
      const dx = stardustX(d);
      const dy = stardustY(d);
      if (circlesHit(px, py, playerHitRadius() + 8, dx, dy, 12)) {
        this.collectDust(d, i);
      }
    }
  }

  // A one-line summary for the screen-reader status element and for tests.
  statusLine() {
    return `Orbit Rush ${this.state} score ${this.score} lives ${this.lives} wave ${this.wave} dust ${this.dustCaught} combo ${this.combo}`;
  }
}
