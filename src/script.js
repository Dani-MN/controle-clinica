let pacientes = JSON.parse(localStorage.getItem("pacientes")) || [];

function salvar() {
    localStorage.setItem("pacientes", JSON.stringify(pacientes));
}

function adicionarPaciente() {
    let nome = document.getElementById("nomePaciente").value;
    if (!nome) return;

    pacientes.push({
        nome,
        aberto: true,
        atendimentos: []
    });

    document.getElementById("nomePaciente").value = "";
    salvar();
    render();
}

function togglePaciente(index) {
    pacientes[index].aberto = !pacientes[index].aberto;
    salvar();
    render();
}

function adicionarAtendimento(index) {
    pacientes[index].atendimentos.push({
        data: new Date().toLocaleDateString(),
        nomePaciente: "",
        procedimento: "",
        valido: null,
        pago: null,
        observacao: ""
    });

    salvar();
    render();
}

function toggleProcedimento(pIndex, aIndex, tipo) {
    pacientes[pIndex].atendimentos[aIndex].procedimento = tipo;
    salvar();
    render();
}

function setValido(pIndex, aIndex, valor) {
    pacientes[pIndex].atendimentos[aIndex].valido = valor;
    salvar();
    render();
}

function setPago(pIndex, aIndex, valor) {
    pacientes[pIndex].atendimentos[aIndex].pago = valor;
    salvar();
    render();
}

function setCampo(pIndex, aIndex, campo, valor) {
    pacientes[pIndex].atendimentos[aIndex][campo] = valor;
    salvar();
}

function contar(paciente) {
    let validos = paciente.atendimentos.filter(a => a.valido === true).length;
    let invalidos = paciente.atendimentos.filter(a => a.valido === false).length;
    return { validos, invalidos };
}

/* METAS */
function calcularMetas(paciente) {
    let restauracoes = 0;
    let raspagens = 0;
    let validos = 0;
    let invalidos = 0;

    paciente.atendimentos.forEach(a => {
        if (a.procedimento === "Restauração" && a.valido === true) restauracoes++;
        if (a.procedimento === "Tartarectomia" && a.valido === true) raspagens++;
        if (a.valido === true) validos++;
        if (a.valido === false) invalidos++;
    });

    return { restauracoes, raspagens, validos, invalidos };
}

/* DASHBOARD */
function atualizarDashboard() {
    let totalDuplas = pacientes.length;

    let totalAtendimentos = 0;
    pacientes.forEach(p => {
        totalAtendimentos += p.atendimentos.length;
    });

    document.getElementById("totalDuplas").innerText = totalDuplas;
    document.getElementById("totalAtendimentos").innerText = totalAtendimentos;

    if (totalDuplas >= 8) {
        document.getElementById("formAdd").style.display = "none";
        document.getElementById("dashboard").style.display = "flex";
    } else {
        document.getElementById("formAdd").style.display = "block";
        document.getElementById("dashboard").style.display = "none";
    }
}

function render() {
    let container = document.getElementById("listaPacientes");
    container.innerHTML = "";

    pacientes.forEach((p, pIndex) => {
        let { validos, invalidos } = contar(p);
        let metas = calcularMetas(p);

        let card = document.createElement("div");
        card.className = "card";

        card.innerHTML = `
            <button class="toggle-btn" onclick="togglePaciente(${pIndex})">
    <i class="${p.aberto ? 'fi fi-br-angle-up' : 'fi fi-br-angle-down'}"></i>
</button>

            <h3>${p.nome}</h3>

            <div class="${p.aberto ? '' : 'hidden'}">

                <div>✅ Válidos: ${validos} | ❌ Inválidos: ${invalidos}</div>

                <div class="metas">
                    <strong>📊 Metas</strong><br>
                    🦷 Restauração: ${metas.restauracoes}/5 
                    <span class="${metas.restauracoes >= 5 ? 'ok' : 'fail'}">✔</span><br>

                    🪥 Raspagem: ${metas.raspagens} 
                    <span class="${(metas.raspagens >= 1 && metas.raspagens <= 3) ? 'ok' : 'fail'}">✔</span><br>

                    ✅ Válidos: ${metas.validos}/18 
                    <span class="${metas.validos >= 18 ? 'ok' : 'fail'}">✔</span><br>

                    ❌ Inválidos: ${metas.invalidos}/2 
                    <span class="${metas.invalidos <= 2 ? 'ok' : 'fail'}">✔</span>
                </div>

                <button class="add-btn" onclick="adicionarAtendimento(${pIndex})">
                    + Nova Data
                </button>

                ${p.atendimentos.map((a, aIndex) => `
                    <div class="data-item">

                        <strong>Data:</strong> ${a.data}

                        <input type="text" placeholder="Nome do paciente"
                        value="${a.nomePaciente}"
                        oninput="setCampo(${pIndex},${aIndex},'nomePaciente',this.value)">

                        <div>
                            <button class="procedimento-btn ${a.procedimento === 'Restauração' ? 'ativo' : ''}" 
                            onclick="toggleProcedimento(${pIndex},${aIndex},'Restauração')">Restauração</button>

                            <button class="procedimento-btn ${a.procedimento === 'Tartarectomia' ? 'ativo' : ''}" 
                            onclick="toggleProcedimento(${pIndex},${aIndex},'Tartarectomia')">Tartarectomia</button>

                            <button class="procedimento-btn ${a.procedimento === 'Sem procedimento' ? 'ativo' : ''}" 
                            onclick="toggleProcedimento(${pIndex},${aIndex},'Sem procedimento')">Sem procedimento</button>
                        </div>

                        <div>
                            <button class="${a.valido === true ? 'valido' : ''}" onclick="setValido(${pIndex},${aIndex},true)">Válido</button>
                            <button class="${a.valido === false ? 'invalido' : ''}" onclick="setValido(${pIndex},${aIndex},false)">Inválido</button>
                        </div>

                        <div class="titulo-campo">Pago</div>
                        <div>
                            <button class="${a.pago === true ? 'sim' : ''}" onclick="setPago(${pIndex},${aIndex},true)">Sim</button>
                            <button class="${a.pago === false ? 'nao' : ''}" onclick="setPago(${pIndex},${aIndex},false)">Não</button>
                        </div>

                        <div class="titulo-campo">Observação</div>
                        <textarea placeholder="Digite a observação..."
                        oninput="setCampo(${pIndex},${aIndex},'observacao',this.value)">
                        ${a.observacao}
                        </textarea>

                    </div>
                `).join("")}

            </div>
        `;

        container.appendChild(card);
    });

    atualizarDashboard();
}

render();