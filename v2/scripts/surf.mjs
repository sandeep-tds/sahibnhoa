export function overlaps(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }
export const DEFAULT_SURF_TARGET = 368;
export class SurfEngine {
  constructor(target = DEFAULT_SURF_TARGET, seed = 731) {
    this.target = Number.isFinite(target) && target > 0 ? Math.round(target) : DEFAULT_SURF_TARGET;
    this.seed = seed; this.elapsed = 0; this.score = 0; this.height = 0; this.vy = 0; this.duck = false; this.jumpQueued = false;
    this.speed = 185; this.spawnIn = 1.6; this.obstacles = []; this.status = 'running';
  }
  random() { this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0; return this.seed / 4294967296; }
  jump() { this.jumpQueued = true; }
  get playerBox() { return { x: 73, y: (this.duck ? 163 : 142) - this.height, w: 42, h: this.duck ? 21 : 42 }; }
  step(dt, input = {}) {
    if (this.status !== 'running') return; dt = Math.max(0, Math.min(dt, 1 / 30));
    this.duck = Boolean(input.duck) && this.height === 0;
    if ((this.jumpQueued || input.jump) && this.height === 0 && !this.duck) this.vy = 340;
    this.jumpQueued = false; this.vy -= 900 * dt; this.height = Math.max(0, this.height + this.vy * dt); if (!this.height) this.vy = 0;
    this.elapsed += dt; this.score = Math.min(this.target, Math.floor(this.elapsed * this.target / 50)); this.speed = 185 + Math.min(140, this.elapsed * 2.8);
    if (this.score >= this.target) { this.status = 'won'; return; }
    this.spawnIn -= dt;
    if (this.spawnIn <= 0) {
      const cloud = this.elapsed >= 15 && this.random() < .34, high = cloud && this.random() < .25;
      this.obstacles.push({ x: 430, y: cloud ? (high ? 100 : 124) : 166, w: cloud ? 38 : 30, h: cloud ? 28 : 22, type: cloud ? (high ? 'high-cloud' : 'cloud') : 'shark' });
      this.spawnIn = 1.3 + this.random() * .5 - Math.min(.2, this.elapsed * .004);
    }
    this.obstacles.forEach(obstacle => obstacle.x -= this.speed * dt);
    this.obstacles = this.obstacles.filter(obstacle => obstacle.x + obstacle.w > 0);
    if (this.obstacles.some(obstacle => overlaps(this.playerBox, obstacle))) this.status = 'lost';
  }
}
