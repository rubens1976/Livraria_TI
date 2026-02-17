"use strict";

/**
 * Camada de Serviço: BookService
 * Integra Inteligência de Negócio (BI), Séries Temporais e Pensamento Analítico.
 * Inspirado em: Foster Provost (Data Science) e Aileen Nielsen (Séries Temporais).
 */
class BookService {
    /**
     * @param {Object} db - Instância do banco SQLite.
     */
    constructor(db) {
        this.db = db;
    }

    /**
     * Retorna estatísticas básicas para os cards do Dashboard.
     */
    async getDashboardStats() {
        try {
            const [financeiro, totalLivros, alertasEstoque] = await Promise.all([
                this.db.get('SELECT SUM(preco * quantidade) as total FROM livros'),
                this.db.get('SELECT COUNT(*) as total FROM livros'),
                this.db.all('SELECT id, titulo, quantidade FROM livros WHERE quantidade < 5')
            ]);

            return {
                valorTotal: financeiro?.total || 0,
                totalTitulos: totalLivros?.total || 0,
                alertas: alertasEstoque || []
            };
        } catch (error) {
            console.error("❌ Erro em getDashboardStats:", error);
            throw new Error(`Falha ao carregar métricas: ${error.message}`);
        }
    }

    /**
     * Engine de Inteligência de Negócio (BI) para a Narrativa do Dashboard.
     */
    async getBusinessIntelligence() {
        try {
            const [capitais, ruturas] = await Promise.all([
                this.db.get(`
                    SELECT c.nome, SUM(l.preco * l.quantidade) as total 
                    FROM livros l JOIN categorias c ON l.categoria_id = c.id 
                    GROUP BY c.id ORDER BY total DESC LIMIT 1`),
                this.db.get(`
                    SELECT c.nome, COUNT(*) as qtd_alertas 
                    FROM livros l JOIN categorias c ON l.categoria_id = c.id 
                    WHERE l.quantidade < 5 GROUP BY c.id ORDER BY qtd_alertas DESC LIMIT 1`)
            ]);

            let insight = "Análise concluída: Seu estoque está equilibrado.";
            if (capitais && ruturas) {
                insight = `Sua maior exposição financeira está em **${capitais.nome}** (R$ ${capitais.total.toFixed(2)}). 
                           Contudo, a categoria **${ruturas.nome}** exige atenção imediata com ${ruturas.qtd_alertas} títulos em nível crítico.`;
            }

            return { insight, categoriaLider: capitais?.nome, risco: ruturas?.nome };
        } catch (error) {
            throw new Error("Falha na análise de BI: " + error.message);
        }
    }

    /**
     * Relatório Analítico de Rentabilidade (Provost & Fawcett).
     * Foco: Exposição de capital por nicho.
     */
    async getAnaliseAnalitica() {
        try {
            const analise = await this.db.all(`
                SELECT 
                    c.nome as categoria,
                    COUNT(l.id) as total_titulos,
                    SUM(l.quantidade) as volume_estoque,
                    SUM(l.preco * l.quantidade) as valor_imobilizado,
                    AVG(l.preco) as ticket_medio
                FROM livros l
                JOIN categorias c ON l.categoria_id = c.id
                GROUP BY c.id
            `);

            return analise.map(row => ({
                ...row,
                riscoExposicao: row.valor_imobilizado > 5000 ? 'ALTO' : 'NORMAL',
                sugestaoEstrategica: row.volume_estoque > 50 ? 'Promover Liquidação' : 'Manter Reposição'
            }));
        } catch (error) {
            throw new Error("Erro na extração analítica: " + error.message);
        }
    }

    /**
     * Extrai dados para Série Temporal (Aileen Nielsen).
     * Analisa o saldo diário de entradas/saídas para gráficos de linha.
     */
    async getDadosTemporais() {
        try {
            return await this.db.all(`
                SELECT 
                    strftime('%Y-%m-%d', data_movimentacao) as data,
                    SUM(CASE WHEN tipo = 'ENTRADA' THEN quantidade_alterada ELSE -quantidade_alterada END) as saldo_diario
                FROM movimentacoes
                GROUP BY data
                ORDER BY data ASC
            `);
        } catch (error) {
            throw new Error("Erro ao minerar série temporal: " + error.message);
        }
    }

    /**
     * Busca por Título ou ISBN.
     */
    async buscarLivros(termo) {
        if (!termo) return [];
        try {
            const sql = `
                SELECT l.*, c.nome as categoria_nome 
                FROM livros l
                LEFT JOIN categorias c ON l.categoria_id = c.id
                WHERE l.titulo LIKE ? OR l.isbn LIKE ?
            `;
            const param = `%${termo}%`;
            return await this.db.all(sql, [param, param]);
        } catch (error) {
            throw new Error("Erro ao realizar busca.");
        }
    }

    /**
     * Adiciona um livro e registra a movimentação inicial para a série temporal.
     */
    async adicionarLivro(livro) {
        const { titulo, autor, isbn, preco, quantidade, categoria_id } = livro;
        try {
            const result = await this.db.run(
                `INSERT INTO livros (titulo, autor, isbn, preco, quantidade, categoria_id) 
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [titulo, autor, isbn, preco, quantidade, categoria_id]
            );

            const novoId = result.lastID;

            // Alimenta a tabela de séries temporais de Nielsen
            // A trigger 'trg_movimentacao_inicial' no banco já registra isso automaticamente.
            // Remover duplicação de lógica.

            return { id: novoId, ...livro };
        } catch (error) {
            if (error.code === 'SQLITE_CONSTRAINT') {
                if (error.message.includes('preco')) throw new Error("O preço não pode ser negativo.");
                if (error.message.includes('isbn')) throw new Error("Este ISBN já está cadastrado.");
            }
            throw new Error(`Erro na persistência: ${error.message}`);
        }
    }
}

module.exports = BookService;