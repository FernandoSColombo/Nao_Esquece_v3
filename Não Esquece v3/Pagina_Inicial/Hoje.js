const tarefas = document.getElementById("tarefas");
const nova_tarefa = document.getElementById("nova_tarefa");
const modal = document.getElementById("editar");
const confirmar_exclusao = document.getElementById("confirmar_exclusao");
const formulario = document.getElementById("formulario_tarefa");
const formulario_exclusao = document.getElementById("formulario_exclusao");
const salvar = document.getElementById("salvar");
const campo_titulo = document.getElementById("titulo");
const campo_descricao = document.getElementById("descricao");
const campo_data = document.getElementById("data");
const campo_prioridade = document.getElementById("prioridade");
const id_tarefa = document.getElementById("id_tarefa");
const titulo_modal = document.getElementById("titulo_modal");
const apoio_modal = document.getElementById("apoio_modal");
const mensagem = document.getElementById("mensagem");
const erro_formulario = document.getElementById("erro_formulario");
const sair = document.getElementById("sair");
const tentar_novamente = document.getElementById("tentar_novamente");
const visao = document.body.dataset.visao;
let token = "";
let data_selecionada = "";

function mostrarMensagem(texto, erro) {
    mensagem.textContent = texto;
    mensagem.className = erro ? "mensagem erro" : "mensagem sucesso";
    mensagem.hidden = false;
}

function tratarErro(erro) {
    if (erro.status === 401) {
        location.replace("../Login/index.html");
        return;
    }
    mostrarMensagem(erro.message, true);
}

function dataPorExtenso(data) {
    const dia = new Date(data + "T12:00:00");
    const texto = dia.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function formatarData(dia) {
    return dia.getFullYear() + "-" + String(dia.getMonth() + 1).padStart(2, "0") + "-" + String(dia.getDate()).padStart(2, "0");
}

function mostrarErro(campo, texto) {
    document.getElementById("erro_" + campo.id).textContent = texto;
    campo.setAttribute("aria-invalid", "true");
}

function limparErro(campo) {
    document.getElementById("erro_" + campo.id).textContent = "";
    campo.removeAttribute("aria-invalid");
}

function atualizarModal() {
    const editando = Number(id_tarefa.value) > 0;
    titulo_modal.textContent = editando ? "Editar tarefa" : "Nova tarefa";
    apoio_modal.textContent = editando ? "Atualize os campos preenchidos e salve as alterações." : "Preencha os dados para adicionar a tarefa ao seu dia.";
    salvar.textContent = editando ? "Salvar alterações" : "Salvar tarefa";
    salvar.disabled = false;
    erro_formulario.hidden = true;
    limparErro(campo_titulo);
    limparErro(campo_data);
}

function editarTarefa(tarefa) {
    id_tarefa.value = tarefa.id_tarefa;
    campo_titulo.value = tarefa.titulo;
    campo_descricao.value = tarefa.descricao;
    campo_data.value = tarefa.data;
    campo_prioridade.value = tarefa.prioridade;
    atualizarModal();
    modal.showModal();
    campo_titulo.focus();
}

function enviarAcao(acao, id) {
    const dados = new FormData();
    dados.append("token", token);
    dados.append("acao", acao);
    dados.append("id_tarefa", id);
    return consultarServidor("../Php/salvar_tarefa.php", { method: "POST", body: dados });
}

function criarCartao(tarefa) {
    const modelo = document.getElementById("modelo_tarefa").content.cloneNode(true);
    const cartao = modelo.querySelector("article");
    const feito = modelo.querySelector(".feito");
    const titulado = modelo.querySelector(".titulado");
    const priorizado = modelo.querySelector(".priorizado");
    const descritivo = modelo.querySelector(".descritivo");
    const cores = { "Normal": "normal", "Baixa": "pequena", "Média": "media", "Alta": "alta" };
    const concluida = tarefa.concluida == 1;

    cartao.dataset.id = tarefa.id_tarefa;
    cartao.classList.toggle("concluido", concluida);
    titulado.textContent = tarefa.titulo;
    titulado.title = tarefa.titulo;
    priorizado.textContent = tarefa.prioridade;
    priorizado.classList.add(cores[tarefa.prioridade] || "normal");
    descritivo.textContent = tarefa.descricao;
    descritivo.title = tarefa.descricao;
    descritivo.hidden = tarefa.descricao === "";
    modelo.querySelector(".estado").textContent = concluida ? "Status: Concluída" : "Status: Pendente";
    feito.checked = concluida;
    feito.setAttribute("aria-label", (concluida ? "Reabrir " : "Concluir ") + tarefa.titulo);

    feito.addEventListener("change", () => {
        feito.disabled = true;
        enviarAcao("concluir", tarefa.id_tarefa)
            .then(dados => {
                mostrarMensagem(dados.mensagem, false);
                return carregarTarefas();
            })
            .catch(erro => {
                feito.checked = concluida;
                feito.disabled = false;
                tratarErro(erro);
            });
    });

    modelo.querySelector(".editar_botao").addEventListener("click", () => editarTarefa(tarefa));
    modelo.querySelector(".excluir").addEventListener("click", () => {
        document.getElementById("id_excluir").value = tarefa.id_tarefa;
        document.getElementById("nome_excluir").textContent = tarefa.titulo;
        confirmar_exclusao.showModal();
    });
    tarefas.appendChild(modelo);
}

function mostrarCalendario(dados) {
    const inicio = new Date(dados.mes + "-01T12:00:00");
    const ano = inicio.getFullYear();
    const mes = inicio.getMonth();
    const total_dias = new Date(ano, mes + 1, 0).getDate();
    const nome_mes = inicio.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
    document.getElementById("nome_mes").textContent = nome_mes.charAt(0).toUpperCase() + nome_mes.slice(1);
    document.getElementById("resumo").textContent = nome_mes.charAt(0).toUpperCase() + nome_mes.slice(1) + " · selecione uma data para ver suas tarefas";

    const anterior = new Date(ano, mes - 1, 1);
    const proximo = new Date(ano, mes + 1, 1);
    const mes_anterior = document.getElementById("mes_anterior");
    const mes_proximo = document.getElementById("mes_proximo");
    mes_anterior.hidden = anterior.getFullYear() < 1000;
    mes_proximo.hidden = proximo.getFullYear() > 9999;
    mes_anterior.href = "Calendario.html?mes=" + formatarData(anterior).slice(0, 7);
    mes_proximo.href = "Calendario.html?mes=" + formatarData(proximo).slice(0, 7);

    const dias_mes = document.getElementById("dias_mes");
    dias_mes.replaceChildren();
    for (let i = 0; i < inicio.getDay(); i++) {
        const espaco = document.createElement("span");
        espaco.className = "fora_mes";
        dias_mes.appendChild(espaco);
    }
    for (let dia = 1; dia <= total_dias; dia++) {
        const data = dados.mes + "-" + String(dia).padStart(2, "0");
        const quantidade = dados.contagem[data] || 0;
        const botao = document.createElement("a");
        botao.className = "dia";
        botao.classList.toggle("selecionado", data === dados.data);
        botao.classList.toggle("dia_hoje", data === dados.hoje);
        botao.href = "Calendario.html?mes=" + dados.mes + "&data=" + data;
        botao.setAttribute("aria-label", dataPorExtenso(data) + ", " + quantidade + " tarefas");
        if (data === dados.data) botao.setAttribute("aria-current", "date");
        const numero = document.createElement("span");
        numero.textContent = dia;
        botao.appendChild(numero);
        if (quantidade > 0) {
            const contador = document.createElement("small");
            contador.textContent = quantidade;
            const palavra = document.createElement("span");
            palavra.className = "palavra_tarefa";
            palavra.textContent = quantidade === 1 ? " tarefa" : " tarefas";
            contador.appendChild(palavra);
            botao.appendChild(contador);
        }
        dias_mes.appendChild(botao);
    }
}

function mostrarTarefas(dados) {
    data_selecionada = dados.data;
    tarefas.replaceChildren();
    let contador_feitas = 0;
    let ultima_data = "";
    dados.tarefas.forEach(tarefa => {
        if (tarefa.concluida == 1) contador_feitas++;
        if (visao === "futuras" && ultima_data !== tarefa.data) {
            const grupo = document.createElement("h2");
            grupo.className = "grupo_data";
            grupo.textContent = dataPorExtenso(tarefa.data);
            tarefas.appendChild(grupo);
            ultima_data = tarefa.data;
        }
        criarCartao(tarefa);
    });
    const quantidade = dados.tarefas.length;
    const total = quantidade + (quantidade === 1 ? " tarefa" : " tarefas");
    if (visao === "hoje") {
        document.getElementById("resumo").textContent = dataPorExtenso(dados.hoje) + " · " + total;
        document.getElementById("progresso").textContent = contador_feitas + (contador_feitas === 1 ? " concluída de " : " concluídas de ") + quantidade;
    } else if (visao === "calendario") {
        mostrarCalendario(dados);
        document.getElementById("titulo_lista").textContent = dataPorExtenso(dados.data) + " · " + total;
        document.getElementById("progresso").hidden = true;
    } else {
        document.getElementById("resumo").textContent = "Próximas tarefas organizadas por data";
    }
    if (quantidade === 0) {
        const vazio = document.createElement("div");
        vazio.className = "vazio";
        const titulo = document.createElement("h3");
        titulo.textContent = "Nenhuma tarefa para este dia";
        vazio.appendChild(titulo);
        tarefas.appendChild(vazio);
    }
    document.getElementById("campo_tarefas").setAttribute("aria-busy", "false");
    document.body.dataset.carregado = "sim";
}

function carregarTarefas() {
    const parametros = new URLSearchParams(location.search);
    parametros.set("visao", visao);
    document.body.dataset.carregado = "nao";
    document.getElementById("campo_tarefas").setAttribute("aria-busy", "true");
    return consultarServidor("../Php/tarefas.php?" + parametros.toString())
        .then(dados => {
            mostrarTarefas(dados);
            tentar_novamente.hidden = true;
        })
        .catch(erro => {
            document.getElementById("campo_tarefas").setAttribute("aria-busy", "false");
            tentar_novamente.hidden = false;
            throw erro;
        });
}

function iniciar() {
    consultarServidor("../Php/usuario.php")
        .then(dados => {
            if (!dados.usuario) {
                location.replace("../Login/index.html");
                return;
            }
            token = dados.token;
            document.querySelectorAll('input[name="token"]').forEach(campo => campo.value = token);
            sair.setAttribute("aria-label", "Sair da conta " + dados.usuario);
            sair.disabled = false;
            nova_tarefa.disabled = false;
            return carregarTarefas();
        })
        .catch(erro => {
            tratarErro(erro);
            tentar_novamente.hidden = false;
        });
}

nova_tarefa.addEventListener("click", () => {
    formulario.reset();
    formulario.elements.token.value = token;
    id_tarefa.value = "0";
    campo_data.value = data_selecionada;
    atualizarModal();
    modal.showModal();
    campo_titulo.focus();
});

document.querySelectorAll(".modal").forEach(janela => {
    janela.querySelectorAll(".cancelar, .fechar").forEach(botao => botao.addEventListener("click", () => janela.close()));
    janela.addEventListener("click", evento => {
        const limite = janela.getBoundingClientRect();
        if (evento.target === janela && (evento.clientX < limite.left || evento.clientX > limite.right || evento.clientY < limite.top || evento.clientY > limite.bottom)) janela.close();
    });
});

formulario.addEventListener("submit", evento => {
    evento.preventDefault();
    limparErro(campo_titulo);
    limparErro(campo_data);
    let valido = true;
    if (campo_data.value === "" || !campo_data.validity.valid) {
        mostrarErro(campo_data, "Escolha uma data válida.");
        campo_data.focus();
        valido = false;
    }
    if (campo_titulo.value.trim() === "") {
        mostrarErro(campo_titulo, "Informe o título da tarefa.");
        campo_titulo.focus();
        valido = false;
    }
    if (!valido) return;
    salvar.disabled = true;
    salvar.textContent = "Salvando...";
    consultarServidor(formulario.action, { method: "POST", body: new FormData(formulario) })
        .then(dados => {
            modal.close();
            mostrarMensagem(dados.mensagem, false);
            return carregarTarefas();
        })
        .catch(erro => {
            erro_formulario.textContent = erro.message;
            erro_formulario.hidden = false;
            tratarErro(erro);
        })
        .finally(() => {
            salvar.disabled = false;
            salvar.textContent = Number(id_tarefa.value) > 0 ? "Salvar alterações" : "Salvar tarefa";
        });
});

formulario_exclusao.addEventListener("submit", evento => {
    evento.preventDefault();
    const botao = formulario_exclusao.querySelector('[type="submit"]');
    botao.disabled = true;
    consultarServidor(formulario_exclusao.action, { method: "POST", body: new FormData(formulario_exclusao) })
        .then(dados => {
            confirmar_exclusao.close();
            mostrarMensagem(dados.mensagem, false);
            return carregarTarefas();
        })
        .catch(erro => {
            confirmar_exclusao.close();
            tratarErro(erro);
        })
        .finally(() => botao.disabled = false);
});

[campo_titulo, campo_data].forEach(campo => campo.addEventListener("input", () => limparErro(campo)));
tentar_novamente.addEventListener("click", iniciar);
sair.addEventListener("click", () => {
    sair.disabled = true;
    const dados = new FormData();
    dados.append("token", token);
    consultarServidor("../Php/sair.php", { method: "POST", body: dados })
        .then(() => location.replace("../Login/index.html"))
        .catch(erro => {
            sair.disabled = false;
            tratarErro(erro);
        });
});

window.addEventListener("pageshow", evento => {
    if (evento.persisted) iniciar();
});
iniciar();
