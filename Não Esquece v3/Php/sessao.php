<?php
ini_set("session.use_strict_mode", "1");
session_name("naoesquece_v3");
session_set_cookie_params(["httponly" => true, "samesite" => "Lax"]);
session_start();
date_default_timezone_set("America/Sao_Paulo");
header("Cache-Control: no-store");
header("Content-Type: application/json; charset=utf-8");

if (!isset($_SESSION["token"])) {
    $_SESSION["token"] = bin2hex(random_bytes(32));
}

function protegerPagina() {
    if (!isset($_SESSION["usuario_id"])) {
        responder(["mensagem" => "Entre na sua conta para acessar as tarefas."], 401);
    }
}

function validarEnvio() {
    if ($_SERVER["REQUEST_METHOD"] !== "POST") {
        header("Allow: POST");
        responder(["mensagem" => "Use o formulário para realizar esta ação."], 405);
    }

    if (!is_string($_POST["token"] ?? null) || !hash_equals($_SESSION["token"], $_POST["token"])) {
        responder(["mensagem" => "A página expirou. Atualize e tente novamente."], 403);
    }
}

function responder($dados, $status = 200) {
    http_response_code($status);
    echo json_encode($dados, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}
