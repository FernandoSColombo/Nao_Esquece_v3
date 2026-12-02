<?php
require __DIR__ . "/sessao.php";
protegerPagina();
validarEnvio();
require __DIR__ . "/conexao.php";
require __DIR__ . "/datas.php";

$acao = $_POST["acao"] ?? "";
$id_tarefa = filter_var($_POST["id_tarefa"] ?? 0, FILTER_VALIDATE_INT);
$id_usuario = $_SESSION["usuario_id"];

try {
    if ($acao === "salvar") {
        $titulo = is_string($_POST["titulo"] ?? null) ? trim($_POST["titulo"]) : "";
        $descricao = is_string($_POST["descricao"] ?? null) ? trim($_POST["descricao"]) : "";
        $data = $_POST["data"] ?? "";
        $prioridade = $_POST["prioridade"] ?? "Normal";

        if ($titulo === "" || mb_strlen($titulo) > 150 || mb_strlen($descricao) > 2000 || !dataValida($data) || !in_array($prioridade, ["Normal", "Baixa", "Média", "Alta"], true) || $id_tarefa === false || $id_tarefa < 0) {
            responder(["mensagem" => "Confira o título, a data e a prioridade. O título aceita até 150 caracteres e a descrição até 2.000."], 422);
        }

        if ($id_tarefa > 0) {
            $stmt = $pdo->prepare("SELECT id_tarefa FROM tarefas WHERE id_tarefa = :id AND id_usuario = :u");
            $stmt->execute([":id" => $id_tarefa, ":u" => $id_usuario]);
            if (!$stmt->fetch()) {
                responder(["mensagem" => "Tarefa não encontrada para esta conta."], 404);
            }
            $stmt = $pdo->prepare("UPDATE tarefas SET titulo = :t, descricao = :d, data = :data, prioridade = :p WHERE id_tarefa = :id AND id_usuario = :u");
            $stmt->execute([":t" => $titulo, ":d" => $descricao, ":data" => $data, ":p" => $prioridade, ":id" => $id_tarefa, ":u" => $id_usuario]);
            responder(["mensagem" => "Alterações salvas.", "id_tarefa" => $id_tarefa]);
        }

        $stmt = $pdo->prepare("INSERT INTO tarefas (id_usuario, titulo, descricao, data, prioridade) VALUES (:u, :t, :d, :data, :p)");
        $stmt->execute([":u" => $id_usuario, ":t" => $titulo, ":d" => $descricao, ":data" => $data, ":p" => $prioridade]);
        responder(["mensagem" => "Tarefa salva.", "id_tarefa" => (int) $pdo->lastInsertId()], 201);
    }

    if (!in_array($acao, ["concluir", "excluir"], true) || !$id_tarefa || $id_tarefa < 1) {
        responder(["mensagem" => "Ação inválida."], 400);
    }

    if ($acao === "concluir") {
        $stmt = $pdo->prepare("UPDATE tarefas SET concluida = NOT concluida WHERE id_tarefa = :id AND id_usuario = :u");
    } else {
        $stmt = $pdo->prepare("DELETE FROM tarefas WHERE id_tarefa = :id AND id_usuario = :u");
    }
    $stmt->execute([":id" => $id_tarefa, ":u" => $id_usuario]);

    if ($stmt->rowCount() === 0) {
        responder(["mensagem" => "Tarefa não encontrada para esta conta."], 404);
    }
    responder(["mensagem" => $acao === "excluir" ? "Tarefa excluída." : "Estado da tarefa atualizado."]);
} catch (PDOException $e) {
    responder(["mensagem" => "Não foi possível salvar. Tente novamente."], 500);
}
