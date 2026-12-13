const UsuarioRepository = require('../repositories/UsuarioRepository');
const AutenticacaoService = require('./AutenticacaoService');
const { ErroApp } = require('../utils/ErroApp');

class TurmaService {
    async verTurma(professor) {
        return {
            codigo: professor.codigoTurma,
            alunos: await UsuarioRepository.findAlunosDoProfessor(professor.id),
        };
    }

    async alterarNivel(professor, alunoId, nivel) {
        if (!AutenticacaoService.NIVEIS.includes(nivel)) throw new ErroApp('nível inválido.');
        const aluno = await UsuarioRepository.findById(alunoId);
        if (!aluno || aluno.professor_id !== professor.id) throw new ErroApp('aluno não encontrado na sua turma.', 404);
        return AutenticacaoService.publico(await UsuarioRepository.updateNivel(aluno.id, nivel));
    }

    async entrarNaTurma(aluno, codigo) {
        const professor = await UsuarioRepository.findProfessorPorCodigo(codigo?.trim().toLowerCase() ?? '');
        if (!professor) throw new ErroApp('código de turma não encontrado. confira com seu professor.', 404);
        const atualizado = await UsuarioRepository.updateProfessor(aluno.id, professor.id);
        return { usuario: AutenticacaoService.publico(atualizado), professor: { id: professor.id, nome: professor.nome } };
    }
}

module.exports = new TurmaService();
