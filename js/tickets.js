// Usuário logado: lido da topbar, para não repetir o nome em dois lugares
const usuarioAtual = document.getElementById("nomeTopo").textContent.trim();

// Dados de exemplo (depois, virão do backend)
const tickets = [
    {
        id: 1,
        motivo: "Aplicativo Teams não abre",
        criacao: "2026-01-01T12:43:00",
        solicitante: { nome: "Gabriel Rodrigues", setor: "Marketing" },
        status: "aberto",
        atribuidoPara: null
    },
    {
        id: 2,
        motivo: "Sem acesso à VPN",
        criacao: "2026-01-02T09:15:00",
        solicitante: { nome: "Marina Souza", setor: "Financeiro" },
        status: "aberto",
        atribuidoPara: "Fulano de tal"
    },
    {
        id: 3,
        motivo: "Impressora do 2º andar offline",
        criacao: "2026-01-02T14:30:00",
        solicitante: { nome: "Carlos Lima", setor: "RH" },
        status: "aberto",
        atribuidoPara: "Beltrano de tal"
    },
    {
        id: 4,
        motivo: "Solicitação de novo e-mail",
        criacao: "2026-01-03T10:05:00",
        solicitante: { nome: "Ana Paula", setor: "Comercial" },
        status: "resolvido",
        atribuidoPara: "Fulano de tal"
    }
];

let abaAtual = "abertos";

function formatarData(iso) {
    const data = new Date(iso);
    const dia = data.toLocaleDateString("pt-BR");
    const hora = data.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    return `${dia} ${hora}`;
}

// Decide quais tickets aparecem em cada aba
function filtrarTickets(aba) {
    if (aba === "meus") {
        return tickets.filter((t) => t.atribuidoPara === usuarioAtual && t.status !== "resolvido");
    }
    return tickets.filter((t) => t.status === "aberto");
}

function criarCelula(conteudo) {
    const celula = document.createElement("td");
    celula.textContent = conteudo;
    return celula;
}

function criarCelulaSolicitante(solicitante) {
    const celula = document.createElement("td");

    const nome = document.createElement("span");
    nome.className = "solicitante_nome";
    nome.textContent = solicitante.nome;

    const setor = document.createElement("span");
    setor.className = "solicitante_setor";
    setor.textContent = solicitante.setor;

    celula.appendChild(nome);
    celula.appendChild(setor);
    return celula;
}

function renderizarTickets() {
    const corpo = document.getElementById("corpoTickets");
    const lista = filtrarTickets(abaAtual);

    corpo.innerHTML = "";

    if (lista.length === 0) {
        const linha = document.createElement("tr");
        const celula = criarCelula("Nenhum ticket encontrado");
        celula.colSpan = 4;
        celula.className = "sem_resultado";
        linha.appendChild(celula);
        corpo.appendChild(linha);
        return;
    }

    lista.forEach((ticket) => {
        const linha = document.createElement("tr");

        linha.appendChild(criarCelula(ticket.id));
        linha.appendChild(criarCelula(ticket.motivo));
        linha.appendChild(criarCelula(formatarData(ticket.criacao)));
        linha.appendChild(criarCelulaSolicitante(ticket.solicitante));

        corpo.appendChild(linha);
    });
}

// Troca de aba
const botoesAba = document.querySelectorAll(".aba");

botoesAba.forEach((botao) => {
    botao.addEventListener("click", () => {
        abaAtual = botao.dataset.aba;

        botoesAba.forEach((b) => b.classList.toggle("ativa", b === botao));

        renderizarTickets();
    });
});

renderizarTickets();