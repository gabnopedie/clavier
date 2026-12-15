const { ErroApp } = require('../utils/ErroApp');

const ASSUNTOS = {
    cadastro: 'confirme o seu e-mail no clavier.',
    entrada: 'o seu código de acesso ao clavier.',
    senha: 'recuperação de senha do clavier.',
};

const FRASES = {
    cadastro: 'use o código abaixo para confirmar o seu e-mail e ativar a sua conta.',
    entrada: 'use o código abaixo para terminar de entrar na sua conta.',
    senha: 'use o código abaixo para criar uma senha nova.',
};

function verificacaoLigada() {
    return Boolean(process.env.RESEND_API_KEY) || process.env.CODIGO_NO_TERMINAL === 'sim';
}

function montarHtml(nome, codigo, tipo) {
    return `<div style="font-family:Georgia,serif;max-width:420px;margin:auto;padding:32px;background:#f7f2e8;color:#1a1918;border-radius:16px">
<p style="font-size:28px;font-style:italic;margin:0 0 24px">clavier.</p>
<p>olá, ${nome.split(' ')[0].replace(/[<>&"]/g, '')}!</p>
<p>${FRASES[tipo]}</p>
<p style="font-size:34px;letter-spacing:8px;font-weight:bold;text-align:center;background:#fff;border-radius:12px;padding:16px">${codigo}</p>
<p style="font-size:13px;color:#6b6358">o código vale por 15 minutos. se não foi você que pediu, pode ignorar este e-mail.</p>
</div>`;
}

class EmailService {
    async enviarCodigo(usuario, codigo, tipo) {
        if (!process.env.RESEND_API_KEY) {
            console.log(`código de ${tipo} para ${usuario.email}: ${codigo}`);
            return;
        }

        const resposta = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
                authorization: `Bearer ${process.env.RESEND_API_KEY}`,
                'content-type': 'application/json',
            },
            body: JSON.stringify({
                from: process.env.EMAIL_REMETENTE || 'clavier. <nao-responda@clavier.com.br>',
                to: usuario.email,
                subject: ASSUNTOS[tipo],
                html: montarHtml(usuario.nome, codigo, tipo),
                text: `${FRASES[tipo]}\n\n${codigo}\n\no código vale por 15 minutos.`,
            }),
        });

        if (!resposta.ok) {
            console.error('falha ao enviar e-mail:', resposta.status, await resposta.text());
            throw new ErroApp('não consegui enviar o e-mail agora. tente de novo em instantes.', 503);
        }
    }
}

module.exports = new EmailService();
module.exports.verificacaoLigada = verificacaoLigada;
