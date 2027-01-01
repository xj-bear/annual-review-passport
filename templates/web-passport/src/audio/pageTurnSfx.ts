export type PageTurnSfxKind = 'inner' | 'cover' | 'flap';

/**
 * Lightweight WebAudio paper-rustle synthesizer.
 * Zero external audio assets required — completely self-contained.
 */
class PageTurnSfxEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private unlocked = false;
  private enabled = true;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.ctx = new AudioCtx();
        const sampleRate = this.ctx.sampleRate;
        const len = Math.floor(sampleRate * 1.0);
        const buf = this.ctx.createBuffer(1, len, sampleRate);
        const data = buf.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < len; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.969 * b2 + white * 0.153852;
          b3 = 0.8665 * b3 + white * 0.3104856;
          b4 = 0.55 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.016898;
          data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
          b6 = white * 0.115926;
        }
        this.noiseBuffer = buf;
      } catch {
        return null;
      }
    }
    return this.ctx;
  }

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  public unlock() {
    this.unlocked = true;
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  }

  public play(kind: PageTurnSfxKind = 'inner') {
    if (!this.enabled || !this.unlocked) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    const gain = ctx.createGain();
    let duration = 0.4;

    if (kind === 'cover') {
      duration = 0.48;
      bp.frequency.setValueAtTime(420, now);
      bp.frequency.exponentialRampToValueAtTime(1450, now + 0.16);
      bp.frequency.exponentialRampToValueAtTime(520, now + duration);
      bp.Q.setValueAtTime(1.1, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.28, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.16, now + 0.24);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      const osc = ctx.createOscillator();
      const og = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(118, now + 0.24);
      osc.frequency.exponentialRampToValueAtTime(62, now + 0.42);
      og.gain.setValueAtTime(0.0001, now + 0.24);
      og.gain.exponentialRampToValueAtTime(0.05, now + 0.26);
      og.gain.exponentialRampToValueAtTime(0.0001, now + 0.44);
      osc.connect(og).connect(ctx.destination);
      osc.start(now + 0.24);
      osc.stop(now + 0.45);
    } else if (kind === 'flap') {
      duration = 0.26;
      bp.frequency.setValueAtTime(1400, now);
      bp.frequency.exponentialRampToValueAtTime(3200, now + 0.1);
      bp.frequency.exponentialRampToValueAtTime(1600, now + duration);
      bp.Q.setValueAtTime(1.9, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.2, now + 0.045);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    } else {
      bp.frequency.setValueAtTime(880, now);
      bp.frequency.exponentialRampToValueAtTime(2650, now + 0.14);
      bp.frequency.exponentialRampToValueAtTime(1080, now + duration);
      bp.Q.setValueAtTime(1.5, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.24, now + 0.07);
      gain.gain.exponentialRampToValueAtTime(0.12, now + 0.22);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    }

    src.connect(bp).connect(gain).connect(ctx.destination);
    src.start(now, Math.random() * 0.1, duration + 0.05);
  }
}

export const pageTurnSfx = new PageTurnSfxEngine();
