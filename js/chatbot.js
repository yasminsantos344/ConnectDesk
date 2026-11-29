const formChatbot = document.getElementById("formChatbot");
const campoEmpresa = document.getElementById("empresa");
const campoNome = document.getElementById("nomeChatbot");
const mensagemStatus = document.getElementById("mensagemStatus");
const codigoScript = document.getElementById("codigoScript");

let configChatbot = {};

// ---------- Painel de script ----------

// Cada trecho é [texto, classe]. A classe define a cor (veja .tk_* no CSS)
function t(texto, classe) {
    return [texto, classe || ""];
}

function montarLinhas(empresa, nome) {
    return [
        [t("# ConnectDesk ChatBot", "tk_comentario")],
        [t("# Empresa: " + empresa, "tk_comentario")],
        [],
        [t("class", "tk_palavra"), t(" "), t("ChatBot", "tk_classe"), t(":")],
        [t("    "), t("def", "tk_palavra"), t(" "), t("__init__", "tk_funcao"), t("(self):")],
        [t("        self.empresa = "), t('"' + empresa + '"', "tk_texto")],
        [t("        self.nome = "), t('"' + nome + '"', "tk_texto")],
        [t("        self.status = "), t('"ativo"', "tk_texto")]
    ];
}

function renderizarScript(empresa, nome) {
    codigoScript.innerHTML = "";

    montarLinhas(empresa, nome).forEach((linha) => {
        linha.forEach(([texto, classe]) => {
            if (classe) {
                const span = document.createElement("span");
                span.className = classe;
                span.textContent = texto;
                codigoScript.appendChild(span);
            } else {
                codigoScript.appendChild(document.createTextNode(texto));
            }
        });
        codigoScript.appendChild(document.createTextNode("\n"));
    });
}

// ---------- Mensagens ----------

function mostrarMensagem(texto, tipo) {
    mensagemStatus.textContent = texto;
    mensagemStatus.className = "mensagem_status " + tipo;
    mensagemStatus.hidden = false;
}

// ---------- Salvar ----------

formChatbot.addEventListener("submit", (event) => {
    event.preventDefault();

    const empresa = campoEmpresa.value.trim();
    const nome = campoNome.value.trim();

    campoEmpresa.classList.toggle("erro", empresa === "");
    campoNome.classList.toggle("erro", nome === "");

    if (empresa === "" || nome === "") {
        mostrarMensagem("Preencha todos os campos.", "falha");
        return; // interrompe aqui: nada é salvo nem atualizado
    }

    configChatbot = { empresa, nome };

    // Aqui entraria a chamada para salvar no backend (fetch/AJAX)
    console.log("ChatBot salvo:", configChatbot);

    renderizarScript(empresa, nome);
    mostrarMensagem("Configurações salvas ✓", "sucesso");
});

// Tira o destaque de erro assim que o usuário volta a digitar
[campoEmpresa, campoNome].forEach((campo) => {
    campo.addEventListener("input", () => campo.classList.remove("erro"));
});

// Estado inicial: script com valores de exemplo
renderizarScript("NOME_DA_EMPRESA", "NOME_DO_CHATBOT");