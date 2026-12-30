const { ErroApp } = require('../utils/ErroApp');

const PERFIS = ['professor', 'aluno'];
const NIVEIS = ['preparatorio', 'basico', 'intermediario', 'avancado'];

class CadastroDTO {
    constructor({ nome, email, senha, perfil, nivel, codigoTurma } = {}) {
        this.nome = typeof nome === 'string' ? nome.trim() : '';
        this.email = typeof email === 'string' ? email.trim().toLowerCase() : '';
        this.senha = typeof senha === 'string' ? senha : '';
        this.perfil = perfil;
        this.nivel = perfil === 'aluno' ? nivel : null;
        this.codigoTurma = perfil === 'aluno' && typeof codigoTurma === 'string' ? codigoTurma.trim().toLowerCase() || null : null;
    }

    static validar(dados) {
        const dto = new CadastroDTO(dados);
        if (!dto.nome || !dto.email || !dto.senha) throw new ErroApp('preencha nome, e-mail e senha.');
        if (dto.nome.length > 120 || dto.email.length > 160) throw new ErroApp('nome ou e-mail grande demais.');
        if (!/^\S+@\S+\.\S+$/.test(dto.email)) throw new ErroApp('e-mail inválido.');
        if (dto.senha.length < 8) throw new ErroApp('a senha precisa ter pelo menos 8 caracteres.');
        if (!PERFIS.includes(dto.perfil)) throw new ErroApp('escolha o perfil: professor ou aluno.');
        if (dto.perfil === 'aluno' && !NIVEIS.includes(dto.nivel)) throw new ErroApp('escolha o seu nível atual.');
        return dto;
    }
}

module.exports = { CadastroDTO, NIVEIS };
