const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const UsuarioRepository = require('../repositories/UsuarioRepository');
const CodigoRepository = require('../repositories/CodigoRepository');
const EmailService = require('./EmailService');
const { dataDeExclusao } = require('./ContaService');
const { verificacaoLigada } = require('./EmailService');
const { ErroApp } = require('../utils/ErroApp');
const { criarLimite } = require('../utils/limite');

const UM_DIA = 24 * 60 * 60 * 1000;
const CODIGO_VENCIDO = 'este código expirou. peça um novo.';
const podeReceberCodigo = criarLimite(20, UM_DIA);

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

function resumir(codigo) {
    return crypto.createHash('sha256').update(codigo).digest('hex');
}

function marcaDaSenha(usuario) {
    return resumir(usuario.senha_hash).slice(0, 16);
}

function gerarCodigo() {
    const letras = 'abcdefghjkmnpqrstuvwxyz23456789';
    return Array.from(crypto.randomBytes(6), (b) => letras[b % letras.length]).join('');
}

class AutenticacaoService {
    async cadastrar({ nome, email, senha, perfil, nivel, codigoTurma }) {
        if (await UsuarioRepository.findByEmailComSenha(email)) throw new ErroApp('este e-mail já tem cadastro.', 409);

        let professorId = null;
        if (codigoTurma) {
            const professor = await UsuarioRepository.findProfessorPorCodigo(codigoTurma);
            if (!professor) throw new ErroApp('código de turma não encontrado. confira com seu professor.');
            professorId = professor.id;
        }

        const { id } = await UsuarioRepository.create({
            nome,
            email,
            senhaHash: await bcrypt.hash(senha, 10),
            perfil,
            nivel,
            codigoTurma: perfil === 'professor' ? gerarCodigo() : null,
            professorId,
            emailVerificado: !verificacaoLigada(),
        });
        const usuario = await UsuarioRepository.findByIdComSenha(id);

        if (!verificacaoLigada()) return this.sessao(usuario);
        await this.mandarCodigo(usuario, 'cadastro');
        return { pendente: 'cadastro', email: usuario.email };
    }

    async entrar({ email, senha, reativar }) {
        const usuario = await UsuarioRepository.findByEmailComSenha(email);
        if (!usuario || !(await bcrypt.compare(senha, usuario.senha_hash))) {
            throw new ErroApp('e-mail ou senha incorretos.', 401);
        }

        if (usuario.situacao !== 'ativa') {
            if (!reativar) return { situacao: usuario.situacao, apagadaEm: dataDeExclusao(usuario) };
            await UsuarioRepository.updateSituacao(usuario.id, 'ativa');
        }

        const pedirCodigo = (tipo) =>
            this.mandarCodigo(usuario, tipo).catch((erro) => {
                if (erro.status !== 429) throw erro;
            });

        if (!usuario.email_verificado) {
            await pedirCodigo('cadastro');
            return { pendente: 'cadastro', email: usuario.email };
        }
        if (usuario.perfil === 'professor' && verificacaoLigada()) {
            await pedirCodigo('entrada');
            return { pendente: 'entrada', email: usuario.email };
        }
        return this.sessao(usuario);
    }

    async mandarCodigo(usuario, tipo) {
        const anterior = await CodigoRepository.findAtual(usuario.id, tipo);
        if (anterior && Date.now() - new Date(anterior.criado_em).getTime() < 60 * 1000) {
            throw new ErroApp('acabei de enviar um código. espere um minuto para pedir outro.', 429);
        }
        if (!podeReceberCodigo(`${usuario.id} ${tipo}`)) throw new ErroApp('você pediu códigos demais hoje. tente de novo amanhã.', 429);
        const codigo = String(crypto.randomInt(0, 1000000)).padStart(6, '0');
        await CodigoRepository.create(usuario.id, tipo, resumir(codigo));
        await EmailService.enviarCodigo(usuario, codigo, tipo);
    }

    async conferirCodigo(usuario, tipo, codigo) {
        const salvo = await CodigoRepository.findAtual(usuario.id, tipo);
        if (!salvo || new Date(salvo.expira_em) < new Date()) throw new ErroApp(CODIGO_VENCIDO);
        if (!(await CodigoRepository.usarTentativa(salvo.id))) throw new ErroApp('muitas tentativas erradas. peça um código novo.', 429);
        if (salvo.codigo_hash !== resumir(codigo)) throw new ErroApp('código incorreto.');
        if (!(await CodigoRepository.apagar(salvo.id))) throw new ErroApp(CODIGO_VENCIDO);
    }

    async confirmar({ email, tipo, codigo }) {
        const usuario = await UsuarioRepository.findByEmailComSenha(email);
        if (!usuario) throw new ErroApp(CODIGO_VENCIDO);
        await this.conferirCodigo(usuario, tipo, codigo);
        if (tipo === 'cadastro') await UsuarioRepository.confirmarEmail(usuario.id);
        return this.sessao(usuario);
    }

    async reenviar({ email, tipo }) {
        const usuario = await UsuarioRepository.findByEmailComSenha(email);
        const anterior = usuario && (await CodigoRepository.findAtual(usuario.id, tipo));
        if (!anterior) throw new ErroApp('entre de novo com e-mail e senha para receber um código.');
        await this.mandarCodigo(usuario, tipo);
        return { enviado: true };
    }

    async esqueciSenha({ email }) {
        if (!verificacaoLigada()) throw new ErroApp('a recuperação por e-mail ainda não está ativa. fale com o suporte do clavier.', 503);
        const usuario = await UsuarioRepository.findByEmailComSenha(email);
        if (usuario) {
            await this.mandarCodigo(usuario, 'senha').catch((erro) => {
                if (erro.status !== 429) throw erro;
            });
        }
        return { enviado: true };
    }

    async trocarSenha({ email, codigo, senha }) {
        const usuario = await UsuarioRepository.findByEmailComSenha(email);
        if (!usuario) throw new ErroApp(CODIGO_VENCIDO);
        await this.conferirCodigo(usuario, 'senha', codigo);
        await UsuarioRepository.updateSenha(usuario.id, await bcrypt.hash(senha, 10));
        if (usuario.situacao !== 'ativa') await UsuarioRepository.updateSituacao(usuario.id, 'ativa');
        return this.sessao(await UsuarioRepository.findByIdComSenha(usuario.id));
    }

    sessao(usuario) {
        const token = jwt.sign({ id: usuario.id, perfil: usuario.perfil, senha: marcaDaSenha(usuario) }, SEGREDO(), { expiresIn: '12h' });
        return { token, usuario: publico(usuario) };
    }

    async trocarFoto(usuario, { foto }) {
        return publico(await UsuarioRepository.updateFoto(usuario.id, foto));
    }

    async usuarioDoToken(token) {
        try {
            const { id, senha } = jwt.verify(token, SEGREDO(), { algorithms: ['HS256'] });
            const usuario = await UsuarioRepository.findByIdComSenha(id);
            return usuario?.situacao === 'ativa' && senha === marcaDaSenha(usuario) ? publico(usuario) : null;
        } catch {
            return null;
        }
    }
}

module.exports = new AutenticacaoService();
module.exports.publico = publico;
