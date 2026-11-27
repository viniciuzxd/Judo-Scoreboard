# TatamiHub - Sistema de Arbitragem de Judô

Aplicação web para cadastrar judocas, organizar confrontos e acompanhar o placar das lutas.

> **Projeto educacional:** não substitui sistemas oficiais de arbitragem nem a consulta ao regulamento vigente da competição.

## Recursos

- Cadastro de atletas com nome, dojo, graduação e categoria de peso.
- Preparação de combates com seleção dos atletas, categoria e duração.
- Validação para impedir que um atleta lute contra si mesmo, que haja divergência de peso ou diferença superior a duas graduações.
- Placar de Ippon, Waza-ari e Shido; o terceiro Shido encerra o combate com Hansoku-make.
- Cronômetro, Golden Score e contagem de Osaekomi: 10 segundos para Waza-ari e 20 segundos para Ippon.
- Histórico dos combates finalizados.

## Interface

A aplicação tem três áreas principais:

1. **Cadastro e combate:** cadastro de judocas e preparação dos confrontos.
2. **Placar ao vivo:** pontuação, penalidades, cronômetro e controles da luta.
3. **Histórico:** consulta aos combates finalizados, participantes e resultados.

## Tecnologias

| Tecnologia | Uso |
| --- | --- |
| React | Interface do frontend |
| Vite | Desenvolvimento e build do frontend |
| Tailwind CSS | Estilização |
| Lucide React | Ícones |
| Python e FastAPI | API do backend |
| SQLAlchemy e SQLite | Acesso e armazenamento dos dados |
| Pydantic | Validação dos dados da API |

## Estrutura

```text
.
├── backend/
│   ├── app/
│   │   ├── database.py
│   │   ├── main.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   └── scoring_rules.py
│   ├── tests/
│   │   └── test_scoring_rules.py
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── AthleteSetup.jsx
    │   │   ├── MatchBoard.jsx
    │   │   └── MatchHistory.jsx
    │   ├── App.jsx
    │   └── main.jsx
    └── package.json
```

## Instalação e execução

### Requisitos

- Python
- Node.js e npm

### Backend

No PowerShell, a partir da pasta do projeto:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m pytest
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

A API ficará disponível em `http://127.0.0.1:8000`. A documentação interativa está em `http://127.0.0.1:8000/docs`.

### Frontend

Abra outro terminal na pasta raiz do projeto:

```powershell
cd frontend
npm install
npm run dev
```

A interface ficará disponível em `http://127.0.0.1:5173` e utiliza a API na porta `8000`.

Se a política do PowerShell bloquear `npm`, use `npm.cmd install` e `npm.cmd run dev`.

## Rotas da API

| Método | Rota | Finalidade |
| --- | --- | --- |
| `POST` | `/athletes` | Cadastrar atleta |
| `GET` | `/athletes` | Listar atletas |
| `POST` | `/competitions` | Criar competição |
| `GET` | `/competitions` | Listar competições |
| `POST` | `/matches` | Criar combate |
| `GET` | `/matches` | Listar combates |
| `PUT` | `/matches/{match_id}` | Atualizar resultado do combate |

Consulte `/docs` com o backend em execução para ver os schemas e detalhes das requisições.

## Testes e limitações

Os testes automatizados do backend cobrem validação de confrontos, critérios de pontuação, Golden Score e tempos de Osaekomi. Execute-os a partir da pasta `backend` com:

```powershell
.\.venv\Scripts\python.exe -m pytest
```

Os testes não substituem a validação completa do sistema nem a conferência das regras com o regulamento aplicável.

## Possíveis melhorias

- Ampliar os testes de integração entre interface e API.
- Revisar as regras de pontuação conforme os regulamentos atualizados.
- Adicionar filtros e mais detalhes ao histórico.
- Melhorar acessibilidade, validação de formulários e configuração por ambiente.

## Licença

Este repositório não especifica uma licença de uso.
