<?php
require __DIR__ . "/sessao.php";
validarEnvio();
require __DIR__ . "/conexao.php";

$usuario = is_string($_POST["usuario"] ?? null) ? trim($_POST["usuario"]) : "";
$senha = is_string($_POST["senha"] ?? null) ? $_POST["senha"] : "";

$stmt = $pdo->prepare("SELECT id_usuario, usuario, senha FROM usuarios WHERE usuario = :u");
$stmt->execute([":u" => $usuario]);
$user = $stmt->fetch(PDO::FETCH_ASSOC);

if ($user && password_verify($senha, $user["senha"])) {
    session_regenerate_id(true);
    $_SESSION["usuario_id"] = $user["id_usuario"];
    $_SESSION["usuario"] = $user["usuario"];
    $_SESSION["token"] = bin2hex(random_bytes(32));
    responder(["mensagem" => "Acesso permitido."]);
}

responder(["mensagem" => "Usuário ou senha incorretos."], 401);
