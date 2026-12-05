import type { FightEvent } from "./sim";

// Lightweight synthesized arcade audio; the context is created only after a user gesture.
class FightAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private keepAlive: AudioBufferSourceNode | null = null;
  private wakeTimer: number | null = null;
  private muted = false;

  unlock() {
    if (typeof window === "undefined") return;
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.master = this.ctx.createGain();
      const limiter = this.ctx.createDynamicsCompressor();
      limiter.threshold.value = -8;
      limiter.knee.value = 4;
      limiter.ratio.value = 12;
      this.master.gain.value = this.muted ? 0 : 0.45;
      this.master.connect(limiter).connect(this.ctx.destination);
      const length = Math.floor(this.ctx.sampleRate * 0.25);
      this.noise = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = this.noise.getChannelData(0);
      for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
    }
    this.resume();
    this.startKeepAlive();
    this.watchSuspension();
  }

  // iOS/WebKit parks the context the moment a match goes quiet, so every trigger has to wake it first.
  private resume() {
    if (this.ctx && this.ctx.state !== "running") void this.ctx.resume();
  }

  // An inaudible looping source keeps the page's audio graph "active" so the OS never sleeps it.
  private startKeepAlive() {
    if (!this.ctx || !this.master || !this.noise || this.keepAlive) return;
    const source = this.ctx.createBufferSource();
    const gain = this.ctx.createGain();
    source.buffer = this.noise;
    source.loop = true;
    gain.gain.value = 0.0004;
    source.connect(gain).connect(this.master);
    source.start();
    this.keepAlive = source;
  }

  private watchSuspension() {
    if (typeof window === "undefined" || this.wakeTimer !== null) return;
    const wake = () => this.resume();
    this.wakeTimer = window.setInterval(wake, 1000);
    window.addEventListener("pageshow", wake);
    window.addEventListener("focus", wake);
    document.addEventListener("visibilitychange", wake);
  }

  setMuted(value: boolean) {
    this.muted = value;
    if (this.ctx && this.master) this.master.gain.setTargetAtTime(value ? 0 : 0.45, this.ctx.currentTime, 0.02);
  }

  private tone(start: number, end: number, duration: number, volume: number, type: OscillatorType = "sine") {
    if (!this.ctx || !this.master || this.muted || document.hidden) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(start, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, end), now + duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain).connect(this.master);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private thud(duration: number, volume: number) {
    if (!this.ctx || !this.master || !this.noise || this.muted || document.hidden) return;
    const now = this.ctx.currentTime;
    const source = this.ctx.createBufferSource();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    source.buffer = this.noise;
    filter.type = "lowpass";
    filter.frequency.value = 650;
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    source.connect(filter).connect(gain).connect(this.master);
    source.start(now);
    source.stop(now + duration);
  }

  play(event: FightEvent) {
    if (!this.ctx || this.muted) return;
    if (this.ctx.state !== "running") { this.resume(); return; }
    if (event.type === "hit") { this.thud(0.12, 0.65); this.tone(110, 35, 0.13, 0.5); }
    if (event.type === "block") { this.thud(0.05, 0.18); this.tone(900, 450, 0.07, 0.12, "square"); }
    if (event.type === "swing") this.tone(420, 90, 0.1, 0.08, "sawtooth");
    if (event.type === "special") { this.tone(120, 720, 0.32, 0.24, "sawtooth"); this.tone(240, 960, 0.25, 0.12); }
    if (event.type === "parry") { this.tone(1400, 300, 0.18, 0.3, "square"); this.thud(0.08, 0.4); }
    if (event.type === "wall") { this.thud(0.22, 0.8); this.tone(85, 24, 0.25, 0.65); }
    if (event.type === "ko") this.tone(180, 32, 0.65, 0.4, "sawtooth");
    if (event.type === "round") this.tone(330, 660, 0.25, 0.16, "triangle");
  }

  ui() { this.tone(480, 720, 0.06, 0.1, "square"); }
}

export const fightAudio = new FightAudio();
