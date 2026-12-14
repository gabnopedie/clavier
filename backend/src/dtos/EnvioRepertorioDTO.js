const { ErroApp } = require('../utils/ErroApp');

class EnvioRepertorioDTO {
    constructor({ alunoId, analiseId, mensagem } = {}) {
        this.alunoId = Number(alunoId);
        this.analiseId = Number(analiseId);
        this.mensagem = typeof mensagem === 'string' ? mensagem.trim().slice(0, 500) || null : null;
    }

    static validar(dados) {
        const dto = new EnvioRepertorioDTO(dados);
        if (!Number.isInteger(dto.alunoId) || dto.alunoId <= 0) throw new ErroApp('escolha um aluno.');
        if (!Number.isInteger(dto.analiseId) || dto.analiseId <= 0) throw new ErroApp('escolha uma partitura.');
        return dto;
    }
}

module.exports = { EnvioRepertorioDTO };
