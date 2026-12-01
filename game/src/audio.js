// All sound is synthesized with WebAudio: no audio files, no network.
// Every call is guarded, so a browser that blocks audio never breaks play.
export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.padNodes = null;
  }

  // Browsers only allow audio after a gesture; call from the first input.
  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
      this.startPad();
    } catch {
      this.ctx = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  // A quiet two-oscillator drone under everything, so silence never feels dead.
  startPad() {
    if (!this.ctx || this.padNodes) return;
    try {
      const gain = this.ctx.createGain();
      gain.gain.value = 0.045;
      const low = this.ctx.createOscillator();
      low.type = 'sine';
      low.frequency.value = 55;
      const high = this.ctx.createOscillator();
      high.type = 'triangle';
      high.frequency.value = 110.3;
      const highGain = this.ctx.createGain();
      highGain.gain.value = 0.35;
      low.connect(gain);
      high.connect(highGain);
      highGain.connect(gain);
      gain.connect(this.master);
      low.start();
      high.start();
      this.padNodes = { low, high, gain };
    } catch {
      this.padNodes = null;
    }
  }

  blip(freq, dur, type, vol, when = 0) {
    if (!this.ctx || this.muted) return;
    try {
      const t0 = this.ctx.currentTime + when;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(vol, t0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    } catch {
      // Sound is garnish; a failed blip never stops the game.
    }
  }

  // Pickup: a bright ping that climbs with the combo, so a chain sounds like one.
  pickup(combo) {
    const base = 520 * Math.pow(1.059, Math.min(combo, 12));
    this.blip(base, 0.16, 'sine', 0.22);
    this.blip(base * 1.5, 0.2, 'sine', 0.12, 0.05);
  }

  // Near miss: a short high tick, quieter than a pickup.
  nearMiss() {
    this.blip(1180, 0.07, 'square', 0.06);
  }

  // Hit: a low noise burst plus a falling tone — unmistakable, and the
  // reason for the death is always visible on screen at the same moment.
  hit() {
    if (!this.ctx || this.muted) return;
    try {
      const dur = 0.35;
      const size = Math.floor(this.ctx.sampleRate * dur);
      const buffer = this.ctx.createBuffer(1, size, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < size; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / size);
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 900;
      const gain = this.ctx.createGain();
      gain.gain.value = 0.4;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      src.start();
    } catch {
      // See blip().
    }
    this.blip(220, 0.4, 'sawtooth', 0.18);
    this.blip(110, 0.5, 'sawtooth', 0.14, 0.05);
  }

  // Wave up: a quick three-note rise, a little fanfare for surviving.
  waveUp() {
    this.blip(392, 0.14, 'triangle', 0.16);
    this.blip(523, 0.14, 'triangle', 0.16, 0.1);
    this.blip(659, 0.22, 'triangle', 0.18, 0.2);
  }

  // Game over: three descending notes, then quiet.
  gameOver() {
    this.blip(330, 0.3, 'triangle', 0.18);
    this.blip(262, 0.3, 'triangle', 0.18, 0.22);
    this.blip(196, 0.55, 'triangle', 0.2, 0.44);
  }
}
