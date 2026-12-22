import { PIPE_TYPES, PIPE_INITIAL, PIPE_SOLUTION, PIPE_STATIONS, pipeConnections, evaluatePipes } from './pipes.mjs';
import { element, button } from './dom.mjs';
export { element } from './dom.mjs';
export { ChessChallenge } from './chess-view.mjs';
export { CHESS_STEPS, createChessPosition } from './chess-engine.mjs';
function stationShape(shape) {
  const attributes = 'fill="#fff8e8" stroke="#94769e" stroke-width="2"';
  if (shape === 'circle') return `<circle cx="32" cy="32" r="12" ${attributes}/>`;
  if (shape === 'triangle') return `<path d="M32 18L46 44H18Z" ${attributes}/>`;
  return `<rect x="20" y="20" width="24" height="24" rx="2" ${attributes}/>`;
}
export class PipeChallenge {
  constructor(root, rotations, onProgress, onWin) { this.root = root; this.rotations = Array.isArray(rotations) && rotations.length === 16 ? rotations.map(value => ((Number(value) || 0) % 4 + 4) % 4) : [...PIPE_INITIAL]; this.onProgress = onProgress; this.onWin = onWin; this.message = 'Tap a tile to rotate it. Connect all three shapes from IN to OUT.'; this.hinted = -1; this.render(); }
  destroy() {}
  render() {
    this.root.replaceChildren(); const header = element('div', 'puzzle-intro'); header.append(element('p', 'eyebrow', 'HANOI · PROF. PIERRE FÉNIÈS’S ASSESSMENT'), element('h2', '', 'Three shapes. One secret.'), element('p', 'puzzle-copy', 'Tap to rotate. Join all three shapes in one route.')); this.root.append(header);
    const result = evaluatePipes(this.rotations), wrap = element('div', 'pipe-wrap'), grid = element('div', 'pipe-grid');
    wrap.append(element('span', 'pipe-in', 'IN →'), element('span', 'pipe-out', '→ OUT'));
    for (let i = 0; i < 16; i++) {
      const station = PIPE_STATIONS.find(station => station.index === i);
      const tile = button('', () => { this.rotations[i] = (this.rotations[i] + 1) % 4; this.hinted = -1; this.onProgress([...this.rotations]); this.render(); }, `pipe-tile${result.powered.has(i) ? ' powered' : ''}${this.hinted === i ? ' hinted' : ''}`);
      tile.dataset.index = i; tile.dataset.rotation = this.rotations[i]; if (station) tile.dataset.shape = station.shape;
      tile.setAttribute('aria-label', `Rotate row ${Math.floor(i / 4) + 1}, column ${i % 4 + 1}${station ? `, ${station.shape}${result.solved ? ` reveals ${station.letter}` : ''}` : ''}`);
      const endpoints = [[32, 2], [62, 32], [32, 62], [2, 32]], lines = pipeConnections(PIPE_TYPES[i], this.rotations[i]).map(direction => `M32 32L${endpoints[direction].join(' ')}`).join('');
      tile.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="${lines}" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/>${station ? stationShape(station.shape) : ''}${station && result.solved ? `<text x="32" y="37" text-anchor="middle" fill="#324858" font-family="monospace" font-weight="bold" font-size="14">${station.letter}</text>` : ''}</svg>`; grid.append(tile);
    }
    wrap.append(grid);const stage=element('div','pipe-stage');stage.append(wrap);this.root.append(stage);
    const code = element('div', `shape-code${result.solved ? ' revealed' : ''}`); code.dataset.revealed = result.solved ? 'HHL' : ''; code.setAttribute('aria-label', result.solved ? 'The shapes reveal H H L' : 'Three letters hidden inside the shapes');
    for (const station of PIPE_STATIONS) { const badge = element('span'); badge.append(element('small', '', station.symbol), element('strong', '', result.solved ? station.letter : '?')); code.append(badge); } this.root.append(code);
    const count = PIPE_STATIONS.filter(station => result.powered.has(station.index)).length;
    const status = element('p', 'game-status', result.solved ? 'The shapes reveal H H L. Show your result to Prof. Pierre Féniès.' : `${count} / 3 shapes connected · ${this.message}`); status.setAttribute('role', 'status');
    const actions = element('div', 'puzzle-actions'); const submit = button('SUBMIT MY PLAN →', () => this.onWin()); submit.disabled = !result.solved;
    actions.append(button('A little hint', () => { const index = [4, 5, 1, 2, 6, 7, 11].find(index => this.rotations[index] !== PIPE_SOLUTION[index]); if (index === undefined) this.message = 'The line is connected. Your letters are ready.'; else { this.hinted = index; this.message = `Check row ${Math.floor(index / 4) + 1}, column ${index % 4 + 1}. Keep all three shapes on the route.`; } this.render(); }, 'game-button secondary'), button('Reset pipes', () => { this.rotations = [...PIPE_INITIAL]; this.hinted = -1; this.message = 'A fresh route. Follow IN through all three shapes to OUT.'; this.onProgress([...this.rotations]); this.render(); }, 'game-button secondary')); this.root.append(status, submit, actions);
  }
}
