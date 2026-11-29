// Dados de exemplo (depois, virão do backend)
let faqs = [
    {
        id: 1,
        pergunta: "O que é o ConnectDesk?",
        resposta: "O ConnectDesk é uma solução completa de service desk: reúne gestão de chamados, automação de processos e métricas de atendimento em tempo real."
    },
    {
        id: 2,
        pergunta: "Como acompanho o andamento de um chamado?",
        resposta: "Na tela de Tickets você vê o status de cada chamado e pode acompanhar o histórico de atendimentos."
    }
];

let faqEmEdicaoId = null;
const expandidos = new Set(); // ids das perguntas com a resposta aberta

const formFaq = document.getElementById("formFaq");
const campoPergunta = document.getElementById("perguntaFaq");
const campoResposta = document.getElementById("respostaFaq");
const btnCancelar = document.getElementById("btnCancelar");
const mensagemStatus = document.getElementById("mensagemStatus");
const listaFaq = document.getElementById("listaFaq");

// ---------- Mensagens ----------

function mostrarMensagem(texto, tipo) {
    mensagemStatus.textContent = texto;
    mensagemStatus.className = "mensagem_status " + tipo;
    mensagemStatus.hidden = false;
}

function limparMensagem() {
    mensagemStatus.hidden = true;
}

// ---------- Menu de 3 pontinhos ----------

function fecharMenus() {
    document.querySelectorAll(".faq_menu").forEach((menu) => (menu.hidden = true));
    document.querySelectorAll(".faq_menu_btn").forEach((btn) => btn.setAttribute("aria-expanded", "false"));
}

// clicar em qualquer lugar fora do menu, ou apertar Esc, fecha o menu aberto
document.addEventListener("click", fecharMenus);
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") fecharMenus();
});

// ---------- Lista ----------

function criarBotaoMenu(texto, classeExtra) {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.setAttribute("role", "menuitem");
    botao.textContent = texto;
    if (classeExtra) botao.className = classeExtra;
    return botao;
}

function criarCard(faq) {
    const card = document.createElement("div");
    card.className = "faq_item";
    card.classList.toggle("em_edicao", faq.id === faqEmEdicaoId);

    const topo = document.createElement("div");
    topo.className = "faq_topo";

    // pergunta (clicar abre/fecha a resposta)
    const aberto = expandidos.has(faq.id);

    const botaoPergunta = document.createElement("button");
    botaoPergunta.type = "button";
    botaoPergunta.className = "faq_pergunta";
    botaoPergunta.textContent = faq.pergunta;
    botaoPergunta.setAttribute("aria-expanded", String(aberto));

    // botão dos 3 pontinhos
    const botaoMenu = document.createElement("button");
    botaoMenu.type = "button";
    botaoMenu.className = "faq_menu_btn";
    botaoMenu.setAttribute("aria-label", "Opções da pergunta");
    botaoMenu.setAttribute("aria-haspopup", "menu");
    botaoMenu.setAttribute("aria-expanded", "false");

    const icone = document.createElement("i");
    icone.className = "fa-solid fa-ellipsis-vertical";
    botaoMenu.appendChild(icone);

    // menu com Editar / Excluir
    const menu = document.createElement("div");
    menu.className = "faq_menu";
    menu.setAttribute("role", "menu");
    menu.hidden = true;

    const botaoEditar = criarBotaoMenu("Editar");
    const botaoExcluir = criarBotaoMenu("Excluir", "acao_excluir");
    menu.appendChild(botaoEditar);
    menu.appendChild(botaoExcluir);

    // resposta
    const resposta = document.createElement("p");
    resposta.className = "faq_resposta";
    resposta.textContent = faq.resposta;
    resposta.hidden = !aberto;

    // eventos
    botaoPergunta.addEventListener("click", () => {
        const abrir = resposta.hidden;
        resposta.hidden = !abrir;
        botaoPergunta.setAttribute("aria-expanded", String(abrir));

        if (abrir) expandidos.add(faq.id);
        else expandidos.delete(faq.id);
    });

    botaoMenu.addEventListener("click", (event) => {
        event.stopPropagation(); // senão o clique chegaria ao document e fecharia o menu na hora
        const abrir = menu.hidden;
        fecharMenus();
        menu.hidden = !abrir;
        botaoMenu.setAttribute("aria-expanded", String(abrir));
    });

    botaoEditar.addEventListener("click", () => {
        fecharMenus();
        iniciarEdicao(faq.id);
    });

    botaoExcluir.addEventListener("click", () => {
        fecharMenus();
        excluirFaq(faq.id);
    });

    topo.appendChild(botaoPergunta);
    topo.appendChild(botaoMenu);
    card.appendChild(topo);
    card.appendChild(menu);
    card.appendChild(resposta);

    return card;
}

function renderizarLista() {
    listaFaq.innerHTML = "";

    if (faqs.length === 0) {
        const vazio = document.createElement("p");
        vazio.className = "lista_vazia";
        vazio.textContent = "Nenhuma pergunta cadastrada ainda";
        listaFaq.appendChild(vazio);
        return;
    }

    faqs.forEach((faq) => listaFaq.appendChild(criarCard(faq)));
}

// ---------- Formulário ----------

function limparFormulario() {
    campoPergunta.value = "";
    campoResposta.value = "";
    campoPergunta.classList.remove("erro");
    campoResposta.classList.remove("erro");
    faqEmEdicaoId = null;
    btnCancelar.hidden = true;
}

function iniciarEdicao(id) {
    const faq = faqs.find((f) => f.id === id);
    if (!faq) return;

    faqEmEdicaoId = id;
    campoPergunta.value = faq.pergunta;
    campoResposta.value = faq.resposta;
    campoPergunta.classList.remove("erro");
    campoResposta.classList.remove("erro");
    btnCancelar.hidden = false;
    limparMensagem();

    renderizarLista(); // destaca o card que está sendo editado
    formFaq.scrollIntoView({ behavior: "smooth", block: "nearest" });
    campoPergunta.focus();
}

function cancelarEdicao() {
    limparFormulario();
    limparMensagem();
    renderizarLista();
}

function excluirFaq(id) {
    if (!confirm("Excluir esta pergunta do FAQ?")) return;

    // Aqui entraria a chamada para excluir no backend (fetch/AJAX)
    faqs = faqs.filter((f) => f.id !== id);
    expandidos.delete(id);

    if (faqEmEdicaoId === id) {
        cancelarEdicao(); // a pergunta que estava sendo editada deixou de existir
    } else {
        renderizarLista();
    }
}

formFaq.addEventListener("submit", (event) => {
    event.preventDefault();

    const pergunta = campoPergunta.value.trim();
    const resposta = campoResposta.value.trim();

    campoPergunta.classList.toggle("erro", pergunta === "");
    campoResposta.classList.toggle("erro", resposta === "");

    if (pergunta === "" || resposta === "") {
        mostrarMensagem("Preencha a pergunta e a resposta.", "falha");
        return; // interrompe aqui: nada é salvo
    }

    if (faqEmEdicaoId !== null) {
        const faq = faqs.find((f) => f.id === faqEmEdicaoId);
        faq.pergunta = pergunta;
        faq.resposta = resposta;

        // Aqui entraria a chamada para atualizar no backend (fetch/AJAX)
        mostrarMensagem("Pergunta atualizada ✓", "sucesso");
    } else {
        const novoId = faqs.reduce((maior, f) => Math.max(maior, f.id), 0) + 1;
        faqs.push({ id: novoId, pergunta, resposta });

        // Aqui entraria a chamada para salvar no backend (fetch/AJAX)
        mostrarMensagem("Pergunta adicionada ✓", "sucesso");
    }

    limparFormulario();
    renderizarLista();
});

btnCancelar.addEventListener("click", cancelarEdicao);

// Tira o destaque de erro assim que a pessoa volta a digitar
[campoPergunta, campoResposta].forEach((campo) => {
    campo.addEventListener("input", () => campo.classList.remove("erro"));
});

// ---------- Início ----------
renderizarLista();