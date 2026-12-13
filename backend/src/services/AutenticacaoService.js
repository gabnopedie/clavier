const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const UsuarioRepository = require('../repositories/UsuarioRepository');
const { ErroApp } = require('../utils/ErroApp');

const NIVEIS = ['preparatorio', 'basico', 'intermediario', 'avancado'];
const SEGREDO = () => process.env.JWT_SECRET || 'clavier-desenvolvimento';

function publico(usuario) {
    return {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        perfil: usuario.perfil,
        nivel: usuario.nivel,
        codigoTurma: usuario.codigo_turma,
        professorId: usuario.professor_id,
        foto: usuario.foto ?? null,
    };
}

function gerarCodigo() {
    const letras = 'abcdefghjkmnpqrstuvwxyz23456789';
    return Array.from(crypto.randomBytes(6), (b) => letras[b % letras.length]).join('');
}

class AutenticacaoService {
    async cadastrar({ nome, email, senha, perfil, nivel, codigoTurma }) {
        nome = nome?.trim();
        email = email?.trim().toLowerCase();
        if (!nome || !email || !senha) throw new ErroApp('preencha nome, e-mail e senha.');
        if (!/^\S+@\S+\.\S+$/.test(email)) throw new ErroApp('e-mail inválido.');
        if (senha.length < 6) throw new ErroApp('a senha precisa ter pelo menos 6 caracteres.');
        if (!['professor', 'aluno'].includes(perfil)) throw new ErroApp('escolha o perfil: professor ou aluno.');
        if (perfil === 'aluno' && !NIVEIS.includes(nivel)) throw new ErroApp('escolha o seu nível atual.');
        if (await UsuarioRepository.findByEmailComSenha(email)) throw new ErroApp('este e-mail já tem cadastro.', 409);

        let professorId = null;
        if (perfil === 'aluno' && codigoTurma?.trim()) {
            const professor = await UsuarioRepository.findProfessorPorCodigo(codigoTurma.trim().toLowerCase());
            if (!professor) throw new ErroApp('código de turma não encontrado. confira com seu professor.');
            professorId = professor.id;
        }

        const usuario = await UsuarioRepository.create({
            nome,
            email,
            senhaHash: await bcrypt.hash(senha, 10),
            perfil,
            nivel: perfil === 'aluno' ? nivel : null,
            codigoTurma: perfil === 'professor' ? gerarCodigo() : null,
            professorId,
        });
        return this.sessao(usuario);
    }

    async entrar({ email, senha }) {
        const usuario = await UsuarioRepository.findByEmailComSenha(email?.trim().toLowerCase() ?? '');
        if (!usuario || !(await bcrypt.compare(senha ?? '', usuario.senha_hash))) {
            throw new ErroApp('e-mail ou senha incorretos.', 401);
        }
        return this.sessao(usuario);
    }

    sessao(usuario) {
        const token = jwt.sign({ id: usuario.id, perfil: usuario.perfil }, SEGREDO(), { expiresIn: '7d' });
        return { token, usuario: publico(usuario) };
    }

    async trocarFoto(usuario, foto) {
        if (foto !== null && !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(foto ?? '')) {
            throw new ErroApp('envie uma imagem jpg, png ou webp.');
        }
        if (foto && foto.length > 400 * 1024) throw new ErroApp('a foto ficou grande demais. tente outra imagem.');
        return publico(await UsuarioRepository.updateFoto(usuario.id, foto));
    }

    async usuarioDoToken(token) {
        try {
            const { id } = jwt.verify(token, SEGREDO());
            const usuario = await UsuarioRepository.findById(id);
            return usuario ? publico(usuario) : null;
        } catch {
            return null;
        }
    }
}

module.exports = new AutenticacaoService();
module.exports.publico = publico;
module.exports.NIVEIS = NIVEIS;
