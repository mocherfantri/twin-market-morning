// Procedural WebAudio: a pentatonic pluck that climbs with every find,
// a soft wooden thud for a wrong click, a chime for a hint and a small
// gamelan-flavoured arpeggio when a picture is solved. No audio files.

const SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

export class Sound {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  wake() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
  }

  tone(freq, { type = 'sine', dur = 0.35, gain = 0.22, delay = 0, slide = 0 } = {}) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t0 + dur);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
    // a faint octave shimmer, like a struck metallophone bar
    const shimmer = this.ctx.createOscillator();
    const sg = this.ctx.createGain();
    shimmer.type = 'sine';
    shimmer.frequency.value = freq * 2.76;
    sg.gain.setValueAtTime(gain * 0.16, t0);
    sg.gain.exponentialRampToValueAtTime(0.0001, t0 + dur * 0.6);
    shimmer.connect(sg).connect(this.master);
    shimmer.start(t0);
    shimmer.stop(t0 + dur);
  }

  find(step) {
    const f = SCALE[Math.min(step, SCALE.length - 1)];
    this.tone(f, { dur: 0.5, gain: 0.26 });
    this.tone(f * 1.5, { dur: 0.4, gain: 0.1, delay: 0.05 });
  }

  wrong() {
    this.tone(150, { type: 'triangle', dur: 0.22, gain: 0.24, slide: -60 });
  }

  hint() {
    this.tone(1567.98, { dur: 0.6, gain: 0.14 });
    this.tone(2093.0, { dur: 0.7, gain: 0.1, delay: 0.09 });
  }

  click() {
    this.tone(880, { type: 'triangle', dur: 0.08, gain: 0.08 });
  }

  complete() {
    [0, 2, 4, 5, 7].forEach((i, k) => this.tone(SCALE[i], { dur: 0.8, gain: 0.22, delay: k * 0.11 }));
    this.tone(261.63, { type: 'triangle', dur: 1.1, gain: 0.16, delay: 0.1 });
  }
}
