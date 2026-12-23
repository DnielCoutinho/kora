const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const caixa = $('dialog');
const enviar = msg => { $('blockquote', caixa).textContent = msg; caixa.showModal(); };
caixa.addEventListener('click', e => { if (e.target === caixa) caixa.close(); });

// Maré: monta o pedido
if ($('.mare')) {
  const itens = $$('.item'), botao = $('#fechar'), lista = $('#lista');
  const qtd = i => +$('output', i).value;
  const pintar = () => {
    const tem = itens.filter(qtd), total = tem.reduce((s, i) => s + qtd(i), 0);
    lista.textContent = tem.length ? tem.map(i => `${qtd(i)} ${qtd(i) === 1 ? 'caixa' : 'caixas'} de ${i.dataset.nome}`).join(', ') : 'Nenhuma caixa ainda.';
    $('#total').textContent = total === 1 ? '1 caixa' : `${total} caixas`;
    botao.disabled = !total;
    itens.forEach(i => { $('[data-d="-1"]', i).disabled = !qtd(i); i.classList.toggle('tem', qtd(i) > 0); });
  };
  itens.forEach(i => $$('button', i).forEach(b => b.addEventListener('click', () => {
    $('output', i).value = Math.min(99, Math.max(0, qtd(i) + +b.dataset.d));
    if (!calmo) $('svg', i).animate([{ transform: 'none' }, { transform: `translateY(${-6 * b.dataset.d}px)` }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
    pintar();
  })));
  botao.addEventListener('click', () => enviar(`Olá! Quero ${lista.textContent} para entregar ${$('[name=dia]:checked').value}.`));
  pintar();
}

// Aurora: escolhe tratamento e horário
if ($('.aurora')) {
  const botao = $('#marcar');
  const pintar = () => { const h = $('[name=hora]:checked'); botao.textContent = `Marcar ${h.value}`; };
  $$('[name=hora]').forEach(h => h.addEventListener('change', pintar));
  botao.addEventListener('click', () => enviar(`Olá! Quero marcar ${$('[name=motivo]:checked').value} para ${$('[name=hora]:checked').value}.`));
  pintar();
}

// Trilho: o sintoma mostra o que será olhado
if ($('.trilho')) {
  const ver = () => {
    const s = $('[name=sintoma]:checked');
    $('#olhamos').innerHTML = '';
    s.dataset.olha.split('|').forEach(x => { const li = document.createElement('li'); li.textContent = x; $('#olhamos').append(li); });
    if (!calmo) $$('#olhamos li').forEach((li, i) => li.animate([{ transform: 'translateX(-20px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 350, delay: i * 60, fill: 'backwards', easing: 'cubic-bezier(.16,1,.3,1)' }));
  };
  $$('[name=sintoma]').forEach(s => s.addEventListener('change', ver));
  $('#agendar').addEventListener('click', () => enviar(`Olá! Meu carro está com ${$('[name=sintoma]:checked').value}. Quero agendar um diagnóstico.`));
  ver();
}
