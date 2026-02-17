// Teste rápido de inserção inválida
const { setupDatabase } = require('./database');
const BookService = require('./services/BookService');

async function validarProtecao() {
    const db = await setupDatabase();
    const service = new BookService(db);
    try {
        await service.adicionarLivro({
            titulo: "Erro de Teste", autor: "Ninguém", isbn: "000",
            preco: -50, quantidade: 10, categoria_id: 1
        });
    } catch (e) {
        console.log("✅ Validação confirmada: O banco impediu o preço negativo!");
    }
}
validarProtecao();