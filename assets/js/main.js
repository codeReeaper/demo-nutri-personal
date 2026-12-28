/* ============================================================
   Demo Nutri/Personal — Andrade Vixtor
   Agendamento 100% no navegador (localStorage), sem servidor.
   Na versão real do cliente, trocar o localStorage pela API/banco
   e o Pix simulado pela chave Pix verdadeira.

   PARA ADAPTAR: edite SERVICOS, PLANOS, HORARIOS e o WhatsApp.
   ============================================================ */

// PLACEHOLDER: trocar pelo WhatsApp real do cliente (DDI+DDD+número)
const WHATSAPP = '5500000000000';

// Serviços agendáveis — valores de EXEMPLO, editáveis
const SERVICOS = [
  { id: 'avaliacao',   nome: 'Avaliação completa',    desc: 'Composição corporal, medidas e plano de ação.', duracao: '60 min', preco: 180 },
  { id: 'consulta',    nome: 'Consulta nutricional',  desc: 'Plano alimentar sob medida, presencial ou online.', duracao: '50 min', preco: 150 },
  { id: 'personal',    nome: 'Personal presencial',   desc: 'Treino acompanhado, técnica e progressão de carga.', duracao: '60 min', preco: 120 },
  { id: 'consultoria', nome: 'Consultoria online',    desc: 'Treino + dieta à distância, com check-ins semanais.', duracao: '45 min', preco: 100 },
];

// Planos mensais — trimestral sai com 15% de desconto (calculado)
const PLANOS = [
  { nome: 'Essencial',  mensal: 199, itens: ['Consulta nutricional mensal', 'Plano alimentar', 'Suporte no WhatsApp'] },
  { nome: 'Completo',   mensal: 349, itens: ['Avaliação completa mensal', 'Plano alimentar + treino', 'Check-in semanal', 'Suporte prioritário'], destaque: true },
  { nome: 'Performance', mensal: 549, itens: ['Tudo do Completo', '4 sessões de personal/mês', 'Ajustes quinzenais', 'Acompanhamento de competição'] },
];
const DESCONTO_TRIMESTRAL = 0.15;

// Horários de atendimento oferecidos (seg–sáb)
const HORARIOS = ['07:00', '08:00', '09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'];

const CHAVE_STORAGE = 'demo-nutri-agendamentos';
const real = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

// ---------- Persistência local ----------
const lerAgendamentos = () => { try { return JSON.parse(localStorage.getItem(CHAVE_STORAGE)) || []; } catch { return []; } };
const salvarAgendamentos = (lista) => localStorage.setItem(CHAVE_STORAGE, JSON.stringify(lista));
const horarioOcupado = (dataISO, hora) =>
  lerAgendamentos().some((a) => a.data === dataISO && a.hora === hora);

// ---------- Menu mobile ----------
const menuBtn = document.getElementById('menuBtn');
const menu = document.getElementById('menu');
menuBtn.addEventListener('click', () => {
  const aberto = menu.classList.toggle('aberto');
  menuBtn.setAttribute('aria-expanded', aberto);
});
menu.addEventListener('click', () => menu.classList.remove('aberto'));

// ---------- Animação de entrada ----------
const observador = new IntersectionObserver((entradas) => {
  entradas.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visivel'); observador.unobserve(e.target); } });
}, { threshold: 0.12 });
document.querySelectorAll('.revelar').forEach((el) => observador.observe(el));

// ---------- Cards de serviços ----------
document.getElementById('gradeServicos').innerHTML = SERVICOS.map((s) => `
  <article class="card revelar visivel">
    <h3>${s.nome}</h3>
    <p>${s.desc}</p>
    <p class="preco">${real(s.preco)} <small>/ sessão</small></p>
    <p class="duracao">⏱ ${s.duracao} · sinal de ${real(s.preco / 2)}</p>
    <button class="btn btn-primario" data-agendar="${s.id}">Agendar</button>
  </article>`).join('');

// ---------- Cards de planos (mensal x trimestral −15%) ----------
let periodo = 'mensal';
function renderPlanos() {
  document.getElementById('gradePlanos').innerHTML = PLANOS.map((p) => {
    const total = periodo === 'mensal' ? p.mensal : p.mensal * 3 * (1 - DESCONTO_TRIMESTRAL);
    const rotulo = periodo === 'mensal' ? '/ mês' : '/ trimestre';
    return `
    <article class="card ${p.destaque ? 'destaque' : ''}">
      <h3>${p.nome}${p.destaque ? ' ★' : ''}</h3>
      <p class="preco">${real(total)} <small>${rotulo}</small></p>
      ${periodo === 'trimestral' ? `<p class="duracao">equivale a ${real(total / 3)}/mês</p>` : ''}
      <p>${p.itens.map((i) => `✓ ${i}`).join('<br>')}</p>
      <a class="btn ${p.destaque ? 'btn-primario' : 'btn-ghost'}"
         href="https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`Olá! Quero saber mais do plano ${p.nome} (${periodo}).`)}"
         target="_blank" rel="noopener">Quero este plano</a>
    </article>`;
  }).join('');
}
renderPlanos();
document.querySelectorAll('.alt-btn').forEach((btn) => btn.addEventListener('click', () => {
  document.querySelectorAll('.alt-btn').forEach((b) => b.classList.remove('ativo'));
  btn.classList.add('ativo');
  periodo = btn.dataset.periodo;
  renderPlanos();
}));

// ---------- Fluxo de agendamento ----------
const escolha = { servico: null, data: null, hora: null, nome: '', whats: '', objetivo: '' };
let etapaAtual = 1;

function mostrarEtapa(n) {
  etapaAtual = n;
  document.querySelectorAll('.etapa').forEach((el) =>
    el.classList.toggle('oculta', Number(el.dataset.etapa) !== n));
  document.querySelectorAll('#etapas li').forEach((li, i) => {
    li.classList.toggle('ativa', i === Math.min(n, 5) - 1);
    li.classList.toggle('feita', i < Math.min(n, 5) - 1);
  });
}
document.querySelectorAll('[data-voltar]').forEach((btn) =>
  btn.addEventListener('click', () => mostrarEtapa(etapaAtual - 1)));

// Etapa 1 — serviço
document.getElementById('opcoesServico').innerHTML = SERVICOS.map((s) => `
  <button class="opcao" data-servico="${s.id}">
    <strong>${s.nome}</strong>
    <span>${s.duracao} · </span><span class="op-preco">${real(s.preco)}</span>
  </button>`).join('');

function selecionarServico(id) {
  escolha.servico = SERVICOS.find((s) => s.id === id);
  document.querySelectorAll('[data-servico]').forEach((b) =>
    b.classList.toggle('selecionada', b.dataset.servico === id));
  renderDias();
  mostrarEtapa(2);
}
document.querySelectorAll('[data-servico]').forEach((btn) =>
  btn.addEventListener('click', () => selecionarServico(btn.dataset.servico)));
// Botões "Agendar" dos cards já entram com o serviço escolhido
document.querySelectorAll('[data-agendar]').forEach((btn) =>
  btn.addEventListener('click', () => {
    selecionarServico(btn.dataset.agendar);
    document.getElementById('agendar').scrollIntoView({ behavior: 'smooth' });
  }));

// Etapa 2 — próximos 7 dias (sem domingo)
function renderDias() {
  const dias = [];
  const hoje = new Date();
  for (let i = 0; dias.length < 7 && i < 10; i++) {
    const d = new Date(hoje); d.setDate(hoje.getDate() + i);
    if (d.getDay() !== 0) dias.push(d); // domingo fechado
  }
  document.getElementById('opcoesDia').innerHTML = dias.map((d) => {
    const iso = d.toISOString().slice(0, 10);
    const rotulo = i => i === 0 ? 'Hoje' : i === 1 ? 'Amanhã' : '';
    const idx = Math.round((d - new Date(hoje.toDateString())) / 86400000);
    return `<button class="opcao" data-dia="${iso}">
      <strong>${d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')}</strong>
      <span>${d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}${rotulo(idx) ? ' · ' + rotulo(idx) : ''}</span>
    </button>`;
  }).join('');
  document.querySelectorAll('[data-dia]').forEach((btn) => btn.addEventListener('click', () => {
    escolha.data = btn.dataset.dia;
    renderHoras();
    mostrarEtapa(3);
  }));
}

// Etapa 3 — horários livres (ocupados e passados ficam desabilitados)
function renderHoras() {
  const agora = new Date();
  const ehHoje = escolha.data === agora.toISOString().slice(0, 10);
  document.getElementById('opcoesHora').innerHTML = HORARIOS.map((h) => {
    const passado = ehHoje && h <= agora.toTimeString().slice(0, 5);
    const ocupado = horarioOcupado(escolha.data, h);
    return `<button class="opcao" data-hora="${h}" ${passado || ocupado ? 'disabled' : ''}>${h}${ocupado ? ' · ocupado' : ''}</button>`;
  }).join('');
  document.querySelectorAll('[data-hora]:not(:disabled)').forEach((btn) =>
    btn.addEventListener('click', () => { escolha.hora = btn.dataset.hora; mostrarEtapa(4); }));
}

// Etapa 4 — dados do cliente
document.getElementById('btnDados').addEventListener('click', () => {
  escolha.nome = document.getElementById('campoNome').value.trim();
  escolha.whats = document.getElementById('campoWhats').value.replace(/\D/g, '');
  escolha.objetivo = document.getElementById('campoObjetivo').value;
  const valido = escolha.nome.length >= 3 && escolha.whats.length >= 10;
  document.getElementById('erroDados').classList.toggle('oculta', valido);
  if (!valido) return;
  renderResumoSinal();
  mostrarEtapa(5);
});

const dataBonita = (iso) => new Date(iso + 'T12:00:00')
  .toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' });

// Etapa 5 — sinal de 50% (Pix simulado)
function renderResumoSinal() {
  const s = escolha.servico;
  document.getElementById('resumoSinal').innerHTML = `
    <p>Serviço <strong>${s.nome}</strong></p>
    <p>Quando <strong>${dataBonita(escolha.data)} às ${escolha.hora}</strong></p>
    <p>Valor total <strong>${real(s.preco)}</strong></p>
    <p class="total">Sinal agora (50%) <strong>${real(s.preco / 2)}</strong></p>
    <p>Restante no atendimento <strong>${real(s.preco / 2)}</strong></p>`;
}

// Confirmação: salva no localStorage e gera código
document.getElementById('btnConfirmar').addEventListener('click', () => {
  const codigo = 'VA-' + Math.random().toString(36).slice(2, 7).toUpperCase();
  const lista = lerAgendamentos();
  lista.push({
    codigo, servico: escolha.servico.nome, preco: escolha.servico.preco,
    data: escolha.data, hora: escolha.hora,
    nome: escolha.nome, whats: escolha.whats, objetivo: escolha.objetivo,
  });
  salvarAgendamentos(lista);
  document.getElementById('resumoFinal').innerHTML = `
    <p>Código <strong>${codigo}</strong></p>
    <p>Serviço <strong>${escolha.servico.nome}</strong></p>
    <p>Quando <strong>${dataBonita(escolha.data)} às ${escolha.hora}</strong></p>
    <p>Cliente <strong>${escolha.nome}</strong></p>
    <p class="total">Sinal pago (simulado) <strong>${real(escolha.servico.preco / 2)}</strong></p>`;
  mostrarEtapa(6);
  renderPainel();
});

document.getElementById('btnNovo').addEventListener('click', () => mostrarEtapa(1));

// ---------- Painel do profissional ----------
const abaCliente = document.getElementById('abaCliente');
const abaPainel = document.getElementById('abaPainel');
function trocarAba(painel) {
  abaCliente.classList.toggle('ativa', !painel);
  abaPainel.classList.toggle('ativa', painel);
  abaCliente.setAttribute('aria-selected', String(!painel));
  abaPainel.setAttribute('aria-selected', String(painel));
  document.getElementById('visaoCliente').classList.toggle('oculta', painel);
  document.getElementById('visaoPainel').classList.toggle('oculta', !painel);
  if (painel) renderPainel();
}
abaCliente.addEventListener('click', () => trocarAba(false));
abaPainel.addEventListener('click', () => trocarAba(true));
// Atalhos do cabeçalho e do rodapé: rolam até a seção já com o painel aberto
document.querySelectorAll('[data-abrir-painel]').forEach((link) =>
  link.addEventListener('click', () => trocarAba(true)));

// Mascara telefone na lista (privacidade na demonstração)
const mascarar = (tel) => tel.length >= 4 ? '•••••' + tel.slice(-4) : '••••';

function renderPainel() {
  const lista = lerAgendamentos().sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora));
  const caixa = document.getElementById('listaPainel');
  // Data local de hoje (AAAA-MM-DD), sem o deslocamento do fuso do toISOString
  const agora = new Date();
  const hojeISO = [agora.getFullYear(), String(agora.getMonth() + 1).padStart(2, '0'), String(agora.getDate()).padStart(2, '0')].join('-');
  const deHoje = lista.filter((a) => a.data === hojeISO).length;
  const totalSinais = lista.reduce((soma, a) => soma + (Number(a.preco) || 0) / 2, 0);
  document.getElementById('painelResumo').innerHTML = `
    <div class="painel-metrica"><strong>${lista.length}</strong><span>Agendamentos</span></div>
    <div class="painel-metrica"><strong>${deHoje}</strong><span>Para hoje</span></div>
    <div class="painel-metrica sinais"><strong>${real(totalSinais)}</strong><span>Previsto em sinais</span></div>`;
  if (!lista.length) {
    caixa.innerHTML = '<div class="painel-vazio">Nenhum agendamento ainda — faça um teste na aba Agendar e ele aparece aqui.</div>';
    return;
  }
  caixa.innerHTML = lista.map((a) => `
    <div class="painel-item">
      <div>
        <strong>${a.servico}</strong>
        <span class="painel-detalhes">${dataBonita(a.data)} às ${a.hora}<br>
        ${a.nome} · WhatsApp ${mascarar(a.whats)}<br>
        Objetivo: ${a.objetivo} · Código ${a.codigo}</span>
        <span class="painel-status">Sinal de 50% pago (simulado): ${real(a.preco / 2)}</span>
      </div>
      <button class="btn-cancelar" data-cancelar="${a.codigo}">Cancelar</button>
    </div>`).join('');
  caixa.querySelectorAll('[data-cancelar]').forEach((btn) => btn.addEventListener('click', () => {
    salvarAgendamentos(lerAgendamentos().filter((a) => a.codigo !== btn.dataset.cancelar));
    renderPainel(); // horário volta a ficar livre no fluxo de agendamento
  }));
}
renderPainel();
