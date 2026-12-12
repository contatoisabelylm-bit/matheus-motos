/* rastreamento de origem: de onde o cliente veio e em qual botão tocou, anotado no fim da mensagem do WhatsApp */
const MM = (() => {
  let origem = "";
  try { origem = sessionStorage.getItem("mm_origem") || ""; } catch (e) {}
  if (!origem) {
    const q = new URLSearchParams(location.search);
    const utm = [q.get("utm_source"), q.get("utm_medium"), q.get("utm_campaign")].filter(Boolean).join("/");
    if (q.get("gclid")) origem = "google-anuncio";
    else if (q.get("fbclid")) origem = "instagram/facebook";
    else if (utm) origem = utm;
    else {
      let h = "";
      try { h = document.referrer ? new URL(document.referrer).hostname : ""; } catch (e) {}
      if (!h || h.endsWith("matheusmotos.com")) origem = h ? "site" : "direto";
      else if (/google\./.test(h)) origem = "google";
      else if (/instagram\.|l\.instagram/.test(h)) origem = "instagram";
      else if (/facebook\.|fb\./.test(h)) origem = "facebook";
      else if (/bing\.|yahoo\.|duckduckgo/.test(h)) origem = "busca";
      else if (/chatgpt|openai|perplexity|gemini|claude\.ai|copilot/.test(h)) origem = "ia";
      else origem = h.replace(/^www\./, "");
    }
    try { sessionStorage.setItem("mm_origem", origem); } catch (e) {}
  }
  const seg = location.pathname.replace(/index\.html$/, "").split("/").filter(Boolean);
  const pagina = seg.length ? (seg[0] === "dicas" && seg[1] ? "dica-" + seg[1] : seg[0]) : "inicio";
  const lugar = el => !el ? "" : el.closest(".hero,.phead") ? "topo" : el.closest(".final2") ? "fim" : el.closest(".wa-float,.float") ? "botao-verde" : el.closest("header") ? "cabecalho" : el.closest("footer") ? "rodape" : "meio";
  let sessao = "";
  try { sessao = sessionStorage.getItem("mm_sessao") || ""; if (!sessao) { sessao = Math.random().toString(36).slice(2, 10); sessionStorage.setItem("mm_sessao", sessao); } } catch (e) {}
  const envia = (tipo, el, extra) => {
    if (!/matheusmotos\.com$/.test(location.hostname)) return;
    const dados = Object.assign({ tipo, pagina, lugar: lugar(el), origem, sessao }, extra || {});
    try {
      const corpo = new Blob([JSON.stringify(dados)], { type: "text/plain" });
      if (!(navigator.sendBeacon && navigator.sendBeacon("/api/e", corpo))) fetch("/api/e", { method: "POST", body: corpo, keepalive: true });
    } catch (e) {}
  };
  envia("visita", null);
  return { ref: el => "Ref: " + [pagina, lugar(el), origem].filter(Boolean).join(" · "), envia };
})();
/* todo link direto pro WhatsApp também leva a referência */
document.querySelectorAll('a[href*="wa.me/"]').forEach(a => a.addEventListener("click", () => {
  if (a.classList.contains("fx-go")) return;
  MM.envia("whatsapp", a);
  try {
    const u = new URL(a.href), t = u.searchParams.get("text") || "Olá, Matheus Motos! Vim pelo site.";
    if (!/\nRef: /.test(t)) { u.searchParams.set("text", t + "\n\n" + MM.ref(a)); a.href = u.toString(); }
  } catch (e) {}
}));

{
/* abas do celular: deixa a aba atual visível */
const cur = document.querySelector('.menu a[aria-current="page"]');
if (cur && matchMedia("(max-width:920px)").matches) cur.parentElement.scrollIntoView({inline: "center", block: "nearest"});

/* horários: [abre, fecha] em horas; null = fechado */
const DIAS = [["Domingo", null], ["Segunda-feira", [9, 18]], ["Terça-feira", [9, 18]], ["Quarta-feira", [9, 18]], ["Quinta-feira", [9, 18]], ["Sexta-feira", [9, 18]], ["Sábado", [9, 12]]];
const hh = h => String(h).padStart(2, "0") + "h";
let dia = new Date().getDay(), hora = new Date().getHours();
try {
  const p = new Intl.DateTimeFormat("en-US", {timeZone: "America/Sao_Paulo", weekday: "short", hour: "numeric", minute: "numeric", hour12: false}).formatToParts(new Date());
  const v = t => (p.find(x => x.type === t) || {}).value;
  dia = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].indexOf(v("weekday"));
  hora = (+v("hour") % 24) + (+v("minute")) / 60;
} catch (e) {}
document.querySelectorAll(".hrs").forEach(ul => {
  ul.innerHTML = [1, 2, 3, 4, 5, 6, 0].map(i => '<li' + (i === dia ? ' class="today"' : '') + '><b>' + DIAS[i][0] + '</b><span>' + (DIAS[i][1] ? hh(DIAS[i][1][0]) + " às " + hh(DIAS[i][1][1]) : "Fechado") + '</span></li>').join("");
});
const h = DIAS[dia] && DIAS[dia][1], ab = h && hora >= h[0] && hora < h[1];
document.querySelectorAll(".open").forEach(op => {
  op.classList.add(ab ? "yes" : "no");
  op.querySelector("span").textContent = ab ? "Aberto agora · fecha às " + hh(h[1]) : "Fechado agora";
});

/* conta-giros acelerando (só na página inicial) */
const g = document.getElementById("gauge");
if (g) {
  const cx = 200, cy = 222, N = 28;
  let out = "";
  for (let i = 0; i < N; i++) {
    const a = Math.PI * (1.08 - i * 1.16 / (N - 1)), big = i % 3 === 0, r1 = 196, r2 = big ? 172 : 182;
    out += '<line class="' + (i >= N - 4 ? "t max" : "t") + '" x1="' + (cx + r1 * Math.cos(a)).toFixed(1) + '" y1="' + (cy - r1 * Math.sin(a)).toFixed(1) + '" x2="' + (cx + r2 * Math.cos(a)).toFixed(1) + '" y2="' + (cy - r2 * Math.sin(a)).toFixed(1) + '"/>';
  }
  g.innerHTML = out;
  const ticks = [...g.querySelectorAll("line")];
  const show = n => ticks.forEach((l, i) => l.classList.toggle("on", i < n));
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) show(19);
  else {
    const UP = 2600, HOLD = 700, DOWN = 450, REST = 350, CYCLE = UP + HOLD + DOWN + REST;
    let t0 = null, last = -1;
    const frame = ts => {
      if (t0 === null) t0 = ts;
      const t = (ts - t0) % CYCLE;
      const p = t < UP ? Math.pow(t / UP, 2.2) : t < UP + HOLD ? 1 - 0.04 * Math.abs(Math.sin((t - UP) / 45)) : t < UP + HOLD + DOWN ? 1 - (t - UP - HOLD) / DOWN : 0;
      const n = Math.round(p * N);
      if (n !== last) { show(n); last = n; }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
}
}

/* funil de atendimento: abre numa janela por cima da página, a partir dos botões com data-fx */
const dlg = document.querySelector(".fx-dlg");
if (dlg) {
  const fx = dlg.querySelector(".fx");
  const ROT = {compra: "Comprar uma moto", manut: "Conserto", peca: "Peça"};
  const passos = o => [
    {k: "o", q: "O que você precisa?", ops: [["compra", "Quero comprar uma moto"], ["manut", "Minha moto precisa de conserto"], ["peca", "Preciso de uma peça"]]},
    o === "compra"
      ? {k: "m", q: "Que tipo de moto você procura?", ops: ["Moto", "Motoneta", "Ainda não sei, quero ajuda"]}
      : {k: "m", q: "Qual a marca da sua moto?", ops: ["Shineray", "Honda", "Yamaha", "Outra marca"]},
    o === "compra" ? {k: "d", q: "Como pretende pagar?", ops: ["À vista", "Cartão em até 12x", "Financiamento em até 48x", "Quero fazer uma simulação"]}
      : o === "peca" ? {k: "d", q: "Qual peça?", ops: ["Freio", "Relação (corrente, coroa e pinhão)", "Elétrica ou bateria", "Pneu", "Outra peça"]}
      : {k: "d", q: "O que está acontecendo?", ops: ["Revisão ou troca de óleo", "Freio", "Barulho ou falha", "Elétrica ou não liga", "Outra coisa"]},
    {k: "u", q: "Pra quando você precisa?", ops: ["O quanto antes", "Essa semana", "Só pesquisando por enquanto"]}
  ];
  const body = fx.querySelector(".fx-body"), bar = fx.querySelector(".fx-bar i"), st = fx.querySelector(".fx-step");
  let r = {}, i = 0, origemBtn = null;
  const esc = t => t.replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"})[c]);
  const draw = () => {
    const P = passos(r.o);
    bar.style.width = Math.round(i / P.length * 100) + "%";
    if (i < P.length) {
      const p = P[i];
      st.textContent = "Passo " + (i + 1) + " de " + P.length;
      body.innerHTML = '<p class="fx-q">' + p.q + '</p><div class="fx-ops">' +
        p.ops.map(o => { const [v, t] = Array.isArray(o) ? o : [o, o]; return '<button type="button" class="fx-op" data-v="' + esc(v) + '">' + esc(t) + "</button>"; }).join("") +
        "</div>" + (i ? '<button type="button" class="fx-back">← Voltar</button>' : "");
      body.querySelectorAll(".fx-op").forEach(b => b.onclick = () => { r[p.k] = b.dataset.v; i++; draw(); });
    } else {
      st.textContent = "Pronto! Confira e envie";
      const compra = r.o === "compra";
      body.innerHTML = '<p class="fx-q">Tudo certo! 🏁</p><ul class="fx-sum">' +
        "<li><b>Preciso de</b>" + ROT[r.o] + "</li>" +
        "<li><b>" + (compra ? "Tipo" : "Moto") + "</b>" + esc(r.m) + "</li>" +
        "<li><b>" + (compra ? "Pagamento" : r.o === "peca" ? "Peça" : "Problema") + "</b>" + esc(r.d) + "</li>" +
        "<li><b>Pra quando</b>" + esc(r.u) + "</li></ul>" +
        '<label class="fx-lab">' + (compra ? "Quer contar mais alguma coisa? (opcional)" : "Modelo e ano da moto (opcional)") +
        '<input class="fx-in" type="text" maxlength="80" placeholder="' + (compra ? "Ex.: até 15 mil, cor preta" : "Ex.: Shineray Jet 50, 2022") + '"></label>' +
        '<a class="btn red fx-go" target="_blank" rel="noopener"><span>Enviar no WhatsApp</span></a>' +
        '<p class="mute fx-to">Vai para o WhatsApp ' + (r.o === "manut" ? "da oficina" : "de vendas") + '.</p>' +
        '<button type="button" class="fx-back">← Voltar</button>';
      const go = body.querySelector(".fx-go"), inp = body.querySelector(".fx-in");
      const link = () => {
        const extra = inp.value.trim();
        const msg = "Olá, Matheus Motos! Vim pelo site.\n" +
          "• Preciso de: " + ROT[r.o] + "\n" +
          "• " + (compra ? "Tipo" : "Moto") + ": " + r.m + (extra && !compra ? " (" + extra + ")" : "") + "\n" +
          "• " + (compra ? "Pagamento" : r.o === "peca" ? "Peça" : "Problema") + ": " + r.d + "\n" +
          "• Pra quando: " + r.u + (extra && compra ? "\n• Obs.: " + extra : "") +
          "\n\n" + MM.ref(origemBtn);
        go.href = "https://wa.me/" + (r.o === "manut" ? fx.dataset.waM : fx.dataset.waV) + "?text=" + encodeURIComponent(msg);
      };
      inp.oninput = link; link();
      go.addEventListener("click", () => MM.envia("lead", origemBtn, { quer: ROT[r.o], moto: r.m, detalhe: r.d, urgencia: r.u }));
    }
    const back = body.querySelector(".fx-back");
    if (back) back.onclick = () => { i--; if (i === 0) delete r.o; draw(); };
  };
  const open = start => {
    r = {}; i = 0;
    if (start) { r.o = start; i = 1; }
    draw();
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    document.documentElement.classList.add("fx-on");
  };
  const close = () => { dlg.close ? dlg.close() : dlg.removeAttribute("open"); };
  dlg.addEventListener("close", () => document.documentElement.classList.remove("fx-on"));
  fx.querySelector(".fx-x").onclick = close;
  dlg.addEventListener("click", e => { if (e.target === dlg) close(); });
  document.querySelectorAll("[data-fx]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); origemBtn = a; MM.envia("abriu_quiz", a, { quer: a.dataset.fx }); open(a.dataset.fx); }));
}
