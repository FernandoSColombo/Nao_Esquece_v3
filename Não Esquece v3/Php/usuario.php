<?php
require __DIR__ . "/sessao.php";

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    header("Allow: GET");
    responder(["mensagem" => "Use a consulta para verificar a sessão."], 405);
}

responder([
    "usuario" => $_SESSION["usuario"] ?? null,
    "token" => $_SESSION["token"],
    "hoje" => date("Y-m-d")
]);
