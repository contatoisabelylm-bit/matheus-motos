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
