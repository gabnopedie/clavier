const { ErroApp } = require('../utils/ErroApp');

class RecuperacaoDTO {
    constructor({ email } = {}) {
        this.email = typeof email === 'string' ? email.trim().toLowerCase() : '';
    }

    static validar(dados) {
        const dto = new RecuperacaoDTO(dados);
        if (!/^\S+@\S+\.\S+$/.test(dto.email)) throw new ErroApp('e-mail inválido.');
        return dto;
    }
}

module.exports = { RecuperacaoDTO };
