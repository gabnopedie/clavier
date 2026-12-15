const { ErroApp } = require('../utils/ErroApp');

const TAMANHO_MAXIMO = 1500;

class BiografiaDTO {
    constructor({ texto } = {}) {
        this.texto = typeof texto === 'string' ? texto.trim() || null : null;
    }

    static validar(dados) {
        const dto = new BiografiaDTO(dados);
        if (dto.texto && dto.texto.length > TAMANHO_MAXIMO) throw new ErroApp(`escreva no máximo ${TAMANHO_MAXIMO} caracteres.`);
        return dto;
    }
}

module.exports = { BiografiaDTO };
