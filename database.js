"use strict";

const sqlite3 = require('sqlite3');
const { open } = require('sqlite');

/**
 * Configuração do Banco de Dados
 * Implementa Normalização 3NF (Heuser) e Logs para Séries Temporais (Nielsen).
 */
async function setupDatabase() {
    const db = await open({
        filename: './estoque_ti.db', // NOTA: Na Vercel, o sistema de arquivos é Read-Only (exceto /tmp). A persistência aqui é efêmera ou somente leitura.
        driver: sqlite3.Database
    });

    // Ativa suporte a chaves estrangeiras
    await db.get('PRAGMA foreign_keys = ON');

    // 1. Tabela de Categorias
    await db.exec(`
        CREATE TABLE IF NOT EXISTS categorias (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nome TEXT NOT NULL UNIQUE
        )
    `);

    // 2. Tabela de Livros (Rigor de Heuser)
    await db.exec(`
        CREATE TABLE IF NOT EXISTS livros (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            titulo TEXT NOT NULL,
            autor TEXT NOT NULL,
            isbn TEXT NOT NULL UNIQUE,
            preco REAL NOT NULL CHECK(preco >= 0),
            quantidade INTEGER NOT NULL CHECK(quantidade >= 0),
            categoria_id INTEGER,
            FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE SET NULL
        )
    `);

    // 3. Tabela de Movimentações: Essencial para Séries Temporais (Nielsen)
    await db.exec(`
        CREATE TABLE IF NOT EXISTS movimentacoes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            livro_id INTEGER,
            quantidade_alterada INTEGER,
            tipo TEXT CHECK(tipo IN ('ENTRADA', 'SAIDA')),
            data_movimentacao DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (livro_id) REFERENCES livros(id) ON DELETE CASCADE
        )
    `);

    // 4. Índices para Performance de Busca (Samer Buna)
    await db.exec(`CREATE INDEX IF NOT EXISTS idx_livros_titulo ON livros(titulo COLLATE NOCASE)`);
    await db.exec(`CREATE INDEX IF NOT EXISTS idx_mov_data ON movimentacoes(data_movimentacao)`);

    // 5. TRIGGER: Registra entrada automática ao inserir novo livro
    // Isso garante que a Série Temporal tenha dados assim que o livro nasce
    await db.exec(`
        CREATE TRIGGER IF NOT EXISTS trg_movimentacao_inicial
        AFTER INSERT ON livros
        BEGIN
            INSERT INTO movimentacoes (livro_id, quantidade_alterada, tipo)
            VALUES (NEW.id, NEW.quantidade, 'ENTRADA');
        END;
    `);

    console.log("✅ Banco de Dados e Triggers de Séries Temporais prontos.");

    return db;
}

module.exports = { setupDatabase };