const { ErroApp } = require('../utils/ErroApp');

class ReenvioDTO {
    constructor({ email, tipo } = {}) {
        this.email = typeof email === 'string' ? email.trim().toLowerCase() : '';
        this.tipo = tipo;
    }

    static validar(dados) {
        const dto = new ReenvioDTO(dados);
        if (!dto.email) throw new ErroApp('informe o e-mail.');
        if (!['cadastro', 'entrada'].includes(dto.tipo)) throw new ErroApp('tipo de código inválido.');
        return dto;
    }
}

module.exports = { ReenvioDTO };
