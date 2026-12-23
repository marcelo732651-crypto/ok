// Minimal procedural Web Audio club groove (played only when user enables ambient sound and no clip plays)
class ClubAmbientAudio {
  private ctx: AudioContext | null = null;
  private timer: number | null = null;
  private active = false;
  private step = 0;

  public start() {
    if (this.active) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.active = true;
    this.step = 0;
    this.timer = window.setInterval(() => this.triggerBeat(), 240);
  }

  private triggerBeat() {
    if (!this.ctx || !this.active) return;
    const now = this.ctx.currentTime;
    const s = this.step % 8;

    // Kick on even steps
    if (s % 2 === 0) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.frequency.setValueAtTime(125, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.19);
    }

    // Soft offbeat bass chord
    if (s === 1 || s === 5) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(s === 1 ? 110 : 98, now);
      gain.gain.setValueAtTime(0.035, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.24);
    }
    this.step++;
  }

  public stop() {
    this.active = false;
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

export const clubAudio = new ClubAmbientAudio();
