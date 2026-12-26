// Número do João: 55 + DDD + número, só dígitos
const NUMERO_WHATSAPP = '5579998979775';

const campo = id => document.getElementById(id);
const valor = id => campo(id).value.trim();
// Texto visível da opção escolhida no select
const opcao = id => valor(id) ? campo(id).selectedOptions[0].text : '';

function gerarMensagem() {
  const data = valor('data').split('-').reverse().join('/');
  const item = (rotulo, texto) => texto ? `• ${rotulo}: ${texto}` : null;

  const linhas = [
    'Olá, João! Tudo bem?',
    'Vim pelo site da João Marcos Films e gostaria de solicitar um orçamento.',
    '',
    '👤 *DADOS DO CLIENTE*',
    item('Nome', valor('nome') || '...'),
    item('WhatsApp', valor('whatsapp') || '...'),
    '',
    '🎬 *DETALHES DO PROJETO*',
    item('Evento', opcao('evento') || '...'),
    item('Serviço', opcao('servico') || '...'),
    item('Data', data),
    item('Horário', valor('hora')),
    item('Local', valor('local')),
  ];

  if (valor('briefing-info')) {
    linhas.push('', '📝 *INFORMAÇÕES ADICIONAIS*', valor('briefing-info'));
  }
  if (opcao('encontrado')) {
    linhas.push('', `📍 Como nos conheceu: ${opcao('encontrado')}.`);
  }
  linhas.push('', 'Aguardo seu retorno. Obrigado(a)!');

  return linhas.filter(linha => linha !== null).join('\n');
}

function atualizarPrevia() {
  const seguro = gerarMensagem()
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  // *texto* vira negrito, como no WhatsApp
  campo('mensagem').innerHTML = seguro.replace(/\*([^*\n]+)\*/g, '<strong>$1</strong>');
}

function formularioValido() {
  // every para no primeiro campo inválido e mostra o aviso nele
  return ['nome', 'whatsapp', 'evento', 'servico']
    .every(id => campo(id).reportValidity());
}

// Máscara (00) 00000-0000
campo('whatsapp').addEventListener('input', e => {
  const n = e.target.value.replace(/\D/g, '').slice(0, 11);
  e.target.value = n
    .replace(/^(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d)/, '$1-$2'); 
});

const briefing = document.querySelector('.briefing');
briefing.addEventListener('input', atualizarPrevia);
briefing.addEventListener('change', atualizarPrevia);

campo('enviar').addEventListener('click', () => {
  if (!formularioValido()) return;
  const texto = encodeURIComponent(gerarMensagem());
  window.open(`https://api.whatsapp.com/send?phone=${NUMERO_WHATSAPP}&text=${texto}`, '_blank');
});

campo('copiar').addEventListener('click', async e => {
  if (!formularioValido()) return;
  const botao = e.currentTarget;
  try {
    await navigator.clipboard.writeText(gerarMensagem());
    botao.textContent = 'Mensagem copiada!';
  } catch {
    botao.textContent = 'Não foi possível copiar. Selecione o texto acima.';
  }
  setTimeout(() => botao.textContent = 'Ou copie para a área de transferência', 2500);
});

atualizarPrevia();

// Altera o Card-Serviços para carrossel em telas menores.

const carrossel = document.querySelector('.card-servicos');
const track = document.createElement('div');
track.className = 'marquee-track';

const grupo = document.createElement('div');
grupo.className = 'marquee-group';
grupo.append(...carrossel.children);

// linha entre o último card e o primeiro da repetição
const linha = document.createElement('div');
linha.className = 'card-line linha-final';
grupo.append(linha);

const copia = grupo.cloneNode(true);
copia.classList.add('copia');
copia.setAttribute('aria-hidden', 'true');

track.append(grupo, copia);
carrossel.append(track);

// Adiciona botão para passagem de imagens

document.querySelectorAll('.sobre-cards, .foto').forEach(lista => {
  const dots = document.createElement('div');
  dots.className = 'dots';
  const total = lista.children.length;

  [...lista.children].forEach((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.ariaLabel = `Ver item ${i + 1}`;
    dot.onclick = () => lista.scrollTo({
      left: (lista.scrollWidth - lista.clientWidth) * i / (total - 1),
      behavior: 'smooth'
    });
    dots.append(dot);
  });
  lista.after(dots);

  const marcar = () => {
    const max = lista.scrollWidth - lista.clientWidth;
    const atual = max ? Math.round(lista.scrollLeft / max * (total - 1)) : 0;
    [...dots.children].forEach((d, i) => d.classList.toggle('ativo', i === atual));
  };
  lista.addEventListener('scroll', marcar);
  marcar();
});

// Hamburguer para telas mobile

const botaoMenu = document.querySelector('.menu-button');
const menu = document.querySelector('.nav-sections');

botaoMenu.addEventListener('click', () => {
  const aberto = menu.classList.toggle('aberto');
  botaoMenu.setAttribute('aria-expanded', aberto);
});

menu.addEventListener('click', e => {
  if (!e.target.closest('a')) return;
  menu.classList.remove('aberto');
  botaoMenu.setAttribute('aria-expanded', false);
});

// Scroll Reveal

const semAnimacao = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (window.ScrollReveal && !semAnimacao) {
  const sr = ScrollReveal({
    distance: '40px',
    duration: 900,
    easing: 'ease-out',
    origin: 'bottom',
    viewFactor: 0.15,
    reset: false        // anima só na primeira vez
  });

  // Início
  sr.reveal('#inicio .container > img', { origin: 'left' });
  sr.reveal('.inicio-slogan, .inicio-legenda', { origin: 'right', interval: 150 });
  sr.reveal('.card-servicos');

  // Sobre
  sr.reveal('.sobre-titulo');
  sr.reveal('.sobre-mim', { origin: 'left' });
  sr.reveal('.sobre-imagens', { origin: 'right' });
  sr.reveal('.sobre-cards');

  // Serviços e portfólio
  sr.reveal('.portifolio-titulos, .servicos-titulo');
  sr.reveal('.servicos-card', { interval: 150 });
  sr.reveal('.fotos, .portifolio-video', { interval: 200 });

  // Orçamento
  sr.reveal('.orcamento-titulos, .briefing', { origin: 'left' });
  sr.reveal('.previa, .faq-card', { interval: 150 });

  // Rodapé
  sr.reveal('.footer-nav');
}