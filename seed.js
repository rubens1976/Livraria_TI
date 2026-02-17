"use strict";

const { setupDatabase } = require('./database');

// 1. Definição de Categorias (Alinhado com a Normalização de Heuser)
const categories = [
    'Python', 'IA', 'Web Dev', 'DevOps', 'Banco de Dados'
];

// 2. Massa de Dados Estratégica (Foco em Storytelling e Performance)
const books = [
    // --- CATEGORIA: PYTHON ---
    { titulo: 'Python Fluente', autor: 'Luciano Ramalho', isbn: '978-8575224625', preco: 120.00, quantidade: 10, categoria: 'Python' },
    { titulo: 'Pense em Python', autor: 'Allen B. Downey', isbn: '978-8575225080', preco: 85.00, quantidade: 15, categoria: 'Python' },
    { titulo: 'Introdução à Programação com Python', autor: 'Nilo Ney Coutinho Menezes', isbn: '978-8575226995', preco: 60.00, quantidade: 20, categoria: 'Python' },
    { titulo: 'Python Cookbook', autor: 'David Beazley', isbn: '978-1449340377', preco: 150.00, quantidade: 3, categoria: 'Python' }, // Alerta de Stock
    { titulo: 'Automatize Tarefas Maçantes com Python', autor: 'Al Sweigart', isbn: '978-8575226063', preco: 90.00, quantidade: 12, categoria: 'Python' },
    { titulo: 'Data Science do Zero', autor: 'Joel Grus', isbn: '978-8576089988', preco: 80.00, quantidade: 8, categoria: 'Python' },
    { titulo: 'TDD com Python', autor: 'Harry J.W. Percival', isbn: '978-8575224489', preco: 95.00, quantidade: 4, categoria: 'Python' },

    // --- CATEGORIA: IA (Storytelling: Alto Valor, Baixo Stock) ---
    { titulo: 'IA: Uma Abordagem Moderna', autor: 'Stuart Russell', isbn: '978-8535237016', preco: 350.00, quantidade: 5, categoria: 'IA' },
    { titulo: 'Deep Learning', autor: 'Ian Goodfellow', isbn: '978-0262035613', preco: 280.00, quantidade: 8, categoria: 'IA' },
    { titulo: 'Machine Learning: Guia Rápido', autor: 'Matt Harrison', isbn: '978-8575228173', preco: 55.00, quantidade: 25, categoria: 'IA' },
    { titulo: 'Python Machine Learning', autor: 'Sebastian Raschka', isbn: '978-1789955750', preco: 180.00, quantidade: 2, categoria: 'IA' }, // Alerta Neon
    { titulo: 'Hands-On Machine Learning', autor: 'Aurélien Géron', isbn: '978-1492032649', preco: 200.00, quantidade: 14, categoria: 'IA' },

    // --- CATEGORIA: WEB DEV ---
    { titulo: 'Clean Code', autor: 'Robert C. Martin', isbn: '978-0132350884', preco: 180.00, quantidade: 30, categoria: 'Web Dev' },
    { titulo: 'JavaScript: The Good Parts', autor: 'Douglas Crockford', isbn: '978-0596517748', preco: 70.00, quantidade: 20, categoria: 'Web Dev' },
    { titulo: 'You Don\'t Know JS', autor: 'Kyle Simpson', isbn: '978-1491904244', preco: 60.00, quantidade: 4, categoria: 'Web Dev' }, // Alerta Neon
    { titulo: 'Node.js Design Patterns', autor: 'Mario Casciaro', isbn: '978-1785885587', preco: 140.00, quantidade: 12, categoria: 'Web Dev' },
    { titulo: 'Web Design com HTML e CSS', autor: 'Jon Duckett', isbn: '978-8576089339', preco: 160.00, quantidade: 18, categoria: 'Web Dev' },

    // --- CATEGORIA: DEVOPS ---
    { titulo: 'The DevOps Handbook', autor: 'Gene Kim', isbn: '978-1942788003', preco: 150.00, quantidade: 15, categoria: 'DevOps' },
    { titulo: 'Site Reliability Engineering', autor: 'Niall Richard Murphy', isbn: '978-1491929124', preco: 200.00, quantidade: 10, categoria: 'DevOps' },
    { titulo: 'Docker Deep Dive', autor: 'Nigel Poulton', isbn: '978-1521822807', preco: 110.00, quantidade: 3, categoria: 'DevOps' }, // Alerta Neon
    { titulo: 'Kubernetes: Up and Running', autor: 'Kelsey Hightower', isbn: '978-1491935675', preco: 160.00, quantidade: 9, categoria: 'DevOps' },

    // --- CATEGORIA: BANCO DE DADOS (Rigor de Heuser) ---
    { titulo: 'Database System Concepts', autor: 'Abraham Silberschatz', isbn: '978-0078022159', preco: 400.00, quantidade: 5, categoria: 'Banco de Dados' },
    { titulo: 'SQL Performance Explained', autor: 'Markus Winand', isbn: '978-3950307825', preco: 120.00, quantidade: 10, categoria: 'Banco de Dados' },
    { titulo: 'Designing Data-Intensive Applications', autor: 'Martin Kleppmann', isbn: '978-1449373320', preco: 220.00, quantidade: 20, categoria: 'Banco de Dados' },
    { titulo: 'Redis in Action', autor: 'Josiah L. Carlson', isbn: '978-1617290855', preco: 95.00, quantidade: 4, categoria: 'Banco de Dados' } // Alerta Neon
];

async function seed() {
    console.log("🌱 Iniciando Database Seeding Profissional...");
    const db = await setupDatabase();

    try {
        // 1. Inserção de Categorias com Mapeamento de IDs
        console.log("📚 Sincronizando Categorias...");
        const categoryMap = new Map();

        for (const nome of categories) {
            await db.run("INSERT OR IGNORE INTO categorias (nome) VALUES (?)", [nome]);
            const res = await db.get("SELECT id FROM categorias WHERE nome = ?", [nome]);
            categoryMap.set(nome, res.id);
        }

        // 2. Inserção Massiva de Livros (Efficient Node.js - Promise.all)
        console.log(`📖 Inserindo ${books.length} títulos técnicos...`);

        const insertPromises = books.map(book => {
            const catId = categoryMap.get(book.categoria);
            return db.run(
                `INSERT OR IGNORE INTO livros (titulo, autor, isbn, preco, quantidade, categoria_id) 
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [book.titulo, book.autor, book.isbn, book.preco, book.quantidade, catId]
            );
        });

        await Promise.all(insertPromises);

        // 3. Verificação Final (Business Intelligence)
        const stats = await db.get(`
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN quantidade < 5 THEN 1 ELSE 0 END) as alertas
            FROM livros
        `);

        console.log("---");
        console.log(`✅ Seed Finalizado!`);
        console.log(`📊 Títulos no Sistema: ${stats.total}`);
        console.log(`⚠️ Livros em Nível Crítico: ${stats.alertas}`);
        console.log("---");

        process.exit(0);
    } catch (err) {
        console.error("❌ Erro Crítico no Seeding:", err);
        process.exit(1);
    }
}

seed();