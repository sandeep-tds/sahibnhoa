export const PIPE_TYPES = ['straight', 'elbow', 'elbow', 'straight', 'straight', 'elbow', 'elbow', 'elbow', 'elbow', 'straight', 'straight', 'elbow', 'straight', 'elbow', 'elbow', 'straight'];
export const PIPE_INITIAL = [1, 3, 0, 2, 0, 1, 2, 1, 2, 0, 1, 3, 1, 2, 0, 1];
export const PIPE_SOLUTION = [1, 1, 2, 2, 1, 3, 0, 2, 2, 0, 1, 0, 1, 2, 0, 1];
export const PIPE_STATIONS = [
  { index: 5, shape: 'circle', symbol: '○', letter: 'H' },
  { index: 2, shape: 'triangle', symbol: '△', letter: 'H' },
  { index: 7, shape: 'square', symbol: '□', letter: 'L' },
];
export function pipeConnections(type, rotation) { return (type === 'straight' ? [0, 2] : [0, 1]).map(direction => (direction + rotation) % 4); }
export function evaluatePipes(rotations) {
  const powered = new Set(), queue = [];
  const directions = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const connections = index => pipeConnections(PIPE_TYPES[index], rotations[index] || 0);
  if (connections(4).includes(3)) queue.push(4);
  while (queue.length) {
    const index = queue.shift(); if (powered.has(index)) continue; powered.add(index);
    const x = index % 4, y = Math.floor(index / 4);
    for (const direction of connections(index)) {
      const nx = x + directions[direction][0], ny = y + directions[direction][1];
      if (nx < 0 || nx > 3 || ny < 0 || ny > 3) continue;
      const neighbour = ny * 4 + nx;
      if (connections(neighbour).includes((direction + 2) % 4)) queue.push(neighbour);
    }
  }
  return { powered, solved: powered.has(11) && connections(11).includes(1) && PIPE_STATIONS.every(station => powered.has(station.index)) };
}
export function revealedPipeLetters(rotations) { return evaluatePipes(rotations).solved ? PIPE_STATIONS.map(station => station.letter).join('') : ''; }
