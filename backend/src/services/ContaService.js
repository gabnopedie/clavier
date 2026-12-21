const bcrypt = require('bcryptjs');
const UsuarioRepository = require('../repositories/UsuarioRepository');
const { ErroApp } = require('../utils/ErroApp');

const UM_DIA = 24 * 60 * 60 * 1000;
const DIAS_NA_LIXEIRA = 30;

function dataDeExclusao(usuario) {
    if (usuario.situacao !== 'excluida') return null;
    return new Date(new Date(usuario.situacao_desde).getTime() + DIAS_NA_LIXEIRA * UM_DIA);
}

class ContaService {
    async mudarSituacao({ email }, { situacao, senha }) {
        const usuario = await UsuarioRepository.findByEmailComSenha(email);
        if (!(await bcrypt.compare(senha, usuario.senha_hash))) throw new ErroApp('senha incorreta.', 400);
        const salvo = await UsuarioRepository.updateSituacao(usuario.id, situacao);
        return { situacao, apagadaEm: dataDeExclusao(salvo) };
    }

    async esvaziarLixeira() {
        const limite = new Date(Date.now() - DIAS_NA_LIXEIRA * UM_DIA);
        return UsuarioRepository.deleteExcluidosAntesDe(limite);
    }

    agendarLimpeza() {
        const limpar = () => this.esvaziarLixeira().catch((erro) => console.error('não foi possível esvaziar a lixeira:', erro.message));
        limpar();
        setInterval(limpar, UM_DIA);
    }
}

module.exports = new ContaService();
module.exports.dataDeExclusao = dataDeExclusao;
