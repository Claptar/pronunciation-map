const TAU = 2 * Math.PI;
function gauss() {
  let u = 0;
  while (u === 0) u = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * Math.random());
}
function blep(p, dt) {
  if (p < dt) { const t = p / dt; return t + t - t * t - 1; }
  if (p > 1 - dt) { const t = (p - 1) / dt; return t * t + t + t + 1; }
  return 0;
}
class Res {
  constructor() { this.a = 1; this.b = 0; this.c = 0; this.y1 = 0; this.y2 = 0; }
  set(f, bw, T) {
    const r = Math.exp(-Math.PI * bw * T);
    this.c = -r * r;
    this.b = 2 * r * Math.cos(TAU * f * T);
    this.a = 1 - this.b - this.c;
  }
  run(x) {
    const y = this.a * x + this.b * this.y1 + this.c * this.y2;
    this.y2 = this.y1; this.y1 = y;
    return y;
  }
}
const SCALARS = ['f0', 'av', 'ah', 'oq', 'tilt', 'breath'];
class VowelSynth extends AudioWorkletProcessor {
  constructor() {
    super();
    this.T = 1 / sampleRate;
    this.cur = { f0: 110, av: 0, ah: 0, oq: 0.6, tilt: 0.5, breath: 0.08, F: [500, 1500, 2500, 3500, 4500], B: [80, 100, 160, 300, 450] };
    this.tgt = JSON.parse(JSON.stringify(this.cur));
    this.tau = { f0: 0.06, av: 0.015, ah: 0.015, oq: 0.05, tilt: 0.05, breath: 0.05, F: 0.02, B: 0.02 };
    this.ev = [];
    this.res = [0, 1, 2, 3, 4].map(() => new Res());
    this.x = 0; this.dx = 110 / sampleRate; this.oqP = 0.6; this.amp = 1; this.drift = 0;
    this.tl = 0; this.n1 = 0; this.dcx = 0; this.dcy = 0; this.lp = 0; this.k = 0;
    this.newPeriod();
    this.updRes();
    this.port.onmessage = (e) => {
      const m = e.data;
      if (m.clear) this.ev = [];
      if (m.events) {
        for (const x of m.events) this.ev.push(x);
        this.ev.sort((p, q) => p.at - q.at);
      }
    };
  }
  apply(e) {
    const s = e.set || {};
    for (const key in s) {
      const v = s[key];
      this.tgt[key] = Array.isArray(v) ? v.slice() : v;
      if (e.jump) this.cur[key] = Array.isArray(v) ? v.slice() : v;
    }
    if (e.tau) Object.assign(this.tau, e.tau);
    if (e.jump && (s.F || s.B)) this.updRes();
  }
  newPeriod() {
    const c = this.cur;
    this.drift = 0.94 * this.drift + 0.004 * gauss();
    const f0 = Math.max(50, c.f0 * (1 + this.drift)) * (1 + 0.005 * gauss());
    this.dx = f0 * this.T;
    this.amp = 1 + 0.035 * gauss();
    this.oqP = Math.min(0.85, Math.max(0.35, c.oq));
  }
  updRes() {
    const c = this.cur;
    for (let j = 0; j < 5; j++) this.res[j].set(c.F[j], c.B[j], this.T);
  }
  process(inputs, outputs) {
    const out = outputs[0][0];
    if (!out) return true;
    const n = out.length, T = this.T;
    const due = currentTime + n * T;
    while (this.ev.length && this.ev[0].at <= due) this.apply(this.ev.shift());
    const c = this.cur, g = this.tgt, tau = this.tau;
    const al = (k) => 1 - Math.exp(-T / Math.max(1e-4, tau[k]));
    const aAv = al('av'), aAh = al('ah'), aF0 = al('f0'), aOq = al('oq'), aTl = al('tilt'), aBr = al('breath');
    const aF = 1 - Math.exp(-16 * T / Math.max(1e-4, tau.F)), aB = 1 - Math.exp(-16 * T / Math.max(1e-4, tau.B));
    for (let i = 0; i < n; i++) {
      c.av += (g.av - c.av) * aAv;
      c.ah += (g.ah - c.ah) * aAh;
      c.f0 += (g.f0 - c.f0) * aF0;
      c.oq += (g.oq - c.oq) * aOq;
      c.tilt += (g.tilt - c.tilt) * aTl;
      c.breath += (g.breath - c.breath) * aBr;
      if (++this.k >= 16) {
        this.k = 0;
        for (let j = 0; j < 5; j++) { c.F[j] += (g.F[j] - c.F[j]) * aF; c.B[j] += (g.B[j] - c.B[j]) * aB; }
        this.updRes();
      }
      this.x += this.dx;
      if (this.x >= 1) { this.x -= 1; this.newPeriod(); }
      const x = this.x, oq = this.oqP, dt = this.dx;
      let gl = 0;
      if (x < oq) { const u = x / oq; gl = 2 * u - 3 * u * u; }
      let p = x - oq; if (p < 0) p += 1;
      gl += 0.5 * blep(p, dt);
      this.tl = (1 - c.tilt) * gl * this.amp + c.tilt * this.tl;
      const nz = gauss() * 0.5;
      this.n1 = 0.6 * nz + 0.4 * this.n1;
      const open = x < oq ? 1 : 0.3;
      const src = c.av * this.tl + this.n1 * (c.ah + c.av * c.breath * open);
      let y = src;
      for (let j = 0; j < 5; j++) y = this.res[j].run(y);
      const yo = y - this.dcx + 0.995 * this.dcy;
      this.dcx = y; this.dcy = yo;
      out[i] = yo * 0.35;
    }
    for (let ch = 1; ch < outputs[0].length; ch++) outputs[0][ch].set(out);
    return true;
  }
}
registerProcessor('vowel-synth', VowelSynth);
class Tap extends AudioWorkletProcessor {
  constructor() { super(); this.b = new Float32Array(2048); this.n = 0; }
  process(inputs) {
    const x = inputs[0] && inputs[0][0];
    if (x) for (let i = 0; i < x.length; i++) {
      this.b[this.n++] = x[i];
      if (this.n === 2048) { this.port.postMessage(this.b.slice(0)); this.n = 0; }
    }
    return true;
  }
}
registerProcessor('tap', Tap);
