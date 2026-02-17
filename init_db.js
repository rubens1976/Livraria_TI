const { setupDatabase } = require('./database');

async function start() {
    console.log("🚀 Iniciando criação do arquivo de banco de dados...");
    try {
        const db = await setupDatabase();

        // Criar uma categoria inicial para garantir que o arquivo grave dados
        await db.run("INSERT OR IGNORE INTO categorias (nome) VALUES ('Tecnologia')");

        console.log("✅ Sucesso! O arquivo 'estoque_ti.db' deve estar visível agora na raiz.");
        process.exit(0);
    } catch (error) {
        console.error("❌ Erro ao criar o banco:", error);
        process.exit(1);
    }
}

start();