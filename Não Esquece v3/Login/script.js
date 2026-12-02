const params = new URLSearchParams(location.search);
const msg = document.getElementById("mensagem");

if (params.get("cadastro") === "ok") {
    msg.textContent = "Cadastro realizado! Faça login para continuar.";
    msg.classList.add("sucesso");
} else if (params.get("erro")) {
    msg.textContent = "Usuário ou senha incorretos.";
    msg.classList.add("erro");
}

history.replaceState(null, "", location.pathname);

const usuario = document.getElementById("boxuser");
const senha = document.getElementById("boxkey");
const lembrar = document.getElementById("lembrar");
const formulario = document.querySelector("form");
const entrar = document.getElementById("btnEntrar");

consultarServidor("../Php/usuario.php")
    .then(dados => {
        if (dados.usuario) {
            location.replace("../Pagina_Inicial/Hoje.html");
            return;
        }
        formulario.elements.token.value = dados.token;
        entrar.disabled = false;
    })
    .catch(erro => {
        msg.textContent = erro.message;
        msg.className = "mensagem erro";
    });

try {
    usuario.value = localStorage.getItem("naoesquece_usuario") || "";
    lembrar.checked = usuario.value !== "";
} catch (erro) {
    lembrar.checked = false;
}

formulario.addEventListener("submit", evento => {
    evento.preventDefault();
    try {
        if (lembrar.checked) {
            localStorage.setItem("naoesquece_usuario", usuario.value.trim());
        } else {
            localStorage.removeItem("naoesquece_usuario");
        }
    } catch (erro) {
        lembrar.checked = false;
    }

    entrar.disabled = true;
    entrar.textContent = "Entrando...";
    consultarServidor(formulario.action, { method: "POST", body: new FormData(formulario) })
        .then(() => {
            location.href = "../Pagina_Inicial/Hoje.html";
        })
        .catch(erro => {
            msg.textContent = erro.message;
            msg.className = "mensagem erro";
            entrar.disabled = false;
            entrar.textContent = "Entrar";
        });
});

