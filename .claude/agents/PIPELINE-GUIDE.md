# 🎛️ Guia de Pipelines Configuráveis

## Como Personalizar a Pipeline

### 📋 Sintaxe Básica

```
<descrição da feature>
pipeline: <full | quick | backend-only | frontend-only | prototype | fix>
```

## 🎯 Pipelines Pré-Definidas

### 1. FULL (Completa) ⭐ Default
```
Todos os agentes + QA + Security + DevOps
```
**Quando usar**: Features críticas para produção

### 2. QUICK (Rápida)
```
PM → Architect → Dev → QA
```
**Quando usar**: Features simples, sem security review

### 3. BACKEND-ONLY
```
PM → Architect → Backend
```
**Quando usar**: Apenas API/backend

### 4. FRONTEND-ONLY
```
PM → Architect → Mobile
```
**Quando usar**: Apenas UI/frontend

### 5. PROTOTYPE
```
PM → Architect → Mobile
```
**Quando usar**: Prototipagem rápida

### 6. FIX (Hotfix)
```
Dev → QA
```
**Quando usar**: Bugs urgentes

## 💬 Exemplos de Uso no Chat

### Pipeline Completa
```
Cria sistema de favoritos
pipeline: full
```

### Pipeline Rápida
```
Adiciona filtros de busca
pipeline: quick
```

### Apenas Backend
```
Cria API de reviews
pipeline: backend-only
```

### Apenas Frontend
```
Cria tela de pagamentos
pipeline: frontend-only
```

### Protótipo
```
Protótipo da tela de reviews
pipeline: prototype
```

### Bug Fix
```
Fixa bug no timer do checkout
pipeline: fix
```

## 🎨 Customização Avançada

### Escolher Agentes Específicos
```
Nova feature de notificações
agents: pm, architect, backend, mobile
```

### Excluir Agentes
```
Feature de favoritos
skip: security, devops
```

## 📊 Comparação de Pipelines

| Pipeline | Agents | Tempo | Qualidade | Use Case |
|----------|--------|-------|-----------|----------|
| **full** | 8 | Lento | Alta | Produção |
| **quick** | 4 | Rápido | Média | Features simples |
| **backend-only** | 3 | Médio | Média | API only |
| **frontend-only** | 3 | Médio | Médio | UI only |
| **prototype** | 3 | Rápido | Baixa | Protótipos |
| **fix** | 2 | Muito rápido | Média | Bugs |

## 🚀 Como Usar Agora

Escolhe um exemplo e adapta:

**1. Feature Completa:**
```
Implementa sistema de notificações push
pipeline: full
```

**2. Feature Rápida:**
```
Adiciona botão de compartilhar
pipeline: quick
```

**3. Apenas API:**
```
Cria endpoints de favoritos
pipeline: backend-only
```

**4. Apenas UI:**
```
Cria tela de configurações
pipeline: frontend-only
```

**5. Protótipo:**
```
Protótipo da tela de reviews
pipeline: prototype
```

**6. Bug Fix:**
```
Bug: Botão de pagar não funciona
pipeline: fix
```

## 💡 Dicas

1. **Produção**: Usa `full`
2. **Features simples**: Usa `quick`
3. **Protótipos**: Usa `prototype`
4. **Bugs**: Usa `fix`
5. **API only**: Usa `backend-only`
6. **UI only**: Usa `frontend-only`

---

**Ver também**: `.claude/pipelines.md` para documentação completa
