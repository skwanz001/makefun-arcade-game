// The wave director: how thick the belt gets, and when the next wave
// is declared. It owns spawn timers and difficulty, nothing visual.
import {
  ASTEROID_BASE_INTERVAL,
  ASTEROID_MIN_INTERVAL,
  DUST_BASE_INTERVAL,
  DUST_MIN_INTERVAL,
  WAVE_DUST,
  WAVE_SECONDS,
} from './config.js';
import { makeAsteroid, makeStardust } from './entities.js';

export class WaveDirector {
  constructor(rng) {
    this.rng = rng;
    this.wave = 1;
    this.elapsed = 0;
    this.dustSinceWave = 0;
    this.asteroidTimer = 1.2; // first rock arrives a beat after launch
    this.dustTimer = 0.4;
    this.banner = null; // { text, sub, until } shown by render.js
  }

  reset() {
    this.wave = 1;
    this.elapsed = 0;
    this.dustSinceWave = 0;
    this.asteroidTimer = 1.2;
    this.dustTimer = 0.4;
    this.banner = null;
  }

  asteroidInterval() {
    return Math.max(
      ASTEROID_MIN_INTERVAL,
      ASTEROID_BASE_INTERVAL - (this.wave - 1) * 0.16,
    );
  }

  dustInterval() {
    return Math.max(
      DUST_MIN_INTERVAL,
      DUST_BASE_INTERVAL - (this.wave - 1) * 0.04,
    );
  }

  // Called every frame while playing. Spawns into the arrays the game owns.
  update(dt, asteroids, dust, onWaveUp) {
    this.elapsed += dt;
    this.asteroidTimer -= dt;
    this.dustTimer -= dt;

    if (this.asteroidTimer <= 0) {
      asteroids.push(makeAsteroid(this.rng, this.wave));
      this.asteroidTimer = this.asteroidInterval() * (0.7 + this.rng() * 0.6);
    }
    if (this.dustTimer <= 0 && dust.length < 9) {
      dust.push(makeStardust(this.rng));
      this.dustTimer = this.dustInterval() * (0.7 + this.rng() * 0.6);
    }

    // A wave turns on time survived or dust banked, whichever comes first.
    const timeWave = Math.floor(this.elapsed / WAVE_SECONDS) + 1;
    const dustWave = Math.floor(this.dustSinceWave / WAVE_DUST) + 1;
    const next = Math.max(this.wave, timeWave, dustWave);
    if (next > this.wave) {
      this.wave = next;
      this.dustSinceWave = 0;
      this.banner = {
        text: `WAVE ${this.wave}`,
        sub: this.wave % 3 === 0 ? 'THE BELT THICKENS' : 'FASTER. DENSER. RICHER.',
        until: this.elapsed + 2.2,
      };
      if (onWaveUp) onWaveUp(this.wave);
    }
    if (this.banner && this.elapsed > this.banner.until) this.banner = null;
  }

  noteDustCollected() {
    this.dustSinceWave += 1;
  }
}
