---
name: artifacts
description: View and manage agent artifacts
---

# Artifacts - Ver Artefactos dos Agentes

## 📁 Ver Artefactos

Visualiza os artefactos criados pelos agentes (PRDs, TDDs, Tasks, Reports).

## Como Usar

```
/artifacts [tipo] [feature]
```

## Exemplos

```
/artifacts
```

Ver todos os artefactos.

```
/artifacts prd
```

Ver todos os PRDs.

```
/artifacts design pix-payment
```

Ver design técnico do pix-payment.

```
/artifacts report pix-payment
```

Ver todos os reports do pix-payment.

## Tipos de Artefactos

### PRD (Product Requirements)
```
/artifacts prd
/artifacts prd pix-payment
```
Localização: `.claude/prd/[feature].md`

### TDD (Technical Design)
```
/artifacts design
/artifacts design pix-payment
```
Localização: `.claude/design/[feature]-technical-design.md`

### Tasks
```
/artifacts tasks
/artifacts tasks pix-payment
```
Localização: `.claude/tasks/[feature].md`

### QA Reports
```
/artifacts qa
/artifacts qa pix-payment
```
Localização: `.claude/qa/[feature]-report.md`

### Security Reports
```
/artifacts security
/artifacts security pix-payment
```
Localização: `.claude/security/[feature]-security.md`

### Deployment Reports
```
/artifacts devops
/artifacts devops pix-payment
```
Localização: `.claude/devops/[feature]-deployment.md`

## Comandos Relacionados

- `/status` - Ver status da pipeline
- `/show` - Mostrar conteúdo de um artefacto específico

## Exemplo de Output

```markdown
# Artifacts Overview

## 📋 PRDs (3)
- pix-payment.md - 2026-05-09 14:15
- search-filters.md - 2026-05-08 10:30
- hotel-reviews.md - 2026-05-07 16:45

## 🏗️ Technical Designs (2)
- pix-payment-technical-design.md - 2026-05-09 14:30
- search-filters-technical-design.md - 2026-05-08 11:00

## ✅ Task Breakdowns (2)
- pix-payment.md - 2026-05-09 14:45
- search-filters.md - 2026-05-08 11:30

## 🧪 QA Reports (1)
- pix-payment-report.md - 2026-05-09 16:20

## 🔒 Security Reports (0)
No security reports yet.

## 🚀 Deployment Reports (0)
No deployment reports yet.

---

**Tip**: Use /show <file> to view specific artifact content
```
