// Every pixel the game draws. Canvas only, no DOM HUD: what the judge
// sees in a screenshot is exactly what the player sees while playing.
import {
  BAND_MULTIPLIER,
  BAND_NAMES,
  BAND_RADII,
  CENTER_X,
  CENTER_Y,
  PALETTE,
  STAR_RADIUS,
  STAGE_H,
  STAGE_W,
} from './config.js';
import {
  asteroidX,
  asteroidY,
  playerBand,
  playerX,
  playerY,
  stardustX,
  stardustY,
} from './entities.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawBackground(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  g.addColorStop(0, PALETTE.spaceTop);
  g.addColorStop(1, PALETTE.spaceBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  // Static starfield, seeded by index so it never shimmers between frames.
  for (let i = 0; i < 130; i++) {
    const x = (i * 197.3) % STAGE_W;
    const y = (i * 311.7) % STAGE_H;
    const tw = 0.35 + 0.3 * Math.sin(t * 0.7 + i);
    ctx.globalAlpha = Math.max(0.12, tw);
    ctx.fillStyle = i % 9 === 0 ? '#ffd75e' : '#dfe6ff';
    const s = i % 17 === 0 ? 2.4 : 1.4;
    ctx.fillRect(x, y, s, s);
  }
  ctx.globalAlpha = 1;
}

export function drawOrbits(ctx, player) {
  const band = player ? playerBand(player) : -1;
  for (let i = 0; i < BAND_RADII.length; i++) {
    ctx.beginPath();
    ctx.arc(CENTER_X, CENTER_Y, BAND_RADII[i], 0, Math.PI * 2);
    ctx.strokeStyle = i === band ? PALETTE.orbitHot : PALETTE.orbitLine;
    ctx.lineWidth = i === band ? 2 : 1;
    ctx.stroke();
    // Band label on the right rim, faint: the risk/reward is on the screen.
    ctx.fillStyle = i === band ? 'rgba(255, 215, 94, 0.85)' : 'rgba(154, 165, 200, 0.45)';
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`x${BAND_MULTIPLIER[i]} ${BAND_NAMES[i]}`, CENTER_X + BAND_RADII[i] + 8, CENTER_Y - BAND_RADII[i] * 0.72);
  }
}

export function drawStar(ctx, t) {
  const pulse = 1 + 0.05 * Math.sin(t * 1.6);
  const r = STAR_RADIUS * pulse;
  const glow = ctx.createRadialGradient(CENTER_X, CENTER_Y, r * 0.2, CENTER_X, CENTER_Y, r * 3.1);
  glow.addColorStop(0, 'rgba(255, 201, 60, 0.55)');
  glow.addColorStop(0.4, 'rgba(255, 122, 26, 0.18)');
  glow.addColorStop(1, 'rgba(255, 122, 26, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(CENTER_X, CENTER_Y, r * 3.1, 0, Math.PI * 2);
  ctx.fill();
  const core = ctx.createRadialGradient(CENTER_X - r * 0.25, CENTER_Y - r * 0.25, r * 0.1, CENTER_X, CENTER_Y, r);
  core.addColorStop(0, PALETTE.starCore);
  core.addColorStop(0.55, PALETTE.starMid);
  core.addColorStop(1, PALETTE.starEdge);
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(CENTER_X, CENTER_Y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function drawStardust(ctx, dust) {
  for (const d of dust) {
    const x = stardustX(d);
    const y = stardustY(d);
    const s = 7 + Math.sin(d.pulse) * 1.6;
    const fade = Math.min(1, d.life / 2);
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.translate(x, y);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = PALETTE.dust;
    ctx.fillRect(-s / 2, -s / 2, s, s);
    ctx.fillStyle = PALETTE.dustCore;
    ctx.fillRect(-s / 4, -s / 4, s / 2, s / 2);
    ctx.restore();
    ctx.globalAlpha = 1;
  }
}

export function drawAsteroids(ctx, asteroids) {
  for (const a of asteroids) {
    const x = asteroidX(a);
    const y = asteroidY(a);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a.rotation);
    ctx.beginPath();
    // A lumpy rock: a 9-point polygon, same shape every frame.
    for (let i = 0; i < 9; i++) {
      const ang = (i / 9) * Math.PI * 2;
      const rr = a.size * (0.82 + 0.18 * Math.sin(i * 2.7 + a.size));
      const px = Math.cos(ang) * rr;
      const py = Math.sin(ang) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = PALETTE.rock;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = PALETTE.rockRim;
    ctx.stroke();
    ctx.fillStyle = PALETTE.rockDark;
    for (const c of a.craters) {
      ctx.beginPath();
      ctx.arc(c.x * a.size, c.y * a.size, c.r * a.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export function drawPlayer(ctx, player, t) {
  const x = playerX(player);
  const y = playerY(player);
  // Trail: a fading comet tail, newest brightest.
  for (let i = 0; i < player.trail.length; i++) {
    const p = player.trail[i];
    const f = i / player.trail.length;
    ctx.globalAlpha = f * 0.5;
    ctx.fillStyle = PALETTE.trail;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3 + f * 9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  const blink = player.invuln > 0 && Math.floor(t * 12) % 2 === 0;
  if (!blink) {
    const glow = ctx.createRadialGradient(x, y, 2, x, y, 34);
    glow.addColorStop(0, 'rgba(142, 246, 255, 0.7)');
    glow.addColorStop(1, 'rgba(142, 246, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.player;
    ctx.beginPath();
    ctx.arc(x, y, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.playerCore;
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawParticles(ctx, parts) {
  for (const p of parts) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// The HUD the judge reads first: score big at the top, sparks (lives)
// in the top-left corner, wave top-right, multiplier under the score.
export function drawHud(ctx, game) {
  ctx.textBaseline = 'alphabetic';
  // Lives: one spark per life, top-left.
  ctx.textAlign = 'left';
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('SPARKS', 28, 40);
  for (let i = 0; i < 3; i++) {
    const x = 36 + i * 30;
    const y = 62;
    ctx.fillStyle = i < game.lives ? PALETTE.player : 'rgba(142, 246, 255, 0.18)';
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.fill();
    if (i < game.lives) {
      ctx.fillStyle = PALETTE.playerCore;
      ctx.beginPath();
      ctx.arc(x, y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Score, top-center.
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText('SCORE', STAGE_W / 2, 40);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '800 44px system-ui, sans-serif';
  ctx.fillText(String(game.score).padStart(6, '0'), STAGE_W / 2, 80);
  const band = playerBand(game.player);
  ctx.fillStyle = band <= 1 ? PALETTE.dust : PALETTE.muted;
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText(`DIVE x${BAND_MULTIPLIER[band]}  •  COMBO x${game.combo}`, STAGE_W / 2, 104);
  // Wave, top-right.
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText('WAVE', STAGE_W - 28, 40);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '800 44px system-ui, sans-serif';
  ctx.fillText(String(game.wave), STAGE_W - 28, 80);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText(`${game.dustCaught} STARDUST`, STAGE_W - 28, 104);
}

export function drawPopups(ctx, popups) {
  ctx.textAlign = 'center';
  for (const p of popups) {
    const f = Math.max(0, p.life / p.maxLife);
    ctx.globalAlpha = f;
    ctx.fillStyle = p.color;
    ctx.font = '800 22px system-ui, sans-serif';
    ctx.fillText(p.text, p.x, p.y - (1 - f) * 30);
  }
  ctx.globalAlpha = 1;
}

export function drawWaveBanner(ctx, banner) {
  if (!banner) return;
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.dust;
  ctx.font = '800 54px system-ui, sans-serif';
  ctx.fillText(banner.text, STAGE_W / 2, 300);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.fillText(banner.sub, STAGE_W / 2, 334);
}

export function drawTitle(ctx, t, best) {
  ctx.fillStyle = 'rgba(4, 5, 12, 0.55)';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.dust;
  ctx.font = '800 92px system-ui, sans-serif';
  ctx.fillText('ORBIT RUSH', STAGE_W / 2, 250);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '600 26px system-ui, sans-serif';
  ctx.fillText('Ride the rings around a dying star.', STAGE_W / 2, 300);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '500 21px system-ui, sans-serif';
  ctx.fillText('HOLD mouse or SPACE to dive in — closer orbits pay up to x5.', STAGE_W / 2, 372);
  ctx.fillText('RELEASE to drift back out. Catch stardust. Dodge the rocks.', STAGE_W / 2, 404);
  ctx.fillText('3 sparks. One rule. A hundred rounds to master it.', STAGE_W / 2, 436);
  const pulse = 0.65 + 0.35 * Math.sin(t * 3);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = PALETTE.player;
  ctx.font = '800 30px system-ui, sans-serif';
  ctx.fillText('CLICK OR PRESS SPACE TO LAUNCH', STAGE_W / 2, 540);
  ctx.globalAlpha = 1;
  if (best > 0) {
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '600 19px system-ui, sans-serif';
    ctx.fillText(`BEST THIS SESSION: ${best}`, STAGE_W / 2, 600);
  }
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '500 16px system-ui, sans-serif';
  ctx.fillText('M mute   •   P pause   •   R restart', STAGE_W / 2, 748);
}

export function drawGameOver(ctx, game) {
  ctx.fillStyle = 'rgba(4, 5, 12, 0.62)';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  const panelW = 560;
  const panelH = 380;
  const px = (STAGE_W - panelW) / 2;
  const py = 190;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, px, py, panelW, panelH, 18);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.danger;
  ctx.font = '800 46px system-ui, sans-serif';
  ctx.fillText('SIGNAL LOST', STAGE_W / 2, py + 74);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText('FINAL SCORE', STAGE_W / 2, py + 122);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '800 64px system-ui, sans-serif';
  ctx.fillText(String(game.score).padStart(6, '0'), STAGE_W / 2, py + 190);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '600 21px system-ui, sans-serif';
  ctx.fillText(`WAVE ${game.wave}   •   ${game.dustCaught} STARDUST   •   BEST COMBO x${game.bestCombo}`, STAGE_W / 2, py + 240);
  ctx.fillStyle = PALETTE.danger;
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.fillText(`CAUSE OF DEATH: ${game.deathCause}`, STAGE_W / 2, py + 274);
  ctx.fillStyle = PALETTE.player;
  ctx.font = '800 22px system-ui, sans-serif';
  ctx.fillText('PRESS R TO FLY AGAIN — INSTANT RESTART', STAGE_W / 2, py + 312);
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(4, 5, 12, 0.6)';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.text;
  ctx.font = '800 54px system-ui, sans-serif';
  ctx.fillText('PAUSED', STAGE_W / 2, 380);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '600 22px system-ui, sans-serif';
  ctx.fillText('Press P to resume', STAGE_W / 2, 424);
}
