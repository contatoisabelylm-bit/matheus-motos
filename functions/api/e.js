// Recebe os eventos do site (visitas, cliques e leads do quiz) e guarda no banco D1 "DB".
// Não guarda nome, telefone nem IP: só o que aconteceu, a página, o botão e a origem.
const TIPOS = new Set(["visita", "abriu_quiz", "lead", "whatsapp"]);
const CAMPOS = ["pagina", "lugar", "origem", "quer", "moto", "detalhe", "urgencia", "sessao"];
let pronto = false;

export async function onRequestPost({ request, env }) {
  const ok = new Response(null, { status: 204 });
  if (!env.DB) return ok;
  const ua = request.headers.get("user-agent") || "";
  if (/bot|crawl|spider|preview|headless|lighthouse/i.test(ua)) return ok;
  let b;
  try { b = JSON.parse(await request.text()); } catch (e) { return ok; }
  if (!b || !TIPOS.has(b.tipo)) return ok;
  const v = CAMPOS.map(k => (typeof b[k] === "string" ? b[k].slice(0, 80) : null));
  const agora = new Date();
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
  }).formatToParts(agora).map(x => [x.type, x.value]));
  const dia = `${p.year}-${p.month}-${p.day}`, hora = `${p.hour}:${p.minute}:${p.second}`;
  try {
    if (!pronto) {
      await env.DB.prepare(`CREATE TABLE IF NOT EXISTS eventos (
        id INTEGER PRIMARY KEY AUTOINCREMENT, dia TEXT, hora TEXT, tipo TEXT,
        pagina TEXT, lugar TEXT, origem TEXT, quer TEXT, moto TEXT, detalhe TEXT, urgencia TEXT, sessao TEXT)`).run();
      await env.DB.prepare("CREATE INDEX IF NOT EXISTS eventos_dia ON eventos(dia, tipo)").run();
      pronto = true;
    }
    await env.DB.prepare(`INSERT INTO eventos (dia, hora, tipo, ${CAMPOS.join(", ")}) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(dia, hora, b.tipo, ...v).run();
  } catch (e) {}
  return ok;
}

export async function onRequest() {
  return new Response(null, { status: 405 });
}
