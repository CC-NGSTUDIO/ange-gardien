import { criarPagamento } from "./pagamento.js?v=5";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const PECAS = Object.fromEntries(window.PECAS.map((p) => [p.id, { ...p, desc: t(p.desc), det: t(p.det), medida: t(p.medida) }]));
const TIPO = { colares: t("Colar"), aneis: t("Anel"), pulseiras: t("Pulseira"), correntes: t("Corrente") };
const reduzido = matchMedia("(prefers-reduced-motion: reduce)").matches, celular = () => innerWidth < 761 || innerHeight > innerWidth, deitado = () => innerHeight <= 500 && innerWidth > innerHeight;
const euro = (v) => `${v.toLocaleString(t.local, { minimumFractionDigits: v % 1 ? 2 : 0 })} €`;

/* ── palco ── */
const palco = $(".palco"), fixo = $(".palco-fixo");
let p = 0, alvoP = 0, fio;
const CORTES = [0.13, 0.37, 0.59, 0.8]; // onde começa cada capítulo
const POSES = { // x, y (em meias telas), escala, rotação: hero (no celular é calculado), pérola, pedra, anjo, fecho
  pc: [[0, 0.03, 0.66, 0], [0.3, 0.02, 0.98, -0.35], [-0.32, 0.1, 1.12, 0.3], [0.26, 0.42, 1.2, -0.12], [0.24, 0.07, 0.8, Math.PI * 2]],
  cel: [[0, 0.26, 0.86, -0.3], [0, 0.26, 0.92, 0.3], [0, 0.5, 1.12, -0.1], [0, 0.25, 0.74, Math.PI * 2]] };
const lerRolagem = () => {
  const r = palco.getBoundingClientRect(); alvoP = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
  const cap = CORTES.filter((c) => alvoP >= c).length; if (fixo.dataset.cap !== String(cap)) fixo.dataset.cap = cap;
  fio?.pedir();
};
addEventListener("scroll", lerRolagem, { passive: true }); addEventListener("resize", lerRolagem); lerRolagem();

const suporta3D = (() => { try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; } })();
let modulo; const carregar3D = () => (modulo ??= import("./fio3d.js?v=2"));
// o 3D prende o ecrã um instante ao arrancar: espera o logo da abertura ficar parado, onde não se nota
if (suporta3D) Promise.resolve(window.logoParado).then(carregar3D).then(({ Fio, fase, suave }) => {
  let inicio = 0;
  // celular: o colar do hero ocupa só o vão entre o arco e o título (medidas do modelo: 2,2 acima e 3,75 abaixo do centro)
  const heroCel = () => {
    const H = fixo.clientHeight, arco = $(".giga-arco").getBoundingClientRect(), topo = arco.top - fixo.getBoundingClientRect().top + arco.height * 0.5, px = H / 2 / fio.meiaAlt;
    const base = Math.min(fio.meiaAlt / 2.98, fio.meiaLarg / 1.95), un = Math.min(($(".cena-0").offsetTop - 10 - topo) / 5.95 / px, 0.62 * base);
    return [0, 1 - (topo / px + 2.2 * un) / fio.meiaAlt, un / base, 0];
  };
  // telemóvel deitado: título à esquerda, colar no eixo do arco, à direita
  const heroDeitado = () => { const a = $(".giga-arco").getBoundingClientRect(), H = fixo.clientHeight, topo = a.top - fixo.getBoundingClientRect().top + a.height * 0.5, px = H / 2 / fio.meiaAlt, un = (H - 12 - topo) / 5.95 / px;
    return [(a.left + a.width / 2) / (innerWidth / 2) - 1, 1 - (topo / px + 2.2 * un) / fio.meiaAlt, un / Math.min(fio.meiaAlt / 2.98, fio.meiaLarg / 1.95), 0]; };
  const pose = (q) => {
    const L = celular() ? [heroCel(), ...POSES.cel] : deitado() ? [heroDeitado(), ...POSES.pc.slice(1)] : POSES.pc, m = [0, 0.25, 0.48, 0.7, 0.92]; // centro de cada capítulo
    let i = 0; while (i < 3 && q > m[i + 1]) i++;
    let t = fase(q, CORTES[i] - 0.045, CORTES[i] + 0.045); t = t * t * (3 - 2 * t); const a = L[i], b = L[i + 1], k = a.map((v, j) => v + (b[j] - v) * t);
    return { x: k[0], y: k[1], e: k[2], r: k[3] };
  };
  fio = new Fio($(".palco-tela"), {
    pronto: () => document.documentElement.classList.add("tem3d"),
    perdeu: () => document.documentElement.classList.remove("tem3d"),
    estado: (_, t) => {
      p = reduzido ? [0, 0.32, 0.55, 0.76, 0.97][+fixo.dataset.cap] : p + (alvoP - p) * 0.14;
      if (!inicio && !document.documentElement.classList.contains("cg-on")) inicio = t; // o colar enfia-se quando a abertura sai
      const ent = reduzido ? 9 : inicio ? (t - inicio) / 1000 : 0, hero = p < 0.13;
      return {
        // hero: colar inteiro → desfia → volta a ser enfiado conta a conta
        entrou: (i, n) => hero ? Math.min(fase(ent, i * 0.028, i * 0.028 + 0.9), 1 - fase(p, 0.03 + (n - i) * 0.0011, 0.075 + (n - i) * 0.0011)) : fase(p, 0.13 + i * 0.0042, 0.17 + i * 0.0042),
        pedra: (i, n) => hero ? 1 : fase(p, 0.38 + Math.abs(i - n / 2) * 0.0055, 0.44 + Math.abs(i - n / 2) * 0.0055),
        pendente: hero ? Math.min(fase(ent, 1.7, 2.3), 1 - fase(p, 0.015, 0.05)) : fase(p, 0.6, 0.67),
        fecho: hero ? Math.min(fase(ent, 2, 2.4), 1 - fase(p, 0.01, 0.035)) : fase(p, 0.8, 0.88), pose: pose(p), ativo: !reduzido && (!inicio || ent < 2.8 || Math.abs(alvoP - p) > 0.0005) };
    } });
  const trocar = () => { const c = +fixo.dataset.cap; fio.cfg = c === 0 ? { base: "branca", pedra: "quartzo", ritmo: 5, pendente: "cruz" } : { base: "branca", pedra: "ametista", ritmo: 3, pendente: "anjo" }; };
  new MutationObserver(trocar).observe(fixo, { attributeFilter: ["data-cap"] }); trocar(); fio.pedir();
  window.__fio = fio;
}).catch(() => {});

/* ── fio que liga as secções ── */
const emendas = $$("[data-emenda]").map((el, n) => {
  const NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg");
  svg.innerHTML = `<defs><radialGradient id="pe${n}" cx=".34" cy=".28" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#f4eeeb"/><stop offset=".75" stop-color="#b3a7b2"/><stop offset="1" stop-color="#d9ced4"/></radialGradient></defs><path fill="none" stroke="#a79fa8" stroke-width="1.5"/>` + `<circle fill="url(#pe${n})"/>`.repeat(13);
  el.append(svg); return { el, path: $("path", svg), contas: $$("circle", svg), n };
});
const desenharEmendas = () => { for (const { el, path, contas, n } of emendas) {
  const r = el.getBoundingClientRect(); if (r.bottom < -50 || r.top > innerHeight + 50) continue;
  const w = r.width, s = Math.min(78, w * 0.13), y = (x) => 10 + s * 4 * (x / w) * (1 - x / w), R = w < 761 ? 8 : 12;
  path.setAttribute("d", `M0 10Q${w / 2} ${10 + 2 * s} ${w} 10`);
  const k = reduzido ? 0.5 : 1 - r.top / innerHeight, dir = n % 2 ? -1 : 1; // as contas escorrem para o meio conforme rola
  contas.forEach((c, i) => { const x = w / 2 + (i - 6) * R * 2.02 + dir * (0.5 - k) * w * 0.55; c.setAttribute("cx", x); c.setAttribute("cy", y(x)); c.setAttribute("r", i === 6 ? R * 1.18 : R); });
} };
let pend = 0; const pedirEmendas = () => (pend ||= requestAnimationFrame(() => { pend = 0; desenharEmendas(); }));
addEventListener("scroll", pedirEmendas, { passive: true }); addEventListener("resize", pedirEmendas); desenharEmendas();

/* ── loja ── */
$(".filtros").addEventListener("click", (e) => {
  const b = e.target.closest("[data-filtro]"); if (!b) return;
  $$("[data-filtro]").forEach((x) => x.setAttribute("aria-pressed", x === b));
  const f = b.dataset.filtro; $$("#pecas .peca").forEach((li) => (li.hidden = !!f && li.dataset.tipo !== f)); pedirEmendas();
});
/* ── vídeos: só tocam à vista; param no botão, no clique ou com movimento reduzido ── */
// desenhados em canvas: o Opera e outros navegadores colam botões próprios sobre qualquer <video> da página
const videosBtn = $("#videos-btn"), aVista = new Set(); let tocar = !reduzido;
const videos = $$(".videos img").map((capa) => {
  const v = document.createElement("video"), tela = document.createElement("canvas"), c = tela.getContext("2d"), li = capa.parentElement; let marcado = false;
  Object.assign(v, { muted: true, loop: true, playsInline: true, preload: "none", src: capa.dataset.video }); tela.width = 480; tela.height = 672; tela.setAttribute("aria-hidden", "true"); capa.after(tela);
  const marcar = () => { if (marcado) return; marcado = true; v.requestVideoFrameCallback ? v.requestVideoFrameCallback(pintar) : requestAnimationFrame(pintar); };
  const pintar = () => { marcado = false; c.drawImage(v, 0, 0, 480, 672); if (!v.paused) { li.dataset.quadros = +(li.dataset.quadros || 0) + 1; marcar(); } };
  v.addEventListener("playing", marcar); tela.addEventListener("click", () => videosBtn.click());
  return { li, v };
});
const pintarVideos = () => { videosBtn.textContent = t(tocar ? "Pausar vídeos" : "Reproduzir vídeos"); videos.forEach(({ li, v }) => { const toca = tocar && aVista.has(li); li.classList.toggle("toca", toca); toca ? v.play().catch(() => {}) : v.pause(); }); };
const olhoVideos = new IntersectionObserver((es) => { es.forEach((e) => aVista[e.isIntersecting ? "add" : "delete"](e.target)); pintarVideos(); }, { threshold: 0.25 }); videos.forEach(({ li }) => olhoVideos.observe(li));
videosBtn.addEventListener("click", () => { tocar = !tocar; pintarVideos(); });
pintarVideos();

/* ── avaliações: desliza-se com o dedo, pelas setas, ou avança sozinha enquanto ninguém mexe ── */
const faixa = $("#aval-faixa"); let avalVista = false, avalPausa = 0;
const andar = (d) => {
  const passo = faixa.children[1].offsetLeft - faixa.children[0].offsetLeft, fim = faixa.scrollWidth - faixa.clientWidth - 4, x = faixa.scrollLeft;
  faixa.scrollTo({ left: d > 0 && x >= fim ? 0 : d < 0 && x <= 4 ? fim + 4 : x + d * passo, behavior: reduzido ? "auto" : "smooth" });
};
$$("[data-aval]").forEach((b) => b.addEventListener("click", () => { avalPausa = performance.now() + 12000; andar(+b.dataset.aval); }));
for (const ev of ["pointerdown", "pointermove", "wheel", "keydown"]) $(".avaliacoes").addEventListener(ev, () => (avalPausa = performance.now() + 8000), { passive: true });
new IntersectionObserver((es) => (avalVista = es[0].isIntersecting), { threshold: 0.4 }).observe(faixa);
setInterval(() => { if (tocar && avalVista && !document.hidden && performance.now() > avalPausa && !faixa.matches(":focus-visible") && !$("dialog[open]")) andar(1); }, 3600);

/* ── ficha com lente: só amplia depois do clique; o rato move, outro clique desliga ── */
const ficha = $("#ficha"), lupa = $("#lupa"), img = $("#ficha-img"), lente = $(".lente"), amp = $("#ampliacao"), ZOOM = 2.6;
let atual, pos = [0.5, 0.5];
lupa.insertAdjacentHTML("afterend", `<video class="ficha-video" id="ficha-video" controls loop playsinline hidden aria-label="${t("Vídeo da peça")}"></video>`); const filme = $("#ficha-video"); filme.muted = true;
ficha.addEventListener("close", () => filme.pause());
const foto = (i) => {
  const v = i === atual.fotos; filme.pause(); filme.hidden = !v; lupa.hidden = v; // o vídeo, quando há, é a última miniatura
  if (v) { filme.src = `assets/video/${atual.id}-${atual.video}.mp4`; filme.play().catch(() => {}); $$("#minis button").forEach((b, j) => b.setAttribute("aria-pressed", j === i)); return perto(false); }
  const u = `assets/zoom/${atual.id}-${i}.webp`; img.src = u; img.alt = `${atual.desc} ${t("Foto {n} de {total}.", { n: i + 1, total: atual.fotos })}`; amp.style.backgroundImage = `url(${u})`;
  $$("#minis button").forEach((b, j) => b.setAttribute("aria-pressed", j === i)); perto(false);
};
const abrirFicha = (id) => {
  atual = PECAS[id]; $("#ficha-nome").textContent = atual.nome; $("#ficha-desc").textContent = atual.det; $("#ficha-medida").textContent = atual.medida; $("#ficha-medida").hidden = !atual.medida;
  $("#ficha-preco").textContent = atual.disp ? euro(atual.preco) : `${t("Esgotado")} (${euro(atual.preco)})`; $("#compra").hidden = !atual.disp; $("#qtd").value = 1;
 
  $("#minis").innerHTML = Array.from({ length: atual.fotos }, (_, i) => `<button type="button" aria-label="${t("Foto {n}", { n: i + 1 })}"><img src="assets/pecas/${id}-${i}.webp" width="62" height="78" alt=""></button>`).join("") + (atual.video ? `<button type="button" class="mini-video" aria-label="${t("Ver o vídeo")}"><img src="assets/pecas/${id}-0.webp" width="62" height="78" alt=""></button>` : ""); $("#minis").hidden = atual.fotos < 2 && !atual.video;
  $(".lupa-dica span").textContent = matchMedia("(hover: hover)").matches ? t("Clique para ampliar") : t("Toque para ampliar");
  foto(0); ficha.showModal(); ficha.scrollTop = 0;
};
const lado = () => getComputedStyle(amp).display !== "none";
// moldura real da foto dentro da caixa (object-fit: contain)
const moldura = () => { const r = lupa.getBoundingClientRect(), w = Math.min(r.width, r.height * 0.8), h = w * 1.25; return { r, w, h, x: r.left + (r.width - w) / 2, y: r.top + (r.height - h) / 2 }; };
const mover = (fx, fy) => {
  const m = moldura();
  if (!lado()) { pos = [Math.min(1, Math.max(0, fx)), Math.min(1, Math.max(0, fy))]; img.style.setProperty("--x", pos[0] * 100 + "%"); img.style.setProperty("--y", pos[1] * 100 + "%"); return; }
  const aw = amp.clientWidth, ah = amp.clientHeight, W = m.w * ZOOM, H = m.h * ZOOM, lw = Math.min(m.w, aw / ZOOM), lh = Math.min(m.h, ah / ZOOM);
  const lx = Math.min(m.w - lw, Math.max(0, fx * m.w - lw / 2)), ly = Math.min(m.h - lh, Math.max(0, fy * m.h - lh / 2)); pos = [(lx + lw / 2) / m.w, (ly + lh / 2) / m.h];
  Object.assign(lente.style, { width: lw + "px", height: lh + "px", transform: `translate(${m.x - m.r.left + lx}px,${m.y - m.r.top + ly}px)` });
  amp.style.backgroundSize = `${W}px ${H}px`; amp.style.backgroundPosition = `${aw > W ? (aw - W) / 2 : -lx * ZOOM}px ${ah > H ? (ah - H) / 2 : -ly * ZOOM}px`;
};
const ampliar = (on) => ficha.classList.toggle("ampliando", on && lado());
const perto = (on) => { ampliar(on); lupa.classList.toggle("perto", on && !lado()); lupa.setAttribute("aria-pressed", on); if (on) mover(...pos); };
const doEvento = (e) => { const m = moldura(); return [(e.clientX - m.x) / m.w, (e.clientY - m.y) / m.h]; };
lupa.addEventListener("pointermove", (e) => {
  if (lado()) { if (ficha.classList.contains("ampliando")) mover(...doEvento(e)); }
  else if (arr) { const m = moldura(); if (Math.hypot(e.clientX - arr[0], e.clientY - arr[1]) > 4) arr[4] = 1; if (lupa.classList.contains("perto")) mover(arr[2] - (e.clientX - arr[0]) / (m.w * (ZOOM - 1)), arr[3] - (e.clientY - arr[1]) / (m.h * (ZOOM - 1))); }
});
let arr = null, arrastou = false, tocou = -1e4;
const alternar = (e) => { const on = lupa.getAttribute("aria-pressed") === "true"; if (!on) pos = doEvento(e); perto(!on); };
lupa.addEventListener("pointerdown", (e) => { arr = [e.clientX, e.clientY, ...pos, 0]; if (lupa.classList.contains("perto")) lupa.setPointerCapture(e.pointerId); });
for (const ev of ["pointerup", "pointercancel"]) lupa.addEventListener(ev, (e) => {
  arrastou = !!arr?.[4]; const toque = arr && !arrastou && ev === "pointerup" && e.pointerType !== "mouse"; arr = null;
  if (toque) { tocou = e.timeStamp; alternar(e); } // logo após um arrasto o navegador pode engolir o clique do toque
});
lupa.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && lado() && perto(false));
lupa.addEventListener("click", (e) => { if ((arrastou && !lado()) || e.timeStamp - tocou < 700) return; alternar(e); });
lupa.addEventListener("keydown", (e) => {
  const on = lupa.getAttribute("aria-pressed") === "true", d = { ArrowLeft: [-0.08, 0], ArrowRight: [0.08, 0], ArrowUp: [0, -0.08], ArrowDown: [0, 0.08] }[e.key];
  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); perto(!on); } else if (on && d) { e.preventDefault(); mover(pos[0] + d[0], pos[1] + d[1]); } else if (on && e.key === "Escape") { e.preventDefault(); perto(false); }
});
$("#minis").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) foto($$("#minis button").indexOf(b)); });

/* ── carrinho (demonstração): { id: quantidade } ── */
const saco = $("#saco"), MAX = 9; let itens = {};
try { for (const [id, q] of Object.entries(JSON.parse(sessionStorage.getItem("ag-carrinho") || "{}"))) if (PECAS[id]?.disp && q >= 1 && q <= MAX) itens[id] = Math.floor(q); } catch {}
let tAviso; const avisar = (t) => { const a = $("#aviso"); a.textContent = t; a.classList.add("on"); clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove("on"), 2600); };
const pintarSaco = () => {
  try { sessionStorage.setItem("ag-carrinho", JSON.stringify(itens)); } catch {}
  const lista = Object.entries(itens); $(".saco-n").textContent = lista.reduce((s, [, q]) => s + q, 0); $(".saco-fim").hidden = !lista.length;
  $("#saco-lista").innerHTML = lista.map(([id, q]) => { const x = PECAS[id]; return `<li><img src="assets/pecas/${id}-0.webp" width="76" height="95" alt=""><h3 translate="no">${x.nome}</h3><p>${TIPO[x.tipo]}, ${euro(x.preco * q)}</p><div class="qtd"><button type="button" data-tirar="${id}" aria-label="${t("Tirar um")} ${x.nome}"><svg aria-hidden="true"><use href="#i-menos"/></svg></button><output>${q}</output><button type="button" data-somar="${id}" aria-label="${t("Mais um")} ${x.nome}"${q >= MAX ? " disabled" : ""}><svg aria-hidden="true"><use href="#i-mais"/></svg></button></div></li>`; }).join("") || `<li class="vazio">${t("Ainda não escolheu nenhuma peça. Feche e veja as que estão disponíveis.")}</li>`;
  $("#saco-total").textContent = euro(lista.reduce((s, [id, q]) => s + PECAS[id].preco * q, 0));
  $$("[data-por]").forEach((b) => b.classList.toggle("ja", b.dataset.por in itens));
};
const por = (id, n = 1) => { itens[id] = Math.min(MAX, (itens[id] || 0) + n); pintarSaco(); avisar(t("{nome} está no carrinho", { nome: PECAS[id].nome })); };
const abrirPagamento = criarPagamento({ PECAS, reduzido, celular, esvaziar: () => { itens = {}; pintarSaco(); } });
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-abrir],[data-por],[data-tirar],[data-somar],[data-saco],[data-fechar],[data-qtd],[data-pagar]");
  if (e.target instanceof HTMLDialogElement && e.target.open) { const r = e.target.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) e.target.close(); }
  if (!b) return; const d = b.dataset, muda = d.tirar || d.somar;
  if (d.abrir) abrirFicha(d.abrir); else if (d.por) por(d.por);
  else if (muda) { itens[muda] += d.tirar ? -1 : 1; if (itens[muda] < 1) delete itens[muda]; pintarSaco(); (saco.querySelector(`[data-${d.tirar ? "tirar" : "somar"}="${muda}"]:not(:disabled)`) || saco.querySelector("[data-tirar],[data-fechar]")).focus(); }
  else if (d.qtd) $("#qtd").value = Math.min(MAX, Math.max(1, +$("#qtd").value + +d.qtd));
  else if (d.pagar) abrirPagamento([[atual.id, +$("#qtd").value]], false, d.pagar);
  else if ("saco" in d) saco.showModal(); else b.closest("dialog").close();
});
$("#ficha-por").addEventListener("click", () => { ficha.close(); por(atual.id, +$("#qtd").value); });
$("#finalizar").addEventListener("click", () => abrirPagamento(Object.entries(itens), true, "PayPal"));
pintarSaco();

/* ── monte o seu fio ── */
const form = $("#form-montar");
const NOMES = { base: { branca: "brancas", azul: "azuis", verde: "verdes" }, pedra: { quartzo: "quartzo", cristal: "cristal azul", verde: "pedra verde", ametista: "ametista" }, pendente: { cruz: "uma cruz", anjo: "um anjo", dado: "um dado" } };
const escolha = () => Object.fromEntries(new FormData(form)); let ritmo = "5", meu;
const frase = (c) => t("Fio de pérolas {base}", { base: t(NOMES.base[c.base]) }) + (c.pedra === "sem" ? "" : t(", com {pedra} a cada {n} pérolas", { pedra: t(NOMES.pedra[c.pedra]), n: ritmo })) + (c.pendente === "sem" ? t(", sem pendente") : " " + t("e {pendente}", { pendente: t(NOMES.pendente[c.pendente]) })) + ".";
const atualizar = () => {
  const c = escolha(); ritmo = c.ritmo || ritmo; $("#f-ritmo").disabled = c.pedra === "sem"; $("#frase").textContent = frase(c);
  meu?.mudar({ base: c.base, pedra: c.pedra === "verde" ? "verdepedra" : c.pedra, ritmo: +ritmo, pendente: c.pendente });
};
form.addEventListener("change", atualizar); atualizar();
form.addEventListener("submit", async (e) => {
  e.preventDefault(); const texto = t("Olá, Rafael! Montei um fio no site: {frase} Quanto custa e quando fica pronto?", { frase: frase(escolha()) });
  try { await navigator.clipboard.writeText(texto); avisar(t("Pedido copiado")); } catch { prompt(t("Copie o seu pedido:"), texto); }
});
if (suporta3D) new IntersectionObserver((es, ob) => {
  if (!es.some((x) => x.isIntersecting)) return; ob.disconnect();
  carregar3D().then(({ Fio, fase }) => {
    meu = new Fio($("#tela-montar"), { estado: (f, t) => {
      const s = reduzido ? 9 : (t - f.tMuda) / 1000;
      return { entrou: (i) => fase(s, i * 0.012, i * 0.012 + 0.6), pedra: () => 1, pendente: fase(s, 0.75, 1.2), fecho: 1, pose: { x: 0, y: 0.16, e: 0.82, r: 0 }, ativo: s < 1.4 };
    } }); atualizar(); window.__meu = meu;
  }).catch(() => {});
}, { rootMargin: "500px" }).observe($("#montar"));
for (const b of $$("[data-girar]")) b.addEventListener("click", () => meu?.girar(+b.dataset.girar));
