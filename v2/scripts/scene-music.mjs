export function sceneMusic(id, phase, state = {}) {
  if(id==='halong'&&phase==='done')return {cue:'letter',intensity:0};
  if(phase==='oakwood')return {cue:['dinner','envelope'].includes(state.ceremonyStage)?'ballroom':'wedding',intensity:0};
  if(phase==='leipzig-arrival')return {cue:'leipzig',intensity:0};
  if(phase==='movie-memory')return {cue:'cinema',intensity:0};
  if (phase === 'done' || phase === 'reward') return { cue: id === 'sahib' ? 'swagger' : id === 'hoa' ? 'takeoff' : 'triumph', intensity: 0 };
  if (phase === 'cinema') return { cue: 'cinema', intensity: 0 };
  if (phase === 'explore') return { cue: { sahib: 'delhi', hoa: 'hanoi', leipzig: 'leipzig' }[id] || 'halong', intensity: 0 };
  if (id === 'sahib') return { cue: 'chess', intensity: Math.min(1, (state.chessMoves || 0) / 3) };
  if (id === 'hoa') return { cue: 'pipes', intensity: state.pipeIntensity || 0 };
  if (id === 'leipzig') return { cue: 'hangman', intensity: 0 };
  return { cue: 'halong', intensity: 0 };
}
