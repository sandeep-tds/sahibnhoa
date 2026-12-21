// Original title music: swung funk bass, drum-machine rhythm and playful chiptune.
// Everything is synthesized locally; there are no samples or game-theme quotations.
const BPM = 112;
const EIGHTH = 60 / BPM / 2;
const MELODY = [
  [72, 0, 76, 79, 0, 81, 79, 76],
  [74, 0, 76, 0, 79, 0, 76, 72],
  [69, 0, 72, 76, 0, 79, 76, 72],
  [74, 72, 0, 69, 0, 67, 69, 0],
  [65, 0, 69, 72, 0, 76, 74, 72],
  [69, 0, 72, 0, 77, 76, 72, 69],
  [67, 0, 71, 74, 0, 79, 77, 74],
  [76, 74, 72, 0, 71, 0, 72, 0],
];
const CHORDS = [
  { root: 36, seventh: 11, notes: [60, 64, 67, 71] },
  { root: 36, seventh: 11, notes: [60, 64, 67, 71] },
  { root: 33, seventh: 10, notes: [57, 60, 64, 67] },
  { root: 33, seventh: 10, notes: [57, 60, 64, 67] },
  { root: 29, seventh: 11, notes: [53, 57, 60, 64] },
  { root: 29, seventh: 11, notes: [53, 57, 60, 64] },
  { root: 31, seventh: 10, notes: [55, 59, 62, 65] },
  { root: 31, seventh: 10, notes: [55, 59, 62, 65] },
];
const frequency = midi => 440 * 2 ** ((midi - 69) / 12);

export class TitleMusic {
  constructor() {
    this.context = null; this.timer = null; this.active = false; this.step = 0;
    this.nextTime = 0; this.voices = new Set(); this.master = null;
  }
  prepare(context) {
    this.context = context;
    if (this.master) return;
    this.master = context.createGain(); this.master.gain.value = .32;
    const compressor = context.createDynamicsCompressor();
    compressor.threshold.value = -19; compressor.knee.value = 12; compressor.ratio.value = 2.4;
    compressor.attack.value = .01; compressor.release.value = .2;
    this.master.connect(compressor); compressor.connect(context.destination);
    this.delay = context.createDelay(.5); this.delay.delayTime.value = EIGHTH * .75;
    const feedback = context.createGain(), wet = context.createGain();
    feedback.gain.value = .19; wet.gain.value = .12;
    this.delay.connect(feedback); feedback.connect(this.delay); this.delay.connect(wet); wet.connect(this.master);
    this.noise = context.createBuffer(1, Math.ceil(context.sampleRate * .3), context.sampleRate);
    const data = this.noise.getChannelData(0);
    // A deterministic noise source keeps the drum sound consistent across devices.
    let seed = 42163;
    for (let i = 0; i < data.length; i++) { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; data[i] = seed / 2147483648 - 1; }
  }
  async start() {
    if (this.active) return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) throw new Error('Audio is unavailable');
    this.context ||= new Audio(); this.prepare(this.context);
    await this.context.resume();
    this.master.gain.cancelScheduledValues(this.context.currentTime);
    this.master.gain.setTargetAtTime(.32, this.context.currentTime, .02);
    this.active = true; this.step = 0; this.nextTime = this.context.currentTime + .04;
    this.tick(); this.timer = window.setInterval(() => this.tick(), 30);
  }
  track(source, nodes, start, end) {
    this.voices.add(source);
    source.onended = () => { this.voices.delete(source); source.disconnect(); nodes.forEach(node => node.disconnect()); };
    source.start(start); source.stop(end);
  }
  envelope(gain, time, duration, volume, attack = .008) {
    gain.gain.setValueAtTime(.0001, time);
    gain.gain.exponentialRampToValueAtTime(volume, time + attack);
    gain.gain.exponentialRampToValueAtTime(.0001, time + duration);
  }
  tone(midi, time, duration, type, volume, cutoff, echo = false) {
    if (!midi) return;
    const context = this.context, oscillator = context.createOscillator(), gain = context.createGain(), filter = context.createBiquadFilter();
    oscillator.type = type; oscillator.frequency.setValueAtTime(frequency(midi), time);
    filter.type = 'lowpass'; filter.frequency.value = cutoff; filter.Q.value = .55;
    this.envelope(gain, time, duration, volume);
    oscillator.connect(filter); filter.connect(gain); gain.connect(this.master);
    if (echo) gain.connect(this.delay);
    this.track(oscillator, [filter, gain], time, time + duration + .025);
  }
  kick(time, ghost = false) {
    const context = this.context, source = context.createOscillator(), gain = context.createGain();
    source.type = 'sine'; source.frequency.setValueAtTime(125, time); source.frequency.exponentialRampToValueAtTime(45, time + .1);
    this.envelope(gain, time, .2, ghost ? .10 : .25, .003);
    source.connect(gain); gain.connect(this.master); this.track(source, [gain], time, time + .22);
  }
  noiseHit(time, duration, volume, type, cutoff) {
    const context = this.context, source = context.createBufferSource(), filter = context.createBiquadFilter(), gain = context.createGain();
    source.buffer = this.noise; filter.type = type; filter.frequency.value = cutoff; filter.Q.value = .7;
    this.envelope(gain, time, duration, volume, .002);
    source.connect(filter); filter.connect(gain); gain.connect(this.master);
    this.track(source, [filter, gain], time, time + duration + .01);
  }
  scheduleStep(step, time) {
    const i = step % 8, bar = Math.floor(step / 8) % 8, chord = CHORDS[bar];
    if (i === 0 || i === 4) this.kick(time);
    if (i === 7 && bar % 2 === 1) this.kick(time, true);
    if (i === 2 || i === 6) {
      this.noiseHit(time, .15, .12, 'bandpass', 1900);
      this.tone(54, time, .09, 'triangle', .036, 900);
    }
    this.noiseHit(time, i === 7 ? .11 : .045, i % 2 ? .019 : .014, 'highpass', 6500);
    const bass = [chord.root, 0, chord.root + 12, chord.root + 7, 0, chord.root, chord.root + chord.seventh, chord.root + 12][i];
    if (bass) {
      this.tone(bass, time, i === 0 ? .32 : .19, 'sawtooth', .085, 600);
      this.tone(bass + 12, time, .16, 'triangle', .018, 1000);
    }
    if (i === 1 || i === 5) chord.notes.forEach(note => this.tone(note, time, .12, 'triangle', .028, 2400));
    this.tone(MELODY[bar][i], time, .22, 'square', .065, 3200, true);
    if (i === 4 || i === 6) this.tone(chord.notes[(i / 2) % 4] + 12, time + .055, .1, 'triangle', .014, 3500, true);
  }
  tick() {
    if (!this.active || this.context.state !== 'running' || document.hidden) return;
    const now = this.context.currentTime;
    if (this.nextTime < now) this.nextTime = now + .025;
    while (this.nextTime < now + .14) {
      this.scheduleStep(this.step, this.nextTime);
      this.nextTime += EIGHTH * (this.step % 2 ? .92 : 1.08); this.step++;
    }
  }
  stop() {
    this.active = false; window.clearInterval(this.timer); this.timer = null;
    if (this.master) { this.master.gain.cancelScheduledValues(this.context.currentTime); this.master.gain.setTargetAtTime(.0001, this.context.currentTime, .025); }
    for (const voice of this.voices) { try { voice.stop(); } catch {} }
    this.voices.clear();
  }
}
