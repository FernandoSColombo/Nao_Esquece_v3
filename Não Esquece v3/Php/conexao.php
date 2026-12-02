<?php
$host = "127.0.0.1";
$banco = "naoesquece";
$user = "root";
$pass = "";
$porta = "3306";

try {
    $pdo = new PDO("mysql:host=$host;port=$porta;dbname=$banco;charset=utf8mb4", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_EMULATE_PREPARES, false);
} catch (PDOException $e) {
    responder(["mensagem" => "Não foi possível acessar o banco. Confira o MySQL no XAMPP e a importação do arquivo SQL."], 503);
}
