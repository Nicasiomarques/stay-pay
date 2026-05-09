---
name: pipeline
description: Execute the complete development pipeline from idea to deployment
---

# Pipeline Completo de Desenvolvimento

## 🚀 Executar Pipeline Completo

Este comando executa a pipeline completa de desenvolvimento da StayGo, desde a ideia até ao deployment.

## Como Usar

```
/pipeline <descrição da feature>
```

## Exemplos

```
/pipeline Adicionar pagamento com Pix
```

```
/pipeline Criar sistema de favoritos com sincronização
```

```
/pipeline Adicionar filtros de busca avançada
```

## O que acontece

1. **PM Agent** → Cria PRD
2. **Architect Agent** → Cria Design Técnico
3. **Task Breakdown Agent** → Cria tarefas
4. **Backend + Mobile Agents** → Implementação paralela
5. **QA Agent** → Testes e validação
6. **Security Agent** → Revisão de segurança
7. **DevOps Agent** → Deploy para staging

## Outputs

- `.claude/prd/[feature].md` - PRD completo
- `.claude/design/[feature]-technical-design.md` - Design técnico
- `.claude/tasks/[feature].md` - Tarefas detalhadas
- Código implementado em `src/` e `app/`
- `.claude/qa/[feature]-report.md` - Relatório de testes
- `.claude/security/[feature]-security.md` - Revisão de segurança
- `.claude/devops/[feature]-deployment.md` - Relatório de deployment

## Notas

- O processo é iterativo - cada agente pode pedir clarificações
- Pode pausar a qualquer momento e retomar depois
- Artefactos são guardados para rastreabilidade
- Requer aprovação humana para production
