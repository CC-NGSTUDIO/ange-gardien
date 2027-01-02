/* Pagamento de demonstração: o cupão desfaz-se em pérolas, que o refazem em pequeno ao lado do total, e a máquina imprime um recibo que se rasga. Nada é cobrado nem enviado. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const criarPagamento = ({ PECAS, reduzido, celular, esvaziar }) => {
  const dlg = $("#pagar"), maq = $(".pg-maq"), recibo = $("#recibo"), saida = $(".pg-saida"), cupao = $("#cupao"), aplicado = $("#cupao-ok"), btn = $("#pg-btn"), cheio = $("#pg-cheio"), FAIXA = 54, total = $("#pg-total"), mini = $("#pg-mini"), tela = $("#pg-po"), c = tela.getContext("2d");
  let CUPAO = { nome: "ANJO10", taxa: 10 }; // exemplo; com o servidor do painel, vem o cupão que o cliente escrever
  const eur = (v) => v.toLocaleString(t.local, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €", espera = (ms) => new Promise((r) => setTimeout(r, reduzido ? 0 : ms)), suave = (t) => t * t * (3 - 2 * t);
  let linhas = [], doCarrinho = false, desconto = 0, estado = "", vez = 0, mostrado = 0, preso = null, pedido = null;
  const soma = () => linhas.reduce((s, [id, q]) => s + PECAS[id].preco * q, 0), aPagar = () => soma() - desconto, dizer = (t) => { $("#pg-aviso").textContent = t; if (pedido && t) $("#pg-aviso").insertAdjacentHTML("beforeend", "<br>" + pedido.fim); };
  const mudar = (e, texto) => { estado = maq.dataset.estado = e; $$("span", btn).forEach((x) => (x.textContent = texto)); btn.disabled = e === "processa" || e === "imprime"; };
  const contar = (ate) => { const de = mostrado, v = vez, t0 = performance.now(); if (reduzido) { mostrado = ate; total.textContent = eur(ate); return; }
    const passo = (t) => { if (v !== vez) return; const k = Math.min(1, (t - t0) / 650); mostrado = de + (ate - de) * suave(k); total.textContent = eur(mostrado); if (k < 1) requestAnimationFrame(passo); }; requestAnimationFrame(passo); };
  const pintarCupao = () => { cupao.hidden = !!desconto || !!window.LOJA; if (window.LOJA) LOJA.campo.hidden = !!desconto; aplicado.hidden = mini.hidden = !desconto; $("#pg-poupa").textContent = desconto ? t("Poupa {v}", { v: eur(desconto) }) : ""; if (desconto) $("#cupao-txt").textContent = t("10% de desconto, menos {v}").replace("10", CUPAO.taxa).replace("{v}", eur(desconto)); };
  const usarCupao = (c) => { CUPAO = c; $("b", cupao).textContent = mini.children[0].textContent = c.nome; $("strong", cupao).textContent = mini.children[1].textContent = c.taxa + "%"; $("#cupao-ok b").textContent = t("ANJO10 aplicado").replace("ANJO10", c.nome); };

  const abrirPagamento = (lista, carrinho, metodo) => {
    vez++; pedido = null; linhas = lista; doCarrinho = carrinho; desconto = 0; mostrado = soma(); total.textContent = eur(mostrado); cupao.style.clipPath = ""; cupao.disabled = false; pintarCupao(); dizer("");
    $(`[name=metodo][value="${metodo}"]`).checked = true; const n = lista.reduce((s, [, q]) => s + q, 0); $("#pg-n").textContent = n === 1 ? t("1 peça") : t("{n} peças", { n });
    [recibo, cheio].forEach((e) => e.getAnimations().forEach((a) => a.cancel())); recibo.style.cssText = ""; saida.className = "pg-saida"; mudar("inicio", t("Pagar")); dlg.showModal();
  };

  /* cupão → pérolas → cupão pequeno ao lado do total */
  const po = (de, ate, v) => new Promise((fim) => {
    const r = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight, N = celular() ? 360 : 620, cores = ["#fff", "#F4F1F0", "#d9c9ff", "#c8f0ea", "#ffd3e6", "#B4C840"], t0 = performance.now(), DUR = 1750;
    tela.width = W * r; tela.height = H * r; const lado = ate.left + ate.width / 2 > W / 2 ? -1 : 1;
    const g = Array.from({ length: N }, (_, i) => { const u = Math.random(), x = de.left + u * de.width, y = de.top + Math.random() * de.height; return { x, y, x1: ate.left + u * ate.width, y1: ate.top + Math.random() * ate.height, ini: u * 420 + Math.random() * 90, dur: 900 + Math.random() * 280, dx: (Math.random() - 0.5) * 46, dy: (Math.random() - 0.7) * 40, larg: (Math.random() - 0.5) * 26, raio: i % 14 ? 0.6 + Math.random() * 1.1 : 2.6 + Math.random() * 1.8, cor: cores[i % cores.length] }; });
    const passo = (t) => {
      const s = t - t0; if (v !== vez || s > DUR) { c.clearRect(0, 0, tela.width, tela.height); return fim(); }
      c.setTransform(r, 0, 0, r, 0, 0); c.clearRect(0, 0, W, H); cupao.style.clipPath = `inset(-4px 0 -4px ${Math.min(100, (s / 460) * 100)}%)`;
      for (const q of g) {
        const k = (s - q.ini) / q.dur; if (k <= 0 || k >= 1) continue;
        const a = Math.min(1, k / 0.3), e = suave(Math.max(0, (k - 0.16) / 0.84)), m = 1 - e, sx = q.x + q.dx * a, sy = q.y + q.dy * a, { x1, y1 } = q, cx = (sx + x1) / 2 + lado * Math.min(170, W * 0.36), cy = sy + (y1 - sy) * 0.55;
        const x = m * m * sx + 2 * m * e * cx + e * e * x1 + q.larg * m, y = m * m * sy + 2 * m * e * cy + e * e * y1 + q.larg * m * 0.5;
        c.globalAlpha = Math.min(1, k * 8, (1 - k) * 7); c.fillStyle = q.cor; c.beginPath(); c.arc(x, y, q.raio, 0, 7); c.fill();
        if (q.raio > 2.5) { c.fillStyle = "#fff"; c.beginPath(); c.arc(x - q.raio * 0.3, y - q.raio * 0.3, q.raio * 0.35, 0, 7); c.fill(); }
      }
      requestAnimationFrame(passo);
    }; requestAnimationFrame(passo);
  });
  cupao.addEventListener("click", async () => {
    if (estado !== "inicio" || cupao.disabled) return; const v = vez; cupao.disabled = btn.disabled = true;
    mini.hidden = false;
    if (!reduzido) { total.animate([{ translate: `${-mini.offsetWidth - 10}px 0` }, { translate: "0 0" }], { duration: 450, easing: "cubic-bezier(.2,.8,.2,1)" }); mini.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0)" }], { delay: 950, duration: 650, fill: "backwards" }); await po(cupao.getBoundingClientRect(), mini.getBoundingClientRect(), v); if (v === vez) mini.animate([{ scale: 1 }, { scale: 1.14 }, { scale: 1 }], 320); }
    if (v !== vez) return;
    desconto = Math.round(Math.round(soma() * 100) * CUPAO.taxa / 100) / 100; btn.disabled = false; pintarCupao(); contar(aPagar()); dizer(t("Cupão {nome} aplicado. Total: {v}", { nome: CUPAO.nome, v: eur(aPagar()) })); $("#cupao-tirar").focus({ preventScroll: true });
  });
  if (window.LOJA) LOJA.ligarCupao(cupao, (c) => { if (estado !== "inicio" || desconto || !dlg.open) return; usarCupao(c); LOJA.campo.hidden = true; cupao.hidden = false; cupao.click(); });
  $("#cupao-tirar").addEventListener("click", () => { if (estado !== "inicio") return; desconto = 0; cupao.style.clipPath = ""; cupao.disabled = false; pintarCupao(); contar(aPagar()); dizer(t("Cupão retirado")); (window.LOJA ? $("input", LOJA.campo) : cupao).focus({ preventScroll: true }); });

  /* fotografia impressa em pontos, como no papel térmico */
  const imprimirFoto = (id) => new Promise((ok) => { const im = new Image(), t = $("#recibo-foto"), x = t.getContext("2d", { willReadFrequently: true }), W = t.width, H = t.height, B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    im.onerror = ok; im.onload = () => { const e = Math.max(W / im.width, H / im.height); x.drawImage(im, (W - im.width * e) / 2, (H - im.height * e) * 0.72, im.width * e, im.height * e); const d = x.getImageData(0, 0, W, H);
      for (let i = 0; i < W * H; i++) { const j = i * 4, l = (d.data[j] * 0.3 + d.data[j + 1] * 0.59 + d.data[j + 2] * 0.11) * 1.15 + 14, papel = l > (B[((i / W | 0) % 4) * 4 + (i % W) % 4] + 0.5) * 16; d.data[j] = papel ? 247 : 38; d.data[j + 1] = papel ? 243 : 20; d.data[j + 2] = papel ? 236 : 26; } x.putImageData(d, 0, 0); ok(); };
    im.src = `assets/pecas/${id}-0.webp`; });
  /* o botão branco desfaz-se em pontos, da esquerda para a direita, e deixa um cristal; a camada branca traz o texto escuro, o cristal traz o claro */
  const pontos = document.createElement("canvas"), cp = pontos.getContext("2d"), P = 3;
  const bayer = (x, y) => { let v = 0; for (let b = 0; b < 3; b++) v = v * 4 + (((x ^ y) >> b) & 1) * 2 + ((y >> b) & 1); return (v + 0.5) / 64; };
  pontos.width = FAIXA; pontos.height = P * 8;
  for (let i = 0; i < FAIXA / P; i++) for (let j = 0; j < 8; j++) if ((i + 0.5) / (FAIXA / P) > bayer(i % 8, j)) cp.fillRect(i * P, j * P, P, P);
  cheio.style.setProperty("--pontos", `url(${pontos.toDataURL()})`);
  const cristalizar = (ms) => {
    const W = btn.offsetWidth, a = `${-FAIXA}px 0, 0px 0`, b = `${W}px 0, ${W + FAIXA}px 0`;
    return cheio.animate([{ maskPosition: a, webkitMaskPosition: a }, { maskPosition: b, webkitMaskPosition: b }], { duration: ms, easing: "cubic-bezier(.35,.1,.6,.95)", fill: "forwards" }).finished.catch(() => {});
  };
  const linha = (a, b) => `<li><span>${a}</span><span>${b}</span></li>`;
  const pagar = async () => {
    const v = vez, metodo = $("[name=metodo]:checked").value;
    pedido = null; if (window.LOJA) { pedido = await LOJA(linhas, desconto ? CUPAO.nome : "", metodo, Math.round(aPagar() * 100)); if (pedido && doCarrinho) esvaziar(); if (!pedido || v !== vez) return; } // com o servidor do painel ligado, o pedido fica registado de verdade
    mudar("processa", t("A processar pagamento")); dizer("");
    $("#recibo-data").textContent = new Intl.DateTimeFormat(t.local, { dateStyle: "short", timeStyle: "short" }).format(new Date());
    $("#recibo-itens").innerHTML = linhas.map(([id, q]) => linha(`${q} × ${PECAS[id].nome}`, eur(PECAS[id].preco * q))).join("");
    $("#recibo-soma").innerHTML = (desconto ? linha(t("Cupão {nome}", { nome: CUPAO.nome }), `−${eur(desconto)}`) : "") + linha(t("Envio"), t("Grátis")) + linha(t("Pago com"), t(metodo)); $("#recibo-total").textContent = eur(aPagar());
    await Promise.all([imprimirFoto(linhas[0][0]), reduzido ? 0 : cristalizar(2600)]); if (v !== vez) return;
    mudar("imprime", t(pedido ? "Pedido recebido" : "Pagamento aceite")); saida.classList.add("on"); await espera(430); if (v !== vez) return;
    // cabe acima da máquina; em ecrãs baixos o topo sai do ecrã, como numa máquina de verdade
    recibo.style.scale = Math.max(0.72, Math.min(1, (maq.getBoundingClientRect().top - 14) / recibo.offsetHeight));
    const T = 2900, puxa = [[0, 100], [0.16, 82], [0.2, 82], [0.42, 55], [0.46, 55], [0.7, 24], [0.74, 24], [1, 0]].map(([offset, y]) => ({ offset, translate: `0 ${y}%` }));
    if (!reduzido) { await recibo.animate(puxa, T).finished.catch(() => {}); if (v !== vez) return; }
    saida.classList.add("pronto"); cheio.getAnimations().forEach((a) => a.cancel()); if (!reduzido) cheio.animate([{ opacity: 0 }, { opacity: 1 }], 350); mudar("rasga", t("Rasgar o recibo")); dizer(t("Demonstração: nada foi cobrado. Arraste o recibo ou toque no botão.")); btn.focus({ preventScroll: true });
  };
  const cair = async (dx = 60, dy = 0, rot = 7) => {
    const v = vez; mudar("fim", t("Voltar à loja")); saida.classList.add("solto"); const l = dx < 0 ? -1 : 1;
    if (!reduzido) await recibo.animate([{ translate: `${dx}px ${dy}px`, rotate: `${rot}deg` }, { translate: `${dx + l * 40}px ${dy - 34}px`, rotate: `${rot + l * 6}deg`, offset: 0.22, easing: "cubic-bezier(.5,0,.9,.6)" }, { translate: `${dx + l * 130}px ${innerHeight + 500}px`, rotate: `${rot + l * 64}deg` }], 1150).finished.catch(() => {});
    if (v !== vez) return; saida.className = "pg-saida"; dizer(t("Recibo rasgado. É assim que o pedido termina.")); if (doCarrinho) esvaziar();
  };
  btn.addEventListener("click", () => { if (estado === "inicio") pagar(); else if (estado === "rasga") cair(); else if (estado === "fim") $$("dialog[open]").reverse().forEach((d) => d.close()); });
  recibo.addEventListener("pointerdown", (e) => { if (estado !== "rasga") return; preso = { x: e.clientX, y: e.clientY, dx: 0, dy: 0, rot: 0 }; recibo.setPointerCapture(e.pointerId); });
  recibo.addEventListener("pointermove", (e) => { if (!preso) return; const x = e.clientX - preso.x, y = e.clientY - preso.y, k = Math.hypot(x, y) > 80 ? 1 : 0.45; Object.assign(preso, { dx: x * k, dy: Math.min(y * k, k < 1 ? 0 : 1e4), rot: Math.max(-22, Math.min(22, x * k * 0.09)), solto: k === 1 }); saida.classList.toggle("solto", k === 1); recibo.style.translate = `${preso.dx}px ${preso.dy}px`; recibo.style.rotate = `${preso.rot}deg`; });
  const largar = (e) => { if (!preso) return; const q = preso; preso = null; if (q.solto && e.type === "pointerup") return cair(q.dx, q.dy, q.rot); saida.classList.remove("solto"); recibo.animate([{ translate: recibo.style.translate, rotate: recibo.style.rotate }, { translate: "0 0", rotate: "0deg" }], { duration: 260, easing: "cubic-bezier(.2,.8,.2,1)" }); recibo.style.translate = recibo.style.rotate = ""; };
  recibo.addEventListener("pointerup", largar); recibo.addEventListener("pointercancel", largar);
  dlg.addEventListener("close", () => { if (doCarrinho && estado === "rasga") esvaziar(); vez++; preso = null; });
  return abrirPagamento;
};
