const RepertorioRepository = require('../repositories/RepertorioRepository');
const AnaliseRepository = require('../repositories/AnaliseRepository');
const UsuarioRepository = require('../repositories/UsuarioRepository');
const { ErroApp } = require('../utils/ErroApp');
const { relacionarComAluno } = require('../analise/perfil');

const STATUS = ['enviada', 'estudando', 'concluida'];

function comRelacao(item) {
    return { ...item, paraOAluno: relacionarComAluno(item.analise.pontuacao, item.aluno.nivel, item.analise.id) };
}

class RepertorioService {
    async listar(usuario) {
        const itens = usuario.perfil === 'professor'
            ? await RepertorioRepository.findByProfessor(usuario.id)
            : await RepertorioRepository.findByAluno(usuario.id);
        return itens.map(comRelacao);
    }

    async enviar(professor, { alunoId, analiseId, mensagem }) {
        const aluno = await UsuarioRepository.findById(alunoId);
        if (!aluno || aluno.professor_id !== professor.id) throw new ErroApp('este aluno não está na sua turma.', 404);

        const analise = await AnaliseRepository.findById(analiseId);
        if (!analise || analise.usuarioId !== professor.id) throw new ErroApp('partitura não encontrada nas suas análises.', 404);

        if (await RepertorioRepository.alunoTemAnalise(aluno.id, analise.id)) {
            throw new ErroApp(`${aluno.nome} já recebeu esta peça.`, 409);
        }

        const item = await RepertorioRepository.create({
            professorId: professor.id,
            alunoId: aluno.id,
            analiseId: analise.id,
            mensagem: mensagem?.trim().slice(0, 500) || null,
        });
        return comRelacao(item);
    }

    async atualizarStatus(aluno, id, status) {
        if (!STATUS.includes(status)) throw new ErroApp('status inválido.');
        const item = await RepertorioRepository.findById(id);
        if (!item || item.aluno.id !== aluno.id) throw new ErroApp('peça não encontrada no seu repertório.', 404);
        return comRelacao(await RepertorioRepository.updateStatus(id, status));
    }
}

module.exports = new RepertorioService();
