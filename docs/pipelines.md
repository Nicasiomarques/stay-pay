# Pipelines Configuráveis - StayGo Agents

## 🎛️ Configurar Pipeline Personalizada

Escolhe quais agentes usar na pipeline.

## 📋 Pipelines Disponíveis

### Pipeline Completa (Default)
```
PM → Architect → Task Breakdown → Backend + Mobile → QA → Security → DevOps
```

### Pipeline Rápida (Quick)
```
PM → Architect → Dev (Backend + Mobile) → QA
```

### Backend Only
```
PM → Architect → Task Breakdown → Backend
```

### Frontend Only
```
PM → Architect → Task Breakdown → Mobile
```

### Skip QA
```
PM → Architect → Task Breakdown → Dev → Security → DevOps
```

### Skip Security
```
PM → Architect → Task Breakdown → Dev → QA → DevOps
```

### Custom
Escolhe os agentes que queres usar.

## 🚀 Como Usar

### Pipeline Completa
```
pipeline: Adicionar pagamento com Pix
agents: all
```

### Pipeline Rápida
```
pipeline: Adicionar filtros de busca
mode: quick
```

### Backend Apenas
```
pipeline: Criar API de reviews
agents: pm, architect, backend
```

### Frontend Apenas
```
pipeline: Criar tela de favoritos
agents: pm, architect, mobile
```

### Skip QA e Security
```
pipeline: Bug fix no timer
skip: qa, security
```

### Custom Completa
```
pipeline: Nova feature
agents: pm, architect, tasks, backend, mobile, qa
skip: security
```

## 🎯 Modos Disponíveis

| Modo | Descrição | Agents |
|------|-----------|--------|
| `full` | Pipeline completa (default) | All agents |
| `quick` | Rápida, sem validações | PM, Architect, Dev, QA |
| `backend-only` | Apenas backend | PM, Architect, Backend |
| `frontend-only` | Apenas frontend | PM, Architect, Mobile |
| `minimal` | Mínimo possível | Architect, Dev |
| `prototype` | Prototipagem rápida | PM, Architect, Mobile |
| `fix` | Bug fix rápido | Dev, QA |

## ⚙️ Configuração Avançada

### Incluir Agents Específicos
```
pipeline: Feature X
include: pm, architect, backend, qa
```

### Excluir Agents Específicos
```
pipeline: Feature Y
exclude: security, devops
```

### Combinar Include e Exclude
```
pipeline: Feature Z
include: pm, architect, tasks, backend, mobile
exclude: qa
```

## 📊 Exemplos Práticos

### Exemplo 1: Protótipo Rápido
```
Quero criar um protótipo da tela de reviews.
mode: prototype
```

**Usa**: PM → Architect → Mobile

### Exemplo 2: API Nova
```
Preciso criar API para busca de hotéis.
agents: architect, backend
```

**Usa**: Architect → Backend

### Exemplo 3: Hotfix
```
Bug no checkout - botão não funciona.
mode: fix
feature: checkout
```

**Usa**: Dev → QA

### Exemplo 4: Feature Completa sem Security
```
Nova feature de favoritos.
skip: security
```

**Usa**: PM → Architect → Tasks → Backend + Mobile → QA → DevOps

### Exemplo 5: Apenas Design
```
Preciso do design técnico para sistema de notificações.
agents: architect
```

**Usa**: Architect apenas

## 🎨 Customizar Pipeline

### Criar Pipeline Personalizada
```
pipeline: Minha feature
workflow:
  1. pm
  2. architect
  3. backend
  4. mobile
  5. qa
```

### Usar Pipeline Predefinida
```
pipeline: Minha feature
preset: quick
```

## 🔧 Agentes Disponíveis

- `pm` - Product Manager
- `architect` - Software Architect
- `tasks` - Task Breakdown
- `backend` - Backend Developer
- `mobile` - Mobile Developer
- `qa` - QA Engineer
- `security` - Security Engineer
- `devops` - DevOps Engineer
- `all` - Todos os agentes

## 💡 Casos de Uso

### Caso 1: Prototipagem
```
mode: prototype
```
Ideal para validar ideias rapidamente.

### Caso 2: MVP
```
mode: quick
```
Ideal para lançar features rápido.

### Caso 3: Produção
```
mode: full
```
Ideal para features críticas.

### Caso 4: Hotfix
```
mode: fix
```
Ideal para bugs urgentes.

### Caso 5: Apenas API
```
agents: architect, backend
```
Ideal para trabalho apenas backend.

### Caso 6: Apenas UI
```
agents: architect, mobile
```
Ideal para trabalho apenas frontend.

## 🚨 Notas Importantes

1. **Sempre** inclui pelo menos `architect` ou `pm`
2. **Nunca** pule `qa` para produção
3. **Security** é obrigatório para payments
4. **DevOps** é necessário para deployment

## 📝 Sintaxe Completa

```
pipeline: <descrição da feature>
mode: <full|quick|backend-only|frontend-only|minimal|prototype|fix>
agents: <lista de agentes separados por vírgula>
include: <lista de agentes para incluir>
exclude: <lista de agentes para excluir>
skip: <lista de agentes para pular>
```

## 🎯 Exemplos Completos

```
// Pipeline completa
pipeline: Sistema de notificações
mode: full

// Pipeline rápida
pipeline: Filtros de busca
mode: quick

// Backend apenas
pipeline: API de reviews
agents: pm, architect, backend

// Frontend apenas
pipeline: Tela de favoritos
agents: pm, architect, mobile

// Custom
pipeline: Nova feature
agents: pm, architect, tasks, backend, mobile
skip: security

// Protótipo
pipeline: Validar ideia de reviews
mode: prototype

// Hotfix
pipeline: Bug no timer
mode: fix
```

---

**Versão**: 1.0.0
**Última atualização**: 2026-05-09
