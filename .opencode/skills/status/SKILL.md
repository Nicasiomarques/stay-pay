---
name: status
description: Check pipeline status and view artifacts
---

# Status - Ver Status da Pipeline

## 📊 Status do Projeto

Verifica o status atual da pipeline e artefactos criados.

## Como Usar

```
/status [feature ou "all"]
```

## Exemplos

```
/status
```

Ver status geral do projeto.

```
/status pix-payment
```

Ver status da feature pix-payment.

```
/status all
```

Ver todas as features e artefactos.

## O que é mostrado

### Pipeline Status
```
🔄 Pipeline: pix-payment
  ✅ PM Agent       - PRD created (.claude/prd/pix-payment.md)
  ✅ Architect Agent - TDD created (.claude/design/pix-payment-technical-design.md)
  ✅ Task Breakdown  - Tasks created (.claude/tasks/pix-payment.md)
  ✅ Backend Agent   - API implemented
  ✅ Mobile Agent    - UI implemented
  ⏳ QA Agent        - Pending
  ⏳ Security Agent  - Pending
  ⏳ DevOps Agent    - Pending
```

### Feature Summary
```
📦 Features in Progress:

1. pix-payment (75% complete)
   - Current: Mobile Agent implementation
   - Next: QA validation

2. search-filters (40% complete)
   - Current: Backend Agent
   - Next: Mobile Agent
```

### Artifacts Overview
```
📁 Artifacts:

.claude/prd/           (3 files)
  ├── pix-payment.md
  ├── search-filters.md
  └── hotel-reviews.md

.claude/design/        (2 files)
  ├── pix-payment-technical-design.md
  └── search-filters-technical-design.md

.claude/tasks/         (2 files)
  ├── pix-payment.md
  └── search-filters.md
```

## Comandos Relacionados

- `/pipeline` - Iniciar nova pipeline
- `/qa` - Ver relatório de QA
- `/security` - Ver relatório de segurança
- `/deploy` - Ver status de deployment

## Exemplo de Output Completo

```markdown
# StayGo Development Status

## 🚀 Active Features

### Pix Payment Integration
**Progress**: ████████░░ 80%
**Current Agent**: QA Agent
**Status**: Awaiting validation

**Artifacts**:
- ✅ .claude/prd/pix-payment.md
- ✅ .claude/design/pix-payment-technical-design.md
- ✅ .claude/tasks/pix-payment.md
- ✅ Backend implemented (6 routes, 2 models)
- ✅ Frontend implemented (4 screens, 8 components)
- ⏳ QA pending

**Last Updated**: 2026-05-09 14:32

---

### Search Filters
**Progress**: █████░░░░░ 40%
**Current Agent**: Backend Agent
**Status**: Implementing API

**Artifacts**:
- ✅ .claude/prd/search-filters.md
- ✅ .claude/design/search-filters-technical-design.md
- ⏳ Backend in progress

**Last Updated**: 2026-05-09 15:10

---

## 📊 Overall Stats

- Total Features: 2
- In Development: 2
- Completed: 0
- Average Progress: 60%
```
