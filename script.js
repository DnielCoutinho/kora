// ---------------------------------------------------------------
// WHATSAPP: coloque aqui o número da Kora, só dígitos, com 55 + DDD.
// Vazio, o botão abre o WhatsApp pedindo para escolher um contato.
const WHATSAPP = '';
const MENSAGENS = {
  '': 'Olá, vim pelo site da Kora. Quero conversar sobre: ',
  landing: 'Olá, vim pelo site da Kora e quero uma landing page. O que eu vendo é: ',
  sistema: 'Olá, vim pelo site da Kora e quero um sistema. O que mais trava a minha operação hoje é: ',
};
// ---------------------------------------------------------------
document.querySelectorAll('[data-whats]').forEach(a => {
  a.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(MENSAGENS[a.dataset.whats])}`;
  a.target = '_blank';
  a.rel = 'noopener';
});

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
  const ver = aba => {
    abas.forEach(b => { b.setAttribute('aria-selected', b === aba); b.tabIndex = b === aba ? 0 : -1; });
    document.querySelectorAll('.lp').forEach(l => { l.hidden = !l.classList.contains('lp--' + aba.dataset.lp); });
    document.querySelectorAll('[data-motivo]').forEach(p => { p.hidden = p.dataset.motivo !== aba.dataset.lp; });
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
  const el = document.querySelector('.lente'), bts = [...document.querySelectorAll('[data-ver]')];
  let p, alvo, rodando = false, modo = 'lente';
  const raio = () => (innerWidth < 768 ? 96 : 150);
  const por = () => { for (const k in p) el.style.setProperty('--' + k, p[k] + 'px'); };
  const tamanho = () => ({ sistema: Math.hypot(el.clientWidth, el.clientHeight), planilha: 0, lente: raio() }[modo]);
  const inicio = () => { p = { x: el.clientWidth * .64, y: el.clientHeight * .54, r: tamanho() }; alvo = { ...p }; por(); };
  const passo = () => {
    let resto = 0;
    for (const k in p) { const d = alvo[k] - p[k]; p[k] += calmo.matches ? d : d * .16; resto += Math.abs(alvo[k] - p[k]); }
    por();
    if (resto > .5) requestAnimationFrame(passo); else { p = { ...alvo }; por(); rodando = false; }
  };
  const ir = n => { Object.assign(alvo, n); if (!rodando) { rodando = true; requestAnimationFrame(passo); } };
  const marcar = v => { modo = v; el.classList.toggle('movel', v === 'lente'); el.classList.toggle('so-planilha', v === 'planilha'); bts.forEach(b => b.setAttribute('aria-pressed', b.dataset.ver === v)); };
  const seguir = e => {
    if (modo !== 'lente') return;
    const r = el.getBoundingClientRect();
    ir({ x: e.clientX - r.left, y: e.clientY - r.top });
  };
  el.addEventListener('pointermove', seguir);
  el.addEventListener('pointerdown', seguir);
  bts.forEach(b => b.addEventListener('click', () => {
    marcar(b.dataset.ver);
    ir({ r: tamanho() });
  }));
  let larg = el.clientWidth;
  marcar('lente'); inicio();
  new ResizeObserver(() => { if (el.clientWidth !== larg) { larg = el.clientWidth; inicio(); } }).observe(el);
})();

// Exemplo: toca uma vez ao entrar na tela; o visitante pode ir a qualquer passo.
(() => {
  const cena = document.querySelector('.cena');
  const bts = [...document.querySelectorAll('[data-ir]')];
  let timer;
  // Os trechos da mensagem saem do balão e pousam nos campos do pedido.
  const voar = () => {
    const base = cena.parentElement, b = base.getBoundingClientRect();
    cena.querySelectorAll('[data-voa]').forEach((m, i) => {
      const de = m.getBoundingClientRect(), fim = cena.querySelector(`[data-pousa="${m.dataset.voa}"]`).getBoundingClientRect();
      const v = document.createElement('span');
      v.className = 'voando'; v.textContent = m.textContent; v.setAttribute('aria-hidden', 'true');
      base.append(v);
      const xy = r => `translate(${Math.min(r.left - b.left, b.width - v.offsetWidth)}px,${r.top - b.top}px)`;
      v.animate([{ transform: xy(de), opacity: 1 }, { transform: xy(fim), opacity: 1, offset: .85 }, { transform: xy(fim), opacity: 0 }],
        { duration: 900, delay: i * 110, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'backwards' }).finished.finally(() => v.remove());
    });
  };
  const ir = n => {
    cena.parentElement.querySelectorAll('.voando').forEach(v => v.remove());
    if (n === 2 && cena.dataset.passo === '1' && !calmo.matches) voar();
    cena.dataset.passo = n;
    bts.forEach((b, i) => {
      b.classList.toggle('feito', i < n);
      i === n - 1 ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current');
    });
  };
  bts.forEach((b, i) => b.addEventListener('click', () => { clearInterval(timer); obs?.disconnect(); ir(i + 1); }));
  let obs;
  if (calmo.matches) return ir(4);
  ir(1);
  obs = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    obs.disconnect();
    let n = 1;
    timer = setInterval(() => { ir(++n); if (n === 4) clearInterval(timer); }, 1900);
  }, { threshold: .6 });
  obs.observe(cena);
})();
