if (location.protocol === "file:") {
    location.replace(new URL("../index.html", location.href).href);
}

function consultarServidor(caminho, opcoes) {
    if (location.protocol === "file:") {
        return Promise.reject(new Error("Abra o sistema pelo Apache do XAMPP."));
    }

    return fetch(caminho, opcoes)
        .then(resposta => {
            return resposta.json().then(dados => {
                if (!resposta.ok) {
                    const erro = new Error(dados.mensagem || "Não foi possível realizar esta ação.");
                    erro.status = resposta.status;
                    throw erro;
                }
                return dados;
            });
        })
        .catch(erro => {
            if (erro instanceof SyntaxError) {
                throw new Error("Este endereço não executou o PHP corretamente. Use o Apache do XAMPP e o atalho ABRIR SISTEMA da pasta do projeto.");
            }
            if (erro instanceof TypeError) {
                throw new Error("Não foi possível acessar o servidor. Inicie Apache e MySQL no XAMPP e abra o atalho ABRIR SISTEMA.");
            }
            throw erro;
        });
}
