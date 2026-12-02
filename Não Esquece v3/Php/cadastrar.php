<?php
require __DIR__ . "/sessao.php";
validarEnvio();
require __DIR__ . "/conexao.php";

$usuario = is_string($_POST["usuario"] ?? null) ? trim($_POST["usuario"]) : "";
$senha = is_string($_POST["senha"] ?? null) ? $_POST["senha"] : "";

$senha_valida = strlen($senha) >= 6;

if ($usuario === "" || mb_strlen($usuario) > 50 || !$senha_valida) {
    responder(["mensagem" => "Confira o usuário e use uma senha de no mínimo 6 caracteres."], 422);
}

$hash = password_hash($senha, PASSWORD_DEFAULT);

try {
    $stmt = $pdo->prepare("INSERT INTO usuarios (usuario, senha) VALUES (:u, :s)");
    $stmt->execute([":u" => $usuario, ":s" => $hash]);
    responder(["mensagem" => "Cadastro realizado! Faça login para continuar."], 201);
} catch (PDOException $e) {
    if (($e->errorInfo[1] ?? null) === 1062) {
        responder(["mensagem" => "Este usuário já existe. Escolha outro nome."], 409);
    } else {
        responder(["mensagem" => "Não foi possível cadastrar. Tente novamente."], 500);
    }
}
exit;
