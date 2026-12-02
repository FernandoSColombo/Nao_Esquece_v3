const params = new URLSearchParams(location.search);
const msg = document.getElementById("mensagem");

if (params.get("erro") === "existe") {
    msg.textContent = "Este usuário já existe. Escolha outro nome.";
} else if (params.get("erro") === "dados") {
    msg.textContent = "Confira o usuário e use uma senha de no mínimo 6 caracteres.";
} else if (params.get("erro")) {
    msg.textContent = "Não foi possível cadastrar. Tente novamente.";
}

if (msg.textContent !== "") {
    msg.classList.add("erro");
}

history.replaceState(null, "", location.pathname);

const formulario = document.querySelector("form");
const cadastrar = document.getElementById("btnEntrar");

consultarServidor("../Php/usuario.php")
    .then(dados => {
        formulario.elements.token.value = dados.token;
        cadastrar.disabled = false;
    })
    .catch(erro => {
        msg.textContent = erro.message;
        msg.className = "mensagem erro";
    });

formulario.addEventListener("submit", evento => {
    evento.preventDefault();
    cadastrar.disabled = true;
    cadastrar.textContent = "Cadastrando...";

    consultarServidor(formulario.action, { method: "POST", body: new FormData(formulario) })
        .then(() => {
            location.href = "../Login/index.html?cadastro=ok";
        })
        .catch(erro => {
            msg.textContent = erro.message;
            msg.className = "mensagem erro";
            cadastrar.disabled = false;
            cadastrar.textContent = "Registre-se";
        });
});
