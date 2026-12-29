/* Idiomas (gerado por fonte/construir.py a partir de fonte/idiomas.txt). O primeiro idioma sai do fuso horário do aparelho, sem pedir nem enviar a localização; a escolha da pessoa manda sempre. */
(() => {
  const LOCAL = { br: "pt-BR", pt: "pt-PT", en: "en-GB", es: "es-ES", fr: "fr-FR" }, html = document.documentElement;
  const ZONAS = {
    br: /^(America\/(Sao_Paulo|Bahia|Fortaleza|Recife|Belem|Maceio|Manaus|Cuiaba|Campo_Grande|Porto_Velho|Boa_Vista|Rio_Branco|Eirunepe|Araguaina|Santarem|Noronha)|Brazil\/.+)$/,
    pt: /^(Europe\/Lisbon|Atlantic\/(Madeira|Azores|Cape_Verde)|Africa\/(Luanda|Maputo|Bissau|Sao_Tome)|Asia\/Dili|Portugal)$/,
    en: /^(Europe\/(London|Dublin)|America\/(New_York|Detroit|Chicago|Denver|Boise|Phoenix|Los_Angeles|Anchorage|Indiana\/.+|Kentucky\/.+|North_Dakota\/.+|Toronto|Vancouver|Edmonton|Winnipeg|Regina|Halifax|St_Johns|Jamaica)|Australia\/.+|Pacific\/(Auckland|Honolulu))$/,
    es: /^(Europe\/Madrid|Atlantic\/Canary|Africa\/(Ceuta|Malabo)|America\/(Argentina\/.+|Buenos_Aires|Cordoba|Mexico_City|Cancun|Merida|Monterrey|Matamoros|Chihuahua|Ciudad_Juarez|Ojinaga|Hermosillo|Mazatlan|Bahia_Banderas|Tijuana|Bogota|Lima|Santiago|Punta_Arenas|Coyhaique|Caracas|Guayaquil|La_Paz|Asuncion|Montevideo|Panama|Costa_Rica|Guatemala|El_Salvador|Tegucigalpa|Managua|Havana|Santo_Domingo|Puerto_Rico)|Pacific\/(Easter|Galapagos))$/,
    fr: /^(Europe\/(Paris|Monaco)|Africa\/(Abidjan|Dakar|Bamako|Ouagadougou|Niamey|Lome|Porto-Novo|Conakry|Brazzaville|Kinshasa|Libreville|Douala|Bangui|Ndjamena)|America\/(Martinique|Guadeloupe|Cayenne|Miquelon)|Indian\/(Reunion|Mayotte)|Pacific\/(Noumea|Tahiti))$/ };
  const escolher = () => {
    try { const s = localStorage.getItem("ag-idioma"); if (LOCAL[s]) return s; } catch {}
    const z = Intl.DateTimeFormat().resolvedOptions().timeZone || "", n = /^pt-br/i.test(navigator.language) ? "br" : (navigator.language || "").slice(0, 2);
    return Object.keys(ZONAS).find((l) => ZONAS[l].test(z)) || (LOCAL[n] ? n : "en"); // país com outra língua (ou várias): a do aparelho, senão inglês
  };
  const idi = escolher(), V = document.currentScript.src.split("?")[1];
  html.lang = LOCAL[idi]; html.dataset.idi = idi;
  window.t = (s, o = {}) => (window.DIC?.[s] ?? s).replace(/\{(\w+)\}/g, (m, k) => o[k] ?? m); t.local = LOCAL[idi];
  const passar = (s) => {
    const x = s.trim(); if (!x) return s; if (window.DIC?.[x]) return s.replace(x, () => DIC[x]);
    const m = x.match(/^(Ver|Adicionar ao carrinho:) (Colar|Anel|Pulseira|Corrente) (.+)$/) || x.match(/^(Mensagem de cliente:)( )(.+)$/);
    return m ? `${t(m[1])} ${m[2] === " " ? "" : t(m[2]) + " "}${m[3]}` : s;
  };
  const no = (n) => {
    if (n.nodeType === 3) { if (/^(SCRIPT|STYLE)$/.test(n.parentNode?.nodeName)) return; const v = passar(n.data); if (v !== n.data) n.data = v; return; }
    if (n.nodeType !== 1) return;
    for (const a of ["aria-label", "alt", "content"]) if (n.hasAttribute(a)) { const v = n.getAttribute(a), w = passar(v); if (w !== v) n.setAttribute(a, w); }
    if (idi !== "br" && n.matches('a[href^="privacidade.html"],a[href*="/privacidade.html"]') && !n.closest(".pol section")) n.href = "politicas.html#este-site"; // o aviso completo só existe em português
    n.childNodes.forEach(no);
  };
  // traduz enquanto a página é lida e também o que os outros scripts acrescentam depois
  if (idi !== "pt") { document.write(`<script src="idiomas-${idi}.js?${V}"><\/script>`); addEventListener("DOMContentLoaded", () => no(document.head)); new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach(no))).observe(html, { childList: true, subtree: true }); }
  addEventListener("DOMContentLoaded", () => {
    const b = document.querySelector("#idioma"), menu = document.querySelector("#idiomas"); if (!b) return;
    const atual = menu.querySelector(`[data-idioma=${idi}]`); atual.setAttribute("aria-current", "true"); b.querySelector("b").textContent = idi.toUpperCase(); b.setAttribute("aria-label", `${t("Idioma:")} ${idi.toUpperCase()} ${atual.textContent}`);
    menu.addEventListener("beforetoggle", (e) => { if (e.newState !== "open") return; const r = b.getBoundingClientRect(); menu.style.top = r.bottom + 8 + "px"; menu.style.right = html.clientWidth - r.right + "px"; });
    menu.addEventListener("click", (e) => {
      const l = e.target.closest("[data-idioma]")?.dataset.idioma; if (!l) return; if (l === idi) return menu.hidePopover();
      try { localStorage.setItem("ag-idioma", l); sessionStorage.setItem("ag-salta", 1); } catch {} location.reload(); // recarregar mantém o ponto da página e o carrinho
    });
  });
})();
