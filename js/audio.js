// Audio Engine: Pure Digital Love Background Soundtrack (Starting @ 6s) & Interaction Sound FX
class QixiAudioEngine {
  constructor() {
    this.ctx = null;
    this.isPlaying = false;
    this.isMuted = false;
    this.gainMaster = null;

    // Background Soundtrack: Digital Love [8 Bit Tribute to Daft Punk] - 8 Bit Universe
    this.bgMusicPath = "music/Digital Love [8 Bit Tribute to Daft Punk] - 8 Bit Universe.mp3";
    this.bgAudio = new Audio();
    this.bgAudio.src = this.bgMusicPath;
    this.bgAudio.loop = true;
    this.bgAudio.volume = 0.55;
    this.bgAudio.preload = "auto";

    // Set initial start time to 6 seconds
    this.bgAudio.currentTime = 6;

    // When loop repeats, start from 6 seconds
    this.bgAudio.addEventListener("ended", () => {
      this.bgAudio.currentTime = 6;
      this.bgAudio.play().catch(() => {});
    });
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.gainMaster = this.ctx.createGain();
      this.gainMaster.gain.setValueAtTime(0.22, this.ctx.currentTime);
      this.gainMaster.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  toggleMusic() {
    this.init();
    if (this.isPlaying) {
      this.stopMusic();
      return false;
    } else {
      this.startMusic();
      return true;
    }
  }

  startMusic() {
    this.init();
    this.isPlaying = true;
    if (this.bgAudio.currentTime < 5.8) {
      this.bgAudio.currentTime = 6;
    }
    const playPromise = this.bgAudio.play();
    if (playPromise !== undefined) {
      playPromise.catch((err) => {
        console.log("Audio autoplay waiting for user interaction:", err);
      });
    }
  }

  stopMusic() {
    this.isPlaying = false;
    this.bgAudio.pause();
  }

  // Star Discovery Sound: Gentle starlight twinkle
  playStarDiscovery() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const notes = [880.0, 1174.66, 1760.0];
    
    notes.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + i * 0.06);

      gain.gain.setValueAtTime(0.001, now + i * 0.06);
      gain.gain.linearRampToValueAtTime(0.1, now + i * 0.06 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.06 + 0.6);

      osc.connect(gain);
      gain.connect(this.gainMaster);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.6);
    });
  }

  // Subtle UI navigation chime (completely silent to not interfere with music)
  playChime() {}

  // Tremor effect on distance split
  playCosmicTremor() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(55, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.6);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(120, now);
    filter.frequency.exponentialRampToValueAtTime(35, now + 0.6);

    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.gainMaster);

    osc.start(now);
    osc.stop(now + 0.7);
  }

  // Magpie bird flutter
  playMagpieFlutter(pitchMultiplier = 1) {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(600 * pitchMultiplier, now);
    osc.frequency.linearRampToValueAtTime(900 * pitchMultiplier, now + 0.08);
    osc.frequency.linearRampToValueAtTime(750 * pitchMultiplier, now + 0.16);

    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(gain);
    gain.connect(this.gainMaster);

    osc.start(now);
    osc.stop(now + 0.3);
  }

  // Reunion burst: Shimmering stardust sweep
  playReunionBurst() {
    this.init();
    if (!this.ctx) return;
    const notes = [1046.50, 1318.51, 1567.98, 2093.00];
    notes.forEach((freq, idx) => {
      setTimeout(() => {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.005, now);
        gain.gain.linearRampToValueAtTime(0.1, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
        osc.connect(gain);
        gain.connect(this.gainMaster);
        osc.start(now);
        osc.stop(now + 0.9);
      }, idx * 60);
    });
  }

  // Supernova wish burst effect
  playWishSupernova() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    const bellNotes = [783.99, 1046.5, 1318.5, 1567.98, 2093.0];
    bellNotes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t = now + idx * 0.05;

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.15, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);

      osc.connect(gain);
      gain.connect(this.gainMaster);
      osc.start(t);
      osc.stop(t + 1.6);
    });
  }
}

window.qixiAudio = new QixiAudioEngine();
