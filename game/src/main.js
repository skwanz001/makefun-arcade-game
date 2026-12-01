// Boot: canvas sizing, the frame loop, keys, and the ?shot= modes the
// screenshots are taken from. Shot modes stage a fixed scene from a seed
// so a screenshot is reproducible: start shows the title, play a busy
// mid-game orbit with autopilot flying, end the game-over panel.
import { STAGE_H, STAGE_W } from './config.js';
import { Game } from './game.js';
import { Input } from './input.js';
import {
  drawAsteroids,
  drawBackground,
  drawGameOver,
  drawHud,
  drawOrbits,
  drawParticles,
  drawPaused,
  drawPlayer,
  drawPopups,
  drawStardust,
  drawStar,
  drawTitle,
  drawWaveBanner,
} from './render.js';
import { makeAsteroid, makeStardust } from './entities.js';
import { mulberry32 } from './random.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot'); // start | play | end | null
const seed = Number.parseInt(params.get('seed') ?? '20261201', 10) || 20261201;

const game = new Game(seed);
const input = new Input(canvas);
input.attach();
input.onFirstGesture = () => game.sound.ensure();
window.__game = game; // test hook: headless checks read state through this

// Letterbox the fixed stage into the window, keeping the 1280x800 frame.
function resize() {
  const scale = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H);
  canvas.width = Math.round(STAGE_W * scale);
  canvas.height = Math.round(STAGE_H * scale);
  canvas.style.width = `${canvas.width}px`;
  canvas.style.height = `${canvas.height}px`;
}
window.addEventListener('resize', resize);
resize();

// Stage a deterministic scene for a screenshot mode.
function stageShot() {
  const rng = mulberry32(seed);
  if (shot === 'start') {
    game.state = 'title';
    game.best = 1240;
  } else if (shot === 'play') {
    game.startRun();
    game.score = 1840;
    game.wave = 3;
    game.director.wave = 3;
    game.director.elapsed = 52;
    game.combo = 4;
    game.dustCaught = 21;
    game.player.radius = 185;
    game.player.angle = -0.6;
    for (let i = 0; i < 7; i++) game.asteroids.push(makeAsteroid(rng, 3));
    for (let i = 0; i < 6; i++) game.dust.push(makeStardust(rng));
    game.director.banner = { text: 'WAVE 3', sub: 'THE BELT THICKENS', until: 9999 };
  } else if (shot === 'end') {
    game.startRun();
    game.score = 2760;
    game.wave = 4;
    game.dustCaught = 34;
    game.bestCombo = 7;
    game.lives = 0;
    game.deathCause = 'ROCK IMPACT';
    game.state = 'gameover';
  }
}

function draw() {
  const t = game.time;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const scale = canvas.width / STAGE_W;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  // Screen shake on a hit: a small random offset that decays in game.js.
  if (game.shake > 0) {
    const s = game.shake * 14;
    ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }
  drawBackground(ctx, t);
  drawOrbits(ctx, game.playing || game.state === 'paused' ? game.player : null);
  drawStar(ctx, t);
  drawStardust(ctx, game.dust);
  drawAsteroids(ctx, game.asteroids);
  // The spark is gone on the game-over screen: only its empty orbit is left.
  if (game.state !== 'gameover') drawPlayer(ctx, game.player, t);
  drawParticles(ctx, game.particles);
  if (game.state === 'playing' || game.state === 'paused') drawHud(ctx, game);
  drawPopups(ctx, game.popups);
  if (game.state === 'playing') drawWaveBanner(ctx, game.director.banner);
  if (game.state === 'title') drawTitle(ctx, t, game.best);
  if (game.state === 'gameover') {
    drawHud(ctx, game);
    drawGameOver(ctx, game);
  }
  if (game.state === 'paused') drawPaused(ctx);
}

let last = performance.now();
let statusTick = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const pressed = input.consumePress();
  if (pressed) game.sound.ensure();

  if (game.state === 'title' && pressed) game.startRun();
  else if (game.state === 'gameover' && pressed) game.startRun();

  if (input.consumeKey('KeyR') && (game.state === 'gameover' || game.state === 'playing')) {
    game.startRun();
  }
  if (input.consumeKey('KeyP') && (game.state === 'playing' || game.state === 'paused')) {
    game.togglePause();
  }
  if (input.consumeKey('KeyM')) {
    game.sound.toggleMute();
  }

  // Autopilot for the play screenshot: dive and rise in a slow sine so
  // the staged scene stays busy without a human hand.
  let diving = input.diving;
  if (shot === 'play' && game.state === 'playing') {
    diving = Math.sin(game.time * 0.9) > -0.15;
  }
  game.update(dt, diving);
  draw();

  if (++statusTick % 10 === 0) statusEl.textContent = game.statusLine();
  input.endFrame();
  requestAnimationFrame(frame);
}

stageShot();
statusEl.textContent = game.statusLine();
requestAnimationFrame(frame);
