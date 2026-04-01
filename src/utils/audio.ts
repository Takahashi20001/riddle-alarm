const SOUND_FILES: Record<string, string> = {
  classic: '/sounds/classic-alarm.wav',
  gentle: '/sounds/gentle-alarm.wav',
  urgent: '/sounds/urgent-alarm.wav',
  power: '/sounds/power-alarm.wav',
};

const SOUND_VOLUMES: Record<string, number> = {
  classic: 0.95,
  gentle: 0.75,
  urgent: 1,
  power: 1,
};

export class SynthAlarm {
  ctx: AudioContext | null = null;
  gain: GainNode | null = null;
  compressor: DynamicsCompressorNode | null = null;
  buffers = new Map<string, AudioBuffer>();
  currentSource: AudioBufferSourceNode | null = null;
  fallbackInterval: number | null = null;
  preloadPromise: Promise<void> | null = null;
  requestId = 0;

  preload() {
    if (!this.preloadPromise) {
      this.preloadPromise = this.initialize();
    }

    if (this.ctx?.state === 'suspended') {
      void this.ctx.resume();
    }

    return this.preloadPromise;
  }

  private async initialize() {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioContextClass();

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -20;
      this.compressor.knee.value = 14;
      this.compressor.ratio.value = 12;
      this.compressor.attack.value = 0.003;
      this.compressor.release.value = 0.18;

      this.gain = this.ctx.createGain();
      this.gain.gain.value = 1;

      this.gain.connect(this.compressor);
      this.compressor.connect(this.ctx.destination);
    }

    await Promise.all(
      Object.entries(SOUND_FILES).map(async ([soundType, filePath]) => {
        if (!this.ctx || this.buffers.has(soundType)) return;

        const response = await fetch(filePath);
        if (!response.ok) {
          throw new Error(`Failed to load alarm audio: ${filePath}`);
        }

        const data = await response.arrayBuffer();
        const buffer = await this.ctx.decodeAudioData(data.slice(0));
        this.buffers.set(soundType, buffer);
      }),
    );
  }

  start(soundType: string = 'classic') {
    const requestId = ++this.requestId;
    this.stopSources();
    void this.preload()
      .then(() => {
        if (requestId !== this.requestId || !this.ctx || !this.gain) return;

        const buffer = this.buffers.get(soundType) || this.buffers.get('classic');
        if (!buffer) {
          this.startFallback(soundType);
          return;
        }

        if (this.ctx.state === 'suspended') {
          void this.ctx.resume();
        }

        const source = this.ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        source.connect(this.gain);

        this.gain.gain.cancelScheduledValues(this.ctx.currentTime);
        this.gain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
        this.gain.gain.exponentialRampToValueAtTime(
          SOUND_VOLUMES[soundType] ?? SOUND_VOLUMES.classic,
          this.ctx.currentTime + 0.08,
        );

        source.start();
        this.currentSource = source;
      })
      .catch(() => {
        if (requestId === this.requestId) {
          this.startFallback(soundType);
        }
      });
  }

  private startFallback(soundType: string) {
    if (!this.ctx || !this.gain || this.fallbackInterval) return;

    this.playFallback(soundType);
    this.fallbackInterval = window.setInterval(() => this.playFallback(soundType), 900);
  }

  private playFallback(soundType: string) {
    if (!this.ctx || !this.gain) return;

    const now = this.ctx.currentTime;
    const freq = soundType === 'gentle' ? 659.25 : soundType === 'power' ? 880 : soundType === 'urgent' ? 1320 : 990;
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();

    osc.type = soundType === 'gentle' ? 'triangle' : 'sawtooth';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.65, now + 0.35);

    oscGain.gain.setValueAtTime(0.0001, now);
    oscGain.gain.exponentialRampToValueAtTime(0.22, now + 0.02);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);

    osc.connect(oscGain);
    oscGain.connect(this.gain);

    osc.start(now);
    osc.stop(now + 0.38);
  }

  private stopSources() {
    if (this.currentSource) {
      this.currentSource.stop();
      this.currentSource.disconnect();
      this.currentSource = null;
    }

    if (this.fallbackInterval) {
      clearInterval(this.fallbackInterval);
      this.fallbackInterval = null;
    }
  }

  stop() {
    this.requestId += 1;
    this.stopSources();

    if (this.ctx && this.gain) {
      const now = this.ctx.currentTime;
      this.gain.gain.cancelScheduledValues(now);
      this.gain.gain.setValueAtTime(Math.max(this.gain.gain.value, 0.0001), now);
      this.gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
    }
  }
}

export const alarmAudio = new SynthAlarm();
