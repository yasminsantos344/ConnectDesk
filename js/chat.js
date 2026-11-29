// Dados de exemplo (depois, virão do backend)
// autor: "cliente" = mensagem recebida | "suporte" = mensagem enviada por nós
const chamados = [
    {
        id: 1,
        nome: "Beltrano - RH",
        assunto: "Acesso ao sistema de folha",
        abertura: "2026-02-15T08:50:00",
        prazo: "2026-02-19T18:00:00",
        nivel: "N1",
        mensagens: [
            { autor: "cliente", texto: "Não consigo acessar o sistema de folha de pagamento.", enviadaEm: "2026-02-16T09:20:00" }
        ]
    }
];

let chamadoAtualId = null;

const buscaChamado = document.getElementById("buscaChamado");
const listaChamados = document.getElementById("listaChamados");
const conversaTitulo = document.getElementById("conversaTitulo");
const areaMensagens = document.getElementById("areaMensagens");
const formMensagem = document.getElementById("formMensagem");
const campoMensagem = document.getElementById("campoMensagem");

const detalheTitulo = document.getElementById("detalheTitulo");
const detalheAbertura = document.getElementById("detalheAbertura");
const detalhePrazo = document.getElementById("detalhePrazo");
const detalheNivel = document.getElementById("detalheNivel");

// ---------- Utilitários ----------

function formatarHora(iso) {
    return new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

function formatarData(iso) {
    return new Date(iso).toLocaleDateString("pt-BR");
}

// Remove acentos e maiúsculas, para a busca achar "consorcio" em "consórcio"
function normalizar(texto) {
    return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function obterChamadoAtual() {
    return chamados.find((c) => c.id === chamadoAtualId);
}

function ultimaMensagem(chamado) {
    return chamado.mensagens[chamado.mensagens.length - 1];
}

// Data da última mensagem (ou da abertura, se ainda não há mensagens)
function ultimaAtividade(chamado) {
    const ultima = ultimaMensagem(chamado);
    return ultima ? ultima.enviadaEm : chamado.abertura;
}

// ---------- Lista de chamados (coluna esquerda) ----------

function criarItemLista(chamado) {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "item_chamado";

    const ativo = chamado.id === chamadoAtualId;
    item.classList.toggle("ativo", ativo);
    if (ativo) item.setAttribute("aria-current", "true");

    const linha = document.createElement("div");
    linha.className = "item_linha";

    const nome = document.createElement("span");
    nome.className = "item_nome";
    nome.textContent = chamado.nome;

    const hora = document.createElement("span");
    hora.className = "item_hora";
    hora.textContent = formatarHora(ultimaAtividade(chamado));

    linha.appendChild(nome);
    linha.appendChild(hora);

    const previa = document.createElement("div");
    previa.className = "item_previa";
    const ultima = ultimaMensagem(chamado);
    previa.textContent = ultima ? ultima.texto : "Sem mensagens";

    item.appendChild(linha);
    item.appendChild(previa);

    item.addEventListener("click", () => selecionarChamado(chamado.id));

    return item;
}

function renderizarLista() {
    const termo = normalizar(buscaChamado.value.trim());

    const lista = chamados
        .filter((c) => normalizar(c.nome).includes(termo) || normalizar(c.assunto).includes(termo))
        .sort((a, b) => new Date(ultimaAtividade(b)) - new Date(ultimaAtividade(a)));

    listaChamados.innerHTML = "";

    if (lista.length === 0) {
        const vazio = document.createElement("p");
        vazio.className = "lista_vazia";
        vazio.textContent = "Nenhum chamado encontrado";
        listaChamados.appendChild(vazio);
        return;
    }

    lista.forEach((chamado) => listaChamados.appendChild(criarItemLista(chamado)));
}

// ---------- Conversa (coluna central) ----------

function criarBolha(mensagem) {
    const bolha = document.createElement("div");
    bolha.className = "bolha " + (mensagem.autor === "suporte" ? "enviada" : "recebida");

    const texto = document.createElement("p");
    texto.className = "bolha_texto";
    texto.textContent = mensagem.texto;

    const hora = document.createElement("span");
    hora.className = "bolha_hora";
    hora.textContent = formatarHora(mensagem.enviadaEm);

    bolha.appendChild(texto);
    bolha.appendChild(hora);
    return bolha;
}

function renderizarConversa() {
    const chamado = obterChamadoAtual();

    areaMensagens.innerHTML = "";

    if (!chamado) {
        conversaTitulo.textContent = "Selecione um chamado";
        return;
    }

    conversaTitulo.textContent = chamado.nome;

    if (chamado.mensagens.length === 0) {
        const vazio = document.createElement("p");
        vazio.className = "mensagem_vazia";
        vazio.textContent = "Nenhuma mensagem ainda";
        areaMensagens.appendChild(vazio);
        return;
    }

    chamado.mensagens.forEach((mensagem) => areaMensagens.appendChild(criarBolha(mensagem)));

    // rola até a mensagem mais recente
    areaMensagens.scrollTop = areaMensagens.scrollHeight;
}

// ---------- Detalhes (coluna direita) ----------

function renderizarDetalhes() {
    const chamado = obterChamadoAtual();

    if (!chamado) {
        detalheTitulo.textContent = "";
        detalheAbertura.textContent = "";
        detalhePrazo.textContent = "";
        detalheNivel.textContent = "";
        return;
    }

    detalheTitulo.textContent = chamado.assunto;
    detalheAbertura.textContent = formatarData(chamado.abertura);
    detalhePrazo.textContent = formatarData(chamado.prazo);
    detalheNivel.textContent = chamado.nivel;
}

// ---------- Ações ----------

function selecionarChamado(id) {
    chamadoAtualId = id;
    renderizarLista();
    renderizarConversa();
    renderizarDetalhes();
}

function enviarMensagem(texto) {
    const chamado = obterChamadoAtual();
    if (!chamado) return;

    const mensagem = {
        autor: "suporte",
        texto: texto,
        enviadaEm: new Date().toISOString()
    };

    // Aqui entraria a chamada para enviar ao backend (fetch/AJAX)
    chamado.mensagens.push(mensagem);

    renderizarLista();      // atualiza a prévia e a hora (e sobe o chamado para o topo)
    renderizarConversa();
}

formMensagem.addEventListener("submit", (event) => {
    event.preventDefault();

    const texto = campoMensagem.value.trim();
    if (texto === "") return; // não envia mensagem vazia

    enviarMensagem(texto);
    campoMensagem.value = "";
    campoMensagem.focus();
});

// Filtra a lista enquanto a pessoa digita na busca
buscaChamado.addEventListener("input", renderizarLista);

// ---------- Início ----------
// abre o chamado com a conversa mais recente
const maisRecente = [...chamados].sort(
    (a, b) => new Date(ultimaAtividade(b)) - new Date(ultimaAtividade(a))
)[0];

selecionarChamado(maisRecente ? maisRecente.id : null);