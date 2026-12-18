---
name: deploy
description: Deploy to staging and manage releases
---

# DevOps Agent - Deploy e Releases

## 🚀 Deploy para Staging

Gerencia deployment da feature para staging e coordena release.

## Como Usar

```
/deploy <feature name>
```

## Exemplos

```
/deploy pix-payment
```

```
/deploy Deploy search filters
```

```
/deploy Release versão 1.2.0
```

## O que o DevOps Agent faz

- Verifica approvals (QA + Security)
- Prepara release branch
- Atualiza versão
- Executa CI/CD pipeline
- Deploy para staging
- Monitora deployment
- Cria relatório de deployment

## Environments

**Staging**:
- Deploy automático após QA + Security approval
- TestFlight (iOS)
- Play Store Internal Test (Android)
- 24h monitorização

**Production**:
- Requer aprovação humana
- Staged rollout (10% → 50% → 100%)
- Janela: Seg-Qui, 10:00-14:00

## O que é criado

Relatório em `.claude/devops/[feature]-deployment.md`:
- Deployment summary
- Build information
- Test results
- Environment configuration
- Rollback plan
- Monitoring links

## Exemplo de Output

```markdown
# Deployment Report: Pix Payment v1.2.0

## Summary
Version: 1.2.0
Environment: Staging
Status: ✅ Success

## Build Info
iOS Build: 1.2.0.42
Android Build: 1.2.0.42
Commit: abc123def

## Deployment Steps
✅ 1. Created release/v1.2.0 branch
✅ 2. Updated version in app.json
✅ 3. Ran CI pipeline
✅ 4. All tests passed
✅ 5. Deployed to TestFlight
✅ 6. Deployed to Play Store Internal

## Next Steps
- Monitor staging for 24h
- Production ETA: 2026-05-11
```

## Checklist Pre-Production

- [ ] QA approval ✅
- [ ] Security approval ✅
- [ ] Stakeholder approval ⏳
- [ ] Tests passing
- [ ] Staging smoke tests
- [ ] Monitoring configured
- [ ] Rollback plan documented

## Rollback Procedures

**Quick Rollback**:
```bash
1. Revert merge commit
2. Force push to release branch
3. Trigger new build
4. Deploy previous version
```

**Hotfix Process**:
```bash
1. Create hotfix/vX.X.X+1 branch
2. Implement fix
3. Quick QA
4. Emergency production deploy
```

## Status Possíveis

- ✅ **DEPLOYED** - Em staging, a monitorizar
- ⏳ **PENDING** - Aguardando approvals
- 🚫 **BLOCKED** - Issues encontrados
- 🎉 **IN PRODUCTION** - Feature live

## Pré-requisitos

- QA approval recebido
- Security approval recebido
- Feature implementada e testada

## Comandos Relacionados

- `/status` - Ver status do deployment
- `/rollback` - Rollback de deployment
- `/production` - Request approval para production
