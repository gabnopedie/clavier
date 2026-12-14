const { ErroApp } = require('../utils/ErroApp');
const { NIVEIS } = require('./CadastroDTO');

class NivelAlunoDTO {
    constructor({ nivel } = {}) {
        this.nivel = nivel;
    }

    static validar(dados) {
        const dto = new NivelAlunoDTO(dados);
        if (!NIVEIS.includes(dto.nivel)) throw new ErroApp('nível inválido.');
        return dto;
    }
}

module.exports = { NivelAlunoDTO };
