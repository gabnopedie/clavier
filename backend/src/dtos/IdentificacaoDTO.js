const { ErroApp } = require('../utils/ErroApp');

class IdentificacaoDTO {
    constructor({ titulo, compositor } = {}) {
        this.titulo = titulo === undefined ? undefined : String(titulo ?? '').trim().slice(0, 200);
        this.compositor = typeof compositor === 'string' ? compositor.trim() || null : null;
    }

    static validar(dados) {
        const dto = new IdentificacaoDTO(dados);
        if (dto.titulo !== undefined && !dto.titulo) throw new ErroApp('o título não pode ficar vazio.');
        return dto;
    }
}

module.exports = { IdentificacaoDTO };
