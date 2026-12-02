<?php
function dataValida($data) {
    if (!is_string($data) || !preg_match('/^[1-9][0-9]{3}-[0-9]{2}-[0-9]{2}$/', $data)) {
        return false;
    }

    $partes = explode("-", $data);
    return checkdate((int) $partes[1], (int) $partes[2], (int) $partes[0]);
}

