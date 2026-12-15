const { ErroApp } = require('../utils/ErroApp');

class ConfirmacaoDTO {
    constructor({ email, tipo, codigo } = {}) {
        this.email = typeof email === 'string' ? email.trim().toLowerCase() : '';
        this.tipo = tipo;
        this.codigo = typeof codigo === 'string' ? codigo.replace(/\s/g, '') : '';
    }

    static validar(dados) {
        const dto = new ConfirmacaoDTO(dados);
        if (!dto.email) throw new ErroApp('informe o e-mail.');
        if (!['cadastro', 'entrada'].includes(dto.tipo)) throw new ErroApp('tipo de código inválido.');
        if (!/^\d{6}$/.test(dto.codigo)) throw new ErroApp('o código tem 6 números.');
        return dto;
    }
}

module.exports = { ConfirmacaoDTO };
