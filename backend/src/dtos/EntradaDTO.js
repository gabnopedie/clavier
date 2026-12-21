const { ErroApp } = require('../utils/ErroApp');

class EntradaDTO {
    constructor({ email, senha, reativar } = {}) {
        this.email = typeof email === 'string' ? email.trim().toLowerCase() : '';
        this.senha = typeof senha === 'string' ? senha : '';
        this.reativar = reativar === true;
    }

    static validar(dados) {
        const dto = new EntradaDTO(dados);
        if (!dto.email || !dto.senha) throw new ErroApp('preencha e-mail e senha.');
        return dto;
    }
}

module.exports = { EntradaDTO };
