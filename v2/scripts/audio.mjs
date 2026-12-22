// Original title music: swung funk bass, drum-machine rhythm and playful chiptune.
// Synthesized locally, including a public-domain Bridal Chorus for the wedding.
import { SCREEN_CUES, scheduleScreenCue } from './music-cues.mjs';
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
    this.context = null; this.timer = null; this.active = false; this.step = 0; this.mode = 'adventure'; this.intensity = 0;
    this.nextTime = 0; this.voices = new Set(); this.master = null; this.buses = new Set(); this.sceneBus = null;
  }
  prepare(context) {
    this.context = context;
    if (this.master) return;
    this.master = context.createGain(); this.master.gain.value = .32;
    const compressor = context.createDynamicsCompressor();
    compressor.threshold.value = -19; compressor.knee.value = 12; compressor.ratio.value = 2.4;
    compressor.attack.value = .01; compressor.release.value = .2;
    this.master.connect(compressor); compressor.connect(context.destination);
    this.sceneBus = this.createSceneBus(context.currentTime);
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
  unlock() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) throw new Error('Audio is unavailable');
    this.context ||= new Audio(); this.prepare(this.context);
    const resumed=this.context.resume();
    // Prime the phone's audio output synchronously during the trusted gesture.
    const source=this.context.createBufferSource();
    source.buffer=this.context.createBuffer(1,1,this.context.sampleRate);
    source.connect(this.context.destination);source.onended=()=>source.disconnect();source.start(0);
    return resumed;
  }
  start() {
    if (this.active && this.context.state === 'running') return Promise.resolve();
    const resumed=this.unlock();
    if (this.active) return resumed.then(()=>this.tick());
    this.delay.delayTime.setValueAtTime(this.eighth() * .75, this.context.currentTime);
    this.master.gain.cancelScheduledValues(this.context.currentTime);
    this.master.gain.setTargetAtTime(this.sceneVolume(), this.context.currentTime, .08);
    if(this.sceneBus.sources.size){this.sceneBus.gain.setTargetAtTime(0,this.context.currentTime,.02);this.sceneBus=this.createSceneBus(this.context.currentTime);}
    this.active = true; this.step = 0; this.nextTime = this.context.currentTime + .04;
    this.tick(true); this.timer = window.setInterval(() => this.tick(), 30);
    return resumed.then(()=>this.tick());
  }
  setMode(mode) {
    const next = ['swagger', 'takeoff'].includes(mode) || Object.hasOwn(SCREEN_CUES, mode) ? mode : 'adventure';
    if (next === this.mode) return;
    this.mode = next; this.step = 0; this.intensity = 0;
    if (!this.active) return;
    const now=this.context.currentTime,oldBus=this.sceneBus;
    if(oldBus.gain.cancelAndHoldAtTime)oldBus.gain.cancelAndHoldAtTime(now);else{oldBus.gain.cancelScheduledValues(now);oldBus.gain.setValueAtTime(oldBus.gain.value,now);}
    oldBus.gain.linearRampToValueAtTime(0,now+.45);
    for(const voice of oldBus.sources){try{voice.stop(now+.5);}catch{}}
    this.sceneBus=this.createSceneBus(now,0);this.sceneBus.gain.linearRampToValueAtTime(1,now+.45);
    if(!oldBus.sources.size){oldBus.disconnect();this.buses.delete(oldBus);}
    this.master.gain.setTargetAtTime(this.sceneVolume(),now,.18);
    this.nextTime = now + .04;
    this.delay.delayTime.setTargetAtTime(this.eighth() * .75,now,.08);
    if (next === 'swagger') { this.kick(this.nextTime); this.noiseHit(this.nextTime, .09, .16, 'lowpass', 1500); }
    this.tick();
  }
  setIntensity(value) { this.intensity = Math.max(0, Math.min(1, Number(value) || 0)); }
  sceneVolume(){return this.mode==='letter'?.095:.32;}
  createSceneBus(time,gain=1){const bus=this.context.createGain();bus.gain.setValueAtTime(gain,time);bus.sources=new Set();bus.connect(this.master);this.buses.add(bus);return bus;}
  eighth() { const cue = SCREEN_CUES[this.mode]; return 60 / (cue ? cue.bpm + cue.urgency * this.intensity : this.mode === 'swagger' ? 88 : this.mode === 'takeoff' ? 118 : BPM) / 2; }
  track(source, nodes, start, end) {
    const bus=this.sceneBus;this.voices.add(source);bus.sources.add(source);
    source.onended = () => { this.voices.delete(source);bus.sources.delete(source); source.disconnect(); nodes.forEach(node => node.disconnect());if(bus!==this.sceneBus&&!bus.sources.size){bus.disconnect();this.buses.delete(bus);} };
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
    oscillator.connect(filter); filter.connect(gain); gain.connect(this.sceneBus);
    if (echo) gain.connect(this.delay);
    this.track(oscillator, [filter, gain], time, time + duration + .025);
  }
  kick(time, ghost = false) {
    const context = this.context, source = context.createOscillator(), gain = context.createGain();
    source.type = 'sine'; source.frequency.setValueAtTime(125, time); source.frequency.exponentialRampToValueAtTime(45, time + .1);
    this.envelope(gain, time, .2, ghost ? .10 : .25, .003);
    source.connect(gain); gain.connect(this.sceneBus); this.track(source, [gain], time, time + .22);
  }
  dhol(time, treble = false, accent = 1) {
    const context=this.context,source=context.createOscillator(),gain=context.createGain();
    source.type='triangle';source.frequency.setValueAtTime(treble?260:112,time);
    source.frequency.exponentialRampToValueAtTime(treble?155:58,time+.08);
    this.envelope(gain,time,treble?.11:.24,(treble?.12:.3)*accent,.002);
    source.connect(gain);gain.connect(this.sceneBus);this.track(source,[gain],time,time+.27);
    this.noiseHit(time,treble?.065:.05,(treble?.11:.065)*accent,'bandpass',treble?2200:850);
  }
  indianPluck(midi,time,duration=.18,volume=.1){
    const context=this.context,source=context.createOscillator(),filter=context.createBiquadFilter(),gain=context.createGain();
    this.stringWave ||= context.createPeriodicWave(new Float32Array(9),new Float32Array([0,1,.62,.38,.24,.15,.1,.06,.03]));source.setPeriodicWave(this.stringWave);
    source.frequency.setValueAtTime(frequency(midi)*1.045,time);source.frequency.exponentialRampToValueAtTime(frequency(midi),time+.025);
    filter.type='lowpass';filter.Q.value=2.5;filter.frequency.setValueAtTime(4300,time);filter.frequency.exponentialRampToValueAtTime(950,time+duration);
    this.envelope(gain,time,duration,volume,.002);source.connect(filter);filter.connect(gain);gain.connect(this.sceneBus);gain.connect(this.delay);this.track(source,[filter,gain],time,time+duration+.02);
  }
  noiseHit(time, duration, volume, type, cutoff) {
    const context = this.context, source = context.createBufferSource(), filter = context.createBiquadFilter(), gain = context.createGain();
    source.buffer = this.noise; filter.type = type; filter.frequency.value = cutoff; filter.Q.value = .7;
    this.envelope(gain, time, duration, volume, .002);
    source.connect(filter); filter.connect(gain); gain.connect(this.sceneBus);
    this.track(source, [filter, gain], time, time + duration + .01);
  }
  scheduleStep(step, time) {
    if (scheduleScreenCue(this, step, time)) return;
    if (this.mode === 'swagger') { this.scheduleSwagger(step, time); return; }
    if (this.mode === 'takeoff') { this.scheduleTakeoff(step, time); return; }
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
  scheduleSwagger(step, time) {
    // Original slow boom-bap victory cue: deep bass, dry snare and a cheeky lead.
    const i = step % 16, bar = Math.floor(step / 16) % 4, root = [33, 33, 29, 31][bar];
    if ([0, 3, 8, 10].includes(i)) this.kick(time);
    if (i === 4 || i === 12) this.noiseHit(time, .17, .14, 'bandpass', 1700);
    this.noiseHit(time, i === 15 ? .13 : .045, i % 2 ? .013 : .026, 'highpass', 5900);
    const bass = [root, 0, 0, root+12, 0, root, root+7, 0, root, 0, root+10, 0, 0, root+7, 0, root+12][i];
    this.tone(bass, time, .29, 'sawtooth', .11, 460);
    if (i === 2 || i === 11) [root+24,root+27,root+31].forEach(note=>this.tone(note,time,.18,'triangle',.033,1800));
    const lead = [76,0,0,72,0,69,0,0,0,72,0,74,0,0,69,0][i];
    this.tone(lead, time, .23, 'square', .047, 1900, true);
  }
  scheduleTakeoff(step, time) {
    // Original bright country-pop departure cue: picked guitar-like chords and bells.
    const i = step % 8, bar = Math.floor(step / 8) % 4;
    const chords = [[62,66,69,74],[67,71,74,79],[59,62,66,71],[61,64,69,73]], notes = chords[bar], root = [38,43,35,45][bar];
    if (i === 0 || i === 4) this.kick(time, true);
    if (i === 2 || i === 6) this.noiseHit(time,.12,.08,'bandpass',2400);
    this.noiseHit(time,.04,i%2?.012:.018,'highpass',7200);
    if (i === 0 || i === 4) this.tone(root,time,.36,'triangle',.085,1100);
    if ([0,3,4,7].includes(i)) notes.forEach((note,index)=>this.tone(note,time+index*.012,.18,'sawtooth',.019,2200,true));
    this.tone(notes[[0,2,1,3,0,2,1,2][i]],time,.2,'triangle',.044,3600,true);
    const melody = [[78,0,81,83,81,0,78,76],[79,0,83,86,83,81,79,0],[78,76,74,0,78,81,0,78],[76,0,73,76,81,0,76,0]][bar][i];
    this.tone(melody,time,.28,'triangle',.066,4200,true);
  }
  tick(initial = false) {
    if (!this.active || (!initial && this.context.state !== 'running') || document.hidden) return;
    const now = this.context.currentTime;
    if (this.nextTime < now) this.nextTime = now + .025;
    while (this.nextTime < now + .14) {
      this.scheduleStep(this.step, this.nextTime);
      const swing = SCREEN_CUES[this.mode] || this.mode === 'takeoff' ? 1 : this.step % 2 ? .92 : 1.08;
      this.nextTime += this.eighth() * swing; this.step++;
    }
  }
  stop() {
    this.active = false; window.clearInterval(this.timer); this.timer = null;
    if (this.master) { this.master.gain.cancelScheduledValues(this.context.currentTime); this.master.gain.setTargetAtTime(.0001, this.context.currentTime, .025); }
    for (const voice of this.voices) { try { voice.stop(this.context.currentTime+.08); } catch {} }
  }
}
