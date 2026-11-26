// ============================================================
// script.js — Banco Escolar Digital
// Sistema bancário escolar: contas, depósitos, saques e histórico.
// ============================================================

// ============================================================
// BLOCO 1 — CONFIGURAÇÃO E ESTADO
// ============================================================

// Lista de contas cadastradas (dados de exemplo para a turma)
const contas = [
    {
        numero: 10001,
        titular: 'Ana Beatriz Souza',
        cpf: '123.456.789-01',
        tipo: 'comum',
        saldo: 0,
        limite: 0,
        movimentacoes: []
    },
    {
        numero: 10002,
        titular: 'Bruno Henrique Lima',
        cpf: '234.567.890-12',
        tipo: 'especial',
        saldo: 0,
        limite: 500,
        movimentacoes: []
    },
    {
        numero: 10003,
        titular: 'Carla Mendes Rocha',
        cpf: '345.678.901-23',
        tipo: 'especial',
        saldo: 1200,
        limite: 800,
        movimentacoes: [
            { tipo: 'Depósito', valor: 1500, data: new Date('2025-01-10T09:30:00') },
            { tipo: 'Saque', valor: 300, data: new Date('2025-01-12T14:05:00') }
        ]
    }
];

// ============================================================
// BLOCO 2 — FUNÇÕES AUXILIARES
// ============================================================

// Formata um número como moeda brasileira (R$)
function formatarMoeda(valor) {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);
}

// Formata uma data para o padrão brasileiro
function formatarData(data) {
    return new Date(data).toLocaleString('pt-BR');
}

// Gera um número de conta de 5 dígitos que ainda não existe
function gerarNumeroConta() {
    let numero;
    do {
        numero = Math.floor(10000 + Math.random() * 90000);
    } while (contas.some(conta => conta.numero === numero));
    return numero;
}

// Busca uma conta pelo número; retorna null se não encontrar
function buscarConta(numero) {
    const encontrada = contas.find(conta => String(conta.numero) === String(numero));
    return encontrada || null;
}

// Total disponível: saldo + limite para conta especial, apenas saldo para conta comum
function calcularTotalDisponivel(conta) {
    if (conta.tipo === 'especial') {
        return conta.saldo + conta.limite;
    }
    return conta.saldo;
}

// Quanto do limite já foi utilizado (saldo negativo)
function calcularLimiteUsado(conta) {
    return Math.max(0, -conta.saldo);
}

// Exibe uma mensagem de sucesso ou erro em um elemento e limpa após 4 segundos
function exibirMensagem(elementoId, texto, tipo) {
    const el = document.getElementById(elementoId);
    if (!el) return;
    el.textContent = texto;
    el.classList.remove('sucesso', 'erro');
    el.classList.add('mensagem', tipo === 'sucesso' ? 'sucesso' : 'erro');
    setTimeout(() => limparMensagem(elementoId), 4000);
}

// Limpa o texto e as classes de uma mensagem
function limparMensagem(elementoId) {
    const el = document.getElementById(elementoId);
    if (!el) return;
    el.textContent = '';
    el.classList.remove('mensagem', 'sucesso', 'erro');
}

// ============================================================
// BLOCO 3 — NAVEGAÇÃO
// ============================================================

// Mostra apenas a tela pedida. Se a tela não existir, volta para o menu.
function trocarTela(idTela) {
    document.querySelectorAll('.tela').forEach(tela => tela.classList.add('oculto'));

    const telaAlvo = document.getElementById(idTela);
    if (telaAlvo) {
        telaAlvo.classList.remove('oculto');
    } else {
        const menu = document.getElementById('tela-menu');
        if (menu) menu.classList.remove('oculto');
    }

    document.querySelectorAll('[data-tela]').forEach(botao => {
        botao.classList.toggle('ativo', botao.dataset.tela === idTela);
    });
}

// Mostra a data e hora atual e atualiza a cada segundo
function atualizarDataHora() {
    const elemento = document.getElementById('dataHora');
    if (!elemento) return;
    const atualizar = () => {
        elemento.textContent = new Date().toLocaleString('pt-BR');
    };
    atualizar();
    setInterval(atualizar, 1000);
}

// ============================================================
// BLOCO 4 — RENDERIZAÇÃO
// ============================================================

// Preenche o seletor de contas, preservando a seleção atual se a conta ainda existir
function atualizarSelectContas() {
    const select = document.getElementById('selectConta');
    if (!select) return;
    const selecaoAnterior = select.value;

    select.innerHTML = '';

    const padrao = document.createElement('option');
    padrao.value = '';
    padrao.textContent = 'Selecione uma conta';
    select.appendChild(padrao);

    contas.forEach(conta => {
        const option = document.createElement('option');
        option.value = conta.numero;
        option.textContent = conta.numero + ' — ' + conta.titular;
        select.appendChild(option);
    });

    select.value = buscarConta(selecaoAnterior) ? selecaoAnterior : '';
}

// Mostra saldo, limite, total e histórico da conta selecionada
function renderizarPainelConta() {
    const select = document.getElementById('selectConta');
    const conta = select ? buscarConta(select.value) : null;

    const saldoEl = document.getElementById('saldoAtual');
    const limiteEl = document.getElementById('limiteDisponivel');
    const totalEl = document.getElementById('totalDisponivel');
    const historico = document.getElementById('historico');

    if (!conta) {
        if (saldoEl) { saldoEl.textContent = '—'; saldoEl.classList.remove('saldo-negativo'); }
        if (limiteEl) limiteEl.textContent = '—';
        if (totalEl) totalEl.textContent = '—';
        if (historico) historico.innerHTML = '';
        return;
    }

    if (saldoEl) {
        saldoEl.textContent = formatarMoeda(conta.saldo);
        if (conta.saldo < 0) {
            saldoEl.classList.add('saldo-negativo');
        } else {
            saldoEl.classList.remove('saldo-negativo');
        }
    }
    if (limiteEl) limiteEl.textContent = formatarMoeda(conta.limite - calcularLimiteUsado(conta));
    if (totalEl) totalEl.textContent = formatarMoeda(calcularTotalDisponivel(conta));

    renderizarHistorico(conta);
}

// Monta a lista de movimentações da conta
function renderizarHistorico(conta) {
    const historico = document.getElementById('historico');
    if (!historico) return;
    historico.innerHTML = '';

    if (conta.movimentacoes.length === 0) {
        const vazio = document.createElement('div');
        vazio.className = 'vazio';
        vazio.textContent = 'Nenhuma movimentação registrada.';
        historico.appendChild(vazio);
        return;
    }

    conta.movimentacoes.forEach(mov => {
        const item = document.createElement('div');
        item.className = 'item ' + (mov.tipo === 'Depósito' ? 'mov-deposito' : (mov.tipo === 'Saque' ? 'mov-saque' : ''));

        const tipo = document.createElement('span');
        tipo.textContent = mov.tipo;

        const data = document.createElement('span');
        data.className = 'data';
        data.textContent = formatarData(mov.data);

        const valor = document.createElement('span');
        valor.className = 'valor-mov';
        valor.textContent = formatarMoeda(mov.valor);

        item.appendChild(tipo);
        item.appendChild(data);
        item.appendChild(valor);
        historico.appendChild(item);
    });
}

// Monta a tabela com todas as contas
function renderizarContas() {
    const corpo = document.getElementById('corpoTabela');
    if (!corpo) return;
    corpo.innerHTML = '';

    if (contas.length === 0) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 7;
        td.textContent = 'Nenhuma conta cadastrada.';
        tr.appendChild(td);
        corpo.appendChild(tr);
        return;
    }

    contas.forEach(conta => {
        const tr = document.createElement('tr');

        const tdTitular = document.createElement('td');
        tdTitular.textContent = conta.titular;

        const tdNumero = document.createElement('td');
        tdNumero.textContent = conta.numero;

        const tdTipo = document.createElement('td');
        tdTipo.textContent = conta.tipo === 'especial' ? 'Especial' : 'Comum';

        const tdSaldo = document.createElement('td');
        tdSaldo.textContent = formatarMoeda(conta.saldo);

        const tdLimite = document.createElement('td');
        tdLimite.textContent = formatarMoeda(conta.limite);

        const tdTotal = document.createElement('td');
        tdTotal.textContent = formatarMoeda(calcularTotalDisponivel(conta));

        const tdAcao = document.createElement('td');
        const botao = document.createElement('button');
        botao.type = 'button';
        botao.dataset.conta = conta.numero;
        botao.textContent = 'Movimentar';
        tdAcao.appendChild(botao);

        tr.appendChild(tdTitular);
        tr.appendChild(tdNumero);
        tr.appendChild(tdTipo);
        tr.appendChild(tdSaldo);
        tr.appendChild(tdLimite);
        tr.appendChild(tdTotal);
        tr.appendChild(tdAcao);
        corpo.appendChild(tr);
    });
}

// ============================================================
// ===== ÁREA DO ALUNO — IMPLEMENTE AS FUNÇÕES ABAIXO =========
// ============================================================

// Realiza um depósito na conta selecionada
// Valida o valor e a conta selecionada, soma ao saldo, registra no histórico e atualiza a tela
function depositar() {
    const inputValor = document.getElementById('valorDeposito');
    const valorTexto = inputValor.value.trim();

    // 1. Valida que o campo não está vazio, é numérico e maior que zero
    if (valorTexto === '') {
        exibirMensagem('msg-movimentacao', 'Informe o valor do depósito.', 'erro');
        return;
    }

    const valor = Number(valorTexto.replace(',', '.'));
    if (isNaN(valor) || valor <= 0) {
        exibirMensagem('msg-movimentacao', 'Informe um valor numérico maior que zero.', 'erro');
        return;
    }

    // 2. Obtém e valida que a conta selecionada existe
    const numeroConta = document.getElementById('selectConta').value;
    const conta = buscarConta(numeroConta);
    if (!conta) {
        exibirMensagem('msg-movimentacao', 'Selecione uma conta válida para depositar.', 'erro');
        return;
    }

    // 3. Soma o valor ao saldo da conta
    conta.saldo += valor;

    // 4. Registra a movimentação no histórico da conta
    conta.movimentacoes.push({
        tipo: 'Depósito',
        valor: valor,
        data: new Date()
    });

    // 5. Atualiza o painel da conta e a tabela de listagem
    renderizarPainelConta();
    renderizarContas();

    // 6. Limpa o campo de valor e exibe mensagem de sucesso
    inputValor.value = '';
    exibirMensagem('msg-movimentacao', `Depósito de ${formatarMoeda(valor)} realizado com sucesso!`, 'sucesso');
}

// Valida o valor e o total disponível (saldo + limite), debita da conta e registra o saque no histórico
function sacar() {
    const inputValor = document.getElementById('valorSaque');
    const valorTexto = inputValor.value.trim();

    // 1. Valida que o campo não está vazio, é numérico e maior que zero
    if (valorTexto === '') {
        exibirMensagem('msg-movimentacao', 'Informe o valor do saque.', 'erro');
        return;
    }

    const valor = Number(valorTexto.replace(',', '.'));
    if (isNaN(valor) || valor <= 0) {
        exibirMensagem('msg-movimentacao', 'Informe um valor numérico maior que zero.', 'erro');
        return;
    }

    // 2. Obtém e valida a conta selecionada
    const numeroConta = document.getElementById('selectConta').value;
    const conta = buscarConta(numeroConta);
    if (!conta) {
        exibirMensagem('msg-movimentacao', 'Selecione uma conta válida para sacar.', 'erro');
        return;
    }

    // 3. Calcula o total disponível (saldo + limite se especial; apenas saldo se comum)
    const totalDisponivel = calcularTotalDisponivel(conta);

    // 4. Recusa o saque se ultrapassar o total disponível
    if (valor > totalDisponivel) {
        exibirMensagem(
            'msg-movimentacao',
            `Saldo insuficiente. Total disponível para saque: ${formatarMoeda(totalDisponivel)}.`,
            'erro'
        );
        return;
    }

    // 5. Subtrai o valor do saldo (permite saldo negativo quando usar o limite)
    conta.saldo -= valor;

    // 6. Registra a movimentação no histórico
    conta.movimentacoes.push({
        tipo: 'Saque',
        valor: valor,
        data: new Date()
    });

    // 7. Atualiza o painel e a tabela de contas
    renderizarPainelConta();
    renderizarContas();

    // 8. Limpa o campo e exibe mensagem de sucesso
    inputValor.value = '';
    exibirMensagem('msg-movimentacao', `Saque de ${formatarMoeda(valor)} realizado com sucesso!`, 'sucesso');
}

// Preenche os selects de conta de origem e destino na tela de transferência
function atualizarSelectsTransferencia() {
    const selectOrigem = document.getElementById('selectOrigem');
    const selectDestino = document.getElementById('selectDestino');
    if (!selectOrigem || !selectDestino) return;

    const origemAnterior = selectOrigem.value;
    const destinoAnterior = selectDestino.value;

    selectOrigem.innerHTML = '';
    selectDestino.innerHTML = '';

    const padraoOrigem = document.createElement('option');
    padraoOrigem.value = '';
    padraoOrigem.textContent = 'Selecione a conta de origem';
    selectOrigem.appendChild(padraoOrigem);

    const padraoDestino = document.createElement('option');
    padraoDestino.value = '';
    padraoDestino.textContent = 'Selecione a conta de destino';
    selectDestino.appendChild(padraoDestino);

    // Adiciona todas as contas cadastradas nos dois selects
    contas.forEach(conta => {
        const texto = `${conta.numero} — ${conta.titular}`;

        const optOrigem = document.createElement('option');
        optOrigem.value = conta.numero;
        optOrigem.textContent = texto;
        selectOrigem.appendChild(optOrigem);

        const optDestino = document.createElement('option');
        optDestino.value = conta.numero;
        optDestino.textContent = texto;
        selectDestino.appendChild(optDestino);
    });

    selectOrigem.value = buscarConta(origemAnterior) ? origemAnterior : '';
    selectDestino.value = buscarConta(destinoAnterior) ? destinoAnterior : '';
}

// Realiza transferência entre contas validando todas as regras antes de debitar
function transferir() {
    // 1. Lê o valor, a conta de origem e a conta de destino da tela
    const numOrigem = document.getElementById('selectOrigem').value;
    const numDestino = document.getElementById('selectDestino').value;
    const inputValor = document.getElementById('valorTransferencia');
    const valorTexto = inputValor.value.trim();

    // 2. Valida que o valor não está vazio, é numérico e maior que zero
    if (valorTexto === '') {
        exibirMensagem('msg-transferencia', 'Informe o valor da transferência.', 'erro');
        return;
    }

    const valor = Number(valorTexto.replace(',', '.'));
    if (isNaN(valor) || valor <= 0) {
        exibirMensagem('msg-transferencia', 'Informe um valor numérico maior que zero.', 'erro');
        return;
    }

    // 3. Valida que a conta de origem existe
    const contaOrigem = buscarConta(numOrigem);
    if (!contaOrigem) {
        exibirMensagem('msg-transferencia', 'Selecione uma conta de origem válida.', 'erro');
        return;
    }

    // 4. Valida que a conta de destino existe
    const contaDestino = buscarConta(numDestino);
    if (!contaDestino) {
        exibirMensagem('msg-transferencia', 'Selecione uma conta de destino válida.', 'erro');
        return;
    }

    // 5. Valida que origem e destino são contas diferentes
    if (String(contaOrigem.numero) === String(contaDestino.numero)) {
        exibirMensagem('msg-transferencia', 'A conta de destino deve ser diferente da conta de origem.', 'erro');
        return;
    }

    // 6. Calcula o total disponível da conta de origem
    const totalDisponivelOrigem = calcularTotalDisponivel(contaOrigem);

    // 7. Valida que o valor não ultrapassa o total disponível da origem
    if (valor > totalDisponivelOrigem) {
        exibirMensagem(
            'msg-transferencia',
            `Saldo insuficiente na conta de origem. Total disponível: ${formatarMoeda(totalDisponivelOrigem)}.`,
            'erro'
        );
        return;
    }

    // 8. Somente após todas as validações: debita da origem e credita no destino
    contaOrigem.saldo -= valor;
    contaDestino.saldo += valor;

    // 9. Registra as duas movimentações (enviada na origem e recebida no destino)
    const agora = new Date();
    contaOrigem.movimentacoes.push({
        tipo: 'Transferência enviada',
        valor: valor,
        data: agora
    });

    contaDestino.movimentacoes.push({
        tipo: 'Transferência recebida',
        valor: valor,
        data: agora
    });

    // 10. Atualiza painel, tabela e históricos
    renderizarPainelConta();
    renderizarContas();

    // 11. Limpa o campo de valor e exibe mensagem de sucesso
    inputValor.value = '';
    exibirMensagem(
        'msg-transferencia',
        `Transferência de ${formatarMoeda(valor)} realizada com sucesso!`,
        'sucesso'
    );
}

document.addEventListener('DOMContentLoaded', () => {
    // a) Listeners de navegação
    document.querySelectorAll('[data-tela]').forEach(botao => {
        botao.addEventListener('click', () => trocarTela(botao.dataset.tela));
    });

    // b) Cadastro de nova conta
    const formCadastro = document.getElementById('form-cadastro');
    if (formCadastro) {
        formCadastro.addEventListener('submit', (evento) => {
            evento.preventDefault();
            limparMensagem('msg-cadastro');

            const nome = document.getElementById('nome').value.trim();
            const cpf = document.getElementById('cpf').value.trim();
            const numeroInformado = document.getElementById('numeroConta').value.trim();
            const tipoConta = document.getElementById('tipoConta');
            const campoLimite = document.getElementById('campo-limite');
            const inputLimite = document.getElementById('limite');
            const limiteInformado = inputLimite.value.trim();

            if (!nome) {
                exibirMensagem('msg-cadastro', 'Informe o nome do titular.', 'erro');
                return;
            }

            let limite = 0;
            if (tipoConta.value === 'especial') {
                limite = Number(limiteInformado);
                if (limiteInformado === '' || isNaN(limite) || limite < 0) {
                    exibirMensagem('msg-cadastro', 'Informe um limite numérico igual ou maior que zero.', 'erro');
                    return;
                }
            }

            let numero;
            if (numeroInformado === '') {
                numero = gerarNumeroConta();
            } else {
                numero = Number(numeroInformado);
                if (buscarConta(numero)) {
                    exibirMensagem('msg-cadastro', 'Já existe uma conta com este número.', 'erro');
                    return;
                }
            }

            contas.push({
                numero: numero,
                titular: nome,
                cpf: cpf,
                tipo: tipoConta.value,
                saldo: 0,
                limite: limite,
                movimentacoes: []
            });

            exibirMensagem('msg-cadastro', 'Conta ' + numero + ' cadastrada com sucesso!', 'sucesso');

            formCadastro.reset();
            tipoConta.value = 'comum';
            campoLimite.classList.add('oculto');
            inputLimite.value = '';

            renderizarContas();
            atualizarSelectContas();
            atualizarSelectsTransferencia();
            renderizarPainelConta();
        });
    }

    // c) Mostrar ou esconder o campo de limite conforme o tipo de conta
    const tipoContaSelect = document.getElementById('tipoConta');
    if (tipoContaSelect) {
        tipoContaSelect.addEventListener('change', () => {
            const campoLimite = document.getElementById('campo-limite');
            const inputLimite = document.getElementById('limite');
            if (tipoContaSelect.value === 'especial') {
                campoLimite.classList.remove('oculto');
            } else {
                campoLimite.classList.add('oculto');
                inputLimite.value = '';
            }
        });
    }

    // d) Clique em "Movimentar" na tabela de contas (delegação de evento)
    const corpoTabela = document.getElementById('corpoTabela');
    if (corpoTabela) {
        corpoTabela.addEventListener('click', (evento) => {
            const botao = evento.target.closest('[data-conta]');
            if (botao) {
                document.getElementById('selectConta').value = botao.dataset.conta;
                trocarTela('tela-movimentacoes');
                renderizarPainelConta();
            }
        });
    }

    // e) Troca de conta no seletor
    const selectConta = document.getElementById('selectConta');
    if (selectConta) {
        selectConta.addEventListener('change', renderizarPainelConta);
    }

    // f) Formulário de depósito
    const formDeposito = document.getElementById('form-deposito');
    if (formDeposito) {
        formDeposito.addEventListener('submit', (evento) => {
            evento.preventDefault();
            depositar();
        });
    }

    // g) Formulário de saque
     const formSaque = document.getElementById('form-saque');
    if (formSaque) {
        formSaque.addEventListener('submit', (evento) => {
            evento.preventDefault();
            sacar();
        });
    }   
// Conecta o envio do formulário de transferência à função transferir()
    const formTransferencia = document.getElementById('form-transferencia');
    if (formTransferencia) {
        formTransferencia.addEventListener('submit', (evento) => {
            evento.preventDefault();
            transferir();
        });
    }
    // h) Chamadas finais de inicialização
    atualizarDataHora();
    atualizarSelectContas();
    atualizarSelectsTransferencia();
    renderizarContas();
    renderizarPainelConta();
    trocarTela('tela-menu');
});