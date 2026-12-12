// banco em memória: simula o banco de dados enquanto a padronização
// das partituras (pasta padronizacao/) não gera os dados reais.
// os níveis abaixo são provisórios, só para desenvolver a interface.
const db = {
    partituras: [
        { id: 1, titulo: 'minueto em sol maior', catalogo: 'bwv anh. 114', colecao: 'caderno de anna magdalena bach', tonalidade: 'sol maior', nivel: 'iniciante' },
        { id: 2, titulo: 'musette em ré maior', catalogo: 'bwv anh. 126', colecao: 'caderno de anna magdalena bach', tonalidade: 'ré maior', nivel: 'iniciante' },
        { id: 3, titulo: 'pequeno prelúdio em dó maior', catalogo: 'bwv 939', colecao: 'pequenos prelúdios', tonalidade: 'dó maior', nivel: 'iniciante' },
        { id: 4, titulo: 'pequeno prelúdio em ré menor', catalogo: 'bwv 926', colecao: 'pequenos prelúdios', tonalidade: 'ré menor', nivel: 'iniciante' },
        { id: 5, titulo: 'invenção nº 1', catalogo: 'bwv 772', colecao: 'invenções a duas vozes', tonalidade: 'dó maior', nivel: 'intermediario' },
        { id: 6, titulo: 'invenção nº 8', catalogo: 'bwv 779', colecao: 'invenções a duas vozes', tonalidade: 'fá maior', nivel: 'intermediario' },
        { id: 7, titulo: 'invenção nº 13', catalogo: 'bwv 784', colecao: 'invenções a duas vozes', tonalidade: 'lá menor', nivel: 'intermediario' },
        { id: 8, titulo: 'prelúdio em dó maior', catalogo: 'bwv 846', colecao: 'o cravo bem temperado, livro i', tonalidade: 'dó maior', nivel: 'intermediario' },
        { id: 9, titulo: 'ária das variações goldberg', catalogo: 'bwv 988', colecao: 'clavier-übung iv', tonalidade: 'sol maior', nivel: 'intermediario' },
        { id: 10, titulo: 'sinfonia nº 11', catalogo: 'bwv 797', colecao: 'sinfonias a três vozes', tonalidade: 'sol menor', nivel: 'avancado' },
        { id: 11, titulo: 'prelúdio e fuga em dó menor', catalogo: 'bwv 847', colecao: 'o cravo bem temperado, livro i', tonalidade: 'dó menor', nivel: 'avancado' },
        { id: 12, titulo: 'concerto italiano', catalogo: 'bwv 971', colecao: 'clavier-übung ii', tonalidade: 'fá maior', nivel: 'avancado' },
    ],
};

module.exports = db;
