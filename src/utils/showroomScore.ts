/**
 * Scroll-driven procedural Web Audio Honda 1.5L i-VTEC + CVT showroom engine.
 * - Reuses the exact warm WaveShaper curve, 4-cylinder firing harmonics
 *   (sub 0.5x + sawtooth f2 + triangle f4 + sine f6), cabin low-pass filter,
 *   and filtered intake air resonance from `ivtecAudio.ts`.
 * - Pure Web Audio synthesis: zero external MP3 downloads, zero copyright risk.
 * - Always opt-in (browser autoplay compliant) with click-free gain ramps.
 * - Smoothly flares on ignition, cruises quietly at idle, and surges linearly
 *   with scroll velocity & turntable progress before settling back to calm idle.
 */

import { createNoiseBuffer, getWarmDriveCurve } from "./ivtecAudio";

export type ScoreSection =
  | "lineup-floor"
  | "lineup-turntable"
  | "lineup-compare"
  | "lineup-alpha"
  | "lineup-sheet";

const SECTION_TUNING: Record<
  ScoreSection,
  { idleFund: number; baseCutoff: number; baseGain: number; shimmerTarget: number }
> = {
  // Calm warm idle (~810 RPM) on the showroom floor
  "lineup-floor": { idleFund: 27, baseCutoff: 165, baseGain: 0.068, shimmerTarget: 0.0001 },
  // Light CVT ready purr (~1,140 RPM) while orbiting the turntable
  "lineup-turntable": { idleFund: 38, baseCutoff: 235, baseGain: 0.092, shimmerTarget: 0.0001 },
  // Smooth highway hum (~1,020 RPM) during comparison
  "lineup-compare": { idleFund: 34, baseCutoff: 205, baseGain: 0.075, shimmerTarget: 0.0001 },
  // Quiet idle + subtle crystalline EV inverter sheen for ALPHA
  "lineup-alpha": { idleFund: 27, baseCutoff: 175, baseGain: 0.056, shimmerTarget: 0.018 },
  // Deep settled idle (~780 RPM) at the spec sheet
  "lineup-sheet": { idleFund: 26, baseCutoff: 155, baseGain: 0.062, shimmerTarget: 0.0001 },
};

const CHIME_SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

export class ShowroomScoreEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private oscSub: OscillatorNode | null = null;
  private osc1: OscillatorNode | null = null;
  private osc2: OscillatorNode | null = null;
  private osc3: OscillatorNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private noiseFilter: BiquadFilterNode | null = null;
  private noiseGain: GainNode | null = null;
  private shimmerOsc: OscillatorNode | null = null;
  private shimmerGain: GainNode | null = null;
  private active = false;
  private currentSection: ScoreSection = "lineup-floor";
  private lastSpinProgress = 0;
  private lastScrollY = 0;
  private lastScrollTs = 0;
  private idleTimer: number | null = null;

  isActive() {
    return this.active;
  }

  private smoothSet(param: AudioParam | undefined, target: number, now: number, timeConst: number) {
    if (!param) return;
    param.cancelScheduledValues(now);
    param.setValueAtTime(Math.max(0.0001, param.value), now);
    param.setTargetAtTime(Math.max(0.0001, target), now, timeConst);
  }

  private setEngineFreq(fundHz: number, now: number, timeConst: number) {
    const clamped = Math.max(24, Math.min(134, fundHz));
    this.smoothSet(this.oscSub?.frequency, clamped * 0.5, now, timeConst);
    this.smoothSet(this.osc1?.frequency, clamped, now, timeConst);
    this.smoothSet(this.osc2?.frequency, clamped * 2, now, timeConst);
    this.smoothSet(this.osc3?.frequency, clamped * 3, now, timeConst);
  }

  private scheduleIdleReturn(delayMs = 180) {
    if (this.idleTimer !== null) {
      window.clearTimeout(this.idleTimer);
    }
    this.idleTimer = window.setTimeout(() => {
      this.idleTimer = null;
      if (!this.active || !this.ctx || !this.filter || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const tune = SECTION_TUNING[this.currentSection];
      this.setEngineFreq(tune.idleFund, now, 0.34);
      this.smoothSet(this.filter.frequency, tune.baseCutoff, now, 0.36);
      this.smoothSet(this.masterGain.gain, tune.baseGain, now, 0.38);
      this.smoothSet(this.noiseFilter?.frequency, 220, now, 0.36);
      this.smoothSet(this.noiseGain?.gain, 0.004, now, 0.36);
      this.smoothSet(this.shimmerGain?.gain, tune.shimmerTarget, now, 0.38);
    }, delayMs);
  }

  private applySurge(targetFund: number, intensity: number) {
    if (!this.active || !this.ctx || !this.filter || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const tune = SECTION_TUNING[this.currentSection];
    const clampedIntensity = Math.max(0, Math.min(1, intensity));

    // Smooth linear CVT RPM & warm low-pass cabin filter climb
    this.setEngineFreq(targetFund, now, 0.14);
    this.smoothSet(
      this.filter.frequency,
      Math.min(760, tune.baseCutoff + clampedIntensity * 460),
      now,
      0.16
    );
    this.smoothSet(
      this.masterGain.gain,
      Math.min(0.155, tune.baseGain + clampedIntensity * 0.068),
      now,
      0.14
    );

    // Warm intake air resonance tracks throttle load gently
    this.smoothSet(this.noiseFilter?.frequency, 220 + clampedIntensity * 380, now, 0.18);
    this.smoothSet(this.noiseGain?.gain, 0.004 + clampedIntensity * 0.02, now, 0.18);

    if (this.currentSection === "lineup-alpha") {
      this.smoothSet(
        this.shimmerGain?.gain,
        tune.shimmerTarget + clampedIntensity * 0.022,
        now,
        0.18
      );
    }

    this.scheduleIdleReturn(180);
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
    const tune = SECTION_TUNING[this.currentSection];

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.connect(ctx.destination);
    this.masterGain = master;

    // Signature Honda 1.5L i-VTEC warm WaveShaper + cabin low-pass ceiling
    const shaper = ctx.createWaveShaper();
    shaper.curve = getWarmDriveCurve();

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.Q.setValueAtTime(1.55, now);
    filter.frequency.setValueAtTime(180, now);
    filter.frequency.exponentialRampToValueAtTime(420, now + 0.36);
    filter.frequency.exponentialRampToValueAtTime(tune.baseCutoff, now + 1.25);

    shaper.connect(filter);
    filter.connect(master);
    this.filter = filter;

    // 4-cylinder firing harmonics matching ivtecAudio.ts
    const oscSub = ctx.createOscillator();
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const osc3 = ctx.createOscillator();

    oscSub.type = "sine";
    osc1.type = "sawtooth";
    osc2.type = "triangle";
    osc3.type = "sine";

    const gSub = ctx.createGain();
    const g1 = ctx.createGain();
    const g2 = ctx.createGain();
    const g3 = ctx.createGain();
    gSub.gain.value = 0.42;
    g1.gain.value = 0.44;
    g2.gain.value = 0.24;
    g3.gain.value = 0.09;

    oscSub.connect(gSub);
    osc1.connect(g1);
    osc2.connect(g2);
    osc3.connect(g3);
    gSub.connect(shaper);
    g1.connect(shaper);
    g2.connect(shaper);
    g3.connect(shaper);

    // Smooth ignition starter crank -> warm 1,700 RPM flare (57 Hz) -> calm idle
    const applyIgnitionCurve = (osc: OscillatorNode, mult: number) => {
      osc.frequency.setValueAtTime(22 * mult, now);
      osc.frequency.setValueAtTime(25 * mult, now + 0.16);
      osc.frequency.exponentialRampToValueAtTime(57 * mult, now + 0.38);
      osc.frequency.exponentialRampToValueAtTime(tune.idleFund * mult, now + 1.25);
    };
    applyIgnitionCurve(oscSub, 0.5);
    applyIgnitionCurve(osc1, 1);
    applyIgnitionCurve(osc2, 2);
    applyIgnitionCurve(osc3, 3);

    // Gentle ignition envelope settling cleanly into whisper-quiet idle
    master.gain.setValueAtTime(0.001, now);
    master.gain.linearRampToValueAtTime(0.075, now + 0.06);
    master.gain.linearRampToValueAtTime(0.032, now + 0.12);
    master.gain.linearRampToValueAtTime(0.135, now + 0.38);
    master.gain.exponentialRampToValueAtTime(tune.baseGain, now + 1.25);

    // Looping warm cabin intake air bed
    const noise = ctx.createBufferSource();
    noise.buffer = createNoiseBuffer(ctx, 2.2);
    noise.loop = true;
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = "bandpass";
    noiseFilter.Q.value = 1.5;
    noiseFilter.frequency.setValueAtTime(340, now);
    noiseFilter.frequency.exponentialRampToValueAtTime(640, now + 0.38);
    noiseFilter.frequency.exponentialRampToValueAtTime(220, now + 1.25);
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.0001, now);
    noiseGain.gain.linearRampToValueAtTime(0.022, now + 0.34);
    noiseGain.gain.exponentialRampToValueAtTime(0.004, now + 1.25);
    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(ctx.destination);

    // Subtle crystalline sheen reserved only for ALPHA EV chapter
    const shimmerOsc = ctx.createOscillator();
    const shimmerGain = ctx.createGain();
    shimmerOsc.type = "sine";
    shimmerOsc.frequency.setValueAtTime(523.25, now);
    shimmerGain.gain.setValueAtTime(tune.shimmerTarget, now);
    shimmerOsc.connect(shimmerGain);
    shimmerGain.connect(master);

    oscSub.start(now);
    osc1.start(now);
    osc2.start(now);
    osc3.start(now);
    noise.start(now);
    shimmerOsc.start(now);

    this.oscSub = oscSub;
    this.osc1 = osc1;
    this.osc2 = osc2;
    this.osc3 = osc3;
    this.noiseSource = noise;
    this.noiseFilter = noiseFilter;
    this.noiseGain = noiseGain;
    this.shimmerOsc = shimmerOsc;
    this.shimmerGain = shimmerGain;
    this.lastScrollY = window.scrollY;
    this.lastScrollTs = performance.now();
    this.active = true;
  }

  stop() {
    if (this.idleTimer !== null) {
      window.clearTimeout(this.idleTimer);
      this.idleTimer = null;
    }
    if (!this.active || !this.ctx || !this.masterGain) {
      this.active = false;
      return;
    }
    const now = this.ctx.currentTime;
    const master = this.masterGain;
    const nodes = [this.oscSub, this.osc1, this.osc2, this.osc3, this.noiseSource, this.shimmerOsc];
    const extra = [this.filter, this.noiseFilter, this.noiseGain, this.shimmerGain];

    this.active = false;
    this.oscSub = null;
    this.osc1 = null;
    this.osc2 = null;
    this.osc3 = null;
    this.noiseSource = null;
    this.noiseFilter = null;
    this.noiseGain = null;
    this.shimmerOsc = null;
    this.shimmerGain = null;
    this.filter = null;
    this.masterGain = null;

    try {
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
      master.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
      window.setTimeout(() => {
        for (const node of nodes) {
          try {
            node?.stop();
            node?.disconnect();
          } catch {
            // ignore
          }
        }
        for (const node of extra) {
          try {
            node?.disconnect();
          } catch {
            // ignore
          }
        }
        try {
          master.disconnect();
        } catch {
          // ignore
        }
      }, 480);
    } catch {
      // ignore cleanup issues
    }
  }

  setSection(section: ScoreSection) {
    if (section === this.currentSection) return;
    this.currentSection = section;
    if (!this.active || !this.ctx || !this.filter || !this.masterGain) return;

    const now = this.ctx.currentTime;
    const tune = SECTION_TUNING[section];
    this.setEngineFreq(tune.idleFund, now, 0.45);
    this.filter.frequency.setTargetAtTime(tune.baseCutoff, now, 0.45);
    this.masterGain.gain.setTargetAtTime(tune.baseGain, now, 0.45);
    this.shimmerGain?.gain.setTargetAtTime(tune.shimmerTarget, now, 0.5);
  }

  /** Modulate silky i-VTEC RPM & intake tone from 0..1 turntable scroll progress + velocity */
  setScrollProgress(progress: number) {
    if (!this.active) return;
    const clamped = Math.max(0, Math.min(1, progress));
    const velocity = Math.min(1, Math.abs(clamped - this.lastSpinProgress) * 20);
    this.lastSpinProgress = clamped;

    const tune = SECTION_TUNING[this.currentSection];
    // Silky CVT sweep: 1,140 RPM -> ~2,550 RPM across full 360°, + brisk lift up to ~3,600 RPM on fast scroll
    const targetFund = tune.idleFund + clamped * 44 + velocity * 38;
    const intensity = Math.min(1, clamped * 0.45 + velocity * 0.65);
    this.applySurge(targetFund, intensity);
  }

  /** Smoothly rev the i-VTEC as you scroll anywhere along the showroom page */
  onPageScroll(scrollY: number) {
    if (!this.active) return;
    const nowTs = performance.now();
    const dt = Math.max(16, nowTs - this.lastScrollTs);
    const dy = Math.abs(scrollY - this.lastScrollY);
    this.lastScrollY = scrollY;
    this.lastScrollTs = nowTs;

    if (dy < 1) return;
    const pxPerSec = (dy / dt) * 1000;
    const velNorm = Math.min(1, pxPerSec / 1800);
    const tune = SECTION_TUNING[this.currentSection];
    // Linear midrange torque swell (~1,300 -> ~3,100 RPM depending on scroll speed)
    const targetFund = tune.idleFund + 14 + velNorm * 58;
    this.applySurge(targetFund, Math.min(1, 0.25 + velNorm * 0.75));
  }

  /** Gentle warm arrival harmonic + subtle blip on bay/swatch/quadrant changes */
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
      gain.gain.linearRampToValueAtTime(0.06, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.7);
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
