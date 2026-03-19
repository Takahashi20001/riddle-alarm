export class SynthAlarm {
  ctx: AudioContext | null = null;
  gain: GainNode | null = null;
  interval: number | null = null;
  
  preload() {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioContextClass();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }
  
  start(soundType: string = 'classic') {
    this.preload();
    if (this.interval || !this.ctx) return;
    
    this.gain = this.ctx.createGain();
    this.gain.connect(this.ctx.destination);
    this.gain.gain.value = 0.5;
    
    this.playBeep(soundType);
    this.interval = window.setInterval(() => this.playBeep(soundType), 1000);
  }

  private playBeep(soundType: string) {
    if (!this.ctx || !this.gain) return;
    const now = this.ctx.currentTime;
    
    if (soundType === 'gentle') {
      const osc = this.ctx.createOscillator();
      const beepGain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      beepGain.gain.setValueAtTime(0, now);
      beepGain.gain.linearRampToValueAtTime(0.4, now + 0.4);
      beepGain.gain.linearRampToValueAtTime(0, now + 0.8);
      osc.connect(beepGain);
      beepGain.connect(this.gain);
      osc.start(now);
      osc.stop(now + 0.9);
    } else if (soundType === 'urgent') {
      for (let i = 0; i < 4; i++) {
        const osc = this.ctx.createOscillator();
        const beepGain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(1000, now + i * 0.1);
        beepGain.gain.setValueAtTime(0, now + i * 0.1);
        beepGain.gain.linearRampToValueAtTime(0.2, now + i * 0.1 + 0.02);
        beepGain.gain.linearRampToValueAtTime(0, now + i * 0.1 + 0.08);
        osc.connect(beepGain);
        beepGain.connect(this.gain);
        osc.start(now + i * 0.1);
        osc.stop(now + i * 0.1 + 0.1);
      }
    } else {
      // Classic
      for (let i = 0; i < 3; i++) {
        const osc = this.ctx.createOscillator();
        const beepGain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(880, now + i * 0.15); // A5 note
        osc.frequency.exponentialRampToValueAtTime(440, now + i * 0.15 + 0.1);
        beepGain.gain.setValueAtTime(0, now + i * 0.15);
        beepGain.gain.linearRampToValueAtTime(0.3, now + i * 0.15 + 0.02);
        beepGain.gain.linearRampToValueAtTime(0, now + i * 0.15 + 0.12);
        osc.connect(beepGain);
        beepGain.connect(this.gain);
        osc.start(now + i * 0.15);
        osc.stop(now + i * 0.15 + 0.15);
      }
    }
  }

  stop() {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
    if (this.ctx) {
      this.ctx.close();
      this.ctx = null;
    }
    this.gain = null;
  }
}

export const alarmAudio = new SynthAlarm();
