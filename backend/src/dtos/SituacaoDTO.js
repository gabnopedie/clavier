const { ErroApp } = require('../utils/ErroApp');

const SITUACOES = ['desativada', 'excluida'];

class SituacaoDTO {
    constructor({ situacao, senha } = {}) {
        this.situacao = situacao;
        this.senha = typeof senha === 'string' ? senha : '';
    }

    static validar(dados) {
        const dto = new SituacaoDTO(dados);
        if (!SITUACOES.includes(dto.situacao)) throw new ErroApp('escolha entre desativar e excluir a conta.');
        if (!dto.senha) throw new ErroApp('digite a sua senha para confirmar.');
        return dto;
    }
}

module.exports = { SituacaoDTO };
