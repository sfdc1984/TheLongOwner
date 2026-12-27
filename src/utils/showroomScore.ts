/**
 * Scroll-driven procedural Web Audio showroom score.
 * - Pure Web Audio synthesis: zero external MP3 downloads, zero copyright risk.
 * - Always opt-in (browser autoplay compliant) with click-free gain ramps.
 * - Modulates chord voicing, low-pass cutoff, and subtle velocity swell as you scroll.
 */

export type ScoreSection =
  | "lineup-floor"
  | "lineup-turntable"
  | "lineup-compare"
  | "lineup-alpha"
  | "lineup-sheet";

const CHORD_TABLE: Record<ScoreSection, { freqs: number[]; baseCutoff: number }> = {
  // Dmaj9 — deep architectural stillness
  "lineup-floor": { freqs: [146.83, 220.0, 277.18, 329.63], baseCutoff: 340 },
  // Bm11 — open motion & rotation
  "lineup-turntable": { freqs: [123.47, 185.0, 220.0, 293.66], baseCutoff: 460 },
  // Em9 — focused editorial comparison
  "lineup-compare": { freqs: [164.81, 246.94, 293.66, 369.99], baseCutoff: 420 },
  // F#m11 / A shimmer — luminous electric EV stage
  "lineup-alpha": { freqs: [185.0, 220.0, 277.18, 329.63], baseCutoff: 620 },
  // Dmaj9 resolved
  "lineup-sheet": { freqs: [146.83, 220.0, 277.18, 369.99], baseCutoff: 360 },
};

const CHIME_SCALE = [587.33, 659.25, 739.99, 880.0, 987.77, 1174.66]; // D major pentatonic

export class ShowroomScoreEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private subOsc: OscillatorNode | null = null;
  private padOscs: OscillatorNode[] = [];
  private shimmerGain: GainNode | null = null;
  private lfoOsc: OscillatorNode | null = null;
  private active = false;
  private currentSection: ScoreSection = "lineup-floor";
  private lastSpinProgress = 0;

  isActive() {
    return this.active;
  }

  start() {
    if (this.active) return;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = this.ctx ?? new AudioCtx();
    this.ctx = ctx;

    if (ctx.state === "suspended") {
      void ctx.resume();
    }

    const now = ctx.currentTime;

    // Master output (deliberately gentle & airy so it never overpowers)
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(0.11, now + 0.9);
    master.connect(ctx.destination);
    this.masterGain = master;

    // Warm resonant low-pass filter controlled by scroll progress & velocity
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.Q.setValueAtTime(1.15, now);
    filter.frequency.setValueAtTime(CHORD_TABLE[this.currentSection].baseCutoff, now);
    filter.connect(master);
    this.filter = filter;

    // Slow breathing LFO modulating filter cutoff gently at rest
    const lfo = ctx.createOscillator();
    const lfoDepth = ctx.createGain();
    lfo.type = "sine";
    lfo.frequency.setValueAtTime(0.14, now);
    lfoDepth.gain.setValueAtTime(55, now);
    lfo.connect(lfoDepth);
    lfoDepth.connect(filter.frequency);
    lfo.start(now);
    this.lfoOsc = lfo;

    // Subtle EV-friendly sub foundation
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = "sine";
    sub.frequency.setValueAtTime(CHORD_TABLE[this.currentSection].freqs[0] / 2, now);
    subGain.gain.setValueAtTime(0.28, now);
    sub.connect(subGain);
    subGain.connect(filter);
    sub.start(now);
    this.subOsc = sub;

    // Detuned 4-voice lush showroom pad
    const chord = CHORD_TABLE[this.currentSection];
    this.padOscs = chord.freqs.flatMap((freq, idx) => {
      const a = ctx.createOscillator();
      const b = ctx.createOscillator();
      const g = ctx.createGain();
      a.type = idx % 2 === 0 ? "triangle" : "sine";
      b.type = "sine";
      a.frequency.setValueAtTime(freq, now);
      b.frequency.setValueAtTime(freq * 1.004, now); // gentle chorus detune
      g.gain.setValueAtTime(idx === 0 ? 0.19 : 0.12, now);
      a.connect(g);
      b.connect(g);
      g.connect(filter);
      a.start(now);
      b.start(now);
      return [a, b];
    });

    // High crystalline electric shimmer layer (swells in ALPHA EV chapter & fast scroll)
    const shimmerOsc = ctx.createOscillator();
    const shimmerGain = ctx.createGain();
    shimmerOsc.type = "sine";
    shimmerOsc.frequency.setValueAtTime(587.33, now);
    shimmerGain.gain.setValueAtTime(0.008, now);
    shimmerOsc.connect(shimmerGain);
    shimmerGain.connect(master);
    shimmerOsc.start(now);
    this.padOscs.push(shimmerOsc);
    this.shimmerGain = shimmerGain;

    this.active = true;
    this.playChime(0);
  }

  stop() {
    if (!this.active || !this.ctx || !this.masterGain) {
      this.active = false;
      return;
    }
    const now = this.ctx.currentTime;
    const master = this.masterGain;
    const oscs = [...this.padOscs];
    const sub = this.subOsc;
    const lfo = this.lfoOsc;

    this.active = false;
    this.padOscs = [];
    this.subOsc = null;
    this.lfoOsc = null;
    this.filter = null;
    this.shimmerGain = null;
    this.masterGain = null;

    try {
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
      master.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
      window.setTimeout(() => {
        for (const osc of oscs) {
          try {
            osc.stop();
            osc.disconnect();
          } catch {
            // ignore
          }
        }
        try {
          sub?.stop();
          sub?.disconnect();
          lfo?.stop();
          lfo?.disconnect();
          master.disconnect();
        } catch {
          // ignore
        }
      }, 500);
    } catch {
      // ignore cleanup issues
    }
  }

  setSection(section: ScoreSection) {
    if (section === this.currentSection) return;
    this.currentSection = section;
    if (!this.active || !this.ctx || !this.filter || !this.shimmerGain) return;

    const now = this.ctx.currentTime;
    const chord = CHORD_TABLE[section];

    this.subOsc?.frequency.exponentialRampToValueAtTime(chord.freqs[0] / 2, now + 1.4);
    for (let i = 0; i < chord.freqs.length; i += 1) {
      const a = this.padOscs[i * 2];
      const b = this.padOscs[i * 2 + 1];
      if (a) a.frequency.exponentialRampToValueAtTime(chord.freqs[i], now + 1.35);
      if (b) b.frequency.exponentialRampToValueAtTime(chord.freqs[i] * 1.004, now + 1.35);
    }

    this.filter.frequency.exponentialRampToValueAtTime(chord.baseCutoff, now + 0.9);
    const shimmerTarget = section === "lineup-alpha" ? 0.032 : 0.008;
    this.shimmerGain.gain.linearRampToValueAtTime(shimmerTarget, now + 0.9);
    this.playChime(
      section === "lineup-alpha"
        ? 4
        : section === "lineup-turntable"
        ? 2
        : section === "lineup-compare"
        ? 1
        : 0
    );
  }

  /** Modulate brightness & subtle shimmer from 0..1 turntable scroll progress + velocity */
  setScrollProgress(progress: number) {
    if (!this.active || !this.ctx || !this.filter || !this.shimmerGain) return;
    const now = this.ctx.currentTime;
    const clamped = Math.max(0, Math.min(1, progress));
    const velocity = Math.min(1, Math.abs(clamped - this.lastSpinProgress) * 18);
    this.lastSpinProgress = clamped;

    const base = CHORD_TABLE[this.currentSection].baseCutoff;
    const sweep =
      this.currentSection === "lineup-turntable"
        ? clamped * 520 + velocity * 340
        : velocity * 260;

    this.filter.frequency.setTargetAtTime(Math.min(1850, base + sweep), now, 0.14);
    if (this.currentSection === "lineup-turntable") {
      this.shimmerGain.gain.setTargetAtTime(0.01 + clamped * 0.02 + velocity * 0.016, now, 0.16);
    }
  }

  /** Soft marimba/glass harmonic accent for discrete clicks (paint swatches, bays, quadrants) */
  playChime(noteIdx: number) {
    if (!this.active || !this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      const freq = CHIME_SCALE[((noteIdx % CHIME_SCALE.length) + CHIME_SCALE.length) % CHIME_SCALE.length];
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 1.0);
    } catch {
      // ignore
    }
  }

  dispose() {
    this.stop();
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
