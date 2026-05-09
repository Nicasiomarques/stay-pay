# StayGo Agent Team

Equipa de agentes especializados para desenvolvimento automatizado da app StayGo Hotel Booking.

## 📋 Índice

- [Visão Geral](#visão-geral)
- [Pipeline de Desenvolvimento](#pipeline-de-desenvolvimento)
- [Estrutura dos Agentes](#estrutura-dos-agentes)
- [Como Usar](#como-usar)
- [Exemplos Práticos](#exemplos-práticos)
- [Comandos Úteis](#comandos-úteis)
- [Troubleshooting](#troubleshooting)

## 🎯 Visão Geral

A equipa de agentes consiste em **8 agentes especializados** que trabalham em conjunto para transformar ideias em features implementadas e testadas.

### Benefícios

- ✅ **Processo estruturado**: Cada agente tem responsabilidades claras
- ✅ **Qualidade garantida**: QA e Security revisões obrigatórias
- ✅ **Documentação automática**: PRDs, TDDs, test reports gerados automaticamente
- ✅ **Paralelização**: Backend e Mobile trabalham em paralelo
- ✅ **Rastreabilidade**: Todos os artefactos são documentados

## 🔄 Pipeline de Desenvolvimento

```
┌─────────────────────────────────────────────────────────────────────┐
│                        PIPELINE STAYGO                              │
└─────────────────────────────────────────────────────────────────────┘

    💡 IDEIA
       ↓
    ┌──────────────────┐
    │   PM AGENTE      │ ← Requisitos, PRD
    └──────────────────┘
       ↓
    ┌──────────────────┐
    │ ARCHITECT AGENTE │ ← Design Técnico, APIs
    └──────────────────┘
       ↓
    ┌──────────────────┐
    │TASK BREAKDOWN AGT│ ← Tarefas granulares
    └──────────────────┘
       ↓
    ┌─────────────┬─────────────┐
    │  BACKEND    │    MOBILE   │ ← Desenvolvimento paralelo
    │   AGENTE    │    AGENTE   │
    └─────────────┴─────────────┘
       ↓
    ┌──────────────────┐
    │   QA AGENTE      │ ← Testes, validação
    └──────────────────┘
       ↓
    ┌──────────────────┐
    │ SECURITY AGENTE  │ ← Revisão de segurança
    └──────────────────┘
       ↓
    ┌──────────────────┐
    │  DEVOPS AGENTE   │ ← Deploy, staging
    └──────────────────┘
       ↓
    ┌──────────────────┐
    │ HUMAN APPROVAL   │ ← Aprovação final
    └──────────────────┘
       ↓
    🚀 PRODUCTION
```

## 🤖 Estrutura dos Agentes

```
.claude/agents/
├── README.md                    ← Este ficheiro
├── orchestrator.md              ← Documento de orquestração
├── pm-agent.md                  ← Product Manager
├── architect-agent.md           ← Software Architect
├── task-breakdown-agent.md      ← Task Breakdown Specialist
├── backend-agent.md             ← Backend Developer
├── mobile-agent.md              ← Mobile Developer
├── qa-agent.md                  ← QA Engineer
├── security-agent.md            ← Security Engineer
└── devops-agent.md              ← DevOps Engineer
```

### Responsabilidades de Cada Agente

| Agente | Responsabilidade Principal | Output |
|--------|---------------------------|--------|
| **PM Agent** | Requisitos e PRDs | `.claude/prd/*.md` |
| **Architect Agent** | Design técnico | `.claude/design/*.md` |
| **Task Breakdown Agent** | Decomposição de tarefas | `.claude/tasks/*.md` |
| **Backend Agent** | API MirageJS, rotas | `src/mocks/**/*` |
| **Mobile Agent** | UI React Native | `app/**/*`, `src/components/**/*` |
| **QA Agent** | Testes e validação | `.claude/qa/*.md` |
| **Security Agent** | Revisão de segurança | `.claude/security/*.md` |
| **DevOps Agent** | Deploy e releases | `.claude/devops/*.md` |

## 🚀 Como Usar

### Método 1: Pipeline Completo (Recomendado)

Para uma nova feature, execute o pipeline completo:

```
1. PM Agent → cria PRD
2. Architect Agent → cria TDD
3. Task Breakdown Agent → cria tarefas
4. Backend Agent + Mobile Agent (paralelo)
5. QA Agent → valida
6. Security Agent → revisa
7. DevOps Agent → deploy
```

### Método 2: Agente Individual

Para tarefas específicas, invoque apenas o agente necessário.

### Método 3: Modo Interativo

Claude Code automaticamente carrega os agentes quando necessário.

## 📚 Exemplos Práticos

### Exemplo 1: Nova Feature Completa

**Cenário**: Adicionar pagamento com Pix

#### Passo 1: PM Agent - Criar PRD

```
@pm-agent
Preciso adicionar pagamento com Pix na app.
- Usuários devem poder gerar QR Code
- Precisa de countdown timer
- Integração com API de Pix
```

**Output do PM Agent**:
```markdown
# PRD: Integração Pix Payment

## Overview
Adicionar suporte a pagamento via Pix para o mercado brasileiro.

## User Stories
- Como usuário, quero pagar com Pix para concluir reservas rapidamente
- Como usuário, quero ver o QR Code para escanear
- Como usuário, quero ver o countdown timer para expiração

[... PRD completa em .claude/prd/pix-payment.md]
```

#### Passo 2: Architect Agent - Criar Design Técnico

```
@architect-agent
Revisa a PRD em .claude/prd/pix-payment.md e cria o design técnico.
```

**Output do Architect Agent**:
```markdown
# TDD: Pix Payment - Design Técnico

## API Contract
POST /api/bookings/:id/pix-payment
GET /api/bookings/:id/pix-status

## Data Models
interface PixPayment { ... }

## Component Hierarchy
PixPaymentScreen
├── QRCodeDisplay
├── CountdownTimer
└── PaymentStatus

[... TDD completa em .claude/design/pix-payment-technical-design.md]
```

#### Passo 3: Task Breakdown Agent - Criar Tarefas

```
@task-breakdown-agent
Cria as tarefas baseadas no design técnico em .claude/design/pix-payment-technical-design.md
```

**Output do Task Breakdown Agent**:
```markdown
# Task Breakdown: Pix Payment

## Backend Tasks
- BE-001: Criar MirageJS PixPayment Model
- BE-002: Adicionar rotas Pix Payment

## Frontend Tasks
- FE-001: Criar PixPaymentGateway
- FE-002: Criar hooks React Query
- FE-003: Atualizar BookingContext
- FE-004: Criar PixPaymentScreen

[... tarefas completas em .claude/tasks/pix-payment.md]
```

#### Passo 4: Backend Agent - Implementar Backend

```
@backend-agent
Implementa as tarefas de backend do Pix payment.
Segue a task breakdown em .claude/tasks/pix-payment.md
```

**Backend tasks**:
- Cria `src/mocks/models/PixPayment.js`
- Cria rotas em `src/mocks/routes/bookings.js`
- Adiciona seeds em `src/mocks/seeds/`

#### Passo 5: Mobile Agent - Implementar Frontend

```
@mobile-agent
Implementa as tarefas de frontend do Pix payment.
Segue a task breakdown em .claude/tasks/pix-payment.md
```

**Frontend tasks**:
- Cria `src/repositories/PixPaymentGateway.ts`
- Cria `src/hooks/queries/usePixPayment.ts`
- Atualiza `src/contexts/BookingContext.tsx`
- Cria `app/pix-payment.tsx`
- Cria componentes em `src/components/pix-payment/`

#### Passo 6: QA Agent - Testar

```
@qa-agent
Testa a feature de Pix payment implementada.
Verifica contra a PRD em .claude/prd/pix-payment.md
```

**Output do QA Agent**:
```markdown
# Test Report: Pix Payment

## Test Results
✅ TC-001: QR Code generates correctly
✅ TC-002: Countdown timer works
❌ TC-003: Payment confirmation flow
⚠️ TC-004: Error handling

[... relatório completo em .claude/qa/pix-payment-report.md]
```

#### Passo 7: Security Agent - Revisar Segurança

```
@security-agent
Revisa a segurança da implementação de Pix payment.
Verifica OWASP Mobile Top 10 e dependências.
```

**Output do Security Agent**:
```markdown
# Security Review: Pix Payment

## Findings
- SEC-001: QR code expiration not enforced (HIGH)
- SEC-002: Add rate limiting to status polling (MEDIUM)

[... relatório completo em .claude/security/pix-payment-security.md]
```

#### Passo 8: DevOps Agent - Deploy

```
@devops-agent
Deploy da feature Pix payment para staging.
Follow the deployment pipeline.
```

**Output do DevOps Agent**:
```markdown
# Deployment Report: Pix Payment v1.2.0

## Deployment Summary
- Version: 1.2.0
- Environment: Staging
- Status: ✅ Success

## Next Steps
- Monitor staging for 24h
- Production deployment: 2026-05-11

[... relatório completo em .claude/devops/pix-payment-deployment.md]
```

### Exemplo 2: Quick Bug Fix

**Cenário**: Corrigir bug no countdown timer

```
@mobile-agent
Bug no countdown timer do Pix payment.
O timer não está a atualizar.
Arquivo: app/pix-payment.tsx linha 45
```

**Mobile Agent**:
- Lê o ficheiro
- Identifica o problema
- Corrige o bug
- Testa a correção

### Exemplo 3: Refatoração

**Cenário**: Refatorar componentes de hotel

```
@architect-agent
Preciso refatorar os componentes de hotel para serem mais reutilizáveis.
Componentes atuais:
- src/components/home-screen/HotelCardCompact.tsx
- src/components/home/HotelCardLarge.tsx
- src/components/home-screen/DestinationCard.tsx
```

**Architect Agent**:
- Analisa os componentes
- Propõe nova arquitetura
- Cria plano de refatoração

### Exemplo 4: Apenas Tasks

**Cenário**: Já tenho o design, preciso das tarefas

```
@task-breakdown-agent
Tenho o design técnico em .claude/design/new-feature.md
Cria as tarefas para implementação.
```

## 💻 Comandos Úteis

### Verificar Agentes Disponíveis

```bash
ls -la .claude/agents/
```

### Ler Configuração de um Agente

```bash
cat .claude/agents/pm-agent.md
```

### Ver Artefactos Criados

```bash
# PRDs
ls .claude/prd/

# Design Documents
ls .claude/design/

# Task Breakdowns
ls .claude/tasks/

# Test Reports
ls .claude/qa/

# Security Reports
ls .claude/security/

# Deployment Reports
ls .claude/devops/
```

### Inspecionar Pipeline

```bash
# Ver todo o workflow
cat .claude/agents/orchestrator.md
```

## 🔧 Troubleshooting

### Problema: Agente não responde

**Solução**:
1. Verifica se o ficheiro do agente existe
2. Verifica a sintaxe do ficheiro
3. Tenta invocar novamente

### Problema: Output não é o esperado

**Solução**:
1. Fornece mais contexto no input
2. Referencia artefactos anteriores explicitamente
3. Especifica o formato de output desejado

### Problema: Pipeline bloqueado

**Solução**:
1. Verifica os relatórios dos agentes anteriores
2. Identifica o bloqueador
3. Resolve ou pede esclarecimentos

### Problema: Qualidade baixa

**Solução**:
1. Revisa o system prompt do agente
2. Ajusta as instruções
3. Fornece exemplos no input

## 📖 Boas Práticas

1. **Sempre siga a pipeline ordem** → PM → Architect → Task Breakdown → Dev → QA → Security → DevOps
2. **Nunca pule aprovações** → QA e Security são obrigatórias
3. **Sempre documente handoffs** → Use o formato de handoff padrão
4. **Nunca deploy sem aprovação** → Production requer aprovação humana
5. **Sempre verifique artefactos** → Confirme que os ficheiros foram criados
6. **Nunca delete artefactos** → Mantenha histórico para rastreabilidade

## 🎓 Formatos de Output

### Formato Handoff (Sucesso)

```markdown
## Handoff Complete

**Agent**: [Nome do Agente]
**Task**: [Descrição da Tarefa]
**Output**: [Localização do Ficheiro]
**Status**: ✅ Complete

### Summary
[Resumo breve do que foi feito]

### Next Steps
- Handoff to: [Próximo Agente]
- Action required: [O que fazer a seguir]

### Artifacts Created
- [Link para artefactos]

---

**Invoke Next Agent**: [Nome do Próximo Agente]
```

### Formato Handoff (Bloqueado)

```markdown
## Handoff Blocked

**Agent**: [Nome do Agente]
**Task**: [Descrição da Tarefa]
**Status**: 🚫 Blocked

### Blocker Details
[Descrição do bloqueador]

### Resolution Required
[O que precisa de ser resolvido]

### Recommendation
[Sugestão de resolução]

---

**Awaiting**: [Quem precisa resolver]
```

## 📞 Suporte

Para questões sobre os agentes:
- Review o ficheiro do agente específico
- Check o `orchestrator.md` para detalhes de orquestração
- Consulte o `CLAUDE.md` do projeto

## 📝 Changelog

### v1.0.0 (2026-05-09)
- Criação dos 8 agentes especializados
- Documento de orquestração
- Exemplos de uso

---

**Versão**: 1.0.0
**Última Atualização**: 2026-05-09
**Maintained by**: StayGo Development Team
