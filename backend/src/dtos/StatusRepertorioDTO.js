const { ErroApp } = require('../utils/ErroApp');

const STATUS = ['enviada', 'estudando', 'concluida'];

class StatusRepertorioDTO {
    constructor({ status } = {}) {
        this.status = status;
    }

    static validar(dados) {
        const dto = new StatusRepertorioDTO(dados);
        if (!STATUS.includes(dto.status)) throw new ErroApp('status inválido.');
        return dto;
    }
}

module.exports = { StatusRepertorioDTO };
