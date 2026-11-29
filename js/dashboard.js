fetch("/api/dashboard")
    .then((resposta) => resposta.json())
    .then((dados) => {
        renderizarCards(dados.totais);
        renderizarResumo(dados.resumo);
        renderizarBacklog(dados.backlog);
    });

function formatarDuracao(minutos) {
    const h = Math.floor(minutos / 60);
    const m = minutos % 60;

    if (h === 0) return `${m} min`;
    return m === 0 ? `${h}h` : `${h}h ${m}min`;
}

function formatarData(iso) {
    return new Date(iso).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}
function renderizarCards(totais) {
    document.getElementById("cardTotal").textContent = totais.mes;
    document.getElementById("cardAbertos").textContent = totais.abertos;
    document.getElementById("cardAndamento").textContent = totais.andamento;
    document.getElementById("cardResolvidos").textContent = totais.resolvidos;
}

function renderizarResumo(resumo) {
    document.getElementById("resumoFinalizados").textContent = resumo.finalizados;
    document.getElementById("resumoViolados").textContent = resumo.violados;
    document.getElementById("resumoTempoResposta").textContent = formatarDuracao(resumo.tempoResposta);
    document.getElementById("resumoTempoResolucao").textContent = formatarDuracao(resumo.tempoResolucao);
}

function renderizarBacklog(chamados) {
    const corpo = document.getElementById("corpoBacklog");
    corpo.innerHTML = "";

    if (chamados.length === 0) {
        const linha = document.createElement("tr");
        const celula = document.createElement("td");
        celula.colSpan = 3;
        celula.textContent = "Nenhum chamado no backlog";
        linha.appendChild(celula);
        corpo.appendChild(linha);
        return;
    }

    chamados.forEach((chamado) => {
        const linha = document.createElement("tr");

        [chamado.id, chamado.motivo, formatarData(chamado.abertura)].forEach((valor) => {
            const celula = document.createElement("td");
            celula.textContent = valor;
            linha.appendChild(celula);
        });

        corpo.appendChild(linha);
    });
}

renderizarCards(dadosDashboard.totais);
renderizarResumo(dadosDashboard.resumo);
renderizarBacklog(dadosDashboard.backlog);