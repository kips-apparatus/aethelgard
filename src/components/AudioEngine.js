// Web Audio API Synthesizer for Aethelgard: The Clockwork Tide
class AudioEngine {
  constructor() {
    this.ctx = null;
    this.ambience = null;
    this.ambienceGain = null;
  }

  init() {
    if (this.ctx) return;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContextClass();
      
      // Start background ambience
      this.startAmbience();
    } catch (e) {
      console.warn("Web Audio API not supported or blocked: ", e);
    }
  }

  startAmbience() {
    if (!this.ctx) return;
    
    // Create base hum oscillator
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gainNode = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(55, this.ctx.currentTime); // Low A hum
    
    // Slight pitch LFO to feel organic
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.setValueAtTime(0.2, this.ctx.currentTime);
    lfoGain.gain.setValueAtTime(0.8, this.ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    lfo.start();

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(120, this.ctx.currentTime);

    gainNode.gain.setValueAtTime(0.12, this.ctx.currentTime);

    osc.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(this.ctx.destination);

    osc.start();

    this.ambience = osc;
    this.ambienceGain = gainNode;
  }

  playChime() {
    // High-pitched crystal lock sound
    if (!this.ctx) this.init();
    if (!this.ctx) return;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(880, this.ctx.currentTime); // A5
    osc1.frequency.exponentialRampToValueAtTime(1760, this.ctx.currentTime + 0.1);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(1320, this.ctx.currentTime); // E6
    osc2.frequency.exponentialRampToValueAtTime(2640, this.ctx.currentTime + 0.15);

    gainNode.gain.setValueAtTime(0.08, this.ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 1.2);

    osc1.connect(gainNode);
    osc2.connect(gainNode);
    gainNode.connect(this.ctx.destination);

    osc1.start();
    osc2.start();

    osc1.stop(this.ctx.currentTime + 1.3);
    osc2.stop(this.ctx.currentTime + 1.3);
  }

  playRelease() {
    // Deep sweep down representing the release burst
    if (!this.ctx) this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gainNode = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(40, this.ctx.currentTime + 0.8);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(400, this.ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(50, this.ctx.currentTime + 0.8);

    gainNode.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + 0.9);

    osc.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 1.0);
  }

  playAlert() {
    // Double pulse alarm beep
    if (!this.ctx) this.init();
    if (!this.ctx) return;

    const playBeep = (delay) => {
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(987.77, this.ctx.currentTime + delay); // B5 (alarm tone)
      
      gainNode.gain.setValueAtTime(0.06, this.ctx.currentTime + delay);
      gainNode.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + delay + 0.15);

      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      osc.start(this.ctx.currentTime + delay);
      osc.stop(this.ctx.currentTime + delay + 0.2);
    };

    playBeep(0);
    playBeep(0.2);
  }

  setAmbienceVolume(vol) {
    if (this.ambienceGain) {
      this.ambienceGain.gain.setValueAtTime(vol, this.ctx.currentTime);
    }
  }
}

export const audioEngine = new AudioEngine();
