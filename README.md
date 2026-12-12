# Clavier

Busca de partituras para piano organizadas por nível de dificuldade, a partir de arquivos MusicXML.

Este repositório reúne o código do **Trabalho de Conclusão de Curso (TCC)** da graduação de **Bacharelado em Sistemas de Informação da UFCI-RJ**, intitulado:

> *software aplicado à pedagogia musical: automação da busca de partituras baseada em padronização*

O foco inicial é o repertório para teclado de J. S. Bach.

## 🧩 Estrutura do repositório

```
clavier/
├── frontend/       → app PWA (Vite + React + Tailwind + shadcn/ui + Motion)
├── backend/        → API REST (Node.js + Express, arquitetura em camadas)
├── padronizacao/   → leitura do MusicXML e cálculo das métricas de cada peça (Python + music21)
└── partituras/     → arquivos MusicXML de exemplo
```

### 🔙 Backend

API em camadas, cada uma com uma responsabilidade:

- **Controller**: recebe a requisição HTTP e devolve a resposta
- **Service**: regras de negócio (por exemplo, a busca por texto e por nível)
- **Repository**: acesso aos dados
- **database/db.js**: banco em memória, até a padronização gerar os dados reais

| Método | Rota | Descrição |
| --- | --- | --- |
| GET | `/api/partituras?busca=&nivel=` | lista as partituras, com filtros opcionais |
| GET | `/api/partituras/:id` | detalhes de uma partitura |

### 🌐 Frontend

- `services/`: só eles conversam com a API (Axios)
- `dados/`: hooks que devolvem `{ dados, carregando, erro }`
- `components/`: componentes reutilizáveis (`ui/` vem do shadcn)
- `pages/`: telas do app
- `routes/`: rotas com React Router

## ▶️ Como rodar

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
