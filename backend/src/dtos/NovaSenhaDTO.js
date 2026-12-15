const { ErroApp } = require('../utils/ErroApp');

class NovaSenhaDTO {
    constructor({ email, codigo, senha } = {}) {
        this.email = typeof email === 'string' ? email.trim().toLowerCase() : '';
        this.codigo = typeof codigo === 'string' ? codigo.replace(/\s/g, '') : '';
        this.senha = typeof senha === 'string' ? senha : '';
    }

    static validar(dados) {
        const dto = new NovaSenhaDTO(dados);
        if (!dto.email) throw new ErroApp('informe o e-mail.');
        if (!/^\d{6}$/.test(dto.codigo)) throw new ErroApp('o código tem 6 números.');
        if (dto.senha.length < 6) throw new ErroApp('a senha precisa ter pelo menos 6 caracteres.');
        return dto;
    }
}

module.exports = { NovaSenhaDTO };
