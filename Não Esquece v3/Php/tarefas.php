<?php
require __DIR__ . "/sessao.php";
protegerPagina();
require __DIR__ . "/conexao.php";
require __DIR__ . "/datas.php";

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    header("Allow: GET");
    responder(["mensagem" => "Use a consulta para carregar as tarefas."], 405);
}

$hoje = date("Y-m-d");
$visao = $_GET["visao"] ?? "hoje";
$data = dataValida($_GET["data"] ?? null) ? $_GET["data"] : $hoje;
$mes = is_string($_GET["mes"] ?? null) && dataValida($_GET["mes"] . "-01") ? $_GET["mes"] : substr($data, 0, 7);
$contagem = [];

try {
    if ($visao === "futuras") {
        $stmt = $pdo->prepare("SELECT * FROM tarefas WHERE id_usuario = :u AND data > :hoje ORDER BY data, id_tarefa");
        $stmt->execute([":u" => $_SESSION["usuario_id"], ":hoje" => $hoje]);
    } else {
        if ($visao === "calendario") {
            if (substr($data, 0, 7) !== $mes) {
                $data = $mes . "-01";
            }
            $fim_mes = date("Y-m-t", strtotime($mes . "-01"));
            $stmt = $pdo->prepare("SELECT data, COUNT(*) AS quantidade FROM tarefas WHERE id_usuario = :u AND data BETWEEN :inicio AND :fim GROUP BY data");
            $stmt->execute([":u" => $_SESSION["usuario_id"], ":inicio" => $mes . "-01", ":fim" => $fim_mes]);
            foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $dia) {
                $contagem[$dia["data"]] = (int) $dia["quantidade"];
            }
        } else {
            $data = $hoje;
        }
        $stmt = $pdo->prepare("SELECT * FROM tarefas WHERE id_usuario = :u AND data = :data ORDER BY id_tarefa");
        $stmt->execute([":u" => $_SESSION["usuario_id"], ":data" => $data]);
    }

    responder(["tarefas" => $stmt->fetchAll(PDO::FETCH_ASSOC), "contagem" => (object) $contagem, "hoje" => $hoje, "data" => $data, "mes" => $mes]);
} catch (PDOException $e) {
    responder(["mensagem" => "Não foi possível carregar as tarefas. Tente novamente."], 500);
}
