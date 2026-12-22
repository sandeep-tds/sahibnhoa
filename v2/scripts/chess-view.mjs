import { createChessPosition, chooseAnandMove, findForcedMate } from './chess-engine.mjs';
import { element, button } from './dom.mjs';
export class ChessChallenge {
  constructor(root, saved, onProgress, onWin) {
    this.root = root; this.onProgress = onProgress; this.onWin = onWin;
    this.game = createChessPosition(Array.isArray(saved?.history) ? saved.history : []);
    this.selected = null; this.hintMove = null; this.sync();
    this.message = this.won ? 'CHECKMATE. IGI’s gate is yours.' : this.failed ? 'Out of moves. Reset to try again.' : 'White to play. Find mate in three.';
    this.render(); if (this.thinking) this.reply(); else if (this.won) this.timer = setTimeout(() => this.onWin(), 700);
  }
  sync() {
    this.round = this.game.history({ verbose: true }).filter(move => move.color === 'w').length;
    this.won = this.game.isCheckmate() && this.game.turn() === 'b';
    this.finished = this.won || this.game.isGameOver() || this.round >= 3;
    this.failed = this.finished && !this.won; this.thinking = !this.finished && this.game.turn() === 'b';
  }
  snapshot() { return { history: this.game.history(), round: this.round, won: this.won }; }
  destroy() { clearTimeout(this.timer); }
  select(square) {
    if (this.finished || this.thinking) return;
    const piece = this.game.get(square); if (piece?.color === 'w') { this.selected = square; this.render(); return; }
    if (!this.selected) return; let move;
    try { move = this.game.move({ from: this.selected, to: square, promotion: 'q' }); } catch {}
    this.selected = null; this.hintMove = null;
    if (!move) { this.message = 'That move is not legal. Select a white piece and a legal destination.'; this.render(); return; }
    this.sync(); this.onProgress(this.snapshot());
    if (this.won) { this.message = 'CHECKMATE. Three moves, and Anand is out of excuses.'; this.render(); this.timer = setTimeout(() => this.onWin(), 700); return; }
    if (this.failed) { this.message = 'Anand: “Abe ch****, teen chaal khatam! Gate abhi bhi mera hai.” Reset and try another attack.'; this.render(); return; }
    this.message = `${move.san}. Anand is choosing his reply…`; this.render(); this.reply();
  }
  reply() {
    this.timer = setTimeout(() => {
      const move = chooseAnandMove(this.game); if (move) this.game.move(move); this.sync(); this.onProgress(this.snapshot());
      this.message = this.failed ? 'Anand found a defence. Reset the board and try again.' : `Anand plays ${move?.san || 'his reply'}. ${3 - this.round} of your moves left.`; this.render();
    }, 450);
  }
  render() {
    this.root.replaceChildren(); const header = element('div', 'puzzle-intro');
    header.append(element('p', 'eyebrow', 'DELHI · IGI AIRPORT GATE'), element('h2', '', 'Checkmate, Anand.'), element('p', 'puzzle-copy', 'Tap a white piece, then its destination. Every legal move works.')); this.root.append(header);
    const board = element('div', 'chess-board'); board.dataset.round = this.round; board.setAttribute('aria-label', `Chess board. ${this.thinking ? 'Anand to move' : 'White to move'}. ${3 - this.round} white moves remaining.`);
    const glyphs = { w: { k: '♔', q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' }, b: { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' } }, names = { k: 'king', q: 'queen', r: 'rook', b: 'bishop', n: 'knight', p: 'pawn' };
    const legal = this.selected ? this.game.moves({ square: this.selected, verbose: true }).map(move => move.to) : [];
    for (let rank = 8; rank >= 1; rank--) for (let file = 0; file < 8; file++) {
      const square = 'abcdefgh'[file] + rank, piece = this.game.get(square), tile = button('', () => this.select(square), `chess-square ${(rank + file) % 2 ? 'dark' : 'light'}`);
      tile.dataset.square = square; tile.disabled = this.thinking || this.finished; tile.setAttribute('aria-label', `${square}${piece ? ` ${piece.color === 'w' ? 'White' : 'Black'} ${names[piece.type]}` : ' empty'}`);
      if (piece) tile.append(element('span', `chess-piece ${piece.color === 'w' ? 'white' : 'black'}`, glyphs[piece.color][piece.type]));
      if (square === this.selected) tile.classList.add('selected'); if (legal.includes(square)) tile.classList.add('legal');
      if (this.hintMove && [this.hintMove.from, this.hintMove.to].includes(square)) tile.classList.add('hinted');
      if (file === 0 || rank === 1) tile.append(element('small', 'square-coordinate', `${file === 0 ? rank : ''}${rank === 1 ? 'abcdefgh'[file] : ''}`)); board.append(tile);
    }
    const status = element('p', 'game-status', `${this.round} / 3 · ${this.message}`); status.setAttribute('role', 'status');
    const hint = button('A little hint', () => { const plan = findForcedMate(this.game, 3 - this.round, 20000); this.hintMove = plan ? this.game.moves({ verbose: true }).find(move => move.san === plan.line[0]) : null; this.message = plan ? `Try ${plan.line[0]}. Look for the forcing checks.` : 'The mating net has slipped. Reset for a fresh position.'; this.render(); }, 'game-button secondary'); hint.disabled = this.thinking || this.finished;
    const reset = button('Reset board', () => { this.destroy(); this.game = createChessPosition(); this.selected = null; this.hintMove = null; this.sync(); this.onProgress(this.snapshot()); this.message = 'Fresh position. Three of your moves. IGI is waiting.'; this.render(); }, 'game-button secondary');
    const actions = element('div', 'puzzle-actions'); actions.append(hint, reset);
    const stage=element('div','chess-stage');stage.append(board);this.root.append(stage, element('p', 'chess-move-history', `Moves: ${this.game.history().join(' · ') || 'none yet'}`), status, actions);
  }
}
