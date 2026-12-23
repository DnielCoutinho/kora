// ---------------------------------------------------------------
// WHATSAPP: coloque aqui o número da Kora, só dígitos, com 55 + DDD.
// Vazio, o botão abre o WhatsApp pedindo para escolher um contato.
const WHATSAPP = '';
const MENSAGENS = {
  '': 'Olá, vim pelo site da Kora. Quero conversar sobre: ',
  landing: 'Olá, vim pelo site da Kora. Pouca gente chama e quero uma landing page. O que eu vendo é: ',
  gestao: 'Olá, vim pelo site da Kora. Os pedidos se perdem e quero um sistema. Hoje eu controlo tudo em: ',
  auto: 'Olá, vim pelo site da Kora. Cobro e aviso tudo à mão e quero automatizar. O que mais toma tempo é: ',
  portal: 'Olá, vim pelo site da Kora. Os clientes ligam para saber do pedido e quero um portal. Hoje eu atendo por: ',
  inicio: 'Olá, vim pelo site da Kora. Não sei por onde começar. Minha empresa faz: ',
};
// ---------------------------------------------------------------
const ligarWhats = a => {
  a.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(MENSAGENS[a.dataset.whats])}`;
  a.target = '_blank';
  a.rel = 'noopener';
};
document.querySelectorAll('[data-whats]').forEach(ligarWhats);

const calmo = matchMedia('(prefers-reduced-motion: reduce)');

// Hero: pelagem de rosetas. Os núcleos acompanham o ponteiro.
(() => {
  const cv = document.getElementById('onca');
  const c = cv.getContext('2d');
  const alvo = { x: 0, y: 0, f: 0 }, olho = { x: 0, y: 0, f: 0 };
  let W, H, big, pintas = [], inicio = 0, rodando = false;
  const suave = t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

  function medir() {
    const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    W = r.width; H = r.height;
    cv.width = W * dpr; cv.height = H * dpr;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const t = document.querySelector('.hero__text').getBoundingClientRect();
    const fim = t.bottom - r.top, cel = W < 768;
    // área livre: à direita do texto, ou abaixo dele no celular
    const area = cel ? { x: 0, y: fim + 28, w: W, h: H - fim - 28 }
                     : { x: t.right - r.left + 24, y: 0, w: W - (t.right - r.left) - 24, h: H };
    big = cel ? { x: W * .66, y: area.y + Math.max(area.h, 150) * .62, R: Math.min(W * .34, Math.max(area.h, 150) * .52) }
              : { x: area.x + area.w * .52, y: H * .54, R: Math.min(area.w * .43, H * .34) };
    const s = cel ? .62 : Math.min(1.15, Math.max(.8, W / 1440));
    const dx = 92 * s, dy = 80 * s, ro = 23 * s;
    pintas = [];
    for (let l = 0, y = H - dy * .4; y > -dy; y -= dy, l++)
      for (let x = W - dx * (l % 2 ? .95 : .45); x > area.x - ro; x -= dx) {
        const d = Math.hypot(x - big.x, y - big.y);
        if (d < big.R + ro * 1.7 || x - ro < area.x || y - ro < area.y) continue;
        if (!cel && y < 110 && y > -ro) continue; // respiro do menu
        pintas.push({ x, y, ro, d });
      }
  }

  function roseta(x, y, ro, prog, max, corAnel, corPonto) {
    const e = ro * 23.5 / 73.5, rp = ro * 19 / 73.5;
    const a = suave(prog), p = suave(prog * 2 - 1);
    if (a <= 0) return;
    c.strokeStyle = corAnel; c.lineWidth = e;
    c.beginPath(); c.arc(x, y, ro - e / 2, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * a); c.stroke();
    const vx = olho.x - x, vy = olho.y - y, d = Math.hypot(vx, vy) || 1;
    const m = max * Math.min(1, d / (ro * 1.5)) * olho.f;
    c.fillStyle = corPonto;
    c.beginPath(); c.arc(x + vx / d * m, y + vy / d * m, rp * p, 0, Math.PI * 2); c.fill();
  }

  function pintar(agora) {
    const t = calmo.matches ? 9999 : agora - inicio;
    c.clearRect(0, 0, W, H);
    const cor = '#AC752A';
    for (const p of pintas) roseta(p.x, p.y, p.ro, (t - 350 - (p.d - big.R) * .8) / 600, p.ro * .3, cor, cor);
    roseta(big.x, big.y, big.R, t / 1000, big.R * .3, '#16140F', '#F7F2E9');
    return t;
  }

  function quadro(agora) {
    for (const k of ['x', 'y', 'f']) olho[k] += (alvo[k] - olho[k]) * .12;
    const t = pintar(agora);
    const parado = Math.abs(alvo.x - olho.x) + Math.abs(alvo.y - olho.y) < .3 && Math.abs(alvo.f - olho.f) < .004;
    if (t < 2600 || !parado) requestAnimationFrame(quadro); else rodando = false;
  }
  const ligar = () => { if (!rodando) { rodando = true; requestAnimationFrame(quadro); } };

  const hero = cv.parentElement;
  hero.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || calmo.matches) return;
    const r = cv.getBoundingClientRect();
    alvo.x = e.clientX - r.left; alvo.y = e.clientY - r.top;
    if (olho.f < .01) { olho.x = alvo.x; olho.y = alvo.y; }
    alvo.f = 1; ligar();
  });
  hero.addEventListener('pointerleave', () => { alvo.f = 0; ligar(); });
  new ResizeObserver(() => { medir(); pintar(performance.now()); }).observe(cv);
  document.fonts.ready.then(() => { medir(); ligar(); });
  medir(); inicio = performance.now(); ligar();
})();

// Topo, menu e botão fixo do celular
(() => {
  const top = document.querySelector('.top'), menu = document.querySelector('.menu'), fixo = document.querySelector('.fixo');
  const vis = { hero: true, fim: false };
  const obs = new IntersectionObserver(es => {
    es.forEach(e => { vis[e.target.classList.contains('hero') ? 'hero' : 'fim'] = e.isIntersecting; });
    top.classList.toggle('rolou', !vis.hero);
    fixo.classList.toggle('on', !vis.hero && !vis.fim);
  }, { rootMargin: '-80px 0px 0px' });
  obs.observe(document.querySelector('.hero'));
  obs.observe(document.querySelector('.fim__chamada'));
  const abrir = v => { top.classList.toggle('aberto', v); menu.setAttribute('aria-expanded', v); menu.textContent = v ? 'Fechar' : 'Menu'; };
  menu.addEventListener('click', () => abrir(!top.classList.contains('aberto')));
  document.querySelectorAll('.top nav a').forEach(a => a.addEventListener('click', () => abrir(false)));
  matchMedia('(min-width:1024px)').addEventListener('change', e => { if (e.matches) abrir(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && top.classList.contains('aberto')) { abrir(false); menu.focus(); } });
})();

// Landing pages de demonstração. O celular recebe a mesma página, que se adapta à largura.
(() => {
  const abas = [...document.querySelectorAll('[data-lp]')], cel = document.querySelector('.celular');
  document.querySelectorAll('.navegador .lp').forEach(lp => cel.append(lp.cloneNode(true)));
  const molduras = [document.querySelector('.navegador'), cel], abrir = document.getElementById('abrir-lp');
  const nomes = { mare: 'da distribuidora', aurora: 'da clínica', trilho: 'da oficina' };
  // A página nova abre em círculo por cima da anterior, como o anel do logo.
  const trocar = (moldura, nome) => {
    const todas = [...moldura.querySelectorAll('.lp')], nova = todas.find(l => l.classList.contains('lp--' + nome));
    const antes = todas.find(l => l.dataset.atual) || todas.find(l => !l.hidden);
    todas.forEach(l => { l.getAnimations().forEach(a => a.cancel()); l.hidden = l !== nova && l !== antes; l.style.zIndex = l === nova ? 1 : 0; delete l.dataset.atual; });
    nova.dataset.atual = '1';
    if (nova === antes || calmo.matches) { todas.forEach(l => { l.hidden = l !== nova; }); return; }
    nova.animate([{ clipPath: 'circle(0% at 12% 62%)' }, { clipPath: 'circle(125% at 12% 62%)' }], { duration: 700, easing: 'cubic-bezier(.65,0,.35,1)' })
      .finished.then(() => { antes.hidden = true; }, () => {});
  };
  const ver = aba => {
    abas.forEach(b => { b.setAttribute('aria-selected', b === aba); b.tabIndex = b === aba ? 0 : -1; });
    molduras.forEach(m => trocar(m, aba.dataset.lp));
    document.querySelectorAll('[data-motivo]').forEach(p => { p.hidden = p.dataset.motivo !== aba.dataset.lp; });
    abrir.href = `demos/${aba.dataset.lp}.html`;
    abrir.textContent = `Abrir a página ${nomes[aba.dataset.lp]}`;
    document.getElementById('painel').setAttribute('aria-labelledby', aba.id);
  };
  abas.forEach((b, i) => {
    b.addEventListener('click', () => ver(b));
    b.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      const n = abas[(i + d + abas.length) % abas.length];
      ver(n); n.focus();
    });
  });
})();

// Lente: o anel do logo mostra o sistema por baixo da planilha.
(() => {
  const el = document.querySelector('.lente'), mesa = document.querySelector('.mesa'), conversa = document.querySelector('.conversa'), legenda = document.querySelector('.legenda');
  const LEGENDAS = {
    planilha: 'Alguém copia à mão. Se essa pessoa falta, o pedido para.',
    lente: 'Os mesmos sete pedidos, nos dois lugares.',
    sistema: 'Anotado uma vez. O estoque baixa e a cobrança sai.',
  };
  const bts = [...document.querySelectorAll('[data-ver]')];
  let p, alvo, rodando = false, antes = 0, modo = 'lente';
  const raio = () => (innerWidth < 768 ? 96 : 150);
  const por = () => { for (const k in p) el.style.setProperty('--' + k, p[k] + 'px'); };
  const tamanho = () => ({ sistema: Math.hypot(el.clientWidth, el.clientHeight), planilha: 0, lente: raio() }[modo]);
  const inicio = () => { p = { x: el.clientWidth * .64, y: el.clientHeight * .54, r: tamanho() }; alvo = { ...p }; por(); };
  // Mede o tempo real entre quadros: a lente leva o mesmo tempo em qualquer máquina.
  const passo = t => {
    let resto = 0;
    const parte = 1 - Math.pow(.84, Math.max(1, t - antes) / 16.7);
    antes = t;
    for (const k in p) { const d = alvo[k] - p[k]; p[k] += calmo.matches ? d : d * parte; resto += Math.abs(alvo[k] - p[k]); }
    por();
    if (resto > .5) requestAnimationFrame(passo); else { p = { ...alvo }; por(); rodando = false; }
  };
  const ir = n => { Object.assign(alvo, n); if (!rodando) { rodando = true; requestAnimationFrame(t => { antes = t - 16.7; passo(t); }); } };
  const marcar = v => { modo = v; el.classList.toggle('movel', v === 'lente'); el.classList.toggle('so-planilha', v === 'planilha'); conversa.dataset.modo = v; if (legenda.textContent !== LEGENDAS[v]) legenda.textContent = LEGENDAS[v]; bts.forEach(b => b.setAttribute('aria-pressed', b.dataset.ver === v)); };
  // Os trechos da mensagem saem do balão e pousam nas colunas do sistema.
  const voar = () => {
    const b = mesa.getBoundingClientRect();
    mesa.querySelectorAll('[data-voa]').forEach((m, i) => {
      const pouso = document.createRange();
      pouso.selectNodeContents(mesa.querySelector(`[data-pousa="${m.dataset.voa}"]`));
      const de = m.getBoundingClientRect(), fim = pouso.getBoundingClientRect();
      if (!fim.width) return; // coluna escondida no celular
      const v = document.createElement('span');
      v.className = 'voando'; v.textContent = m.textContent; v.setAttribute('aria-hidden', 'true');
      mesa.append(v);
      const xy = r => `translate(${Math.max(0, Math.min(r.left - b.left - 12, b.width - v.offsetWidth))}px,${r.top - b.top - 6}px)`;
      v.animate([{ transform: xy(de), opacity: 1 }, { transform: xy(fim), opacity: 1, offset: .82 }, { transform: xy(fim), opacity: 0 }],
        { duration: 950, delay: i * 90, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'backwards' }).finished.finally(() => v.remove());
    });
  };
  const seguir = e => {
    if (modo !== 'lente') return;
    const r = el.getBoundingClientRect();
    ir({ x: e.clientX - r.left, y: e.clientY - r.top });
  };
  el.addEventListener('pointermove', seguir);
  el.addEventListener('pointerdown', seguir);
  bts.forEach(b => b.addEventListener('click', () => {
    const mudou = modo !== b.dataset.ver;
    marcar(b.dataset.ver);
    mesa.querySelectorAll('.voando').forEach(v => v.remove());
    if (mudou && modo === 'sistema' && !calmo.matches) voar();
    ir({ r: tamanho() });
  }));
  let larg = el.clientWidth;
  marcar('lente'); inicio();
  new ResizeObserver(() => { if (el.clientWidth !== larg) { larg = el.clientWidth; inicio(); } }).observe(el);
})();

// Serviços: um painel aberto por vez no computador; no celular ficam todos abertos.
(() => {
  const telas = document.querySelector('.telas'), bts = [...telas.querySelectorAll('h3 button')];
  const largo = matchMedia('(min-width:1024px)');
  const pintar = () => bts.forEach((b, i) => {
    b.setAttribute('aria-expanded', !largo.matches || telas.dataset.aberta === String(i + 1));
    b.tabIndex = largo.matches ? 0 : -1;
  });
  bts.forEach((b, i) => b.addEventListener('click', () => { telas.dataset.aberta = i + 1; pintar(); }));
  largo.addEventListener('change', pintar);
  pintar();
})();

// Escolha: cada dor indica um começo e escreve a primeira mensagem.
(() => {
  const TEXTOS = {
    landing: ['Comece por uma landing page', 'Uma página para uma oferta só, com um botão que abre a conversa com você.'],
    gestao: ['Comece por um sistema de gestão', 'O pedido entra uma vez e a equipe inteira vê onde ele está.'],
    auto: ['Comece por uma automação', 'Escolhemos uma tarefa que se repete e o sistema passa a fazer sozinho.'],
    portal: ['Comece por um portal do cliente', 'O cliente abre no celular e vê se o pedido foi separado, saiu ou chegou.'],
    inicio: ['Comece por uma conversa', 'Você conta como a empresa funciona e nós dizemos o que resolver primeiro.'],
  };
  const caixa = document.querySelector('.indica__troca'), btn = document.querySelector('.indica .btn');
  const ver = v => {
    caixa.querySelector('h3').textContent = TEXTOS[v][0];
    caixa.querySelector('.indica__p').textContent = TEXTOS[v][1];
    caixa.querySelector('.balao').textContent = MENSAGENS[v].trim();
    document.querySelectorAll('.op').forEach(o => o.classList.toggle('marcada', o.querySelector('input').value === v));
    btn.dataset.whats = v; ligarWhats(btn);
  };
  document.querySelectorAll('[name=precisa]').forEach(r => {
    r.addEventListener('change', () => {
      ver(r.value);
      caixa.getAnimations({ subtree: true }).forEach(a => a.cancel());
      if (calmo.matches) return;
      caixa.querySelector('.balao').animate([{ transform: 'translateY(18px) scale(.97)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
      caixa.querySelector('h3').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250 });
    });
    if (r.checked) ver(r.value); // o navegador pode lembrar a escolha ao voltar
  });
})();

// Entradas: poucas, uma vez só. Nada fica escondido se o script falhar.
(() => {
  if (calmo.matches) return;
  const sobe = [{ transform: 'translateY(36px)', opacity: 0 }, { transform: 'none', opacity: 1 }];
  const curva = 'cubic-bezier(.16,1,.3,1)';
  const obs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    obs.unobserve(e.target);
    if (e.target.matches('.etapas>li')) e.target.querySelectorAll('[data-surge]').forEach((x, i) =>
      x.animate(sobe, { duration: 600, delay: 150 + i * 160, easing: curva, fill: 'backwards' }));
    else e.target.animate(sobe, { duration: 700, easing: curva });
  }));
  document.querySelectorAll('.palco,.mesa,.etapas>li').forEach(x => { if (x.getBoundingClientRect().top > innerHeight) obs.observe(x); });
})();
