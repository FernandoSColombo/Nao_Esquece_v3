CREATE DATABASE IF NOT EXISTS naoesquece
    CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;

USE naoesquece;

CREATE TABLE IF NOT EXISTS usuarios (
    id_usuario INT NOT NULL AUTO_INCREMENT,
    usuario VARCHAR(50) NOT NULL,
    senha VARCHAR(250) NOT NULL,
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id_usuario),
    UNIQUE (usuario)
) ENGINE = InnoDB;

CREATE TABLE IF NOT EXISTS tarefas (
    id_tarefa INT NOT NULL AUTO_INCREMENT,
    id_usuario INT NOT NULL,
    titulo VARCHAR(150) NOT NULL,
    descricao VARCHAR(2000) NOT NULL DEFAULT '',
    data DATE NOT NULL,
    prioridade VARCHAR(6) NOT NULL DEFAULT 'Normal',
    concluida BOOLEAN NOT NULL DEFAULT FALSE,
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id_tarefa),
    FOREIGN KEY (id_usuario) REFERENCES usuarios (id_usuario),
    INDEX (id_usuario, data),
    CHECK (prioridade IN ('Normal', 'Baixa', 'Média', 'Alta')),
    CHECK (concluida IN (0, 1))
) ENGINE = InnoDB;
