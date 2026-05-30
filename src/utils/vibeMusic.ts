// Procedural Dynamic Audio Engine for ZEROHUB
// Generates continuous, beautiful ambient soundtracks using Web Audio API synthesis.
// No external assets required — 100% self-contained, real-time audio.

export type MusicVibe = 'chill-lofi' | 'synthwave' | 'space-ambient' | 'acoustic-fantasy' | 'epic-orchestral';

const NOTE_FREQS: Record<string, number> = {
  // Octave 2
  C2: 65.41, D2: 73.42, E2: 82.41, F2: 87.31, G2: 98.00, A2: 110.00, B2: 123.47,
  // Octave 3
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, B3: 246.94,
  // Octave 4
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
  // Octave 5
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, B5: 987.77,
  // Octave 6
  C6: 1046.50, D6: 1174.66, E6: 1318.51, G6: 1567.98, A6: 1760.00
};

// Curated chord progressions for our Vibes
const PROGRESSIONS: Record<MusicVibe, string[][]> = {
  'chill-lofi': [
    ['A2', 'C3', 'E3', 'G3'], // Am7
    ['D2', 'F3', 'A3', 'C4'], // Dm7
    ['G2', 'B3', 'D3', 'F3'], // G7
    ['C2', 'E3', 'G3', 'B3']  // Cmaj7
  ],
  'synthwave': [
    ['A2', 'E3', 'A3', 'C4'], // Am
    ['F2', 'C3', 'F3', 'A3'], // F
    ['G2', 'D3', 'G3', 'B3'], // G
    ['E2', 'B2', 'E3', 'G3']  // Em
  ],
  'space-ambient': [
    ['C2', 'G2', 'D3', 'E3', 'B3'], // Cmaj9
    ['F2', 'C3', 'G3', 'A3', 'E4'], // Fmaj9
    ['A2', 'E3', 'B3', 'C4', 'G4'], // Am9
    ['G2', 'F3', 'B3', 'D4', 'A4']  // G11
  ],
  'acoustic-fantasy': [
    ['C2', 'E3', 'G3', 'B3', 'D4'], // Cmaj9
    ['D2', 'A2', 'D3', 'F#3', 'E4'], // Dadd9
    ['E2', 'G2', 'B3', 'E4', 'G4'], // Em7
    ['G2', 'D3', 'G3', 'B3', 'D4']  // G6
  ],
  'epic-orchestral': [
    ['A2', 'E3', 'A3', 'C4'], // Am (heavy fifths)
    ['G2', 'D3', 'G3', 'B3'], // G
    ['F2', 'C3', 'F3', 'A3'], // F
    ['E2', 'B2', 'E3', 'G#3'] // E major resolution
  ]
};

const SCALES: Record<MusicVibe, string[]> = {
  'chill-lofi': ['A4', 'C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'E6'], // Pentatonic Minor
  'synthwave': ['A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5', 'A5'], // Natural Minor
  'space-ambient': ['C4', 'E4', 'G4', 'B4', 'D5', 'E5', 'G5', 'B5', 'D6'], // Celestial Major
  'acoustic-fantasy': ['E4', 'G4', 'A4', 'B4', 'D5', 'E5', 'G5', 'A5', 'B5'],// Mixolydian/Lydian mood
  'epic-orchestral': ['A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G#5', 'A5'] // Harmonic Minor
};

class VibeMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isPlaying: boolean = false;
  private timerId: any = null;
  
  // Audio state
  private vibe: MusicVibe = 'chill-lofi';
  private currentVolume: number = 0.35; // default volume
  private tempo: number = 80; // BPM
  private beatCount: number = 0;
  private lastScheduledTime: number = 0;
  private scheduleAheadTime: number = 0.3; // schedule ahead in seconds
  
  // Custom synth settings
  private activeOscillators: { osc: OscillatorNode; gain: GainNode; startTime: number; duration: number }[] = [];

  constructor() {}

  // Lazily get/initialize context to meet browser playback interaction requirement
  private getContext(): AudioContext {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  public setVibe(newVibe: MusicVibe) {
    this.vibe = newVibe;
    // Set matching tempo based on style
    if (newVibe === 'chill-lofi') this.tempo = 72;
    if (newVibe === 'synthwave') this.tempo = 110;
    if (newVibe === 'space-ambient') this.tempo = 50;
    if (newVibe === 'acoustic-fantasy') this.tempo = 78;
    if (newVibe === 'epic-orchestral') this.tempo = 100;
  }

  public setVolume(volume: number) {
    this.currentVolume = Math.max(0, Math.min(1, volume));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.currentVolume, this.ctx.currentTime);
    }
  }

  public start() {
    if (this.isPlaying) return;
    
    try {
      const context = this.getContext();
      this.isPlaying = true;
      
      // Setup master graph
      this.masterGain = context.createGain();
      this.masterGain.gain.setValueAtTime(0, context.currentTime); // fade-in
      this.masterGain.connect(context.destination);
      this.masterGain.gain.linearRampToValueAtTime(this.currentVolume, context.currentTime + 1.2);

      this.lastScheduledTime = context.currentTime + 0.1;
      this.beatCount = 0;

      // Start the dynamic sequencer tick loop
      this.timerId = setInterval(() => {
        this.scheduler();
      }, 100);
      
    } catch (e) {
      console.error("Failed to start procedural vibe synthesizer", e);
    }
  }

  public stop() {
    if (!this.isPlaying) return;
    
    this.isPlaying = false;
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }

    if (this.masterGain && this.ctx) {
      try {
        const time = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(time);
        this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, time);
        this.masterGain.gain.linearRampToValueAtTime(0, time + 0.5);
        
        // Clean slice oscillators
        setTimeout(() => {
          this.activeOscillators.forEach(item => {
            try { item.osc.stop(); } catch(_) {}
          });
          this.activeOscillators = [];
          if (this.masterGain) {
            this.masterGain.disconnect();
            this.masterGain = null;
          }
        }, 600);
      } catch (err) {
        console.error(err);
      }
    }
  }

  public toggle() {
    if (this.isPlaying) {
      this.stop();
    } else {
      this.start();
    }
    return this.isPlaying;
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public getVibe(): MusicVibe {
    return this.vibe;
  }

  private scheduler() {
    if (!this.ctx) return;
    
    // Schedule notes ahead of time
    const currentTime = this.ctx.currentTime;
    while (this.lastScheduledTime < currentTime + this.scheduleAheadTime) {
      const beatDuration = 60 / this.tempo;
      // schedule the beat!
      this.scheduleBeat(this.beatCount, this.lastScheduledTime, beatDuration);
      
      this.lastScheduledTime += beatDuration;
      this.beatCount = (this.beatCount + 1) % 16;
    }
  }

  private scheduleBeat(beat: number, time: number, beatDuration: number) {
    if (!this.ctx || !this.masterGain) return;

    const progression = PROGRESSIONS[this.vibe];
    const scale = SCALES[this.vibe];

    // Chords change every 4 beats (measure level)
    const chordIndex = Math.floor(beat / 4) % progression.length;
    const currentChordNotes = progression[chordIndex];

    // 1. PLAY BASS OR COMPING CHORD PAD
    // For Lo-fi / Space Ambient, trigger fading pad on beat 0, 4, 8, 12
    if (beat % 4 === 0) {
      // Play a lush background pad using warm oscillators
      const padDuration = beatDuration * 4.2;

      currentChordNotes.forEach((noteName, idx) => {
        const freq = NOTE_FREQS[noteName] || 220;
        const osc = this.ctx!.createOscillator();
        const oscGain = this.ctx!.createGain();
        const filter = this.ctx!.createBiquadFilter();

        osc.connect(filter);
        filter.connect(oscGain);
        oscGain.connect(this.masterGain!);

        // Space Ambient is pure sine, Synthwave is rich saw sweep, rest are triangle/sine blend
        if (this.vibe === 'space-ambient') {
          osc.type = 'sine';
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(350, time);
        } else if (this.vibe === 'synthwave') {
          osc.type = 'sawtooth';
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(300, time);
          filter.frequency.exponentialRampToValueAtTime(750, time + padDuration / 2);
          filter.frequency.exponentialRampToValueAtTime(250, time + padDuration);
          filter.Q.setValueAtTime(4, time);
        } else if (this.vibe === 'epic-orchestral') {
          osc.type = 'sawtooth';
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(220, time);
          filter.frequency.linearRampToValueAtTime(450, time + 1.5);
          filter.frequency.linearRampToValueAtTime(200, time + padDuration);
        } else {
          osc.type = 'triangle';
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(400, time);
        }

        osc.frequency.setValueAtTime(freq, time);

        // Slow swell envelopes
        const attack = this.vibe === 'space-ambient' ? 1.8 : 0.8;
        const release = 1.0;
        const gainLevel = (this.vibe === 'synthwave') ? 0.08 : 0.12;

        oscGain.gain.setValueAtTime(0, time);
        oscGain.gain.linearRampToValueAtTime(gainLevel / currentChordNotes.length, time + attack);
        oscGain.gain.setValueAtTime(gainLevel / currentChordNotes.length, time + padDuration - release);
        oscGain.gain.linearRampToValueAtTime(0, time + padDuration);

        osc.start(time);
        osc.stop(time + padDuration);
      });
    }

    // 2. PLAY BASS LINE (Special for Synthwave retro feel & Epic Orch)
    if (this.vibe === 'synthwave') {
      // Classic running eighth note bassline (bounces every 0.5 beat!)
      const rootNote = currentChordNotes[0]; // e.g. A2
      const rootFreq = NOTE_FREQS[rootNote] || 110;
      
      // Schedule bass bounce on beat counts and sub-counts
      [0, 0.5].forEach(offset => {
        const bassTime = time + offset * beatDuration;
        const bassOsc = this.ctx!.createOscillator();
        const bassGain = this.ctx!.createGain();
        const filter = this.ctx!.createBiquadFilter();
        
        bassOsc.connect(filter);
        filter.connect(bassGain);
        bassGain.connect(this.masterGain!);
        
        bassOsc.type = 'triangle';
        // Octave bounce on eighth notes
        const freqMult = (offset === 0.5) ? 2.0 : 1.0;
        bassOsc.frequency.setValueAtTime(rootFreq * freqMult, bassTime);
        
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(180, bassTime);

        bassGain.gain.setValueAtTime(0, bassTime);
        bassGain.gain.linearRampToValueAtTime(0.09, bassTime + 0.02);
        bassGain.gain.linearRampToValueAtTime(0.001, bassTime + beatDuration * 0.45);
        
        bassOsc.start(bassTime);
        bassOsc.stop(bassTime + beatDuration * 0.48);
      });
    }

    // 3. SCHEDULE COZY DRUMS / PERCUSSION (Dust / rain click for lofi and slow thuds)
    if (this.vibe === 'chill-lofi') {
      // Gentle lofi vinyl crackles & distant soft beat
      if (beat % 4 === 0) { // Downbeat Kick Thud
        const kickOsc = this.ctx.createOscillator();
        const kickGain = this.ctx.createGain();
        kickOsc.connect(kickGain);
        kickGain.connect(this.masterGain);

        kickOsc.frequency.setValueAtTime(110, time);
        kickOsc.frequency.exponentialRampToValueAtTime(35, time + 0.12);

        kickGain.gain.setValueAtTime(0.12, time);
        kickGain.gain.linearRampToValueAtTime(0.001, time + 0.15);

        kickOsc.start(time);
        kickOsc.stop(time + 0.15);
      }
      
      if (beat % 4 === 2) { // Atmospheric Rimshot/Snare brush
        const noiseBuffer = this.createNoiseBuffer();
        if (noiseBuffer) {
          const noiseNode = this.ctx.createBufferSource();
          noiseNode.buffer = noiseBuffer;
          const noiseFilter = this.ctx.createBiquadFilter();
          const noiseGain = this.ctx.createGain();

          noiseNode.connect(noiseFilter);
          noiseFilter.connect(noiseGain);
          noiseGain.connect(this.masterGain);

          noiseFilter.type = 'bandpass';
          noiseFilter.frequency.setValueAtTime(1000, time);

          noiseGain.gain.setValueAtTime(0, time);
          noiseGain.gain.linearRampToValueAtTime(0.015, time + 0.02);
          noiseGain.gain.linearRampToValueAtTime(0.001, time + 0.1);

          noiseNode.start(time);
          noiseNode.stop(time + 0.12);
        }
      }

      // Vinyl static randomly scheduled
      if (Math.random() < 0.25) {
        const staticNode = this.ctx.createBufferSource();
        staticNode.buffer = this.createNoiseBuffer();
        if (staticNode.buffer) {
          const sGain = this.ctx.createGain();
          staticNode.connect(sGain);
          sGain.connect(this.masterGain);

          sGain.gain.setValueAtTime(0.004, time);
          sGain.gain.linearRampToValueAtTime(0, time + 0.08);

          staticNode.start(time);
          staticNode.stop(time + 0.09);
        }
      }
    }

    // 4. RANDOM MELODY OR HARP PLUCK SCHEDULER
    const pluckProbability = this.getPluckProbability(beat);
    if (Math.random() < pluckProbability) {
      // Pick random scale note, biased towards beautiful consonant notes
      const noteName = scale[Math.floor(Math.random() * scale.length)];
      const freq = NOTE_FREQS[noteName] || 440;

      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();
      const delay = this.ctx.createDelay();
      const delayGain = this.ctx.createGain();

      // Configure delays for beautiful spacey echoes
      delay.delayTime.setValueAtTime(beatDuration * 0.75, time);
      delayGain.gain.setValueAtTime(0.25, time); // echo feedback

      osc.connect(gainNode);
      gainNode.connect(this.masterGain);

      // Create feedback delay loop for plucks
      gainNode.connect(delay);
      delay.connect(delayGain);
      delayGain.connect(delay); // delay feedback loop!
      delayGain.connect(this.masterGain); // output echo

      // Sound design the pluck based on vibe
      if (this.vibe === 'chill-lofi') {
        osc.type = 'sine'; // warm flute/keys pluck
      } else if (this.vibe === 'synthwave') {
        osc.type = 'triangle'; // resonant synth bell
      } else if (this.vibe === 'space-ambient') {
        osc.type = 'sine'; // tiny twinkle sparkle
      } else if (this.vibe === 'acoustic-fantasy') {
        osc.type = 'sine'; // harp string
      } else {
        osc.type = 'sine';
      }

      osc.frequency.setValueAtTime(freq, time);
      if (this.vibe === 'acoustic-fantasy' && Math.random() < 0.3) {
        // Subtle wooden vibrato for retro lute/harp
        osc.frequency.linearRampToValueAtTime(freq + 10, time + 0.1);
        osc.frequency.linearRampToValueAtTime(freq - 10, time + 0.2);
        osc.frequency.linearRampToValueAtTime(freq, time + 0.3);
      }

      // Amplitude Envelope: Instant attack, fast decay
      const decayTime = this.vibe === 'space-ambient' ? 1.5 : this.vibe === 'acoustic-fantasy' ? 0.7 : 0.4;
      const velocity = this.vibe === 'space-ambient' ? 0.05 : 0.08;

      gainNode.gain.setValueAtTime(0, time);
      gainNode.gain.linearRampToValueAtTime(velocity, time + 0.015);
      gainNode.gain.exponentialRampToValueAtTime(0.0005, time + decayTime);

      osc.start(time);
      osc.stop(time + decayTime + 0.1);
    }
  }

  // Get likelihood of a melodic pluck happening on this specific rhythm subdivision
  private getPluckProbability(beat: number): number {
    if (this.vibe === 'space-ambient') return 0.25; // extremely sporadic, spacey
    if (this.vibe === 'acoustic-fantasy') return 0.70; // highly melodic cascading harp
    
    // For general lo-fi / retro, we prefer syncopations and standard counts
    if (beat === 0) return 0.2;
    if (beat === 3 || beat === 6 || beat === 9 || beat === 11 || beat === 14) return 0.65; // syncopated leads
    return 0.15;
  }

  // Generate helper noise buffer for static crackles and rim tape snare
  private createNoiseBuffer(): AudioBuffer | null {
    if (!this.ctx) return null;
    const bufferSize = this.ctx.sampleRate * 0.4; // 0.4 seconds of noise
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }
}

// Global persistent instance handles background music routing safely
export const globalVibeMusic = new VibeMusicEngine();
