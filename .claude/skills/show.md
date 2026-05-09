---
name: show
description: Show content of a specific artifact
---

# Show - Mostrar Conteúdo de Artefacto

## 📄 Mostrar Artefacto

Mostra o conteúdo completo de um artefacto específico.

## Como Usar

```
/show <artefato>
```

## Exemplos

```
/show prd pix-payment
```

Mostra PRD do pix-payment.

```
/show design pix-payment
```

Mostra design técnico do pix-payment.

```
/show tasks pix-payment
```

Mostra tarefas do pix-payment.

```
/show qa pix-payment
```

Mostra relatório QA do pix-payment.

```
/show security pix-payment
```

Mostra relatório de segurança.

```
/show deployment pix-payment
```

Mostra relatório de deployment.

## Combinações Possíveis

| Primeiro argumento | Segundo argumento | Descrição |
|-------------------|-------------------|-----------|
| `prd` | `[feature]` | Mostra PRD |
| `design` | `[feature]` | Mostra Design Técnico |
| `tasks` | `[feature]` | Mostra Task Breakdown |
| `qa` | `[feature]` | Mostra Relatório QA |
| `security` | `[feature]` | Mostra Revisão Segurança |
| `deployment` | `[feature]` | Mostra Deployment Report |
| `all` | `[feature]` | Mostra todos os artefactos da feature |

## Exemplos Avançados

```
/show all pix-payment
```

Mostra todos os artefactos do pix-payment (PRD, Design, Tasks, Reports).

```
/show prd
```

Mostra lista de todos os PRDs disponíveis.

## Comandos Relacionados

- `/artifacts` - Listar artefactos
- `/status` - Ver status da pipeline

## Exemplo de Output

```markdown
# PRD: Pix Payment Integration

## Overview
Adicionar suporte a pagamento via Pix para o mercado brasileiro...

## User Stories
- Como usuário, quero pagar com Pix...
- [Full PRD content]
```
