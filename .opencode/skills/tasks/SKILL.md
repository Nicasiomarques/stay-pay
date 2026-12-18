---
name: tasks
description: Break down technical design into implementable tasks
---

# Task Breakdown Agent - Criar Tarefas

## ✅ Criar Tarefas de Implementação

Utiliza o Task Breakdown Agent para transformar design técnico em tarefas implementáveis.

## Como Usar

```
/tasks <TDD file ou feature name>
```

## Exemplos

```
/tasks pix-payment
```

```
/tasks .claude/design/search-filters-technical-design.md
```

```
/tasks Sistema de reviews
```

## O que o Task Breakdown Agent faz

- Analisa o design técnico
- Decompõe em tarefas atómicas
- Identifica dependências
- Estima esforço e complexidade
- Organiza por sprint/fase
- Identifica oportunidades de paralelização

## O que é criado

- Task breakdown em `.claude/tasks/[feature].md`
- Lista de tarefas de backend
- Lista de tarefas de frontend
- Mapa de dependências
- Plano de execução por sprint
- Casos de teste necessários

## Exemplo de Output

```markdown
# Task Breakdown: Pix Payment

## Backend Tasks
- BE-001: Criar MirageJS PixPayment Model [30min]
- BE-002: Adicionar rotas Pix Payment [1h]

## Frontend Tasks
- FE-001: Criar PixPaymentGateway [45min]
- FE-002: Criar hooks React Query [30min]
- FE-003: Criar PixPaymentScreen [3h]

## Dependency Graph
BE-001 → BE-002 → FE-001 → FE-002 → FE-003

## Sprint Recommendations
Sprint 1: Backend Foundation
Sprint 2: Frontend Foundation
Sprint 3: UI Implementation
```

## Pré-requisitos

- TDD deve existir em `.claude/design/`
- Ou descrever a feature se não existe TDD

## Próximos Passos

Após criar as tarefas, use:
- `/dev` - Para implementar (backend + mobile)
- `/backend` - Para implementar apenas backend
- `/mobile` - Para implementar apenas mobile
