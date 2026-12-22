import test from 'node:test';
import assert from 'node:assert/strict';
import { TitleMusic } from '../v2/scripts/audio.mjs';

test('music schedules sources within the gesture even while resume is pending', async () => {
  const originalWindow=globalThis.window;
  let intervals=0,resolveResume;
  globalThis.window={setInterval:()=>++intervals};
  try {
    const resumed=new Promise(resolve=>{resolveResume=resolve;});
    const music=new TitleMusic(),ticks=[];
    music.context={state:'suspended',currentTime:0};
    music.unlock=()=>resumed;
    music.delay={delayTime:{setValueAtTime(){}}};
    music.master={gain:{cancelScheduledValues(){},setTargetAtTime(){}}};
    music.sceneBus={sources:new Set()};
    music.tick=initial=>ticks.push(initial===true?'gesture':'resumed');
    const starting=music.start();
    assert.equal(music.active,true);
    assert.deepEqual(ticks,['gesture']);
    assert.equal(intervals,1);
    const retry=music.start();
    assert.equal(intervals,1,'a second tap must not create a second scheduler');
    music.context.state='running';resolveResume();
    await Promise.all([starting,retry]);
    assert.deepEqual(ticks,['gesture','resumed','resumed']);
  } finally {globalThis.window=originalWindow;}
});

test('audio output is primed synchronously rather than after resume resolves', async () => {
  const originalWindow=globalThis.window,calls=[];
  let resolveResume;
  const resumed=new Promise(resolve=>{resolveResume=resolve;});
  const source={connect:()=>calls.push('connect'),start:()=>calls.push('start'),disconnect(){}};
  globalThis.window={AudioContext:class {
    sampleRate=48000;destination={};
    resume(){calls.push('resume');return resumed;}
    createBufferSource(){return source;}
    createBuffer(){return {};}
  }};
  try {
    const music=new TitleMusic();music.prepare=()=>{};
    const unlocking=music.unlock();
    assert.deepEqual(calls,['resume','connect','start']);
    resolveResume();await unlocking;
  } finally {globalThis.window=originalWindow;}
});
