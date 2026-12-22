// Original, locally synthesized scores for each place and challenge.
export const SCREEN_CUES = Object.freeze({
  delhi: { bpm: 120, urgency: 0, roots: [38,43,45,38], melody: [74,0,77,79,81,79,77,76,74,0,72,74,77,76,73,74] },
  hanoi: { bpm: 94, urgency: 0, roots: [36,33,29,31], melody: [79,0,81,76,74,0,72,74] },
  leipzig: { bpm: 108, urgency: 0, roots: [43,40,36,38], melody: [79,83,86,83,81,79] },
  cinema: { bpm: 82, urgency: 0, roots: [36,33,29,31], melody: [76,0,79,0,84,0,83,79] },
  chess: { bpm: 132, urgency: 16, roots: [38,38,34,37], melody: [74,77,81,77,73,77,80,77] },
  pipes: { bpm: 116, urgency: 18, roots: [33,36,29,31], melody: [69,76,72,79,74,81,76,72] },
  hangman: { bpm: 118, urgency: 30, roots: [40,36,33,35], melody: [76,79,83,79,75,79,82,79] },
  halong: { bpm: 90, urgency: 0, roots: [38,43,35,45], melody: [81,0,78,76,0,74,0,78] },
  surf: { bpm: 140, urgency: 22, roots: [38,41,43,45], melody: [74,81,78,83,81,86,83,81] },
  triumph: { bpm: 104, urgency: 0, roots: [38,43,45,38], melody: [74,78,81,86,0,85,83,81] },
  // The public-domain Bridal Chorus, arranged with soft organ and bells.
  wedding: { bpm: 84, urgency: 0, roots: [48,43,48,48], melody: [67,0,72,0,72,0,72,0,67,0,74,71,72,0,0,0,67,0,72,0,76,0,76,0,74,72,71,69,72,0,0,0] },
  ballroom: { bpm: 86, urgency: 0, roots: [36,33,29,31], melody: [76,0,79,83,81,0,79,76] },
  letter: { bpm: 76, urgency: 0, roots: [36,33,29,31], melody: [76,0,79,0,81,0,79,76] },
});
export function scheduleScreenCue(music, step, time) {
  const cue = SCREEN_CUES[music.mode]; if (!cue) return false;
  const waltz = music.mode === 'leipzig', beats = waltz ? 6 : 8, i = step % beats, bar = Math.floor(step / beats) % 4;
  const root = cue.roots[bar], melody = cue.melody[i], intensity = music.intensity;
  const note = (pitch, duration, type, volume, cutoff = 3000, echo = false, offset = 0) => music.tone(pitch, time + offset, duration, type, volume, cutoff, echo);
  const chord = (intervals, duration, type, volume, cutoff) => intervals.forEach((n,index)=>note(root+24+n,duration,type,volume,cutoff,true,index*.012));
  switch (music.mode) {
    case 'delhi': {
      const beat=step%16,phrase=Math.floor(step/16)%4,bass=cue.roots[phrase],lead=cue.melody[beat];
      if([0,3,4,7,8,11,12,15].includes(beat))music.dhol(time,false,beat%8===0?1.15:.8);
      if([1,2,5,6,9,10,13,14].includes(beat))music.dhol(time,true,beat%4===2?1:.75);
      if(beat===6||beat===14){music.dhol(time+.08,true,.55);music.dhol(time+.16,true,.4);}
      if(beat%2===0)music.indianPluck(bass+24+(beat%4===2?7:0),time,.19,.12);
      if(beat===0||beat===8){music.tone(bass,time,.55,'triangle',.075,900);for(const interval of [0,phrase===2?4:3,7])music.tone(bass+24+interval,time,.85,'sawtooth',.021,1200);}
      if(lead){music.tone(lead,time,.3,'triangle',.062,4100,true);if([2,6,10,14].includes(beat)){music.indianPluck(lead+1,time,.055,.04);music.indianPluck(lead,time+.06,.15,.045);}}
      break;
    }
    case 'hanoi':
      if (i===0||i===4) note(root,.48,'sine',.075,1300);
      if (i%2===0) music.noiseHit(time,.035,.02,'bandpass',900);
      note(melody,.36,'triangle',.057,4000,true);
      if (i===3||i===7) note(root+31,.24,'sine',.027,4200,true);
      if (i===0) chord([0,4,7],.9,'triangle',.013,2100);
      break;
    case 'leipzig':
      if (i===0) { note(root,.66,'triangle',.067,950); chord([0,4,7],.8,'sawtooth',.014,1800); }
      if (i===2||i===4) chord([0,4,7],.18,'triangle',.027,2700);
      note(melody,.28,'sawtooth',.026,2100,true); note(melody+12,.23,'triangle',.019,3600);
      break;
    case 'cinema':
      if (i===0) { chord([0,4,7,11],1.5,'triangle',.026,1900); note(root,.9,'sine',.064,700); }
      note(melody,.52,'sine',.052,4000,true);
      if (i===3||i===7) note(root+43,.37,'triangle',.02,3600,true);
      break;
    case 'chess':
    case 'hangman':
      music.noiseHit(time,.025,.014+intensity*.012,'highpass',6100);
      if (i===0||i===4) music.kick(time,true);
      if (i===2||i===6) music.noiseHit(time,.08,.047,'bandpass',2000);
      note(melody,.1,'triangle',.051,2600);
      if (i===0||i===4) note(root,.35,'sawtooth',.068,520);
      if (music.mode==='hangman') note(melody+12,.055,'square',.012+intensity*.012,1800,false,.09);
      break;
    case 'pipes':
      if (i===0||i===4) music.kick(time,true);
      if (i===2||i===6) music.noiseHit(time,.055,.04,'bandpass',2600);
      note(melody,.13,'triangle',.066,4600,true);
      note(root+[0,12,7,12][i%4],.15,'sine',.055,950);
      if (intensity>.5) note(melody+12,.065,'sine',.024,5000,false,.095);
      break;
    case 'halong':
      if (i===0) { music.noiseHit(time,.27,.028,'lowpass',900); chord([0,4,7],1.15,'triangle',.015,1900); }
      note(melody,.58,'sine',.06,4600,true);
      if (i===4) note(root,.65,'triangle',.05,1000);
      break;
    case 'surf':
      if (i===0||i===3||i===4) music.kick(time);
      if (i===2||i===6) music.noiseHit(time,.11,.11,'bandpass',2400);
      music.noiseHit(time,.04,.02+intensity*.015,'highpass',7100);
      note(root+(i%2?12:0),.15,'sawtooth',.087,700);
      note(melody,.14,'square',.043,3300,true);
      if (intensity>.65) note(melody+12,.06,'triangle',.023,4500,false,.08);
      break;
    case 'triumph':
      if (i===0||i===4) music.kick(time);
      if (i===2||i===6) music.noiseHit(time,.16,.095,'bandpass',2400);
      if (i===0) { chord([0,4,7],1.0,'sawtooth',.033,2100); music.noiseHit(time,.27,.037,'highpass',5600); }
      note(melody,.4,'sawtooth',.047,2700); if(melody)note(melody+12,.34,'triangle',.025,4200,true);
      if (i===0||i===4) note(root,.5,'triangle',.095,1200);
      break;
    case 'wedding': {
      const phrase=step%32,pitch=cue.melody[phrase];
      if(phrase%8===0){chord([0,4,7],1.25,'triangle',.026,2600);note(root,1.1,'sine',.046,1000);}
      if(pitch){note(pitch,.62,'triangle',.078,4400,true);note(pitch+12,.45,'sine',.02,5300,true);}
      break;
    }
    case 'letter':
    case 'ballroom':
      if(i===0){chord([0,4,7,11],1.5,'triangle',.025,2400);note(root,1.2,'sine',.05,1000);}
      note(melody,.6,'sine',.05,4200,true);
      if(i===3||i===7)note(root+31,.3,'triangle',.025,3500,true);
      break;
  }
  return true;
}
