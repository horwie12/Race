// Game server: matchmaking plus one Durable Object per race room (6 riders).
import { DurableObject } from 'cloudflare:workers';
const SIZE = 6, TRACKS = 6, WAIT = 10000, MAX_RACE = 180000;

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/join') {
      const r = await env.LOBBY.get(env.LOBBY.idFromName('main')).fetch('https://lobby/assign');
      return new Response(await r.text(), { headers: { 'access-control-allow-origin': '*', 'cache-control': 'no-store' } });
    }
    if (url.pathname === '/ws') {
      const room = url.searchParams.get('room') || '';
      if (!/^[qf]-[a-z0-9]{3,12}$/.test(room) || req.headers.get('Upgrade') !== 'websocket') return new Response('Bad request', { status: 400 });
      return env.ROOM.get(env.ROOM.idFromName(room)).fetch(req);
    }
    return env.ASSETS.fetch(req);
  }
};

export class Lobby extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.rooms = new Map(); }
  async fetch(req) {
    const url = new URL(req.url), now = Date.now();
    for (const [id, r] of this.rooms) if (now - r.at > 240000) this.rooms.delete(id);
    if (url.pathname === '/report') {
      const { id, n, open } = await req.json();
      if (n === 0) this.rooms.delete(id); else this.rooms.set(id, { n, open, at: now });
      return new Response('ok');
    }
    let best = null;
    for (const [id, r] of this.rooms) if (r.open && r.n < SIZE && (!best || r.n > best[1].n)) best = [id, r];
    if (!best) { best = ['q-' + Math.random().toString(36).slice(2, 10), { n: 0, open: true, at: now }]; this.rooms.set(...best); }
    best[1].n++; best[1].at = now;
    return new Response(JSON.stringify({ room: best[0] }));
  }
}

export class Room extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.players = new Map(); this.reset(); }
  reset() {
    clearTimeout(this.timer); clearTimeout(this.limit);
    this.timer = this.limit = null; this.racing = false; this.host = -1;
  }
  async fetch(req) {
    this.id = new URL(req.url).searchParams.get('room');
    const [client, server] = Object.values(new WebSocketPair());
    server.accept();
    let count = 0, second = 0;
    server.addEventListener('message', e => {
      const s = Math.floor(Date.now() / 1000);
      if (s !== second) { second = s; count = 0; }
      if (++count > 60 || typeof e.data !== 'string' || e.data.length > 2000) return this.drop(server);
      let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m) this.message(server, m);
    });
    server.addEventListener('close', () => this.leave(server));
    server.addEventListener('error', () => this.leave(server));
    return new Response(null, { status: 101, webSocket: client });
  }
  send(ws, m) { try { ws.send(JSON.stringify(m)); } catch {} }
  all(m, not) { const t = JSON.stringify(m); for (const ws of this.players.keys()) if (ws !== not) try { ws.send(t); } catch {} }
  drop(ws) { this.leave(ws); try { ws.close(1000); } catch {} }
  report() {
    if (!this.id || !this.id.startsWith('q-')) return;
    const lobby = this.env.LOBBY.get(this.env.LOBBY.idFromName('main'));
    this.ctx.waitUntil(lobby.fetch('https://lobby/report', { method: 'POST', body: JSON.stringify({ id: this.id, n: this.players.size, open: !this.racing }) }));
  }
  list() { return [...this.players.values()].map(p => ({ slot: p.slot, name: p.name, char: p.char, bike: p.bike })); }
  waiting() {
    const left = Math.max(0, this.startAt - Date.now());
    for (const [ws, p] of this.players) this.send(ws, { t: 'room', you: p.slot, players: this.list(), in: left });
  }
  message(ws, m) {
    const p = this.players.get(ws);
    if (m.t === 'join') {
      if (p) return;
      if (this.racing || this.players.size >= SIZE) { this.send(ws, { t: 'full' }); return ws.close(1000); }
      const used = new Set([...this.players.values()].map(q => q.slot));
      let slot = 0; while (used.has(slot)) slot++;
      const int = (v, max) => Number.isInteger(v) && v >= 0 && v < max ? v : 0;
      const name = String(m.name || '').replace(/[^A-Za-z0-9_ ]/g, '').trim().slice(0, 12) || 'Rider ' + (slot + 1);
      this.players.set(ws, { slot, name, char: int(m.char, 15), bike: int(m.bike ?? m.char, 15), track: int(m.track, TRACKS), done: false });
      if (this.players.size === 1) this.schedule(WAIT);
      else if (this.players.size === SIZE && this.startAt - Date.now() > 2000) this.schedule(2000);
      this.report(); return this.waiting();
    }
    if (!p || !this.racing) return;
    const owns = slot => slot === p.slot || (p.slot === this.host && this.bots.has(slot));
    if (m.t === 's' && Array.isArray(m.r)) {
      const r = m.r.slice(0, SIZE).filter(a => Array.isArray(a) && a.length === 15 && owns(a[0]) && a.every(v => v === null || typeof v === 'string' && v.length < 8 || Number.isFinite(v)));
      this.all({ t: 's', r }, ws);
      if (r.some(a => a[0] === p.slot && a[11] > 0)) { p.done = true; this.finishCheck(); }
    } else if (m.t === 'hit' && owns(m.from)) this.all({ t: 'hit', to: m.to | 0, from: m.from }, ws);
    else if (m.t === 'fell' && owns(m.slot)) this.all({ t: 'fell', slot: m.slot, by: m.by | 0 }, ws);
    else if (m.t === 'slow') this.all({ t: 'slow', to: m.to | 0, d: Math.min(4, Math.max(0, +m.d || 0)) }, ws);
  }
  schedule(ms) { clearTimeout(this.timer); this.startAt = Date.now() + ms; this.timer = setTimeout(() => this.start(), ms); }
  start() {
    if (!this.players.size) return;
    this.racing = true;
    const humans = [...this.players.values()].sort((a, b) => a.slot - b.slot);
    this.host = humans[0].slot;
    const taken = new Set(humans.map(h => h.char)), free = [...Array(15).keys()].filter(i => !taken.has(i)).sort(() => Math.random() - 0.5);
    this.bots = new Set();
    const slots = [];
    for (let s = 0; s < SIZE; s++) {
      const h = humans.find(q => q.slot === s);
      if (h) slots.push({ slot: s, char: h.char, bike: h.bike, name: h.name, bot: false });
      else { this.bots.add(s); slots.push({ slot: s, char: free.pop(), name: '', bot: true }); }
    }
    const msg = { t: 'start', seed: Math.random() * 1e9 | 0, track: humans[0].track, host: this.host, slots };
    for (const [ws, p] of this.players) { p.done = false; this.send(ws, { ...msg, you: p.slot }); }
    this.limit = setTimeout(() => this.end(), MAX_RACE);
    this.report();
  }
  finishCheck() { if ([...this.players.values()].every(p => p.done)) this.end(); }
  end() {
    const open = [...this.players.keys()];
    this.players.clear(); this.reset(); this.report();
    for (const ws of open) try { ws.close(1000); } catch {}
  }
  leave(ws) {
    const p = this.players.get(ws);
    if (!p) return;
    this.players.delete(ws);
    if (!this.players.size) { this.reset(); return this.report(); }
    if (this.racing) {
      this.bots.add(p.slot);
      this.all({ t: 'left', slot: p.slot });
      if (p.slot === this.host) { this.host = Math.min(...[...this.players.values()].map(q => q.slot)); this.all({ t: 'host', host: this.host }); }
      this.finishCheck();
    } else this.waiting();
    this.report();
  }
}
