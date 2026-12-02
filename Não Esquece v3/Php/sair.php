<?php
require __DIR__ . "/sessao.php";
validarEnvio();
$_SESSION = [];
setcookie(session_name(), "", ["expires" => time() - 3600, "path" => "/", "httponly" => true, "samesite" => "Lax"]);
session_destroy();
responder(["mensagem" => "Você saiu da conta."]);
