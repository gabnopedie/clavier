# clavier.

Análise de partituras para piano: o usuário envia uma partitura em PDF ou MusicXML e o sistema identifica a tonalidade, o compasso, o andamento e o nível de dificuldade, com dicas de estudo.

Este repositório reúne o código do **Trabalho de Conclusão de Curso (TCC)** da graduação de **Bacharelado em Sistemas de Informação da UFCI-RJ**, intitulado:

> *software aplicado à pedagogia musical: automação da busca de partituras baseada em padronização*

Partituras em PDF são lidas pelo [Audiveris](https://github.com/Audiveris/audiveris), que transforma a imagem em MusicXML antes da análise.

## 🧩 Estrutura do repositório

```
clavier/
├── frontend/       → app PWA (Vite + React + Tailwind + shadcn/ui + Motion)
├── backend/        → API REST (Node.js + Express, arquitetura em camadas) que lê e analisa o MusicXML
├── padronizacao/   → estudos de leitura do MusicXML em Python (music21)
└── partituras/     → arquivos MusicXML de exemplo
```

### 🔙 Backend

API em camadas, cada uma com uma responsabilidade:

- **Controller**: recebe a requisição HTTP e devolve a resposta
- **Service**: regras de negócio (monta a análise da partitura)
- **Repository**: acesso aos dados
- **analise/**: leitura do MusicXML, tonalidade, compasso, andamento, dificuldade e dicas
- **middlewares/**: recebimento do arquivo enviado
- **database/**: conexão com o MySQL (`db.js`) e criação das tabelas (`schema.sql`): usuários, análises e repertório
- **middlewares/**: recebimento do arquivo e verificação do login (professor ou aluno)

| Método | Rota | Descrição |
| --- | --- | --- |
| POST | `/api/autenticacao/cadastro` | cria conta de professor ou aluno |
| POST | `/api/autenticacao/entrar` | entra e recebe o token |
| GET | `/api/autenticacao/eu` | dados de quem está logado |
| POST | `/api/analises` | recebe o arquivo no campo `partitura` e devolve a análise |
| GET | `/api/analises` | lista as análises do usuário |
| GET | `/api/analises/:id` | análise completa, com compositor, expressão e nível para o aluno |
| PATCH | `/api/analises/:id` | corrige título e compositor |
| GET | `/api/repertorio` | peças enviadas (professor) ou recebidas (aluno) |
| POST | `/api/repertorio` | professor envia uma peça para um aluno |
| PATCH | `/api/repertorio/:id` | aluno marca a peça como nova, estudando ou concluída |
| GET | `/api/turma` | código da turma e alunos do professor |
| PATCH | `/api/turma/alunos/:id` | professor ajusta o nível do aluno |
| POST | `/api/turma/entrar` | aluno entra na turma com o código |

### 🌐 Frontend

- `services/`: só eles conversam com a API (Axios)
- `dados/`: hooks que devolvem `{ dados, carregando, erro }`
- `components/`: componentes reutilizáveis (`ui/` vem do shadcn)
- `pages/`: telas do app
- `routes/`: rotas com React Router

## ▶️ Como rodar

### 🗄️ Banco de dados

Com o Docker Desktop aberto, na raiz do projeto:

```bash
docker compose up -d
```

O MySQL 8.4 sobe na porta 3307 e já cria as tabelas. Copie `backend/.env.example` para `backend/.env`.

Backend (porta 3000):

```
cd backend
npm install
npm run dev
```

Frontend (porta 5173), em outro terminal:

```
cd frontend
npm install
npm run dev
```

Padronização:

```
cd padronizacao
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python -m clavier.leitura ../partituras/exemplo.musicxml
```

### 📱 Instalar no iPhone (PWA)

O app é um PWA: no iPhone, abra o endereço publicado no Safari, toque em Compartilhar e depois em **Adicionar à Tela de Início**. Para testar a versão de produção no computador:

```
cd frontend
npm run build
npm run preview
```

O service worker, que permite instalar e abrir sem internet, só funciona em HTTPS ou em `localhost`. Para usar no iPhone, publique o front e a API com HTTPS e crie `frontend/.env` a partir do `.env.example` com o endereço da API.

## Status

Em desenvolvimento.
