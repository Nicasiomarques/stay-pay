---
name: dev
description: Implement feature (backend + mobile parallel)
---

# Dev Agent - Desenvolvimento Completo

## 💻 Implementar Feature (Backend + Mobile)

Executa o desenvolvimento paralelo de backend e frontend.

## Como Usar

```
/dev <task breakdown file ou feature name>
```

## Exemplos

```
/dev pix-payment
```

```
/dev .claude/tasks/search-filters.md
```

```
/dev Sistema de reviews
```

## O que acontece

**Backend Agent** (paralelo):
- Cria modelos MirageJS
- Implementa rotas de API
- Adiciona seeds de teste

**Mobile Agent** (paralelo):
- Cria componentes de UI
- Implementa contextos e hooks
- Cria telas e navegação
- Integra com API

## O que é criado

**Backend**:
- `src/mocks/models/[Model].js`
- `src/mocks/routes/*.js`
- `src/mocks/factories/[Factory].js`
- `src/mocks/seeds/*.js`

**Frontend**:
- `src/repositories/[Gateway].ts`
- `src/hooks/queries/use[Feature].ts`
- `src/components/[feature]/*.tsx`
- `app/[screen].tsx`
- `src/contexts/[Context].tsx` (atualizações)

## Pré-requisitos

- Task breakdown deve existir em `.claude/tasks/`
- Ou descrever a feature para criar tasks primeiro

## Próximos Passos

Após implementação, use:
- `/qa` - Para testar e validar
- `/pipeline` - Para continuar a pipeline completa

## Notas

- Backend e Mobile trabalham em paralelo
- Cada agent respeita as dependências
- Código segue patterns do projeto
- TypeScript strict mode
