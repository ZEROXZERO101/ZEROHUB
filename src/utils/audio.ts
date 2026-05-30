// Procedural Web Audio API synthesizer for clean Retro Gaming & Future Console sound effects
// Lazy-loaded to abide by modern browser autoplay policies.

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Play a custom synthesized audio blip using Web Audio API
 */
export function playSound(type: 'click' | 'success' | 'message' | 'hover' | 'swipe' | 'quest' | 'cute') {
  try {
    const ctx = getAudioContext();
    const time = ctx.currentTime;

    switch (type) {
      case 'cute': {
        // Cute playful dual chirping synth sound
        const osc1 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        osc1.connect(gain1);
        gain1.connect(ctx.destination);

        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(800, time);
        osc1.frequency.exponentialRampToValueAtTime(1400, time + 0.08);

        gain1.gain.setValueAtTime(0.04, time);
        gain1.gain.linearRampToValueAtTime(0.001, time + 0.08);

        osc1.start(time);
        osc1.stop(time + 0.08);

        // Second slightly offset cute bounce pitch
        setTimeout(() => {
          try {
            const ctx2 = getAudioContext();
            const time2 = ctx2.currentTime;
            const osc2 = ctx2.createOscillator();
            const gain2 = ctx2.createGain();
            osc2.connect(gain2);
            gain2.connect(ctx2.destination);

            osc2.type = 'sine';
            osc2.frequency.setValueAtTime(1200, time2);
            osc2.frequency.exponentialRampToValueAtTime(1800, time2 + 0.06);

            gain2.gain.setValueAtTime(0.03, time2);
            gain2.gain.linearRampToValueAtTime(0.001, time2 + 0.06);

            osc2.start(time2);
            osc2.stop(time2 + 0.06);
          } catch (_) {}
        }, 50);
        break;
      }

      case 'click': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(650, time);
        osc.frequency.exponentialRampToValueAtTime(150, time + 0.08);

        gain.gain.setValueAtTime(0.08, time);
        gain.gain.linearRampToValueAtTime(0.001, time + 0.08);

        osc.start(time);
        osc.stop(time + 0.08);
        break;
      }

      case 'hover': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(400, time);
        osc.frequency.exponentialRampToValueAtTime(600, time + 0.05);

        gain.gain.setValueAtTime(0.015, time);
        gain.gain.linearRampToValueAtTime(0.001, time + 0.05);

        osc.start(time);
        osc.stop(time + 0.05);
        break;
      }

      case 'message': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(350, time);
        osc.frequency.exponentialRampToValueAtTime(1200, time + 0.12);

        gain.gain.setValueAtTime(0.06, time);
        gain.gain.linearRampToValueAtTime(0.001, time + 0.12);

        osc.start(time);
        osc.stop(time + 0.12);
        break;
      }

      case 'success': {
        // High pitched double positive beep
        const osc1 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        osc1.connect(gain1);
        gain1.connect(ctx.destination);

        osc1.type = 'square';
        osc1.frequency.setValueAtTime(523.25, time); // C5
        gain1.gain.setValueAtTime(0.02, time);
        gain1.gain.linearRampToValueAtTime(0.02, time + 0.05);
        gain1.gain.linearRampToValueAtTime(0.001, time + 0.1);

        osc1.start(time);
        osc1.stop(time + 0.1);

        setTimeout(() => {
          try {
            const ctx2 = getAudioContext();
            const time2 = ctx2.currentTime;
            const osc2 = ctx2.createOscillator();
            const gain2 = ctx2.createGain();
            osc2.connect(gain2);
            gain2.connect(ctx2.destination);

            osc2.type = 'square';
            osc2.frequency.setValueAtTime(1046.5, time2); // C6
            gain2.gain.setValueAtTime(0.02, time2);
            gain2.gain.linearRampToValueAtTime(0.001, time2 + 0.12);

            osc2.start(time2);
            osc2.stop(time2 + 0.12);
          } catch (_) {}
        }, 80);
        break;
      }

      case 'swipe': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(180, time);
        osc.frequency.exponentialRampToValueAtTime(450, time + 0.15);

        gain.gain.setValueAtTime(0.05, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);

        osc.start(time);
        osc.stop(time + 0.15);
        break;
      }

      case 'quest': {
        // Sci-fi power-up sequence
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(300, time);
        osc.frequency.linearRampToValueAtTime(600, time + 0.06);
        osc.frequency.linearRampToValueAtTime(900, time + 0.12);
        osc.frequency.linearRampToValueAtTime(1500, time + 0.2);

        gain.gain.setValueAtTime(0.015, time);
        gain.gain.linearRampToValueAtTime(0.02, time + 0.06);
        gain.gain.linearRampToValueAtTime(0.001, time + 0.25);

        osc.start(time);
        osc.stop(time + 0.25);
        break;
      }
    }
  } catch (error) {
    // Graceful fallback if block/not supported
    console.debug("Synthesizer playback bypassed due to browser constraints", error);
  }
}
