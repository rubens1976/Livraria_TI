"use strict";

const express = require('express');
const path = require('path');
const { setupDatabase } = require('./database');
const BookService = require('./services/BookService');

const app = express();
const PORT = process.env.PORT || 3000;

// 1. Configurações de Segurança e Performance (Samer Buna)
app.disable('x-powered-by');
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

/**
 * Inicialização Assíncrona do Sistema
 * Garante que o banco e os serviços estejam prontos antes de abrir as rotas.
 */
async function startServer() {
    try {
        const db = await setupDatabase();
        const service = new BookService(db);

        // --- ROTAS DA API ---

        // Dashboard: Estatísticas básicas em paralelo
        app.get('/api/stats', async (req, res, next) => {
            try {
                const stats = await service.getDashboardStats();
                res.json(stats);
            } catch (err) { next(err); }
        });

        // Busca Instantânea
        app.get('/api/livros/busca', async (req, res, next) => {
            try {
                const { q } = req.query;
                const resultados = await service.buscarLivros(q);
                res.json(resultados);
            } catch (err) { next(err); }
        });

        // Cadastro de Livros (Gera Log de Movimentação automático no Service)
        app.post('/api/livros', async (req, res, next) => {
            try {
                const novoLivro = await service.adicionarLivro(req.body);
                res.status(201).json(novoLivro);
            } catch (err) {
                res.status(400).json({ error: err.message });
            }
        });

        // Inteligência de Negócio (BI - Narrativa Estratégica)
        app.get('/api/bi', async (req, res, next) => {
            try {
                const biData = await service.getBusinessIntelligence();
                res.json(biData);
            } catch (err) { next(err); }
        });

        // RELATÓRIO ANALÍTICO (Data Science para Negócios - Provost & Fawcett)
        app.get('/api/analitico', async (req, res, next) => {
            try {
                const dadosAnaliticos = await service.getAnaliseAnalitica();
                res.json(dadosAnaliticos);
            } catch (err) { next(err); }
        });

        // SÉRIES TEMPORAIS (Análise de Tendência - Aileen Nielsen)
        // Agora corretamente dentro do escopo do 'service'
        app.get('/api/series-temporais', async (req, res, next) => {
            try {
                const data = await service.getDadosTemporais();
                res.json(data);
            } catch (err) { next(err); }
        });

        // Status do Sistema
        app.get('/status', (req, res) => {
            res.json({ status: 'online', database: 'connected' });
        });

        // 3. Tratamento de Erros Global (Ricardo Larguesa)
        app.use((err, req, res, next) => {
            console.error("❌ Erro no Servidor:", err.stack);
            res.status(500).json({ error: 'Erro interno no servidor' });
        });

        // 4. Ativação do Servidor
        app.listen(PORT, () => {
            console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("💥 Falha crítica na inicialização:", error);
        process.exit(1);
    }
}

startServer();