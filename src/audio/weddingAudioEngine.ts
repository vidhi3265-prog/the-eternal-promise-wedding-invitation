export interface AudioEngineState {
  initialized: boolean;
  muted: boolean;
  sfxEnabled: boolean;
  volume: number;
  activeSlideIndex: number;
}

interface WorshipMeasure {
  bass: number;
  arpeggio: number[];
  melody: number[];
}

interface WorshipChapterScore {
  stepMs: number;
  padEnabled: boolean;
  strumAccent: boolean;
  measures: WorshipMeasure[];
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Uplifting Christian acoustic worship progressions (I - V/7 - vi7 - IVadd9)
const WORSHIP_SCORES: Record<number, WorshipChapterScore> = {
  0: {
    // 01. Welcome: Uplifting G major acoustic worship prelude (G - D/F# - Em7 - Cadd9)
    stepMs: 360,
    padEnabled: true,
    strumAccent: true,
    measures: [
      { bass: 43, arpeggio: [55, 59, 62, 67, 62, 59, 67, 62], melody: [71, 0, 74, 0, 76, 0, 74, 0] },
      { bass: 42, arpeggio: [54, 57, 62, 66, 62, 57, 66, 62], melody: [74, 0, 71, 0, 69, 0, 71, 0] },
      { bass: 40, arpeggio: [52, 55, 59, 64, 59, 55, 64, 59], melody: [67, 0, 71, 0, 74, 0, 72, 0] },
      { bass: 48, arpeggio: [55, 60, 62, 67, 62, 60, 67, 62], melody: [72, 0, 71, 0, 67, 0, 69, 0] },
    ],
  },
  1: {
    // 02. Invitation: Luminous D major worship chorus (D - A/C# - Bm7 - Gadd9)
    stepMs: 350,
    padEnabled: true,
    strumAccent: true,
    measures: [
      { bass: 50, arpeggio: [57, 62, 66, 69, 66, 62, 69, 66], melody: [74, 0, 78, 0, 81, 0, 78, 0] },
      { bass: 49, arpeggio: [57, 61, 64, 69, 64, 61, 69, 64], melody: [76, 0, 74, 0, 73, 0, 74, 0] },
      { bass: 47, arpeggio: [54, 59, 62, 66, 62, 59, 66, 62], melody: [71, 0, 74, 0, 78, 0, 76, 0] },
      { bass: 43, arpeggio: [55, 59, 62, 67, 62, 59, 67, 62], melody: [74, 0, 71, 0, 69, 0, 71, 0] },
    ],
  },
  2: {
    // 03. Couple: Tender fingerpicked C major worship ballad (C - G/B - Am7 - Fmaj7)
    stepMs: 380,
    padEnabled: false,
    strumAccent: false,
    measures: [
      { bass: 48, arpeggio: [55, 60, 64, 67, 64, 60, 67, 64], melody: [72, 0, 76, 0, 79, 0, 76, 0] },
      { bass: 47, arpeggio: [55, 59, 62, 67, 62, 59, 67, 62], melody: [74, 0, 72, 0, 71, 0, 67, 0] },
      { bass: 45, arpeggio: [52, 57, 60, 64, 60, 57, 64, 60], melody: [69, 0, 72, 0, 76, 0, 74, 0] },
      { bass: 41, arpeggio: [53, 57, 60, 64, 60, 57, 64, 60], melody: [72, 0, 69, 0, 67, 0, 69, 0] },
    ],
  },
  3: {
    // 04. Story: Warm sunlit acoustic progression in E major (E - B/D# - C#m7 - Aadd9)
    stepMs: 340,
    padEnabled: false,
    strumAccent: true,
    measures: [
      { bass: 40, arpeggio: [52, 56, 59, 64, 59, 56, 64, 59], melody: [68, 0, 71, 0, 76, 0, 75, 0] },
      { bass: 39, arpeggio: [51, 54, 59, 63, 59, 54, 63, 59], melody: [75, 0, 71, 0, 68, 0, 71, 0] },
      { bass: 49, arpeggio: [56, 61, 64, 68, 64, 61, 68, 64], melody: [73, 0, 76, 0, 80, 0, 78, 0] },
      { bass: 45, arpeggio: [52, 57, 59, 64, 59, 57, 64, 59], melody: [76, 0, 73, 0, 71, 0, 68, 0] },
    ],
  },
  4: {
    // 05. Ceremony: Reverent Sanctuary F major worship with warm pad (F - C/E - Dm7 - Bbadd9)
    stepMs: 410,
    padEnabled: true,
    strumAccent: false,
    measures: [
      { bass: 41, arpeggio: [53, 57, 60, 65, 60, 57, 65, 60], melody: [69, 0, 72, 0, 77, 0, 74, 0] },
      { bass: 40, arpeggio: [52, 55, 60, 64, 60, 55, 64, 60], melody: [72, 0, 70, 0, 69, 0, 67, 0] },
      { bass: 50, arpeggio: [57, 60, 62, 65, 62, 60, 65, 62], melody: [69, 0, 72, 0, 74, 0, 72, 0] },
      { bass: 46, arpeggio: [53, 58, 60, 65, 60, 58, 65, 60], melody: [70, 0, 69, 0, 65, 0, 67, 0] },
    ],
  },
  5: {
    // 06. Reception: Joyful rhythmic A major acoustic celebration (A - E/G# - F#m7 - Dadd9)
    stepMs: 320,
    padEnabled: true,
    strumAccent: true,
    measures: [
      { bass: 45, arpeggio: [52, 57, 61, 64, 61, 57, 64, 61], melody: [73, 0, 76, 0, 81, 0, 78, 0] },
      { bass: 44, arpeggio: [52, 56, 59, 64, 59, 56, 64, 59], melody: [76, 0, 75, 0, 73, 0, 71, 0] },
      { bass: 42, arpeggio: [54, 57, 61, 66, 61, 57, 66, 61], melody: [73, 0, 76, 0, 78, 0, 76, 0] },
      { bass: 50, arpeggio: [57, 62, 64, 69, 64, 62, 69, 64], melody: [74, 0, 73, 0, 69, 0, 71, 0] },
    ],
  },
  6: {
    // 07. RSVP & Blessings: Soaring Bb major worship finale (Bb - F/A - Gm7 - Ebadd9)
    stepMs: 365,
    padEnabled: true,
    strumAccent: true,
    measures: [
      { bass: 46, arpeggio: [53, 58, 62, 65, 62, 58, 65, 62], melody: [74, 0, 77, 0, 82, 0, 79, 0] },
      { bass: 45, arpeggio: [53, 57, 60, 65, 60, 57, 65, 60], melody: [77, 0, 74, 0, 72, 0, 74, 0] },
      { bass: 43, arpeggio: [55, 58, 62, 67, 62, 58, 67, 62], melody: [70, 0, 74, 0, 77, 0, 75, 0] },
      { bass: 51, arpeggio: [58, 63, 65, 70, 65, 63, 70, 65], melody: [75, 0, 74, 0, 70, 0, 72, 0] },
    ],
  },
};

class WeddingAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private echoDelay: DelayNode | null = null;
  private timerId: number | null = null;
  private stepIndex = 0;
  private state: AudioEngineState = {
    initialized: false,
    muted: false,
    sfxEnabled: true,
    volume: 0.45,
    activeSlideIndex: 0,
  };

  public getState(): AudioEngineState {
    return { ...this.state };
  }

  public startFromInteraction(slideIndex: number): void {
    this.state.activeSlideIndex = slideIndex;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      // Subtle warm acoustic room echo
      this.echoDelay = this.ctx.createDelay(1.0);
      this.echoDelay.delayTime.value = 0.24;
      const echoFeedback = this.ctx.createGain();
      echoFeedback.gain.value = 0.22;
      const echoFilter = this.ctx.createBiquadFilter();
      echoFilter.type = 'lowpass';
      echoFilter.frequency.value = 1800;

      this.musicGain.connect(this.masterGain);
      this.musicGain.connect(this.echoDelay);
      this.echoDelay.connect(echoFilter);
      echoFilter.connect(echoFeedback);
      echoFeedback.connect(this.echoDelay);
      echoFilter.connect(this.masterGain);

      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.syncGains();
      this.state.initialized = true;
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    if (this.timerId === null) {
      this.stepIndex = 0;
      this.scheduleLoop();
    }
  }

  public setSlide(slideIndex: number): void {
    const clamped = Math.min(Math.max(slideIndex, 0), 6);
    if (this.state.activeSlideIndex === clamped) return;
    this.state.activeSlideIndex = clamped;
    this.stepIndex = 0;
    if (this.state.initialized && this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
      this.scheduleLoop();
    }
  }

  public setMuted(muted: boolean): void {
    this.state.muted = muted;
    this.syncGains();
  }

  public setVolume(volume: number): void {
    this.state.volume = Math.min(Math.max(volume, 0), 1);
    this.syncGains();
  }

  public setSfxEnabled(enabled: boolean): void {
    this.state.sfxEnabled = enabled;
    this.syncGains();
  }

  public playSealBreak(): void {
    if (!this.ctx || !this.sfxGain || !this.state.sfxEnabled || this.state.muted) return;
    const now = this.ctx.currentTime;
    // Joyful acoustic worship harp/guitar sweep on breaking the seal
    [62, 67, 71, 74, 79].forEach((midi, idx) => {
      this.triggerAcousticGuitarString(midiToFreq(midi), now + idx * 0.065, 1.8, 0.085, this.sfxGain!);
    });
  }

  public playConfirmChime(): void {
    if (!this.ctx || !this.sfxGain || !this.state.sfxEnabled || this.state.muted) return;
    const now = this.ctx.currentTime;
    [67, 71, 74, 79].forEach((midi, idx) => {
      this.triggerAcousticGuitarString(midiToFreq(midi), now + idx * 0.07, 1.6, 0.075, this.sfxGain!);
    });
  }

  private syncGains(): void {
    if (!this.ctx || !this.masterGain || !this.musicGain || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const effectiveMaster = this.state.muted ? 0 : this.state.volume;
    this.masterGain.gain.setTargetAtTime(effectiveMaster, now, 0.08);
    this.musicGain.gain.setTargetAtTime(0.68, now, 0.08);
    this.sfxGain.gain.setTargetAtTime(this.state.sfxEnabled ? 0.85 : 0, now, 0.05);
  }

  private scheduleLoop(): void {
    const score = WORSHIP_SCORES[this.state.activeSlideIndex] || WORSHIP_SCORES[0];
    this.playStep(score);
    this.timerId = window.setInterval(() => {
      const activeScore = WORSHIP_SCORES[this.state.activeSlideIndex] || WORSHIP_SCORES[0];
      this.playStep(activeScore);
    }, score.stepMs);
  }

  private playStep(score: WorshipChapterScore): void {
    if (!this.ctx || !this.musicGain || this.state.muted || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const measureIdx = Math.floor(this.stepIndex / 8) % score.measures.length;
    const beatInMeasure = this.stepIndex % 8;
    const measure = score.measures[measureIdx];
    const target = this.musicGain;

    // Downbeat bass + optional strum/pad
    if (beatInMeasure === 0) {
      this.triggerAcousticGuitarString(midiToFreq(measure.bass), now, 2.7, 0.14, target);
      if (score.strumAccent) {
        // Gentle down-strum on root + 5th + octave
        this.triggerAcousticGuitarString(midiToFreq(measure.arpeggio[0]), now + 0.03, 2.2, 0.075, target);
        this.triggerAcousticGuitarString(midiToFreq(measure.arpeggio[2]), now + 0.06, 2.1, 0.065, target);
      }
      if (score.padEnabled) {
        this.triggerWarmWorshipPad(midiToFreq(measure.arpeggio[1]), now, 2.8, 0.038, target);
        this.triggerWarmWorshipPad(midiToFreq(measure.arpeggio[2]), now, 2.8, 0.032, target);
      }
    }

    // Secondary strum lift on beat 4
    if (beatInMeasure === 4 && score.strumAccent) {
      this.triggerAcousticGuitarString(midiToFreq(measure.bass + 12), now, 1.9, 0.07, target);
    }

    // Fingerpicked guitar arpeggio note
    const arpMidi = measure.arpeggio[beatInMeasure];
    this.triggerAcousticGuitarString(midiToFreq(arpMidi), now, 1.45, 0.095, target);

    // Expressive worship lead melody note
    const leadMidi = measure.melody[beatInMeasure];
    if (leadMidi > 0) {
      this.triggerWorshipLead(midiToFreq(leadMidi), now + 0.01, 1.5, 0.075, target);
    }

    this.stepIndex += 1;
  }

  private triggerAcousticGuitarString(
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number,
    destination: AudioNode,
  ): void {
    if (!this.ctx) return;
    const fundamental = this.ctx.createOscillator();
    const harmonic = this.ctx.createOscillator();
    const harmonicGain = this.ctx.createGain();
    const bodyFilter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    fundamental.type = 'triangle';
    fundamental.frequency.setValueAtTime(freq, startTime);

    harmonic.type = 'sine';
    harmonic.frequency.setValueAtTime(freq * 2, startTime);
    harmonicGain.gain.setValueAtTime(0.28, startTime);

    // Bright pick attack settling into warm cedar guitar resonance
    bodyFilter.type = 'lowpass';
    bodyFilter.frequency.setValueAtTime(3200, startTime);
    bodyFilter.frequency.exponentialRampToValueAtTime(620, startTime + duration * 0.75);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    fundamental.connect(bodyFilter);
    harmonic.connect(harmonicGain);
    harmonicGain.connect(bodyFilter);
    bodyFilter.connect(env);
    env.connect(destination);

    fundamental.start(startTime);
    harmonic.start(startTime);
    fundamental.stop(startTime + duration + 0.06);
    harmonic.stop(startTime + duration + 0.06);
  }

  private triggerWorshipLead(
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number,
    destination: AudioNode,
  ): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, startTime);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + 0.045);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(env);
    env.connect(destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.06);
  }

  private triggerWarmWorshipPad(
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number,
    destination: AudioNode,
  ): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(840, startTime);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + 0.65);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(env);
    env.connect(destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.06);
  }
}

export const weddingAudio = new WeddingAudioEngine();
