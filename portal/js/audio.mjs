// Original procedural environmental sound. No network, recordings, or melodies.
export class AudioManager {
  constructor() {
    this.context = null;
    this.playing = false;
    this.muted = false;
    this.volume = .35;
    this.sound = 'rain';
    this.current = null;
  }
  async start(sound) {
    if (!this.context) {
      const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!Context) throw new Error('이 브라우저는 환경음을 지원하지 않습니다.');
      this.context = new Context();
      this.master = this.context.createGain();
      this.master.gain.value = 0;
      this.master.connect(this.context.destination);
      const buffer = this.context.createBuffer(1, this.context.sampleRate * 8, this.context.sampleRate);
      const data = buffer.getChannelData(0);
      let smooth = 0;
      for (let i=0; i<data.length; i++) {
        smooth = .982*smooth + .018*(Math.random()*2-1);
        data[i] = (Math.random()*2-1)*.45 + smooth*2.4;
      }
      this.noise = buffer;
    }
    await this.context.resume();
    this.playing = true;
    this.change(sound);
    this.setVolume(this.volume * 100, this.muted);
  }
  change(sound) {
    if (this.current && this.sound === sound) return;
    this.sound = sound;
    if (!this.playing) return;
    const context = this.context;
    const source = context.createBufferSource();
    source.buffer = this.noise;
    source.loop = true;
    const filter = context.createBiquadFilter();
    const presets = {
      rain: ['highpass', 650, .46], storm: ['lowpass', 1800, .65],
      wind: ['lowpass', 360, .9], winter: ['bandpass', 570, .75],
      city: ['lowpass', 150, .64]
    };
    const [type, frequency, level] = presets[sound] || presets.rain;
    filter.type = type;
    filter.frequency.value = frequency;
    filter.Q.value = sound === 'winter' ? .5 : .7;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0,context.currentTime);
    gain.gain.linearRampToValueAtTime(level,context.currentTime+1);
    source.connect(filter).connect(gain).connect(this.master);
    source.start();
    this.fadeCurrent();
    this.current = { source, filter, gain };
  }
  fadeCurrent() {
    const prior = this.current;
    if (!prior) return;
    prior.gain.gain.cancelScheduledValues(this.context.currentTime);
    prior.gain.gain.setTargetAtTime(0,this.context.currentTime,.2);
    prior.source.stop(this.context.currentTime+1.3);
    prior.source.onended = () => { prior.source.disconnect(); prior.filter.disconnect(); prior.gain.disconnect(); };
    this.current = null;
  }
  setVolume(value, muted) {
    this.volume = value/100;
    this.muted = muted;
    if (this.master) this.master.gain.setTargetAtTime(this.playing && !muted ? this.volume*.65 : 0,this.context.currentTime,.08);
  }
  stop() {
    this.playing = false;
    this.fadeCurrent();
    this.setVolume(this.volume*100,this.muted);
  }
  close() {
    this.stop();
    if (this.context && this.context.state !== 'closed') this.context.close();
  }
}
