/* =========================================================
   Vitrúvia Construtora: comportamento da página
   Tudo que o Marco precisa editar está no CONFIG logo abaixo.
   ========================================================= */
const CONFIG = {
  // WhatsApp oficial (lido na placa da obra). Conferir com o cliente.
  whatsapp: "5561993637953",
  whatsappVisivel: "(61) 99363-7953",
  cnpj: "", // ex.: "00.000.000/0001-00"

  // true mostra "a confirmar" nos campos vazios. Deixe false na versão final.
  mostrarPendencias: true,

  mensagens: {
    geral: "Olá! Vim pelo site da Vitrúvia e quero conversar sobre uma obra.",
    hero: "Olá! Vim pelo site da Vitrúvia e quero planejar a minha obra.",
    app: "Olá! Vi no site o app de acompanhamento de obra e quero saber como funciona.",
    duvida: "Olá! Estava no site da Vitrúvia e fiquei com uma dúvida:",
    final: "Olá! Quero conversar sobre a minha obra.",
    rodape: "Olá! Vim pelo site da Vitrúvia.",
    flutuante: "Olá! Vim pelo site da Vitrúvia.",
    obra: "Olá! Vi a obra \"{obra}\" no site e quero conversar sobre a minha."
  },

  // Obras: troque fotos e dados quando o cliente enviar.
  obras: [
    { nome: "Obra Park Way", regiao: "", area: "", etapa: "Fundação", status: "andamento",
      foto: "assets/media/aerea-ampla.webp", alt: "Vista aérea da obra com as vigas baldrame sendo concretadas" },
    { nome: "Residência Durães", regiao: "", area: "", etapa: "", status: "andamento", foto: "", alt: "" },
    { nome: "Casa Guará", regiao: "Guará", area: "", etapa: "", status: "andamento", foto: "", alt: "" }
  ],

  // Equipe: nome do engenheiro aparece na placa da obra. Confirmar sobrenome e CREA.
  equipe: [
    { nome: "Felipe Reis", cargo: "Sócio", foto: "" },
    { nome: "Tiago", cargo: "Engenheiro civil, responsável técnico", crea: "", foto: "" }
  ],

  // Depoimentos: transcrever dos destaques do Instagram e mudar reais para true.
  depoimentosReais: false,
  depoimentos: [
    { texto: "O depoimento do cliente entra aqui, com as palavras dele, transcrito do destaque Depoimentos do Instagram.", nome: "Nome do cliente", detalhe: "Obra no Lago Sul" },
    { texto: "Um segundo depoimento, de preferência de quem acompanhou a obra pelo app sem precisar ir ao canteiro.", nome: "Nome do cliente", detalhe: "Obra no Park Way" },
    { texto: "Um terceiro depoimento, falando de prazo e orçamento cumpridos.", nome: "Nome do cliente", detalhe: "Obra no Guará" }
  ]
};

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduzMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------- UTM e WhatsApp ---------- */
const utm = (() => {
  const q = {};
  try { new URLSearchParams(location.search).forEach((v, k) => { if (k.startsWith("utm_") || k === "gclid" || k === "fbclid") q[k] = v; }); } catch (e) {}
  return q;
})();
const origemTexto = () => utm.utm_source ? `\n\n[origem: ${utm.utm_source}${utm.utm_campaign ? " / " + utm.utm_campaign : ""}]` : "";
const linkZap = (msg) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg + origemTexto())}`;
const evento = (nome, dados = {}) => { try { (window.dataLayer = window.dataLayer || []).push({ event: nome, ...utm, ...dados }); } catch (e) {} };

function ligarZap(el) {
  const chave = el.dataset.zap;
  const msg = el.dataset.zapMsg || CONFIG.mensagens[chave] || CONFIG.mensagens.geral;
  el.href = linkZap(msg);
  el.target = "_blank";
  el.rel = "noopener";
  el.addEventListener("click", () => evento("clique_whatsapp", { origem: chave }));
}

/* ---------- conteúdo vindo do CONFIG ---------- */
function pendente(v) {
  if (v) return esc(v);
  return CONFIG.mostrarPendencias ? '<span class="pendente">a confirmar</span>' : "";
}
function montarObras() {
  const lista = $("#obrasLista"); if (!lista) return;
  lista.innerHTML = CONFIG.obras.map((o) => {
    const status = o.status === "entregue" ? "Entregue" : "Em andamento";
    const foto = o.foto
      ? `<img src="${esc(o.foto)}" alt="${esc(o.alt || o.nome)}" loading="lazy" width="720" height="1280">`
      : `<span>Fotos da obra em breve</span>`;
    const linhas = [["Região", o.regiao], ["Área", o.area], ["Etapa atual", o.etapa]]
      .filter(([, v]) => v || CONFIG.mostrarPendencias)
      .map(([k, v]) => `<dt>${k}</dt><dd>${pendente(v)}</dd>`).join("");
    const msg = CONFIG.mensagens.obra.replace("{obra}", o.nome);
    return `<article class="obra-card">
      <div class="obra-foto${o.foto ? "" : " vazia"}">${foto}<span class="obra-status ${o.status === "entregue" ? "entregue" : "andamento"}">${status}</span></div>
      <div class="obra-info"><h3>${esc(o.nome)}</h3>${linhas ? `<dl class="obra-dados">${linhas}</dl>` : ""}
      <a class="link" data-zap="obra" data-zap-msg="${esc(msg)}" href="#">Quero uma obra assim</a></div>
    </article>`;
  }).join("");
}
function montarEquipe() {
  const el = $("#pessoas"); if (!el) return;
  el.innerHTML = CONFIG.equipe.map((p) => `<div class="pessoa">
    <div class="pessoa-foto">${p.foto ? `<img src="${esc(p.foto)}" alt="${esc(p.nome)}" loading="lazy">` : `<span aria-hidden="true">${esc(p.nome.split(" ").map((n) => n[0]).slice(0, 2).join(""))}</span>`}</div>
    <strong>${esc(p.nome)}</strong><span>${esc(p.cargo)}</span>
    ${"crea" in p ? `<span>CREA-DF ${pendente(p.crea)}</span>` : ""}
  </div>`).join("");
}
function montarDepoimentos() {
  const el = $("#depos"); if (!el) return;
  const selo = CONFIG.depoimentosReais ? "" : '<span class="selo-modelo">Modelo</span>';
  el.innerHTML = CONFIG.depoimentos.map((d) => `<figure class="depo-item">
    <blockquote>${esc(d.texto)}</blockquote>
    <figcaption><b>${esc(d.nome)}${selo}</b>${esc(d.detalhe)}</figcaption>
  </figure>`).join("");
}

/* ---------- menu do celular ---------- */
function ligarMenu() {
  const topo = $("#topo"), botao = $("#menuBotao");
  if (!botao) return;
  const fechar = () => { topo.classList.remove("menu-aberto"); botao.setAttribute("aria-expanded", "false"); botao.setAttribute("aria-label", "Abrir menu"); };
  botao.addEventListener("click", () => {
    const aberto = topo.classList.toggle("menu-aberto");
    botao.setAttribute("aria-expanded", String(aberto));
    botao.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
  });
  $$("#menu a").forEach((a) => a.addEventListener("click", fechar));
  addEventListener("keydown", (e) => { if (e.key === "Escape") fechar(); });
}

/* =========================================================
   HERO: desenho técnico que vira casa conforme o scroll
   Lote de 30 x 20 m em projeção isométrica.
   ========================================================= */
const ETAPAS = ["Planejamento", "Fundação", "Estrutura", "Fechamento", "Entrega"];
const LIMITES = [0.05, 0.16, 0.40, 0.66, 0.84, 1.01];

function hero() {
  const cv = $("#casa"); if (!cv) return;
  const cx = cv.getContext("2d");
  const secao = $(".obra"), abertura = $("#abertura");
  const etapasTxt = $$(".etapa"), botoes = $$(".trilho button");
  const painel = $("#painelApp"), pEtapa = $("#painelEtapa"), pPct = $("#painelPct"), pBarra = $("#painelBarra");
  const dica = $("#dica"), trilho = $(".trilho"), zapFlut = $(".zap-flutuante");
  let W = 0, H = 0, S = 1, OX = 0, OY = 0, movel = false, alvo = 0, atual = 0, rodando = false, ultimaEtapa = -2;

  const C = {
    traco: "rgba(236,235,231,.62)", tracoFino: "rgba(236,235,231,.22)", texto: "#ECEBE7", suave: "#A0A5A9",
    marca: "#B8583F", topo: "#62686C", lado: "#41464A", frente: "#50565A",
    terra: "#7A4A31", terraEscura: "#5A3524", madeira: "#B98C58",
    parede: "#C9C7C1", paredeLado: "#A7A59F", paredeFrente: "#B8B6B0",
    tijolo: "#8E3E2F", tijoloLado: "#6E2F24", vidro: "#F0C27F", vidroFrio: "#7F98A1",
    agua: "#3F8696", verde: "#55684A", verdeEscuro: "#3E4E36", deck: "#8C8780"
  };

  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const fase = (p, a, b) => cl((p - a) / (b - a));
  const ease = (t) => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

  function medir() {
    const r = cv.getBoundingClientRect();
    const dpr = Math.min(2, devicePixelRatio || 1);
    W = r.width; H = r.height; movel = W < 700;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const c30 = 0.8660254;
    const pts = [[-3, -3, 0], [33, -3, 0], [-3, 23, 0], [33, 23, 0], [0, 0, 8], [30, 0, 8]];
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    pts.forEach(([x, y, z]) => { const X = (x - y) * c30, Y = (x + y) * .5 - z; a = Math.min(a, X); b = Math.max(b, X); c = Math.min(c, Y); d = Math.max(d, Y); });
    const px = movel ? 8 : 48, pt = movel ? 8 : 96, pb = movel ? 6 : 140;
    S = Math.min((W - px * 2) / (b - a), (H - pt - pb) / (d - c));
    OX = px + ((W - px * 2) - (b - a) * S) / 2 - a * S;
    OY = pt + ((H - pt - pb) - (d - c) * S) / 2 - c * S;
  }
  const P = (x, y, z) => [OX + (x - y) * 0.8660254 * S, OY + ((x + y) * .5 - z) * S];

  function caminho(pts) { cx.beginPath(); pts.forEach((p, i) => { const q = P(...p); i ? cx.lineTo(q[0], q[1]) : cx.moveTo(q[0], q[1]); }); }
  function poli(pts, { fill, fa = 1, stroke, lw = 1, t = 1, dash, fechar = true, brilho }) {
    if (t <= 0) return;
    caminho(pts); if (fechar) cx.closePath();
    if (fill) {
      cx.globalAlpha = fa * Math.min(1, t * 1.5); cx.fillStyle = fill;
      if (brilho) { cx.shadowColor = brilho; cx.shadowBlur = 26 * t; }
      cx.fill(); cx.shadowBlur = 0; cx.globalAlpha = 1;
    }
    if (stroke) {
      let per = 0;
      for (let i = 0; i < pts.length - (fechar ? 0 : 1); i++) { const a = P(...pts[i]), b = P(...pts[(i + 1) % pts.length]); per += Math.hypot(b[0] - a[0], b[1] - a[1]); }
      cx.strokeStyle = stroke; cx.lineWidth = lw; cx.lineJoin = "round"; cx.lineCap = "round";
      cx.setLineDash(dash || (t < 1 ? [per * t, per + 1] : []));
      cx.stroke(); cx.setLineDash([]);
    }
  }
  function linha(a, b, { stroke, lw = 1, t = 1, dash, alpha = 1 }) {
    if (t <= 0 || alpha <= 0) return;
    const A = P(...a), B = P(...b);
    cx.globalAlpha = alpha; cx.beginPath(); cx.moveTo(A[0], A[1]);
    cx.lineTo(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t);
    cx.strokeStyle = stroke; cx.lineWidth = lw; cx.lineCap = "round"; cx.setLineDash(dash || []); cx.stroke(); cx.setLineDash([]); cx.globalAlpha = 1;
  }
  // caixa: faces visíveis (topo, lado x+ e frente y+)
  function caixa(x0, x1, y0, y1, z0, z1, o) {
    const t = o.t ?? 1; if (t <= 0) return;
    if (o.cresce) z1 = z0 + (z1 - z0) * ease(t);
    const tf = o.cresce ? 1 : t, st = o.stroke ?? C.traco, lw = o.lw ?? 1, fa = o.fa ?? 1;
    poli([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], { fill: o.lado, fa, stroke: st, lw, t: tf });
    poli([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], { fill: o.frente, fa, stroke: st, lw, t: tf });
    if (o.topo !== false) poli([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], { fill: o.topo, fa, stroke: st, lw, t: tf });
  }
  const concreto = { topo: C.topo, lado: C.lado, frente: C.frente };

  // nota técnica com linha de chamada
  function nota(ancora, dx, dy, texto, alpha) {
    if (alpha <= 0) return;
    const [ax, ay] = P(...ancora);
    const s = movel ? .62 : 1;
    let bx = ax + dx * s, by = ay + dy * s;
    cx.font = `500 ${movel ? 11 : 13}px Archivo, system-ui, sans-serif`;
    const tw = cx.measureText(texto).width, lado = dx >= 0 ? 1 : -1, cauda = movel ? 10 : 18;
    // não deixa o texto sair da tela
    const fimX = bx + lado * (cauda + 8 + tw);
    if (fimX > W - 8) bx -= fimX - (W - 8);
    if (fimX < 8) bx += 8 - fimX;
    cx.globalAlpha = alpha;
    cx.strokeStyle = C.texto; cx.fillStyle = C.texto; cx.lineWidth = 1;
    cx.beginPath(); cx.arc(ax, ay, 3, 0, 7); cx.fill();
    cx.beginPath(); cx.moveTo(ax, ay); cx.lineTo(bx, by); cx.lineTo(bx + lado * cauda, by); cx.stroke();
    cx.textBaseline = "middle"; cx.textAlign = lado > 0 ? "left" : "right";
    cx.fillText(texto, bx + lado * (cauda + 8), by);
    cx.globalAlpha = 1;
  }
  // cota (linha de medida) ao longo de um eixo
  function cota(a, b, texto, alpha, eixo) {
    if (alpha <= 0) return;
    const A = P(...a), B = P(...b);
    cx.globalAlpha = alpha; cx.strokeStyle = C.suave; cx.lineWidth = 1;
    cx.beginPath(); cx.moveTo(A[0], A[1]); cx.lineTo(B[0], B[1]); cx.stroke();
    [A, B].forEach(([x, y]) => { cx.beginPath(); cx.moveTo(x - 4, y + 4); cx.lineTo(x + 4, y - 4); cx.stroke(); });
    if (!movel) {
      cx.save(); cx.translate((A[0] + B[0]) / 2, (A[1] + B[1]) / 2);
      cx.rotate(eixo === "x" ? Math.PI / 6 : -Math.PI / 6);
      cx.font = "500 12px Archivo, system-ui, sans-serif"; cx.fillStyle = C.suave; cx.textAlign = "center"; cx.textBaseline = "bottom";
      cx.fillText(texto, 0, -6); cx.restore();
    }
    cx.globalAlpha = 1;
  }

  function desenhar(p) {
    cx.clearRect(0, 0, W, H);
    const fino = Math.max(.7, S * .045), medio = Math.max(1, S * .07);

    // luz quente da entrega, atrás da casa
    const tLuz = ease(fase(p, .84, 1));
    if (tLuz > 0) {
      const [gx, gy] = P(14, 9, 3);
      const g = cx.createRadialGradient(gx, gy, 0, gx, gy, S * 22);
      g.addColorStop(0, `rgba(240,194,127,${.16 * tLuz})`); g.addColorStop(1, "rgba(240,194,127,0)");
      cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    }

    // malha do papel de projeto
    const tMalha = 1 - fase(p, .36, .5) * .6;
    for (let x = -4; x <= 34; x += 2) linha([x, -4, 0], [x, 24, 0], { stroke: C.tracoFino, lw: .5, alpha: tMalha * (x % 10 === 0 ? 1 : .45) });
    for (let y = -4; y <= 24; y += 2) linha([-4, y, 0], [34, y, 0], { stroke: C.tracoFino, lw: .5, alpha: tMalha * (y % 10 === 0 ? 1 : .45) });

    /* 1. Planejamento */
    const tTerraplano = fase(p, .16, .24);
    poli([[0, 0, 0], [30, 0, 0], [30, 20, 0], [0, 20, 0]], { fill: C.terra, fa: .22 * tTerraplano + .0, stroke: C.traco, lw: fino, t: 1 });
    // curvas de nível somem com a terraplenagem
    const tCurvas = 1 - tTerraplano;
    if (tCurvas > 0) {
      for (let k = 0; k < 5; k++) {
        const pts = []; for (let x = 0; x <= 30; x += 1) pts.push([x, 3 + k * 3.6 + Math.sin(x * .21 + k * .9) * 1.3, 0]);
        cx.globalAlpha = .55 * tCurvas; poli(pts, { stroke: C.tracoFino, lw: 1, fechar: false, dash: [5, 5] }); cx.globalAlpha = 1;
      }
    }
    const tCota = 1 - fase(p, .40, .48);
    cota([0, -1.6, 0], [30, -1.6, 0], "30,00 m", tCota, "x");
    cota([31.6, 0, 0], [31.6, 20, 0], "20,00 m", tCota, "y");
    // norte
    if (tCota > 0) {
      const [nx, ny] = P(-1.5, 21.5, 0); cx.globalAlpha = tCota; cx.strokeStyle = C.suave; cx.fillStyle = C.suave; cx.lineWidth = 1;
      cx.beginPath(); cx.arc(nx, ny, 11, 0, 7); cx.stroke();
      cx.beginPath(); cx.moveTo(nx, ny - 9); cx.lineTo(nx + 4, ny + 4); cx.lineTo(nx, ny + 1); cx.lineTo(nx - 4, ny + 4); cx.closePath(); cx.fill();
      cx.font = "600 10px Archivo, system-ui, sans-serif"; cx.textAlign = "center"; cx.textBaseline = "bottom"; cx.fillText("N", nx, ny - 13); cx.globalAlpha = 1;
    }
    // projeto (pegada da casa) tracejado
    const tProj = fase(p, -.3, .08), someProj = 1 - fase(p, .3, .4);
    if (someProj > 0) {
      cx.globalAlpha = someProj;
      poli([[4, 4, 0], [20, 4, 0], [20, 14, 0], [4, 14, 0]], { stroke: C.marca, lw: medio, t: tProj });
      poli([[6, 3, 0], [24, 3, 0], [24, 12, 0], [6, 12, 0]], { stroke: C.marca, lw: fino, t: fase(p, -.1, .12), dash: tProj < 1 ? null : [6, 5] });
      poli([[20.5, 15, 0], [29, 15, 0], [29, 19, 0], [20.5, 19, 0]], { stroke: C.marca, lw: fino, t: fase(p, 0, .12), dash: [3, 4] });
      cx.globalAlpha = 1;
    }
    // gabarito: estacas e linhas
    const tGab = fase(p, .08, .18), someGab = 1 - fase(p, .34, .42);
    if (someGab > 0 && tGab > 0) {
      [[4, 4], [20, 4], [20, 14], [4, 14], [24, 3], [24, 12]].forEach(([x, y], i) => linha([x, y, 0], [x, y, 1], { stroke: C.madeira, lw: medio, t: fase(tGab, i * .08, i * .08 + .4), alpha: someGab }));
      cx.globalAlpha = someGab; poli([[4, 4, .9], [20, 4, .9], [20, 14, .9], [4, 14, .9]], { stroke: C.madeira, lw: 1, t: fase(tGab, .4, 1) }); cx.globalAlpha = 1;
    }
    nota([12, 9, 0], -30, 110, "Projeto compatibilizado", 1 - fase(p, .12, .16));

    /* 2. Fundação */
    const vy = [4, 9, 14], vx = [4, 8, 12, 16, 20, 24];
    const vigas = [];
    vy.forEach((y) => vigas.push([4, y === 14 ? 20 : 24, y - .2, y + .2]));
    vx.forEach((x) => vigas.push([x - .2, x + .2, 4, x === 24 ? 9 : 14]));
    const tVala = fase(p, .18, .26), tForma = fase(p, .22, .31), tConc = fase(p, .27, .38), somePiso = fase(p, .36, .43);
    if (somePiso < 1) {
      vigas.forEach(([x0, x1, y0, y1], i) => {
        const k = i / vigas.length;
        poli([[x0 - .25, y0 - .25, 0], [x1 + .25, y0 - .25, 0], [x1 + .25, y1 + .25, 0], [x0 - .25, y1 + .25, 0]], { fill: C.terraEscura, fa: .9 * (1 - somePiso), t: fase(tVala, k * .5, k * .5 + .5) });
        const tf = fase(tForma, k * .5, k * .5 + .5);
        if (tf > 0) { cx.globalAlpha = 1 - somePiso; caixa(x0 - .12, x1 + .12, y0 - .12, y1 + .12, -.5, .1, { stroke: C.madeira, lw: fino * .8, t: tf, topo: false }); cx.globalAlpha = 1; }
        const tc = fase(tConc, k * .6, k * .6 + .4);
        if (tc > 0) caixa(x0, x1, y0, y1, -.5, .05, { ...concreto, stroke: C.traco, lw: fino * .7, t: tc });
      });
    }
    nota([12, 14, 0], 60, 70, "Vigas baldrame concretadas", fase(p, .24, .28) * (1 - fase(p, .38, .41)));
    caixa(4, 20, 4, 14, 0, .15, { topo: "#6E7377", lado: C.lado, frente: C.frente, stroke: C.traco, lw: fino, t: somePiso });

    /* 3. Estrutura */
    const pil = []; [4, 8, 12, 16, 20].forEach((x) => [4, 9, 14].forEach((y) => pil.push([x, y])));
    const pilFrente = [[24, 4], [24, 9]];
    const tP1 = fase(p, .41, .5);
    const desenhaPilares1 = (lista, off = 0) => lista.forEach(([x, y], i) => caixa(x - .2, x + .2, y - .2, y + .2, .15, 3.2, { ...concreto, stroke: C.traco, lw: fino * .7, t: fase(tP1, ((i + off) % 7) * .06, ((i + off) % 7) * .06 + .58), cresce: true }));
    desenhaPilares1(pil);
    const tAnd = fase(p, .44, .56), someAnd = 1 - fase(p, .86, .93);
    const tL1 = fase(p, .49, .55);
    const laje1 = (t) => caixa(4, 24, 3, 14, 3.2, 3.5, { ...concreto, stroke: C.traco, lw: fino, t });
    const pil2 = [[6, 3], [12, 3], [18, 3], [24, 3], [6, 12], [12, 12], [18, 12], [24, 12]];
    const tP2 = fase(p, .54, .6);
    const laje2 = (t) => caixa(5, 25.5, 2.4, 12.6, 6.5, 6.8, { ...concreto, stroke: C.traco, lw: fino, t });
    const tL2 = fase(p, .59, .65);

    /* 4. Fechamento */
    const tA1 = fase(p, .66, .75), tA2 = fase(p, .71, .8);
    /* 5. Entrega */
    const tV = fase(p, .84, .9), tPisc = fase(p, .86, .92), tJard = fase(p, .87, .95), tArv = fase(p, .9, 1);

    // jardim e deck no chão, antes da casa
    if (tJard > 0) {
      poli([[0, 14.4, 0], [20.2, 14.4, 0], [20.2, 20, 0], [0, 20, 0]], { fill: C.verde, fa: .55, t: tJard });
      poli([[24.4, 0, 0], [30, 0, 0], [30, 14.6, 0], [24.4, 14.6, 0]], { fill: C.verde, fa: .45, t: tJard });
      poli([[20.2, 14.4, 0], [30, 14.4, 0], [30, 20, 0], [20.2, 20, 0]], { fill: C.deck, fa: .7, t: tJard });
    }

    if (tA1 <= 0) {
      if (tL1 > 0) { laje1(tL1); desenhaPilares1(pilFrente, 3); }
    } else {
      // paredes do térreo
      caixa(4, 20, 4, 14, .15, 3.2, { topo: false, lado: C.paredeLado, frente: C.paredeFrente, stroke: C.traco, lw: fino, t: tA1, fa: .96 });
      // vãos escuros onde entram os vidros
      const vao = (fill, brilho, t) => {
        poli([[6, 14, .4], [18.5, 14, .4], [18.5, 14, 3], [6, 14, 3]], { fill, fa: .95, stroke: C.traco, lw: fino, t, brilho });
        poli([[20, 6, .4], [20, 12.5, .4], [20, 12.5, 3], [20, 6, 3]], { fill, fa: .9, stroke: C.traco, lw: fino, t, brilho });
      };
      vao("#24292C", null, fase(tA1, .5, 1));
      if (tV > 0) {
        vao(C.vidro, "rgba(240,194,127,.8)", tV);
        for (let x = 8.5; x < 18.5; x += 2.5) linha([x, 14, .4], [x, 14, 3], { stroke: "rgba(22,25,27,.7)", lw: fino * .9, t: tV });
        linha([20, 9.25, .4], [20, 9.25, 3], { stroke: "rgba(22,25,27,.7)", lw: fino * .9, t: tV });
      }
      desenhaPilares1(pilFrente, 3);
      laje1(1);
    }
    // pilares do pavimento superior e volume de cima
    if (tA2 <= 0) {
      pil2.forEach(([x, y], i) => caixa(x - .2, x + .2, y - .2, y + .2, 3.5, 6.5, { ...concreto, stroke: C.traco, lw: fino * .7, t: fase(tP2, (i % 4) * .1, (i % 4) * .1 + .6), cresce: true }));
      if (tL2 > 0) laje2(tL2);
    } else {
      caixa(6, 24, 3, 12, 3.5, 6.5, { topo: false, lado: C.tijoloLado, frente: C.tijolo, stroke: C.traco, lw: fino, t: tA2, fa: .97 });
      if (tA2 > .5) for (let x = 6.7; x < 24; x += .7) linha([x, 12, 3.5], [x, 12, 6.5], { stroke: "rgba(22,25,27,.32)", lw: .7, t: fase(tA2, .5, 1) });
      const tVs = tV > 0 ? tV : 0;
      poli([[24, 4.5, 4], [24, 10.5, 4], [24, 10.5, 6], [24, 4.5, 6]], { fill: tVs > 0 ? C.vidro : "#24292C", fa: .92, stroke: C.traco, lw: fino, t: fase(tA2, .4, 1), brilho: tVs > 0 ? "rgba(240,194,127,.8)" : null });
      laje2(1);
    }
    nota([24, 14, 3.5], 70, 46, "Concretagem da laje registrada no app", fase(p, .5, .54) * (1 - fase(p, .64, .67)));
    nota([4, 14, 1.6], -64, 64, "Alvenaria e instalações", fase(p, .7, .74) * (1 - fase(p, .83, .86)));

    // andaimes na frente
    if (tAnd > 0 && someAnd > 0) {
      const postes = [];
      for (let x = 4; x <= 24.5; x += 3.4) postes.push([x, 15]);
      for (let y = 3; y <= 14.5; y += 3.8) postes.push([25.2, y]);
      postes.forEach(([x, y], i) => linha([x, y, 0], [x, y, 7.2], { stroke: C.madeira, lw: fino, t: fase(tAnd, (i % 8) * .05, (i % 8) * .05 + .6), alpha: someAnd * .85 }));
      [1.6, 3.4, 5.2, 7].forEach((z, i) => {
        linha([4, 15, z], [24.2, 15, z], { stroke: C.madeira, lw: fino * .8, t: fase(tAnd, .3 + i * .1, .7 + i * .1), alpha: someAnd * .7 });
        linha([25.2, 3, z], [25.2, 14.4, z], { stroke: C.madeira, lw: fino * .8, t: fase(tAnd, .3 + i * .1, .7 + i * .1), alpha: someAnd * .7 });
      });
    }

    // piscina, muro e árvores
    if (tPisc > 0) {
      poli([[21, 15.4, 0], [28.6, 15.4, 0], [28.6, 18.6, 0], [21, 18.6, 0]], { fill: C.agua, fa: .95, stroke: C.traco, lw: fino * .8, t: tPisc });
    }
    if (tJard > 0) {
      caixa(0, 30, 0, .25, 0, 1.8, { topo: "#7B8084", lado: "#55595C", frente: "#676C70", stroke: C.traco, lw: fino * .7, t: tJard });
      caixa(0, .25, 0, 20, 0, 1.8, { topo: "#7B8084", lado: "#55595C", frente: "#676C70", stroke: C.traco, lw: fino * .7, t: tJard });
    }
    if (tArv > 0) {
      [[2.5, 17, 3.6], [27.2, 2.4, 4.4], [2.4, 2.8, 4], [13, 18.2, 3], [28.4, 10, 3.2]].forEach(([x, y, h], i) => {
        const k = ease(fase(tArv, i * .1, i * .1 + .5)); if (k <= 0) return;
        linha([x, y, 0], [x, y, h * .55 * k], { stroke: "#6B6457", lw: medio });
        const c = P(x, y, h * k * .85);
        cx.beginPath(); cx.arc(c[0], c[1], S * 1.35 * k, 0, 7);
        cx.fillStyle = C.verde; cx.globalAlpha = .92; cx.fill(); cx.globalAlpha = 1;
        cx.strokeStyle = C.verdeEscuro; cx.lineWidth = fino; cx.stroke();
      });
    }
    nota([12, 14, 1.7], 40, 96, "Vistoria final e entrega das chaves", fase(p, .9, .95));
  }

  /* ---- scroll ---- */
  function progresso() {
    const r = secao.getBoundingClientRect(), total = secao.offsetHeight - innerHeight;
    return cl(-r.top / total);
  }
  function etapaDe(p) { let e = -1; for (let i = 0; i < 5; i++) if (p >= LIMITES[i] && p < LIMITES[i + 1]) e = i; return e; }
  function atualizarTexto(p) {
    abertura.classList.toggle("some", p > LIMITES[0]);
    const e = etapaDe(p);
    if (e !== ultimaEtapa) {
      etapasTxt.forEach((el, i) => { el.classList.toggle("ativa", i === e); el.setAttribute("aria-hidden", i === e ? "false" : "true"); });
      botoes.forEach((b, i) => { b.classList.toggle("ativa", i === e); b.setAttribute("aria-current", i === e ? "step" : "false"); });
      ultimaEtapa = e;
    }
    botoes.forEach((b, i) => b.style.setProperty("--k", cl((p - LIMITES[i]) / (LIMITES[i + 1] - LIMITES[i]))));
    const pct = Math.round(cl((p - .02) / .96) * 100);
    pPct.textContent = pct; pBarra.style.width = pct + "%";
    pEtapa.textContent = ETAPAS[Math.max(0, e)];
    painel.classList.toggle("oculto", p < LIMITES[0] || p > .995);
    dica.style.opacity = p > .02 ? 0 : 1;
    trilho.style.opacity = p > .03 ? 1 : 0;
    if (zapFlut) zapFlut.classList.toggle("no-hero", movel && p < .995);
  }
  function quadro() {
    atual += (alvo - atual) * (reduzMovimento ? 1 : .16);
    if (Math.abs(alvo - atual) < .0004) atual = alvo;
    desenhar(atual);
    if (atual !== alvo) requestAnimationFrame(quadro); else rodando = false;
  }
  function pedir() {
    alvo = progresso(); atualizarTexto(alvo);
    if (!rodando) { rodando = true; requestAnimationFrame(quadro); }
  }
  function iniciar() { medir(); atual = alvo = progresso(); atualizarTexto(alvo); desenhar(atual); }

  botoes.forEach((b, i) => b.addEventListener("click", () => {
    const total = secao.offsetHeight - innerHeight;
    const meio = (LIMITES[i] + Math.min(1, LIMITES[i + 1])) / 2;
    const y = secao.getBoundingClientRect().top + scrollY + total * (i === 4 ? .97 : meio);
    scrollTo({ top: y, behavior: reduzMovimento ? "auto" : "smooth" });
  }));
  addEventListener("scroll", pedir, { passive: true });
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(iniciar, 80); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(iniciar);
  iniciar();
  window.Vitruvia = { irPara: (p) => { const total = secao.offsetHeight - innerHeight; scrollTo(0, secao.offsetTop + total * p); alvo = atual = p; desenhar(p); atualizarTexto(p); } };
}

/* ---------- abas do app ---------- */
function abasApp() {
  const abas = $$('.abas [role="tab"]'); if (!abas.length) return;
  const legendas = {
    "aba-hoje": "Fotos e anotações da equipe, com data, sempre que uma etapa avança.",
    "aba-crono": "Cada etapa comparada ao cronograma aprovado antes do início da obra.",
    "aba-gastos": "O que já foi gasto em cada etapa, comparado ao orçamento previsto."
  };
  const legenda = $("#abaLegenda");
  const ativar = (aba, foco) => {
    abas.forEach((a) => {
      const sel = a === aba;
      a.setAttribute("aria-selected", String(sel)); a.tabIndex = sel ? 0 : -1;
      $("#" + a.getAttribute("aria-controls")).hidden = !sel;
    });
    legenda.textContent = legendas[aba.id];
    if (foco) aba.focus();
  };
  abas.forEach((a, i) => {
    a.addEventListener("click", () => ativar(a));
    a.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        ativar(abas[(i + (e.key === "ArrowRight" ? 1 : abas.length - 1)) % abas.length], true);
      }
    });
  });
}

/* ---------- vídeo da obra real: carrega e toca só quando aparece ---------- */
function videoObra() {
  const v = $("#videoObra"), b = $("#videoPausa"); if (!v) return;
  let carregado = false, pausadoPeloUsuario = reduzMovimento;
  const carregar = () => {
    if (carregado) return; carregado = true;
    $$("source", v).forEach((s) => { s.src = s.dataset.src; });
    v.load();
  };
  const marcar = () => { b.classList.toggle("pausado", v.paused); b.setAttribute("aria-label", v.paused ? "Tocar vídeo" : "Pausar vídeo"); };
  v.addEventListener("play", marcar); v.addEventListener("pause", marcar); marcar();
  b.addEventListener("click", () => {
    carregar();
    if (v.paused) { pausadoPeloUsuario = false; v.play().catch(() => {}); } else { pausadoPeloUsuario = true; v.pause(); }
  });
  if (!("IntersectionObserver" in window)) { carregar(); return; }
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { carregar(); if (!pausadoPeloUsuario) v.play().catch(() => {}); }
    else if (!v.paused) v.pause();
  }, { rootMargin: "200px 0px", threshold: .15 }).observe(v);
}

/* ---------- diagnóstico em 6 passos ---------- */
function diagnostico() {
  const form = $("#diag"); if (!form) return;
  const passos = $$(".diag-passo", form), total = passos.length;
  const avancar = $("#diagAvancar"), enviar = $("#diagEnviar"), voltar = $("#diagVoltar");
  const barra = $("#diagBarra"), contador = $("#diagContador"), erro = $("#diagErro");
  const nome = form.elements.nome;
  let i = 0, iniciou = false;
  // ids estáveis para cada campo (o rascunho do formulário volta se a página recarregar)
  $$("input", form).forEach((el, k) => { if (!el.id) el.id = `diag-${el.name}-${k}`; });

  const respondido = (k) => k === total - 1 ? nome.value.trim().length > 1 : !!$("input:checked", passos[k]);
  const mensagem = () => {
    const d = Object.fromEntries(new FormData(form));
    return `Olá! Sou ${(d.nome || "").trim()} e vim pelo site da Vitrúvia.\n\n` +
      `• Quero: ${d.objetivo || "-"}\n• Terreno: ${d.terreno || "-"}\n• Projeto: ${d.projeto || "-"}\n• Região: ${d.regiao || "-"}\n• Quero começar: ${d.prazo || "-"}`;
  };
  const atualizarLink = () => {
    const ok = respondido(total - 1);
    enviar.href = ok ? linkZap(mensagem()) : "#";
    enviar.setAttribute("aria-disabled", String(!ok));
    enviar.classList.toggle("desativado", !ok);
  };
  const mostrar = (k, foco) => {
    i = k;
    passos.forEach((p, j) => { p.hidden = j !== k; });
    const ultimo = k === total - 1;
    voltar.hidden = k === 0;
    avancar.hidden = ultimo; enviar.hidden = !ultimo;
    avancar.disabled = !respondido(k);
    barra.style.width = ((k + 1) / total * 100) + "%";
    contador.textContent = `Pergunta ${k + 1} de ${total}`;
    if (ultimo) atualizarLink();
    if (foco) { const alvo = ultimo ? nome : $("input:checked", passos[k]) || $("input", passos[k]); alvo && alvo.focus({ preventScroll: true }); }
  };
  form.addEventListener("change", (e) => {
    if (!iniciou) { iniciou = true; evento("diagnostico_inicio"); }
    if (e.target.type === "radio") {
      avancar.disabled = false;
      const k = passos.indexOf(e.target.closest(".diag-passo"));
      if (k === i && i < total - 1) setTimeout(() => { if (i === k && respondido(k)) mostrar(k + 1, true); }, reduzMovimento ? 0 : 260);
    }
  });
  nome.addEventListener("input", () => { erro.hidden = true; atualizarLink(); });
  nome.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); enviar.click(); } });
  voltar.addEventListener("click", () => mostrar(Math.max(0, i - 1), true));
  avancar.addEventListener("click", () => { if (respondido(i)) mostrar(i + 1, true); });
  enviar.addEventListener("click", (e) => {
    if (!respondido(total - 1)) { e.preventDefault(); erro.hidden = false; nome.focus(); return; }
    enviar.href = linkZap(mensagem());
    const d = Object.fromEntries(new FormData(form));
    evento("diagnostico_enviado", { objetivo: d.objetivo, regiao: d.regiao, prazo: d.prazo });
  });
  form.addEventListener("submit", (e) => e.preventDefault());
  mostrar(0);
}

/* ---------- início ---------- */
document.addEventListener("DOMContentLoaded", () => {
  montarObras(); montarEquipe(); montarDepoimentos();
  $$("[data-zap]").forEach(ligarZap);
  const rz = $("#rodapeZap"); if (rz) rz.textContent = "WhatsApp " + CONFIG.whatsappVisivel;
  const cnpj = $("#rodapeCnpj"); if (cnpj) cnpj.textContent = CONFIG.cnpj ? "CNPJ " + CONFIG.cnpj : (CONFIG.mostrarPendencias ? "CNPJ a confirmar" : "");
  const ano = $("#ano"); if (ano) ano.textContent = new Date().getFullYear();
  ligarMenu(); hero(); abasApp(); videoObra(); diagnostico();
});
