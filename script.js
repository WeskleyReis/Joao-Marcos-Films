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