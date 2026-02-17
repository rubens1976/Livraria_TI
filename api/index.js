"use strict";

const express = require('express');
const path = require('path');
const { setupDatabase } = require('../database');
const BookService = require('../services/BookService');

const app = express();

// 1. Configurações de Segurança e Performance (Samer Buna)
app.disable('x-powered-by');
app.use(express.json());
// Em ambiente serverless/Vercel, arquivos estáticos são servidos pela configuração do vercel.json,
// mas manter isso não faz mal para testes locais ou fallback.
app.use(express.static(path.join(__dirname, '../public')));

// Inicialização "Lazy" do Banco e Serviço
// Em Serverless, o container pode ser reusado. 
// Vamos guardar a promessa de inicialização para não reconectar a cada request se não precisar.
let dbPromise;

async function getService() {
    if (!dbPromise) {
        dbPromise = setupDatabase();
    }
    const db = await dbPromise;
    return new BookService(db);
}

// Middleware para garantir que service está pronto
app.use(async (req, res, next) => {
    try {
        req.bookService = await getService();
        next();
    } catch (err) {
        console.error("Falha na inicialização do serviço:", err);
        res.status(500).json({ error: 'Erro de inicialização do sistema' });
    }
});

// --- ROTAS DA API ---

// Dashboard: Estatísticas básicas em paralelo
app.get('/api/stats', async (req, res, next) => {
    try {
        const stats = await req.bookService.getDashboardStats();
        res.json(stats);
    } catch (err) { next(err); }
});

// Busca Instantânea
app.get('/api/livros/busca', async (req, res, next) => {
    try {
        const { q } = req.query;
        const resultados = await req.bookService.buscarLivros(q);
        res.json(resultados);
    } catch (err) { next(err); }
});

// Cadastro de Livros
app.post('/api/livros', async (req, res, next) => {
    try {
        const novoLivro = await req.bookService.adicionarLivro(req.body);
        res.status(201).json(novoLivro);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Inteligência de Negócio (BI)
app.get('/api/bi', async (req, res, next) => {
    try {
        const biData = await req.bookService.getBusinessIntelligence();
        res.json(biData);
    } catch (err) { next(err); }
});

// RELATÓRIO ANALÍTICO
app.get('/api/analitico', async (req, res, next) => {
    try {
        const dadosAnaliticos = await req.bookService.getAnaliseAnalitica();
        res.json(dadosAnaliticos);
    } catch (err) { next(err); }
});

// SÉRIES TEMPORAIS
app.get('/api/series-temporais', async (req, res, next) => {
    try {
        const data = await req.bookService.getDadosTemporais();
        res.json(data);
    } catch (err) { next(err); }
});

// Status do Sistema
app.get('/status', (req, res) => {
    res.json({ status: 'online', database: 'connected (serverless)' });
});

// Tratamento de Erros Global
app.use((err, req, res, next) => {
    console.error("❌ Erro no Servidor:", err.stack);
    res.status(500).json({ error: 'Erro interno no servidor' });
});

// Exporta o app para a Vercel
module.exports = app;
