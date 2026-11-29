CREATE DATABASE IF NOT EXISTS lembre
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE lembre;

CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS categorias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    cor VARCHAR(20) NOT NULL,
    usuarioId INT NOT NULL,
    FOREIGN KEY (usuarioId)
        REFERENCES usuarios(id)
        ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS compromissos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(150) NOT NULL,
    descricao TEXT,
    data DATE NOT NULL,
    horario TIME NOT NULL,
    categoriaId INT NOT NULL,
    usuarioId INT NOT NULL,
    FOREIGN KEY (categoriaId)
        REFERENCES categorias(id)
        ON DELETE RESTRICT,
    FOREIGN KEY (usuarioId)
        REFERENCES usuarios(id)
        ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS tarefas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(150) NOT NULL,
    prazo DATE NOT NULL,
    concluida BOOLEAN NOT NULL DEFAULT FALSE,
    prioridade ENUM('Baixa', 'Média', 'Alta')
        NOT NULL DEFAULT 'Média',
    usuarioId INT NOT NULL,
    compromissoId INT,
    FOREIGN KEY (usuarioId)
        REFERENCES usuarios(id)
        ON DELETE RESTRICT,
    FOREIGN KEY (compromissoId)
        REFERENCES compromissos(id)
        ON DELETE SET NULL
);