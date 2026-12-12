// JILI Super Ace Web Audio Synthesizer:
// Continuous upbeat Casino Swing-Jazz background music loop + authentic slot & card SFX

let saAudioCtx: AudioContext | null = null;
let musicMasterGain: GainNode | null = null;
let sfxMasterGain: GainNode | null = null;
let sfxEchoInput: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;

let schedulerTimer: number | null = null;
let isMusicPlaying = false;
let isMusicMuted = false;
let isSfxMuted = false;
let nextStepTime = 0;
let currentStep = 0;

// 124 BPM swing-jazz groove: 16th-note step = ~120.9ms
const TEMPO_BPM = 124;
const SIXTEENTH_SEC = 60 / TEMPO_BPM / 4;
const TOTAL_STEPS = 64; // 4 bars of 16 sixteenth notes

function ensureAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;

    if (!saAudioCtx) {
      saAudioCtx = new Ctx();
      musicMasterGain = saAudioCtx.createGain();
      musicMasterGain.gain.value = isMusicMuted ? 0 : 0.22;
      musicMasterGain.connect(saAudioCtx.destination);

      sfxMasterGain = saAudioCtx.createGain();
      sfxMasterGain.gain.value = isSfxMuted ? 0 : 0.48;
      sfxMasterGain.connect(saAudioCtx.destination);

      // Stereo-style casino hall delay/echo loop for win chimes & fanfare
      const delay = saAudioCtx.createDelay(0.5);
      delay.delayTime.value = 0.145;
      const feedback = saAudioCtx.createGain();
      feedback.gain.value = 0.26;
      const wetFilter = saAudioCtx.createBiquadFilter();
      wetFilter.type = 'highpass';
      wetFilter.frequency.value = 700;
      const wetGain = saAudioCtx.createGain();
      wetGain.gain.value = 0.28;

      sfxEchoInput = saAudioCtx.createGain();
      sfxEchoInput.gain.value = 1;
      sfxEchoInput.connect(sfxMasterGain);
      sfxEchoInput.connect(delay);
      delay.connect(wetFilter);
      wetFilter.connect(feedback);
      feedback.connect(delay);
      wetFilter.connect(wetGain);
      wetGain.connect(sfxMasterGain);

      // Pre-build short white noise buffer for swing hi-hat, brush snare, & lightning crackle
      const bufferSize = Math.floor(saAudioCtx.sampleRate * 0.35);
      noiseBuffer = saAudioCtx.createBuffer(1, bufferSize, saAudioCtx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }

    if (saAudioCtx.state === 'suspended') {
      saAudioCtx.resume().catch(() => {});
    }

    return saAudioCtx;
  } catch {
    return null;
  }
}

// MIDI note helper
function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Walking upright/synth jazz bass pattern across 4 bars (Cm7 -> Fm7 -> Ab7 -> G7)
// Values are MIDI notes (or null for rest)
const BASS_PATTERN: Array<number | null> = [
  // Bar 1: Cm7 (C2, G2, Eb2, G2)
  36, null, null, null, 43, null, null, 46, 39, null, null, null, 43, null, 46, null,
  // Bar 2: Fm7 (F2, C3, Ab2, C3)
  41, null, null, null, 48, null, null, 46, 44, null, null, null, 48, null, 44, null,
  // Bar 3: Ab7 -> Eb (Ab2, Eb3, C3, Bb2)
  44, null, null, null, 51, null, null, 48, 43, null, null, null, 46, null, 44, null,
  // Bar 4: G7alt turnaround (G2, B2, D3, F2)
  43, null, null, null, 47, null, null, 50, 41, null, null, 43, 47, null, 43, null,
];

// Jazz piano/organ chord stabs (steps on off-beats and swing accents)
const CHORD_VOICINGS: Record<number, number[]> = {
  0: [60, 63, 67, 70], // Cm7
  6: [60, 63, 67, 70],
  10: [60, 63, 67, 70],
  16: [65, 68, 72, 75], // Fm7
  22: [65, 68, 72, 75],
  26: [65, 68, 72, 75],
  32: [68, 72, 75, 78], // Ab7
  38: [63, 67, 70, 74], // EbMaj7
  42: [63, 67, 70, 74],
  48: [67, 71, 74, 77], // G7
  54: [67, 71, 74, 77],
  60: [67, 71, 75, 77], // G7#5
};

// Catchy casino big-band brass melody hook
const BRASS_MELODY: Record<number, { midi: number; dur: number }> = {
  0: { midi: 72, dur: 0.16 }, // C5
  3: { midi: 75, dur: 0.14 }, // Eb5
  6: { midi: 79, dur: 0.2 }, // G5
  10: { midi: 78, dur: 0.14 }, // Gb5 (blue note!)
  12: { midi: 75, dur: 0.22 }, // Eb5

  16: { midi: 77, dur: 0.16 }, // F5
  19: { midi: 80, dur: 0.14 }, // Ab5
  22: { midi: 79, dur: 0.24 }, // G5
  28: { midi: 75, dur: 0.14 }, // Eb5

  32: { midi: 80, dur: 0.16 }, // Ab5
  35: { midi: 79, dur: 0.14 }, // G5
  38: { midi: 75, dur: 0.2 }, // Eb5
  42: { midi: 74, dur: 0.14 }, // D5

  48: { midi: 79, dur: 0.18 }, // G5
  52: { midi: 77, dur: 0.14 }, // F5
  55: { midi: 75, dur: 0.14 }, // Eb5
  58: { midi: 74, dur: 0.16 }, // D5
  61: { midi: 71, dur: 0.2 }, // B4
};

function scheduleKick(ctx: AudioContext, time: number) {
  if (!musicMasterGain) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(115, time);
  osc.frequency.exponentialRampToValueAtTime(42, time + 0.09);

  gain.gain.setValueAtTime(0.32, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);

  osc.connect(gain);
  gain.connect(musicMasterGain);
  osc.start(time);
  osc.stop(time + 0.13);
}

function scheduleBrushSnare(ctx: AudioContext, time: number) {
  if (!musicMasterGain || !noiseBuffer) return;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 2600;
  filter.Q.value = 0.9;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.11, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.08);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(musicMasterGain);
  src.start(time);
  src.stop(time + 0.09);
}

function scheduleRideHat(ctx: AudioContext, time: number, accent: boolean) {
  if (!musicMasterGain || !noiseBuffer) return;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = 6500;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(accent ? 0.065 : 0.032, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + (accent ? 0.07 : 0.04));

  src.connect(filter);
  filter.connect(gain);
  gain.connect(musicMasterGain);
  src.start(time);
  src.stop(time + 0.08);
}

function scheduleBass(ctx: AudioContext, time: number, midi: number) {
  if (!musicMasterGain) return;
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(midiToFreq(midi), time);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(480, time);

  gain.gain.setValueAtTime(0.001, time);
  gain.gain.linearRampToValueAtTime(0.26, time + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.24);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(musicMasterGain);
  osc.start(time);
  osc.stop(time + 0.26);
}

function scheduleChord(ctx: AudioContext, time: number, notes: number[]) {
  if (!musicMasterGain) return;
  notes.forEach((midi) => {
    if (!musicMasterGain) return;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(midiToFreq(midi), time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, time);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.032, time + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.14);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(musicMasterGain);
    osc.start(time);
    osc.stop(time + 0.16);
  });
}

function scheduleBrass(ctx: AudioContext, time: number, midi: number, dur: number) {
  if (!musicMasterGain) return;
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(midiToFreq(midi), time);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(950, time);
  filter.frequency.exponentialRampToValueAtTime(2400, time + 0.04);
  filter.frequency.exponentialRampToValueAtTime(1100, time + dur);

  gain.gain.setValueAtTime(0.001, time);
  gain.gain.linearRampToValueAtTime(0.075, time + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(musicMasterGain);
  osc.start(time);
  osc.stop(time + dur + 0.02);
}

function scheduleStep(ctx: AudioContext, stepIdx: number, stepTime: number) {
  // Add subtle swing push on odd 16th/8th offbeats
  const isSwungOffbeat = stepIdx % 4 === 2 || stepIdx % 4 === 3;
  const swungTime = stepTime + (isSwungOffbeat ? SIXTEENTH_SEC * 0.22 : 0);

  const beatStep = stepIdx % 16;

  // Kick on 1 & 3 (and syncopated pickup on step 14 of bar 2/4)
  if (beatStep === 0 || beatStep === 8 || (stepIdx % 32 === 30)) {
    scheduleKick(ctx, swungTime);
  }

  // Brush snare on 2 & 4
  if (beatStep === 4 || beatStep === 12) {
    scheduleBrushSnare(ctx, swungTime);
  }

  // Jazz ride cymbal pattern: 1, 2, 2-and, 3, 4, 4-and
  if (beatStep === 0 || beatStep === 4 || beatStep === 7 || beatStep === 8 || beatStep === 12 || beatStep === 15) {
    scheduleRideHat(ctx, swungTime, beatStep === 4 || beatStep === 12);
  }

  // Walking bass
  const bassMidi = BASS_PATTERN[stepIdx];
  if (bassMidi !== null && bassMidi !== undefined) {
    scheduleBass(ctx, swungTime, bassMidi);
  }

  // Piano/Organ comping chords
  const chordNotes = CHORD_VOICINGS[stepIdx];
  if (chordNotes) {
    scheduleChord(ctx, swungTime, chordNotes);
  }

  // Brass melody
  const melody = BRASS_MELODY[stepIdx];
  if (melody) {
    scheduleBrass(ctx, swungTime, melody.midi, melody.dur);
  }
}

function runScheduler() {
  if (!isMusicPlaying) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;

  const lookaheadSec = 0.14;
  while (nextStepTime < ctx.currentTime + lookaheadSec) {
    scheduleStep(ctx, currentStep, nextStepTime);
    nextStepTime += SIXTEENTH_SEC;
    currentStep = (currentStep + 1) % TOTAL_STEPS;
  }
}

export function startSuperAceMusic(): void {
  const ctx = ensureAudioContext();
  if (!ctx) return;

  if (musicMasterGain) {
    musicMasterGain.gain.setTargetAtTime(isMusicMuted ? 0 : 0.22, ctx.currentTime, 0.08);
  }

  if (isMusicPlaying) return;
  isMusicPlaying = true;
  currentStep = 0;
  nextStepTime = ctx.currentTime + 0.06;

  if (schedulerTimer !== null) {
    window.clearInterval(schedulerTimer);
  }
  schedulerTimer = window.setInterval(runScheduler, 35);
}

export function stopSuperAceMusic(): void {
  isMusicPlaying = false;
  if (schedulerTimer !== null) {
    window.clearInterval(schedulerTimer);
    schedulerTimer = null;
  }
}

let isVoiceMuted = false;

export function setSuperAceAudioState(
  musicMuted: boolean,
  sfxMuted: boolean,
  voiceMuted = isVoiceMuted
): void {
  isMusicMuted = musicMuted;
  isSfxMuted = sfxMuted;
  isVoiceMuted = voiceMuted;
  if (isVoiceMuted && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
  if (saAudioCtx) {
    if (musicMasterGain) {
      musicMasterGain.gain.setTargetAtTime(musicMuted ? 0 : 0.22, saAudioCtx.currentTime, 0.06);
    }
    if (sfxMasterGain) {
      sfxMasterGain.gain.setTargetAtTime(sfxMuted ? 0 : 0.45, saAudioCtx.currentTime, 0.04);
    }
  }
}

export function stopSuperAceVoice(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}

export function speakSuperAceFemaleCallout(text: string): void {
  if (isVoiceMuted || isSfxMuted) return;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

  try {
    const synth = window.speechSynthesis;
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    const voices = synth.getVoices();
    const preferredFemale =
      voices.find((v) =>
        /samantha|victoria|karen|tessa|zira|jenny|aria|google uk english female|google us english|female|woman/i.test(
          v.name
        )
      ) || voices.find((v) => /^en/i.test(v.lang));

    if (preferredFemale) {
      utterance.voice = preferredFemale;
    }
    utterance.lang = 'en-US';
    utterance.pitch = 1.28; // Lively, excited female JILI casino announcer voice
    utterance.rate = 1.07;
    utterance.volume = 0.96;

    synth.speak(utterance);
  } catch {
    // Ignore speech synthesis errors on restricted browsers
  }
}

export type SuperAceSfxType =
  | 'button'
  | 'spin'
  | 'reelStop'
  | 'lightningStrike'
  | 'cascadeWin'
  | 'coinTick'
  | 'coinShower'
  | 'goldenFlip'
  | 'scatterLand'
  | 'freeSpinTrigger'
  | 'bigWin';

export function playSuperAceSfx(type: SuperAceSfxType, comboStep = 0): void {
  if (isSfxMuted) return;
  const ctx = ensureAudioContext();
  if (!ctx || !sfxMasterGain) return;

  const now = ctx.currentTime;
  const outNode = sfxEchoInput || sfxMasterGain;

  const tone = (
    freq: number,
    endFreq: number,
    dur: number,
    delay = 0,
    wave: OscillatorType = 'triangle',
    vol = 0.22,
    useEcho = false
  ) => {
    const target = useEcho ? outNode : sfxMasterGain;
    if (!target) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now + delay);
    osc.frequency.exponentialRampToValueAtTime(Math.max(35, endFreq), now + delay + dur);

    gain.gain.setValueAtTime(0.001, now + delay);
    gain.gain.linearRampToValueAtTime(vol, now + delay + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);

    osc.connect(gain);
    gain.connect(target);
    osc.start(now + delay);
    osc.stop(now + delay + dur + 0.02);
  };

  const crackle = (dur: number, freq: number, vol = 0.16, delay = 0) => {
    if (!noiseBuffer || !sfxMasterGain) return;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = 1.4;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, now + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(outNode);
    src.start(now + delay);
    src.stop(now + delay + dur + 0.02);
  };

  switch (type) {
    case 'button':
      tone(960, 1340, 0.055, 0, 'sine', 0.17);
      break;

    case 'spin':
      for (let i = 0; i < 5; i++) {
        tone(340 + i * 55, 220 + i * 30, 0.055, i * 0.045, 'triangle', 0.18);
      }
      break;

    case 'reelStop':
      tone(250 + comboStep * 32, 130, 0.075, 0, 'triangle', 0.23);
      break;

    case 'lightningStrike':
      // Crisp electric lightning snap + downward plasma zap
      crackle(0.16, 4200, 0.24, 0);
      tone(1900, 260, 0.14, 0, 'sawtooth', 0.13, true);
      tone(110, 46, 0.2, 0.02, 'sine', 0.32);
      break;

    case 'coinTick':
      tone(2750 + (comboStep % 3) * 180, 3600, 0.045, 0, 'sine', 0.09);
      break;

    case 'cascadeWin': {
      // Dramatic Super Ace impact + lightning sizzle + echo bell cascade + coin shimmer
      const pitchShift = Math.pow(1.12246, Math.min(comboStep, 4) * 2);
      tone(125, 45, 0.22, 0, 'sine', 0.38);
      crackle(0.1, 3600, 0.12, 0);
      tone(523.25 * pitchShift, 659.25 * pitchShift, 0.14, 0, 'triangle', 0.24, true);
      tone(659.25 * pitchShift, 783.99 * pitchShift, 0.16, 0.06, 'sine', 0.24, true);
      tone(783.99 * pitchShift, 1046.5 * pitchShift, 0.26, 0.12, 'sine', 0.27, true);
      [0.04, 0.1, 0.16, 0.22, 0.28].forEach((d, idx) => {
        tone(2400 + idx * 240, 3300 + idx * 200, 0.065, d, 'sine', 0.095, true);
      });
      break;
    }

    case 'coinShower':
      for (let i = 0; i < 14; i++) {
        const f = 2150 + (i % 6) * 290;
        tone(f, f * 1.16, 0.075, i * 0.05, 'sine', 0.11, true);
      }
      break;

    case 'goldenFlip':
      crackle(0.08, 4800, 0.11, 0);
      [880, 1108.73, 1318.51, 1760, 2093].forEach((f, idx) => {
        tone(f, f * 1.02, 0.16, idx * 0.038, 'sine', 0.2, true);
      });
      break;

    case 'scatterLand':
      tone(160, 58, 0.24, 0, 'sine', 0.38);
      tone(783.99, 1567.98, 0.28, 0.02, 'triangle', 0.24, true);
      break;

    case 'freeSpinTrigger':
      tone(140, 48, 0.3, 0, 'sine', 0.42);
      crackle(0.18, 3800, 0.18, 0);
      [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((f, idx) => {
        tone(f, f * 1.03, 0.26, idx * 0.065, 'sawtooth', 0.16, true);
      });
      break;

    case 'bigWin':
      // Full JILI Super Ace Jackpot Celebration: sub drop + lightning + brass fanfare + 18-coin rain
      tone(115, 40, 0.38, 0, 'sine', 0.45);
      crackle(0.22, 4200, 0.2, 0);
      [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98, 2093].forEach((f, idx) => {
        tone(f, f * 1.02, 0.28, idx * 0.055, 'triangle', 0.25, true);
        tone(f * 0.5, f * 0.5, 0.24, idx * 0.055, 'sawtooth', 0.1, false);
      });
      for (let i = 0; i < 18; i++) {
        const cf = 2200 + (i % 6) * 280;
        tone(cf, cf * 1.15, 0.08, 0.1 + i * 0.045, 'sine', 0.11, true);
      }
      break;
  }
}
