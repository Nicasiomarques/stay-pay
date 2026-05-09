# Comandos dos Agentes StayGo

Guia rápido de comandos para usar a equipa de agentes.

## 🚀 Comandos Principais

### Pipeline Completa
```
/pipeline <feature>
```
Executa a pipeline completa da ideia ao deployment.

### Workflow Individual
```
/pm <feature>           → Cria PRD
/architect <feature>    → Cria Design Técnico
/tasks <feature>        → Cria Tarefas
/dev <feature>          → Implementa (Backend + Mobile)
/backend <feature>      → Implementa Backend apenas
/mobile <feature>       → Implementa Mobile apenas
/qa <feature>           → Testa e Valida
/security <feature>     → Revisão de Segurança
/deploy <feature>       → Deploy para Staging
```

### Status e Informação
```
/status [feature]       → Ver status da pipeline
/artifacts [type]       → Ver lista de artefactos
/show <type> <feature>  → Mostrar conteúdo de artefacto
```

## 📖 Exemplos de Uso

### Exemplo 1: Nova Feature Completa
```bash
# Pipeline completa (automático)
/payment Adicionar pagamento com Pix

# Ou passo a passo
/pm Pix payment
/architect pix-payment
/tasks pix-payment
/dev pix-payment
/qa pix-payment
/security pix-payment
/deploy pix-payment
```

### Exemplo 2: Apenas Backend
```bash
/pm Criar API de reviews
/architect reviews-api
/tasks reviews
/backend reviews
```

### Exemplo 3: Apenas Frontend
```bash
/mobile pix-payment
```

### Exemplo 4: Ver Progresso
```bash
/status                    # Status geral
/status pix-payment        # Status da feature
/artifacts                 # Todos os artefactos
/artifacts prd            # Todos os PRDs
/show prd pix-payment     # Ver PRD específico
```

## 🎯 Fluxos Comuns

### Fluxo 1: Feature Nova (Recomendado)
```
/pipeline <descrição>
```

### Fluxo 2: Feature com PRD Existente
```
/architect <nome-da-PRD>
/tasks <feature>
/dev <feature>
```

### Fluxo 3: Quick Fix
```
/mobile Fixar bug no timer
```

### Fluxo 4: Verificação
```
/status
/artifacts
/show all <feature>
```

## 📋 Tipo de Artefactos

| Tipo | Comando | Descrição |
|------|---------|-----------|
| PRD | `prd` | Requisitos do produto |
| Design | `design` | Design técnico |
| Tasks | `tasks` | Tarefas de implementação |
| QA | `qa` | Relatório de testes |
| Security | `security` | Revisão de segurança |
| Deployment | `deployment` | Relatório de deployment |

## 🔍 Buscar Artefactos

```bash
# Listar todos
/artifacts

# Listar por tipo
/artifacts prd
/artifacts design
/artifacts tasks

# Mostrar conteúdo específico
/show prd pix-payment
/show design pix-payment
/show tasks pix-payment
/show qa pix-payment
/show security pix-payment
/show deployment pix-payment

# Mostrar todos da feature
/show all pix-payment
```

## 📊 Status da Pipeline

```
/status                 # Status geral
/status pix-payment     # Status da feature
/status all            # Status de todas as features
```

## 🚨 Situações Especiais

### Pipeline Bloqueada
```bash
/status          # Identificar onde está bloqueado
/show qa <feature>   # Ver detalhes do bloqueio
```

### Verificar Qualidade
```bash
/show qa <feature>
/show security <feature>
```

### Preparar Release
```bash
/status
/artifacts deployment
/show deployment <feature>
```

## 💡 Dicas

1. **Pipeline completa** é mais rápido para features novas
2. Use **comandos individuais** para tarefas específicas
3. **Sempre verifique** `/status` entre passos
4. **Use `/show`** para ver detalhes dos artefactos
5. **Artifacts** são guardados em `.claude/*/`

## 📁 Estrutura de Artefactos

```
.claude/
├── prd/           → PRDs do PM Agent
├── design/        → TDDs do Architect Agent
├── tasks/         → Task Breakdowns
├── qa/            → Test Reports
├── security/      → Security Reports
└── devops/        → Deployment Reports
```

## 🔄 Ordem da Pipeline

```
IDEIA
  → PM (PRD)
  → Architect (TDD)
  → Task Breakdown (Tasks)
  → Backend + Mobile (Paralelo)
  → QA (Testes)
  → Security (Revisão)
  → DevOps (Deploy)
  → Human Approval
  → 🚀 PRODUCTION
```

## 📞 Ajuda

Para mais detalhes:
- `/help` - Ajuda geral
- Ver `.claude/agents/README.md` - Documentação completa
- Ver `.claude/agents/orchestrator.md` - Detalhes de orquestração

---

**Versão**: 1.0.0
**Última atualização**: 2026-05-09
