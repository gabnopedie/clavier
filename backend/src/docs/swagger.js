const erro = { $ref: '#/components/schemas/Erro' };
const json = (schema) => ({ 'application/json': { schema } });
const resposta = (descricao, schema) => ({ description: descricao, ...(schema && { content: json(schema) }) });
const comToken = [{ bearer: [] }];
const id = { name: 'id', in: 'path', required: true, schema: { type: 'integer' } };

const arquivoDaPartitura = {
    partitura: { type: 'string', format: 'binary' },
    peca: { type: 'string', description: 'nome da peça e do compositor, se quem envia souber', example: 'prelúdio op. 28 nº 4, chopin' },
};

const swagger = {
    openapi: '3.0.3',
    info: {
        title: 'api do clavier',
        version: '1.0.0',
        description: 'análise de partituras para piano: tonalidade, compasso, andamento, dificuldade e dicas de estudo, com turma e repertório entre professor e aluno.',
    },
    servers: [{ url: '/api' }],
    tags: [
        { name: 'autenticação', description: 'cadastro, entrada e dados do usuário' },
        { name: 'análises', description: 'envio e leitura das partituras' },
        { name: 'repertório', description: 'peças enviadas do professor para o aluno' },
        { name: 'turma', description: 'alunos do professor' },
    ],
    components: {
        securitySchemes: { bearer: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
        schemas: {
            Erro: { type: 'object', properties: { error: { type: 'string' }, codigo: { type: 'string' } } },
            Cadastro: {
                type: 'object',
                required: ['nome', 'email', 'senha', 'perfil'],
                properties: {
                    nome: { type: 'string', example: 'Ana Souza' },
                    email: { type: 'string', example: 'ana@exemplo.com' },
                    senha: { type: 'string', minLength: 8, example: 'piano123' },
                    perfil: { type: 'string', enum: ['professor', 'aluno'] },
                    nivel: { type: 'string', enum: ['preparatorio', 'basico', 'intermediario', 'avancado'] },
                    codigoTurma: { type: 'string', example: 'ab12cd' },
                },
            },
            Entrada: { type: 'object', required: ['email', 'senha'], properties: { email: { type: 'string' }, senha: { type: 'string' } } },
            Usuario: {
                type: 'object',
                properties: {
                    id: { type: 'integer' },
                    nome: { type: 'string' },
                    email: { type: 'string' },
                    perfil: { type: 'string' },
                    nivel: { type: 'string', nullable: true },
                    codigoTurma: { type: 'string', nullable: true },
                    professorId: { type: 'integer', nullable: true },
                    foto: { type: 'string', nullable: true },
                },
            },
            Sessao: { type: 'object', properties: { token: { type: 'string' }, usuario: { $ref: '#/components/schemas/Usuario' } } },
            TextoComFonte: { type: 'object', properties: { texto: { type: 'string' }, fonte: { type: 'string', example: 'josef hofmann, piano playing (1920), p. 12' } } },
            Analise: {
                type: 'object',
                properties: {
                    id: { type: 'integer' },
                    titulo: { type: 'string' },
                    compositor: { type: 'string', nullable: true },
                    tonalidade: { type: 'object' },
                    compasso: { type: 'object' },
                    andamento: { type: 'object' },
                    dificuldade: { type: 'object' },
                    dicas: { type: 'array', items: { $ref: '#/components/schemas/TextoComFonte' } },
                    expressao: { type: 'array', items: { $ref: '#/components/schemas/TextoComFonte' } },
                    justificativas: { type: 'array', nullable: true, items: { $ref: '#/components/schemas/TextoComFonte' } },
                    obra: { type: 'object', nullable: true },
                },
            },
            Repertorio: {
                type: 'object',
                properties: {
                    id: { type: 'integer' },
                    mensagem: { type: 'string', nullable: true },
                    status: { type: 'string', enum: ['enviada', 'estudando', 'concluida'] },
                    aluno: { type: 'object' },
                    professor: { type: 'object' },
                    analise: { type: 'object' },
                },
            },
        },
    },
    paths: {
        '/autenticacao/cadastro': {
            post: {
                tags: ['autenticação'],
                summary: 'cria uma conta de professor ou de aluno',
                requestBody: { required: true, content: json({ $ref: '#/components/schemas/Cadastro' }) },
                responses: { 201: resposta('conta criada; com a verificação ligada devolve { pendente, email }', { $ref: '#/components/schemas/Sessao' }), 400: resposta('dados inválidos', erro), 409: resposta('e-mail já cadastrado', erro) },
            },
        },
        '/autenticacao/entrar': {
            post: {
                tags: ['autenticação'],
                summary: 'entra com e-mail e senha',
                requestBody: { required: true, content: json({ $ref: '#/components/schemas/Entrada' }) },
                responses: { 200: resposta('sessão aberta', { $ref: '#/components/schemas/Sessao' }), 401: resposta('e-mail ou senha incorretos', erro) },
            },
        },
        '/autenticacao/confirmar': {
            post: {
                tags: ['autenticação'],
                summary: 'confirma o código enviado por e-mail (cadastro ou entrada do professor)',
                requestBody: { required: true, content: json({ type: 'object', required: ['email', 'tipo', 'codigo'], properties: { email: { type: 'string' }, tipo: { type: 'string', enum: ['cadastro', 'entrada'] }, codigo: { type: 'string', example: '123456' } } }) },
                responses: { 200: resposta('sessão aberta', { $ref: '#/components/schemas/Sessao' }), 400: resposta('código incorreto ou expirado', erro), 429: resposta('tentativas demais', erro) },
            },
        },
        '/autenticacao/reenviar': {
            post: {
                tags: ['autenticação'],
                summary: 'envia um código novo (no máximo um por minuto)',
                requestBody: { required: true, content: json({ type: 'object', properties: { email: { type: 'string' }, tipo: { type: 'string', enum: ['cadastro', 'entrada'] } } }) },
                responses: { 200: resposta('código enviado'), 429: resposta('espere um minuto', erro) },
            },
        },
        '/autenticacao/esqueci-senha': {
            post: {
                tags: ['autenticação'],
                summary: 'envia um código para criar uma senha nova',
                requestBody: { required: true, content: json({ type: 'object', properties: { email: { type: 'string' } } }) },
                responses: { 200: resposta('se o e-mail existir, o código foi enviado'), 503: resposta('envio de e-mail desligado', erro) },
            },
        },
        '/autenticacao/nova-senha': {
            post: {
                tags: ['autenticação'],
                summary: 'troca a senha com o código recebido',
                requestBody: { required: true, content: json({ type: 'object', properties: { email: { type: 'string' }, codigo: { type: 'string' }, senha: { type: 'string', minLength: 6 } } }) },
                responses: { 200: resposta('senha trocada e sessão aberta', { $ref: '#/components/schemas/Sessao' }), 400: resposta('código incorreto', erro) },
            },
        },
        '/autenticacao/eu': {
            get: { tags: ['autenticação'], summary: 'dados do usuário logado', security: comToken, responses: { 200: resposta('usuário', { $ref: '#/components/schemas/Usuario' }), 401: resposta('sem token', erro) } },
        },
        '/autenticacao/eu/foto': {
            patch: {
                tags: ['autenticação'],
                summary: 'troca a foto do perfil',
                security: comToken,
                requestBody: { required: true, content: json({ type: 'object', properties: { foto: { type: 'string', nullable: true, example: 'data:image/png;base64,...' } } }) },
                responses: { 200: resposta('foto trocada', { $ref: '#/components/schemas/Usuario' }), 400: resposta('imagem inválida', erro) },
            },
        },
        '/autenticacao/eu/situacao': {
            patch: {
                tags: ['autenticação'],
                summary: 'desativa a conta ou manda para a lixeira por 30 dias',
                security: comToken,
                requestBody: { required: true, content: json({ type: 'object', properties: { situacao: { type: 'string', enum: ['desativada', 'excluida'] }, senha: { type: 'string' } } }) },
                responses: { 200: resposta('situação trocada', { type: 'object' }), 400: resposta('senha incorreta', erro) },
            },
        },
        '/analises': {
            get: { tags: ['análises'], summary: 'lista as análises do usuário', security: comToken, responses: { 200: resposta('análises', { type: 'array', items: { $ref: '#/components/schemas/Analise' } }) } },
            post: {
                tags: ['análises'],
                summary: 'envia uma partitura (pdf, musicxml, xml ou mxl) para análise',
                security: comToken,
                requestBody: { required: true, content: { 'multipart/form-data': { schema: { type: 'object', properties: arquivoDaPartitura } } } },
                responses: {
                    201: resposta('análise criada', { $ref: '#/components/schemas/Analise' }),
                    400: resposta('arquivo ausente', erro),
                    422: resposta('não é partitura ou partitura deitada', erro),
                },
            },
        },
        '/analises/{id}': {
            get: { tags: ['análises'], summary: 'mostra uma análise', security: comToken, parameters: [id], responses: { 200: resposta('análise', { $ref: '#/components/schemas/Analise' }), 404: resposta('não encontrada', erro) } },
            patch: {
                tags: ['análises'],
                summary: 'corrige o título e o compositor da peça',
                security: comToken,
                parameters: [id],
                requestBody: { required: true, content: json({ type: 'object', properties: { titulo: { type: 'string' }, compositor: { type: 'string' } } }) },
                responses: { 200: resposta('análise atualizada', { $ref: '#/components/schemas/Analise' }), 400: resposta('título vazio', erro), 404: resposta('não encontrada', erro) },
            },
            delete: {
                tags: ['análises'],
                summary: 'apaga uma análise do histórico (e tira a peça do repertório dos alunos que a receberam)',
                security: comToken,
                parameters: [id],
                responses: { 204: { description: 'análise apagada' }, 404: resposta('não encontrada', erro) },
            },
        },
        '/analises/{id}/biografia': {
            patch: {
                tags: ['análises'],
                summary: 'professor escreve a história da peça ou do compositor quando nada foi achado',
                security: comToken,
                parameters: [id],
                requestBody: { required: true, content: json({ type: 'object', properties: { texto: { type: 'string', maxLength: 1500 } } }) },
                responses: { 200: resposta('biografia salva', { $ref: '#/components/schemas/Analise' }), 404: resposta('não encontrada', erro) },
            },
        },
        '/leituras': {
            post: {
                tags: ['leituras'],
                summary: 'envia uma partitura e responde na hora com a chave para acompanhar a leitura',
                security: comToken,
                requestBody: { required: true, content: { 'multipart/form-data': { schema: { type: 'object', properties: arquivoDaPartitura } } } },
                responses: { 202: resposta('leitura iniciada', { type: 'object', properties: { chave: { type: 'string' } } }), 400: resposta('arquivo ausente', erro) },
            },
        },
        '/leituras/previa': {
            post: {
                tags: ['leituras'],
                summary: 'o mesmo envio para a prévia sem conta (até 3 por hora por ip)',
                requestBody: { required: true, content: { 'multipart/form-data': { schema: { type: 'object', properties: arquivoDaPartitura } } } },
                responses: { 202: resposta('leitura iniciada', { type: 'object', properties: { chave: { type: 'string' } } }), 429: resposta('limite de prévias da hora atingido', erro) },
            },
        },
        '/leituras/{chave}': {
            get: {
                tags: ['leituras'],
                summary: 'situação da leitura: páginas lidas, resultado ou erro',
                parameters: [{ name: 'chave', in: 'path', required: true, schema: { type: 'string' } }],
                responses: { 200: resposta('situação da leitura', { type: 'object' }), 404: resposta('leitura não encontrada', erro) },
            },
        },
        '/previas': {
            post: {
                tags: ['prévias'],
                summary: 'prévia básica de uma partitura sem precisar de conta (até 3 por hora por ip)',
                requestBody: { required: true, content: { 'multipart/form-data': { schema: { type: 'object', properties: arquivoDaPartitura } } } },
                responses: {
                    201: resposta('prévia com título, tonalidade, compasso, andamento, nível, instrumento e gênero', { type: 'object' }),
                    422: resposta('não é partitura', erro),
                    429: resposta('limite de prévias da hora atingido', erro),
                },
            },
        },
        '/previas/{chave}/salvar': {
            post: {
                tags: ['prévias'],
                summary: 'depois de entrar, guarda a prévia como análise completa do usuário',
                security: comToken,
                parameters: [{ name: 'chave', in: 'path', required: true, schema: { type: 'string' } }],
                responses: { 201: resposta('análise criada', { type: 'object', properties: { id: { type: 'integer' } } }), 404: resposta('prévia expirada', erro) },
            },
        },
        '/repertorio': {
            get: { tags: ['repertório'], summary: 'peças enviadas (professor) ou recebidas (aluno)', security: comToken, responses: { 200: resposta('repertório', { type: 'array', items: { $ref: '#/components/schemas/Repertorio' } }) } },
            post: {
                tags: ['repertório'],
                summary: 'professor envia uma peça para um aluno',
                security: comToken,
                requestBody: { required: true, content: json({ type: 'object', required: ['alunoId', 'analiseId'], properties: { alunoId: { type: 'integer' }, analiseId: { type: 'integer' }, mensagem: { type: 'string' } } }) },
                responses: { 201: resposta('peça enviada', { $ref: '#/components/schemas/Repertorio' }), 404: resposta('aluno ou partitura não encontrados', erro), 409: resposta('aluno já recebeu a peça', erro) },
            },
        },
        '/repertorio/{id}': {
            patch: {
                tags: ['repertório'],
                summary: 'aluno muda o status da peça',
                security: comToken,
                parameters: [id],
                requestBody: { required: true, content: json({ type: 'object', properties: { status: { type: 'string', enum: ['enviada', 'estudando', 'concluida'] } } }) },
                responses: { 200: resposta('status atualizado', { $ref: '#/components/schemas/Repertorio' }), 400: resposta('status inválido', erro) },
            },
        },
        '/turma': {
            get: { tags: ['turma'], summary: 'código da turma e alunos do professor', security: comToken, responses: { 200: resposta('turma') } },
        },
        '/turma/alunos/{id}': {
            patch: {
                tags: ['turma'],
                summary: 'professor ajusta o nível de um aluno',
                security: comToken,
                parameters: [id],
                requestBody: { required: true, content: json({ type: 'object', properties: { nivel: { type: 'string', enum: ['preparatorio', 'basico', 'intermediario', 'avancado'] } } }) },
                responses: { 200: resposta('nível atualizado', { $ref: '#/components/schemas/Usuario' }), 404: resposta('aluno fora da turma', erro) },
            },
        },
        '/turma/entrar': {
            post: {
                tags: ['turma'],
                summary: 'aluno entra numa turma pelo código',
                security: comToken,
                requestBody: { required: true, content: json({ type: 'object', properties: { codigo: { type: 'string' } } }) },
                responses: { 200: resposta('entrou na turma'), 404: resposta('código não encontrado', erro) },
            },
        },
    },
};

module.exports = { swagger };
