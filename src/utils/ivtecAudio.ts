/**
 * Event-driven Web Audio synthesizer modeling a Honda 1.5L i-VTEC + CVT:
 * - Zero continuous drone at rest.
 * - `playIvtecIgnition`: brief starter crank + warm 1,700 RPM flare settling to silence (~1.45s).
 * - `playIvtecCruisePull`: smooth linear 4-cylinder induction pull synced to 3D map leg travel (~1.35s) + soft arrival chime.
 */

let activeStopper: (() => void) | null = null;
let sharedWaveShaperCurve: Float32Array<ArrayBuffer> | null = null;

function getWarmDriveCurve(): Float32Array<ArrayBuffer> {
  if (sharedWaveShaperCurve) return sharedWaveShaperCurve;
  const n = 512;
  const buf = new ArrayBuffer(n * Float32Array.BYTES_PER_ELEMENT);
  const curve = new Float32Array(buf);
  const k = 3.2;
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    curve[i] = ((1 + k) * x) / (1 + k * Math.abs(x));
  }
  sharedWaveShaperCurve = curve;
  return curve;
}

function createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
  const length = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

function stopPreviousVoice() {
  if (activeStopper) {
    try {
      activeStopper();
    } catch {
      // ignore cleanup issues
    }
    activeStopper = null;
  }
}

export function playIvtecIgnition(ctx: AudioContext | null) {
  if (!ctx) return;
  stopPreviousVoice();

  try {
    if (ctx.state === "suspended") {
      void ctx.resume();
    }
    const now = ctx.currentTime;
    const totalDur = 1.5;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.connect(ctx.destination);

    // Warm saturation + low-pass intake filter
    const shaper = ctx.createWaveShaper();
    shaper.curve = getWarmDriveCurve();
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.Q.value = 2.2;
    filter.frequency.setValueAtTime(190, now);
    filter.frequency.exponentialRampToValueAtTime(520, now + 0.36);
    filter.frequency.exponentialRampToValueAtTime(175, now + totalDur);

    shaper.connect(filter);
    filter.connect(master);

    // 4-cylinder harmonics (f2, f4, f6)
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const osc3 = ctx.createOscillator();
    osc1.type = "sawtooth";
    osc2.type = "triangle";
    osc3.type = "sine";

    const g1 = ctx.createGain();
    const g2 = ctx.createGain();
    const g3 = ctx.createGain();
    g1.gain.value = 0.52;
    g2.gain.value = 0.35;
    g3.gain.value = 0.22;

    osc1.connect(g1);
    osc2.connect(g2);
    osc3.connect(g3);
    g1.connect(shaper);
    g2.connect(shaper);
    g3.connect(shaper);

    // Brief starter crank -> flare to ~1,700 RPM (57 Hz firing) -> idle (~780 RPM / 26 Hz)
    osc1.frequency.setValueAtTime(22, now);
    osc1.frequency.setValueAtTime(25, now + 0.18);
    osc1.frequency.exponentialRampToValueAtTime(58, now + 0.38);
    osc1.frequency.exponentialRampToValueAtTime(27, now + 1.15);

    osc2.frequency.setValueAtTime(44, now);
    osc2.frequency.exponentialRampToValueAtTime(116, now + 0.38);
    osc2.frequency.exponentialRampToValueAtTime(54, now + 1.15);

    osc3.frequency.setValueAtTime(66, now);
    osc3.frequency.exponentialRampToValueAtTime(174, now + 0.38);
    osc3.frequency.exponentialRampToValueAtTime(81, now + 1.15);

    // Subtle starter crank pulse in first 0.2s, then clean flare & smooth fade to silence
    master.gain.setValueAtTime(0.001, now);
    master.gain.linearRampToValueAtTime(0.075, now + 0.05);
    master.gain.linearRampToValueAtTime(0.025, now + 0.11);
    master.gain.linearRampToValueAtTime(0.08, now + 0.17);
    master.gain.linearRampToValueAtTime(0.14, now + 0.38);
    master.gain.exponentialRampToValueAtTime(0.045, now + 0.95);
    master.gain.exponentialRampToValueAtTime(0.0001, now + totalDur);

    // Filtered intake air whoosh on ignition flare
    const noise = ctx.createBufferSource();
    noise.buffer = createNoiseBuffer(ctx, totalDur);
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = "bandpass";
    noiseFilter.frequency.setValueAtTime(420, now);
    noiseFilter.frequency.exponentialRampToValueAtTime(900, now + 0.4);
    noiseFilter.Q.value = 1.4;
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.0001, now);
    noiseGain.gain.linearRampToValueAtTime(0.025, now + 0.32);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);
    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc3.start(now);
    noise.start(now);

    osc1.stop(now + totalDur + 0.02);
    osc2.stop(now + totalDur + 0.02);
    osc3.stop(now + totalDur + 0.02);
    noise.stop(now + totalDur + 0.02);

    activeStopper = () => {
      const t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), t);
      master.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
      osc1.stop(t + 0.06);
      osc2.stop(t + 0.06);
      osc3.stop(t + 0.06);
      noise.stop(t + 0.06);
    };
  } catch {
    // ignore Web Audio autoplay restrictions
  }
}

export function playIvtecCruisePull(ctx: AudioContext | null, distanceKm = 300) {
  if (!ctx) return;
  stopPreviousVoice();

  try {
    if (ctx.state === "suspended") {
      void ctx.resume();
    }
    const now = ctx.currentTime;
    const pullDur = 1.38;
    // Scale peak RPM smoothly between ~3,100 RPM and ~3,800 RPM based on leg distance
    const peakFund = 96 + Math.min(24, (distanceKm / 420) * 24);

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.connect(ctx.destination);

    const shaper = ctx.createWaveShaper();
    shaper.curve = getWarmDriveCurve();

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.Q.value = 2.6;
    filter.frequency.setValueAtTime(220, now);
    filter.frequency.exponentialRampToValueAtTime(680, now + 0.62);
    filter.frequency.exponentialRampToValueAtTime(240, now + pullDur);

    shaper.connect(filter);
    filter.connect(master);

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const osc3 = ctx.createOscillator();
    osc1.type = "sawtooth";
    osc2.type = "triangle";
    osc3.type = "sine";

    const g1 = ctx.createGain();
    const g2 = ctx.createGain();
    const g3 = ctx.createGain();
    g1.gain.value = 0.48;
    g2.gain.value = 0.36;
    g3.gain.value = 0.24;

    osc1.connect(g1);
    osc2.connect(g2);
    osc3.connect(g3);
    g1.connect(shaper);
    g2.connect(shaper);
    g3.connect(shaper);

    // Linear CVT sweep: ~1,650 RPM -> peak i-VTEC pull -> calm settle to silence
    osc1.frequency.setValueAtTime(54, now);
    osc1.frequency.exponentialRampToValueAtTime(peakFund, now + 0.65);
    osc1.frequency.exponentialRampToValueAtTime(48, now + pullDur);

    osc2.frequency.setValueAtTime(108, now);
    osc2.frequency.exponentialRampToValueAtTime(peakFund * 2, now + 0.65);
    osc2.frequency.exponentialRampToValueAtTime(96, now + pullDur);

    osc3.frequency.setValueAtTime(162, now);
    osc3.frequency.exponentialRampToValueAtTime(peakFund * 3, now + 0.65);
    osc3.frequency.exponentialRampToValueAtTime(144, now + pullDur);

    master.gain.linearRampToValueAtTime(0.115, now + 0.22);
    master.gain.setValueAtTime(0.115, now + 0.65);
    master.gain.exponentialRampToValueAtTime(0.0001, now + pullDur);

    // Soft induction air rush during acceleration
    const noise = ctx.createBufferSource();
    noise.buffer = createNoiseBuffer(ctx, pullDur);
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = "bandpass";
    noiseFilter.frequency.setValueAtTime(380, now);
    noiseFilter.frequency.exponentialRampToValueAtTime(1150, now + 0.65);
    noiseFilter.frequency.exponentialRampToValueAtTime(420, now + pullDur);
    noiseFilter.Q.value = 1.2;
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.0001, now);
    noiseGain.gain.linearRampToValueAtTime(0.022, now + 0.45);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + pullDur);
    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(ctx.destination);

    // Subtle checkpoint arrival chime as car lands at destination
    const chime = ctx.createOscillator();
    const chimeGain = ctx.createGain();
    chime.type = "sine";
    chime.frequency.setValueAtTime(523.25, now + 1.05);
    chime.frequency.exponentialRampToValueAtTime(783.99, now + 1.18);
    chimeGain.gain.setValueAtTime(0.0001, now + 1.05);
    chimeGain.gain.linearRampToValueAtTime(0.032, now + 1.09);
    chimeGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.42);
    chime.connect(chimeGain);
    chimeGain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc3.start(now);
    noise.start(now);
    chime.start(now + 1.05);

    osc1.stop(now + pullDur + 0.03);
    osc2.stop(now + pullDur + 0.03);
    osc3.stop(now + pullDur + 0.03);
    noise.stop(now + pullDur + 0.03);
    chime.stop(now + 1.45);

    activeStopper = () => {
      const t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), t);
      master.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
      chimeGain.gain.cancelScheduledValues(t);
      chimeGain.gain.setValueAtTime(0.0001, t);
      osc1.stop(t + 0.05);
      osc2.stop(t + 0.05);
      osc3.stop(t + 0.05);
      noise.stop(t + 0.05);
      chime.stop(t + 0.05);
    };
  } catch {
    // ignore audio errors
  }
}

export function silenceIvtecAudio() {
  stopPreviousVoice();
}
