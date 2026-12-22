import { Chess } from '../vendor/chess.mjs';
// A genuine midgame smothered-mate position. White has a forced mate in three.
export const MIDGAME_FEN = '2bq1rk1/pp1nbNpp/2pp4/8/3P4/1QPB4/PP3PPP/R1B2RK1 w - - 0 24';
export const CHESS_STEPS = [
  { from: 'f7', to: 'h6', white: 'Nh6+', black: 'Kh8' },
  { from: 'b3', to: 'g8', white: 'Qg8+', black: 'Rxg8' },
  { from: 'h6', to: 'f7', white: 'Nf7#' },
];
export function createChessPosition(history = []) {
  const game = new Chess(MIDGAME_FEN);
  const moves = Number.isInteger(history) ? CHESS_STEPS.slice(0, history).flatMap(step => step.black ? [step.white, step.black] : [step.white]) : Array.isArray(history) ? history : [];
  try { for (const move of moves) game.move(move); } catch { return new Chess(MIDGAME_FEN); }
  return game;
}
const priority = (move, king) => {
  const dx = Math.abs(move.to.charCodeAt(0) - king.charCodeAt(0)), dy = Math.abs(Number(move.to[1]) - Number(king[1]));
  const directKnightCheck = move.piece === 'n' && move.san.includes('+') && ((dx === 1 && dy === 2) || (dx === 2 && dy === 1));
  return (move.san.includes('#') ? 100 : move.san.includes('+') ? 30 : 0) + (directKnightCheck ? 30 : 0) + (move.captured ? 2 : 0);
};
const orderedMoves = game => { const king = game.board().flat().find(piece => piece?.type === 'k' && piece.color !== game.turn()).square; return game.moves({ verbose: true }).sort((a, b) => priority(b, king) - priority(a, king)); };
// Exact attacker/defender search used for hints and proof of the initial puzzle.
export function findForcedMate(game, whiteMoves = 3, limit = 60000) {
  let nodes = 0; const cache = new Map();
  function search(left) {
    if (++nodes > limit) return null;
    if (game.isCheckmate()) return game.turn() === 'b' ? { distance: 0, line: [] } : null;
    if (left <= 0 || game.isDraw()) return null;
    const key = game.fen().split(' ').slice(0, 4).join(' ') + ':' + left; if (cache.has(key)) return cache.get(key);
    const white = game.turn() === 'w'; let result = null;
    for (const move of orderedMoves(game)) {
      game.move(move); const child = search(left - (white ? 1 : 0)); game.undo();
      if (white && child) { result = { distance: child.distance + 1, line: [move.san, ...child.line] }; break; }
      if (!white && !child) { cache.set(key, null); return null; }
      if (!white && child && (!result || child.distance > result.distance)) result = { distance: child.distance, line: [move.san, ...child.line] };
    }
    cache.set(key, result); return result;
  }
  return search(whiteMoves);
}
function material(game) {
  if (game.isCheckmate()) return game.turn() === 'b' ? 100000 : -100000;
  if (game.isDraw()) return 0;
  const values = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
  return game.board().flat().reduce((score, piece) => score + (piece ? values[piece.type] * (piece.color === 'w' ? 1 : -1) : 0), 0) + (game.isCheck() ? (game.turn() === 'b' ? 20 : -20) : 0);
}
export function chooseAnandMove(game) {
  const moves = orderedMoves(game); if (moves.length < 2) return moves[0] || null;
  let best = moves[0], bestScore = Infinity;
  for (const move of moves) {
    game.move(move); let score = material(game);
    if (!game.isGameOver()) {
      let worstReply = -Infinity;
      for (const reply of orderedMoves(game).slice(0, 12)) { game.move(reply); worstReply = Math.max(worstReply, material(game)); game.undo(); }
      if (worstReply !== -Infinity) score = worstReply;
    }
    game.undo(); if (score < bestScore) { bestScore = score; best = move; }
  }
  return best;
}
