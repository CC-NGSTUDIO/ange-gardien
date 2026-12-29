// O fio em 3D: contas enfiadas numa linha contínua (laço do colar + ponta que sai da tela).
import * as T from "./vendor/three.module.min.js";
const TAU = Math.PI * 2, N = 47;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), fase = (p, a, b) => clamp((p - a) / (b - a));
const suave = (t) => 1 - (1 - t) ** 3, mola = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2);
export const CORES = { branca: 0xf6f0ec, azul: 0x8fb4d6, verde: 0x2f8f55, quartzo: 0xeea6a4, cristal: 0x2f56cf, verdepedra: 0x7fae4c, ametista: 0x7a35bd };

function estudio(r) { // luz de estúdio desenhada em código: painéis claros num quarto escuro
  const s = new T.Scene(); s.background = new T.Color(0x15131a);
  const painel = (x, y, z, w, h, f, c = 0xffffff) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(f), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  painel(-4, 5, 4, 4, 2.6, 13); painel(0, 0.5, 9, 9, 5, 0.75, 0xf3e6ea); painel(3.2, -2.5, 7, 1.6, 5, 1.7, 0xe7dcff); painel(6, 2, 3, 2, 7, 5, 0xffeee6); painel(0, -6, 2, 9, 3, 1.3, 0xd9c6e6); painel(0, 3, -7, 10, 3, 3, 0xdfe8ff); painel(-7, -1, -1, 1.2, 8, 3);
  const g = new T.PMREMGenerator(r), t = g.fromScene(s, 0.02).texture; g.dispose(); return t;
}
const extrudar = (forma, esp, bisel) => { const g = new T.ExtrudeGeometry(forma, { depth: esp, bevelEnabled: true, bevelThickness: bisel, bevelSize: bisel, bevelSegments: 4, curveSegments: 20 }); g.translate(0, 0, -esp / 2); return g; };

function anjo(mat) {
  const g = new T.Group(), pena = new T.SphereGeometry(1, 28, 18);
  for (const l of [1, -1]) { // penas em leque, em duas camadas
    const asa = new T.Group(); asa.scale.x = l; asa.position.set(0.05 * l, 0.06, -0.05); asa.rotation.y = -0.3 * l; g.add(asa);
    for (const [c, n, comp, larg, z] of [[0, 6, 0.44, 0.075, 0], [1, 5, 0.27, 0.066, 0.045]]) for (let i = 0; i < n; i++) {
      const t = i / (n - 1), a = 0.62 - t * 1.5, k = comp * (1 - 0.42 * t), m = new T.Mesh(pena, mat);
      m.scale.set(k, larg, 0.034); m.rotation.z = a; m.position.set(Math.cos(a) * k * 0.92, Math.sin(a) * k * 0.92 + (c ? 0.02 : 0), z - i * 0.004); asa.add(m); }
  }
  const perfil = [[0.001, 0.2], [0.09, 0.17], [0.12, 0.06], [0.1, -0.06], [0.17, -0.34], [0.25, -0.56], [0.23, -0.6], [0.001, -0.58]].map(([x, y]) => new T.Vector2(x, y));
  const corpo = new T.Mesh(new T.LatheGeometry(new T.SplineCurve(perfil).getPoints(28), 28), mat); corpo.scale.z = 0.7; g.add(corpo);
  const cab = new T.Mesh(new T.SphereGeometry(0.115, 24, 18), mat); cab.position.y = 0.31; g.add(cab);
  const aro = new T.Mesh(new T.TorusGeometry(0.105, 0.016, 10, 32), mat); aro.position.y = 0.48; aro.rotation.x = 1.25; g.add(aro);
  return g;
}
function cruz(mat, brilho) {
  const g = new T.Group(), f = new T.Shape(), a = 0.085;
  f.moveTo(a, a); f.lineTo(a, 0.25);
  f.lineTo(a * 1.9, 0.42); f.lineTo(-a * 1.9, 0.42); f.lineTo(-a, 0.25); f.lineTo(-a, a);
  f.lineTo(-0.27, a); f.lineTo(-0.42, a * 1.9); f.lineTo(-0.42, -a * 1.9); f.lineTo(-0.27, -a); f.lineTo(-a, -a);
  f.lineTo(-a, -0.55); f.lineTo(-a * 1.9, -0.74); f.lineTo(a * 1.9, -0.74); f.lineTo(a, -0.55); f.lineTo(a, -a);
  f.lineTo(0.27, -a); f.lineTo(0.42, -a * 1.9); f.lineTo(0.42, a * 1.9); f.lineTo(0.27, a); f.closePath();
  g.add(new T.Mesh(extrudar(f, 0.06, 0.025), mat));
  const gp = new T.IcosahedronGeometry(0.052, 1);
  for (const [x, y] of [[0, 0], [0, 0.17], [0, 0.32], [0.17, 0], [0.32, 0], [-0.17, 0], [-0.32, 0], [0, -0.17], [0, -0.33], [0, -0.49], [0, -0.64]]) { const m = new T.Mesh(gp, brilho); m.position.set(x, y, 0.065); g.add(m); }
  return g;
}
function dado(mat, preto) {
  const g = new T.Group(), q = new T.Shape(), l = 0.2; q.moveTo(-l, -l); q.lineTo(l, -l); q.lineTo(l, l); q.lineTo(-l, l); q.closePath();
  g.add(new T.Mesh(extrudar(q, l * 2, 0.045), mat));
  const pg = new T.SphereGeometry(0.043, 14, 10), d = 0.115, z = 0.245, pinos = { 1: [[0, 0]], 2: [[-d, -d], [d, d]], 3: [[-d, -d], [0, 0], [d, d]], 5: [[-d, -d], [d, d], [-d, d], [d, -d], [0, 0]], 6: [[-d, -d], [-d, 0], [-d, d], [d, -d], [d, 0], [d, d]] };
  const face = (n, rx, ry) => { const f = new T.Group(); for (const [x, y] of pinos[n]) { const m = new T.Mesh(pg, preto); m.scale.z = 0.35; m.position.set(x, y, z); f.add(m); } f.rotation.set(rx, ry, 0); g.add(f); };
  face(5, 0, 0); face(3, 0, Math.PI / 2); face(2, 0, -Math.PI / 2); face(6, 0, Math.PI); face(1, -Math.PI / 2, 0); face(2, Math.PI / 2, 0);
  g.rotation.set(0.5, 0.65, 0.2); const pai = new T.Group(); pai.add(g); g.position.y = -0.2; return pai;
}

export class Fio {
  constructor(tela, op = {}) {
    this.tela = tela; this.op = op; this.reduzido = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const r = (this.r = new T.WebGLRenderer({ canvas: tela, alpha: true, antialias: true, powerPreference: "high-performance" }));
    r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 0.92;
    this.cena = new T.Scene(); this.cena.environment = estudio(r);
    this.cam = new T.PerspectiveCamera(28, 1, 0.1, 60); this.cam.position.z = 12;
    const luz = new T.DirectionalLight(0xffffff, 1.1); luz.position.set(-3, 5, 6); this.cena.add(luz);
    this.eixo = new T.Group(); this.cena.add(this.eixo);
    // linha: laço de cima (fecho) → volta → cima, e depois a ponta solta
    const pts = [], v = (a) => new T.Vector3(1.62 * Math.sin(a) * (1 - 0.2 * Math.cos(a)), 2.05 * Math.cos(a), 0.34 * Math.cos(a));
    for (let i = 0; i <= 90; i++) pts.push(v(0.2 + (TAU - 0.4) * (i / 90)));
    const fim = pts[90]; for (let i = 1; i <= 14; i++) pts.push(new T.Vector3(fim.x - 0.09 * i ** 1.35, fim.y + 0.36 * i, fim.z + 0.05 * i));
    const c = new T.CatmullRomCurve3(pts); c.arcLengthDivisions = 700; const L = c.getLength(), M = 900;
    this.amostra = c.getSpacedPoints(M); this.L = L; this.M = M;
    let d = 0; const V = [], antes = pts.slice(0, 91); for (let i = 1; i < antes.length; i++) d += antes[i].distanceTo(antes[i - 1]);
    this.laco = d; this.nLaco = Math.round(500 * d / L) * 30; const passo = d / N;
    for (let i = 0; i < N; i++) V.push({ s: passo * (i + 0.5), raio: passo * 0.49 * (0.84 + 0.16 * Math.sin((i + 0.5) / N * Math.PI)), rot: new T.Euler(i * 1.7, i * 2.3, i * 0.9), meio: Math.abs(i - (N - 1) / 2) });
    this.contas = V;
    this.linha = new T.Mesh(new T.TubeGeometry(c, 500, 0.011, 5), new T.MeshStandardMaterial({ color: 0xb9b4ae, metalness: 0.7, roughness: 0.4 })); this.eixo.add(this.linha);
    this.mPerola = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.3, metalness: 0.28, clearcoat: 1, clearcoatRoughness: 0.13, iridescence: 1, iridescenceIOR: 1.5, iridescenceThicknessRange: [240, 240], envMapIntensity: 1.05 });
    this.mPedra = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.12, flatShading: true, clearcoat: 1, clearcoatRoughness: 0.05, transparent: true, opacity: 0.9, envMapIntensity: 1.15 });
    this.mAco = new T.MeshStandardMaterial({ color: 0xe4e2e0, metalness: 1, roughness: 0.24 }); this.mOuro = new T.MeshStandardMaterial({ color: 0xf0b24a, metalness: 1, roughness: 0.3 });
    this.mBrilho = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.02, flatShading: true, clearcoat: 1, envMapIntensity: 2 });
    const gp = new T.SphereGeometry(1, 36, 26), pos = gp.attributes.position; // pérola de água doce: quase redonda
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), k = 1 + 0.018 * Math.sin(x * 5 + y * 3) + 0.014 * Math.sin(z * 6 - y * 4); pos.setXYZ(i, x * k, y * k, z * k); } gp.computeVertexNormals();
    const gs = new T.IcosahedronGeometry(1, 1), ps = gs.attributes.position, ru = (x, y, z) => { const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5; return n - Math.floor(n); };
    for (let i = 0; i < ps.count; i++) { const x = ps.getX(i), y = ps.getY(i), z = ps.getZ(i), k = 0.86 + 0.34 * ru(+x.toFixed(2), +y.toFixed(2), +z.toFixed(2)); ps.setXYZ(i, x * k, y * k, z * k); } gs.computeVertexNormals();
    this.perolas = new T.InstancedMesh(gp, this.mPerola, N); this.pedras = new T.InstancedMesh(gs, this.mPedra, N);
    for (const m of [this.perolas, this.pedras]) { m.frustumCulled = false; this.eixo.add(m); }
    this.pend = { cruz: cruz(this.mOuro, this.mBrilho), anjo: anjo(this.mAco), dado: dado(new T.MeshStandardMaterial({ color: 0xf5f2ee, roughness: 0.25 }), new T.MeshStandardMaterial({ color: 0x111111, roughness: 0.4 })) };
    this.balanco = new T.Group(); this.balanco.position.copy(this.ponto(this.laco / 2)); this.eixo.add(this.balanco);
    const argola = new T.Mesh(new T.TorusGeometry(0.075, 0.018, 10, 30), this.mAco); argola.position.y = -0.17; this.balanco.add(argola); this.argola = argola;
    for (const [k, g] of Object.entries(this.pend)) { g.scale.setScalar({ cruz: 1.05, anjo: 0.95, dado: 1.05 }[k]); g.position.y = { cruz: -0.7, anjo: -0.78, dado: -0.3 }[k]; this.balanco.add(g); }
    // fecho em T, como o das peças reais
    this.fecho = new T.Group(); const aro = new T.Mesh(new T.TorusGeometry(0.13, 0.024, 12, 40), this.mAco);
    const elo = new T.TorusGeometry(0.046, 0.013, 8, 22), eloE = new T.Mesh(elo, this.mAco), eloD = new T.Mesh(elo, this.mAco); eloE.position.set(-0.2, -0.01, 0); eloD.position.set(0.2, -0.01, 0.02); // ligam a argola e a barra às pontas do fio
    this.barra = new T.Mesh(new T.CapsuleGeometry(0.024, 0.36, 6, 14), this.mAco); const haste = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.16, 10), this.mAco); haste.rotation.z = Math.PI / 2; haste.position.x = 0.085; this.barra.add(haste);
    this.fecho.add(aro, eloE, eloD, this.barra); this.fecho.position.set(0, 2.02, 0.335); this.eixo.add(this.fecho);
    this.cfg = { base: "branca", pedra: "quartzo", ritmo: 5, pendente: "cruz" }; this.q = N * 0 + 0; this.vira = 0; this.viraAlvo = 0; this.rato = [0, 0]; this.t0 = performance.now();
    this.o = new T.Object3D(); this.cor = new T.Color(); this.visivel = false; this.sujo = true;
    this.arrastar(); new ResizeObserver(() => this.medir()).observe(tela); this.medir();
    new IntersectionObserver(([e]) => { this.visivel = e.isIntersecting; this.pedir(); }, { rootMargin: "80px" }).observe(tela);
    document.addEventListener("visibilitychange", () => this.pedir());
    tela.addEventListener("webglcontextlost", (e) => { e.preventDefault(); this.perdido = true; op.perdeu?.(); });
  }
  ponto(s, alvo = new T.Vector3()) { const x = clamp(s / this.L) * this.M, i = Math.min(this.M - 1, Math.floor(x)); return alvo.copy(this.amostra[i]).lerp(this.amostra[i + 1], x - i); }
  medir() {
    const w = this.tela.clientWidth, h = this.tela.clientHeight; if (!w || !h) return;
    this.r.setPixelRatio(this.leve ? 1 : Math.min(devicePixelRatio, innerWidth < 761 ? 1.6 : 1.75)); this.r.setSize(w, h, false);
    this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.meiaAlt = Math.tan(this.cam.fov * Math.PI / 360) * 12; this.meiaLarg = this.meiaAlt * this.cam.aspect; this.pedir();
  }
  arrastar() {
    let x0 = null; const t = this.tela;
    t.addEventListener("pointerdown", (e) => { x0 = e.clientX; t.setPointerCapture(e.pointerId); });
    t.addEventListener("pointermove", (e) => { this.rato = [e.offsetX / t.clientWidth - 0.5, e.offsetY / t.clientHeight - 0.5]; if (x0 !== null) { this.viraAlvo += (e.clientX - x0) * 0.008; x0 = e.clientX; } this.pedir(); });
    for (const ev of ["pointerup", "pointercancel"]) t.addEventListener(ev, () => (x0 = null));
  }
  girar(d) { this.viraAlvo += d * Math.PI / 4; this.pedir(); }
  mudar(cfg) { this.cfg = cfg; this.tMuda = performance.now(); this.pedir(); }
  pedir() { if (!this.raf && this.visivel && !document.hidden && !this.perdido) this.raf = requestAnimationFrame((t) => { this.raf = 0; this.quadro(t); }); }
  /* estado: qual conta já entrou (enfiar), quais viraram pedra, pendente e fecho */
  quadro(t) {
    // computador sem fôlego: 12 quadros seguidos acima de 45 ms → resolução 1x e só desenha quando algo muda
    const dt = t - (this.tAntes || 0); this.tAntes = t; if (!this.leve && dt < 1000) { this.lentos = dt > 45 ? (this.lentos || 0) + 1 : 0; if (this.lentos > 12) { this.leve = true; this.medir(); } }
    const e = this.op.estado(this, t), { cfg, o } = this, seg = (t - this.t0) / 1000, vivo = !this.reduzido && !this.leve;
    const kv = this.reduzido ? 1 : 0.12; this.vira += (this.viraAlvo - this.vira) * kv;
    let np = 0, ns = 0; const fora = this.L - this.laco;
    for (let i = 0; i < N; i++) {
      const c = this.contas[i], q = e.entrou(i, N); if (q <= 0.001) continue;
      const s = c.s + (1 - suave(q)) * (this.L - c.s + 0.3), k = cfg.pedra === "sem" ? 0 : (c.meio < (N - 1) / 2 && Math.round(c.meio) % (cfg.ritmo + 1) === cfg.ritmo ? e.pedra(i, N) : 0);
      if (s >= this.L - 0.02) continue;
      this.ponto(s, o.position);
      if (k < 1) { o.rotation.set(c.rot.x, c.rot.y, s * 2); o.scale.setScalar(c.raio * (1 - clamp(k * 2))); o.updateMatrix(); this.perolas.setMatrixAt(np, o.matrix); this.perolas.setColorAt(np++, this.cor.setHex(CORES[cfg.base])); }
      if (k > 0) { o.rotation.copy(c.rot); o.scale.setScalar(c.raio * 1.2 * mola(clamp(k * 2 - 1))); o.updateMatrix(); this.pedras.setMatrixAt(ns, o.matrix); this.pedras.setColorAt(ns++, this.cor.setHex(CORES[cfg.pedra])); }
    }
    this.perolas.count = np; this.pedras.count = ns; this.perolas.instanceMatrix.needsUpdate = this.pedras.instanceMatrix.needsUpdate = true;
    if (this.perolas.instanceColor) this.perolas.instanceColor.needsUpdate = true; if (this.pedras.instanceColor) this.pedras.instanceColor.needsUpdate = true;
    const kp = cfg.pendente === "sem" ? 0 : mola(e.pendente); this.argola.visible = kp > 0.01;
    for (const [n, g] of Object.entries(this.pend)) g.visible = n === cfg.pendente && kp > 0.01;
    this.balanco.scale.setScalar(Math.max(0.001, kp)); this.balanco.rotation.z = vivo ? Math.sin(seg * 1.5) * 0.045 + (this.viraAlvo - this.vira) * 0.12 : 0; this.balanco.rotation.y = -this.eixo.rotation.y * 0.35;
    const kf = suave(e.fecho); this.fecho.visible = kf > 0.01; this.fecho.scale.setScalar(Math.max(0.001, kf)); this.barra.position.set(0.55 * (1 - kf), 0, 0.04); this.barra.rotation.z = (1 - kf) * 1.6;
    const p = e.pose, m = this.eixo;
    m.position.set(p.x * this.meiaLarg, p.y * this.meiaAlt, 0); m.scale.setScalar(p.e * Math.min(this.meiaAlt / 2.98, this.meiaLarg / 1.95));
    m.rotation.set(-0.06 + (vivo ? this.rato[1] * 0.12 : 0), p.r + this.vira + (vivo ? Math.sin(seg * 0.55) * 0.13 + this.rato[0] * 0.25 : 0), 0);
    this.linha.geometry.setDrawRange(0, e.fecho > 0.98 ? this.nLaco : Infinity); // fechado: a ponta solta é cortada
    this.r.render(this.cena, this.cam); if (!this.pronto) { this.pronto = true; this.op.pronto?.(); }
    if (vivo || e.ativo || Math.abs(this.viraAlvo - this.vira) > 0.001) this.pedir();
  }
}
export { fase, suave, clamp, N };
