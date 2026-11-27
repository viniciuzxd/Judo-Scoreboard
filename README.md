# TatamiHub - Sistema de Arbitragem de Judô

Sistema web para cadastro de judocas, validação de confrontos e controle de placar e tempo em competições de judô. O MVP implementa critérios de pontuação e elegibilidade baseados nas regras de referência da FIJ/CBJ.

## Funcionalidades

- Cadastro de judocas com dojo, graduação e categoria de peso.
- Validação de confrontos: impede lutas entre o mesmo atleta, divergência de peso e diferença superior a duas graduações.
- Placar ao vivo com controle de Ippon, Waza-ari e Shido. O terceiro Shido resulta em Hansoku-make.
- Cronômetro de combate, Golden Score e contagem de Osaekomi: 10 segundos para Waza-ari e 20 segundos para Ippon.
- Histórico de combates finalizados.

## Arquitetura

- **Backend (`backend/`)**: API REST em Python com FastAPI e SQLAlchemy; utiliza SQLite para persistência. As regras de pontuação e validação estão isoladas em `app/scoring_rules.py` e cobertas por testes com pytest.
- **Frontend (`frontend/`)**: interface em React com Vite e Tailwind CSS. A interface está em português; os nomes técnicos de pontuação e as chaves do domínio permanecem no idioma original.

## Como executar

Requisitos: Python, Node.js e npm.

### Backend

Em um terminal:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m pytest
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

A API ficará disponível em `http://127.0.0.1:8000`. A documentação interativa está em `http://127.0.0.1:8000/docs`. O banco SQLite e suas tabelas são inicializados pelo backend.

### Frontend

Em outro terminal:

```bash
cd frontend
npm install
npm run dev
```

A interface ficará disponível em `http://127.0.0.1:5173` e utiliza a API na porta `8000`.

No PowerShell do Windows, use `npm.cmd install` e `npm.cmd run dev` caso a política de execução bloqueie `npm`.
