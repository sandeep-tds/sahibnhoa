import { chapters, resolveTicketCodes } from './passwords.mjs';
const KEY = 'sahib-hoa-v2-progress';
const valid = id => chapters.some(chapter => chapter.id === id);
const emptyProgress = () => ({ unlocked: [], completed: [], active: null, levels: {}, tickets: {} });
export class ProgressStore {
  constructor(storage) {
    try { this.storage = storage === undefined ? globalThis.localStorage : storage; } catch { this.storage = null; }
    this.data = emptyProgress();
    try {
      const saved = JSON.parse(this.storage?.getItem(KEY));
      if (saved && typeof saved === 'object') {
        this.data.completed = [...new Set((Array.isArray(saved.completed) ? saved.completed : []).filter(valid))];
        this.data.unlocked = [...new Set([...(Array.isArray(saved.unlocked) ? saved.unlocked : []).filter(valid), ...this.data.completed])];
        this.data.active = this.data.unlocked.includes(saved.active) ? saved.active : null;
        for (const [id, level] of Object.entries(saved.levels || {})) if (valid(id) && level && typeof level === 'object' && !Array.isArray(level)) this.data.levels[id] = level;
        for (const [id, ticket] of Object.entries(saved.tickets || {})) if (valid(id) && typeof ticket === 'string') this.data.tickets[id] = ticket;
      }
    } catch {}
  }
  save() { try { this.storage?.setItem(KEY, JSON.stringify(this.data)); } catch {} }
  reset() {
    this.data = emptyProgress();
    try { if (typeof this.storage?.removeItem === 'function') this.storage.removeItem(KEY); else this.save(); } catch { this.save(); }
  }
  unlock(id) { if (!valid(id)) return; if (!this.data.unlocked.includes(id)) this.data.unlocked.push(id); this.data.active = id; this.save(); }
  level(id) { return this.data.levels[id] || {}; }
  update(id, patch) { if (!valid(id)) return; this.data.levels[id] = { ...this.level(id), ...patch }; this.save(); }
  combineTickets(values){const result=resolveTicketCodes(values);if(!result.ok)return result;this.data.tickets={...this.data.tickets,...result.codes};this.unlock('leipzig');return result;}
  complete(id, ticket) {
    this.unlock(id); if (!this.data.completed.includes(id)) this.data.completed.push(id);
    if (ticket) this.data.tickets[id] = ticket; this.update(id, { phase: 'done' });
    if (this.data.completed.includes('sahib') && this.data.completed.includes('hoa') && !this.data.unlocked.includes('leipzig')) this.data.unlocked.push('leipzig');
    if (id === 'leipzig' && !this.data.unlocked.includes('halong')) this.data.unlocked.push('halong');
    this.save();
  }
}
