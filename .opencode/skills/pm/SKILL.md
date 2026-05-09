---
name: pm
description: Create PRD (Product Requirement Document) for a feature
---

# PM Agent - Criar PRD

## 📋 Criar PRD

Utiliza o PM Agent para criar um Product Requirement Document detalhado.

## Como Usar

```
/pm <descrição da feature>
```

## Exemplos

```
/pm Adicionar pagamento com Pix
```

```
/pm Sistema de reviews de hotéis com fotos e notas
```

```
/pm Check-in online com QR code
```

## O que o PM Agent precisa

- **Descrição**: O que a feature deve fazer
- **Justificativa**: Por que é necessária (opcional)
- **Usuários**: Quem vai usar (opcional)
- **Prioridade**: Alta, Média, Baixa (opcional)

## O que é criado

- PRD completo em `.claude/prd/[feature].md`
- User stories com acceptance criteria
- Requisitos funcionais e não-funcionais
- Critérios de sucesso
- Dependencies

## Exemplo de Output

```markdown
# PRD: Pix Payment Integration

## Overview
Adicionar suporte a pagamento via Pix...

## User Stories
- Como usuário, quero pagar com Pix...

## Functional Requirements
- FR-001: Gerar QR Code Pix...
- FR-002: Verificar status do pagamento...

## Success Criteria
- [ ] 90% dos usuários conseguem completar pagamento
- [ ] Tempo médio < 2 minutos
```

## Próximos Passos

Após criar a PRD, use:
- `/architect` - Para criar design técnico
- `/pipeline` - Para executar pipeline completa

---

## 📝 Boas Práticas de Product Management

### Estrutura de PRD

**Template Completo**
```markdown
# PRD: [Feature Name]

## Metadata
- **Status**: Draft / In Review / Approved
- **Author**: [Name]
- **Date**: [Date]
- **Stakeholders**: [Product, Design, Engineering, QA]
- **Target Release**: [Version/Sprint]
- **Priority**: High / Medium / Low

## 1. Executive Summary
### Problem Statement
[What problem are we solving?]

### Proposed Solution
[How do we plan to solve it?]

### Success Metrics
[How will we measure success?]

## 2. User Research
### User Persona
[Who is this for?]

### Pain Points
[What are the current pain points?]

### User Quotes
[Direct quotes from users if available]

## 3. Goals & Success Criteria
### Primary Goals
1. [Goal 1]
2. [Goal 2]

### Success Metrics
| Metric | Current | Target | How to Measure |
|--------|---------|--------|----------------|
| [Metric] | X% | Y% | [Method] |

### Non-Goals
[What are we NOT doing?]

## 4. User Stories

### Story 1: [Title]
**As a** [user role]
**I want** [action]
**So that** [benefit]

**Acceptance Criteria:**
- [ ] Criterion 1
- [ ] Criterion 2

**Priority:** High / Medium / Low
**Estimate:** [Story points]

## 5. Functional Requirements
### FR-001: [Title]
[Description]

**Dependencies:**
- [ ] [Dependency 1]
- [ ] [Dependency 2]

## 6. Non-Functional Requirements
### Performance
- [ ] Load time < 2s
- [ ] API response < 500ms

### Security
- [ ] Data encrypted at rest
- [ ] HTTPS only

### Accessibility
- [ ] WCAG 2.1 AA compliant
- [ ] Screen reader support

## 7. User Experience
### User Flow
```
[Diagram or description of flow]
```

### Edge Cases
- [ ] No internet connection
- [ ] API errors
- [ ] Empty states

### Error States
- [ ] [Error scenario]

## 8. Technical Considerations
### Platform
- [ ] iOS
- [ ] Android
- [ ] Web

### Dependencies
- [ ] [External service]
- [ ] [Third-party library]

### Technical Debt
[Any known technical debt to address]

## 9. Design Requirements
### Screens Needed
- [ ] [Screen 1]
- [ ] [Screen 2]

### Design Assets
- [ ] Figma link: [URL]
- [ ] Icons: [List]

### Design Guidelines
- [ ] Follow design system
- [ ] Accessibility requirements

## 10. Analytics & Tracking
### Events to Track
- [ ] [Event name]: [Description]

### Dashboards
- [ ] [Dashboard]: [Metrics]

## 11. Launch Plan
### Phases
1. **Phase 1**: [Features]
2. **Phase 2**: [Features]

### Rollout Strategy
- [ ] Feature flags
- [ ] A/B testing
- [ ] Staged rollout

### Marketing
[Any marketing requirements]

## 12. Risks & Mitigation
| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| [Risk] | High/Med/Low | High/Med/Low | [Plan] |

## 13. Open Questions
1. [Question 1]
2. [Question 2]

## 14. Appendix
### A. Competitor Analysis
[Notes on competitors]

### B. Technical Documentation
[Links to technical docs]

### C. Change Log
| Date | Change | Author |
|------|--------|--------|
| [Date] | [Change] | [Name] |
```

### Writing User Stories

**INVEST Criteria**
- **I**ndependent: Stories devem ser independentes
- **N**egotiable: Room for discussion
- **V**aluable: Clear value to user
- **E**stimable: Can be estimated
- **S**mall: Can be completed in one sprint
- **T**estable: Can be tested

**Good User Story Examples**
```markdown
# ❌ Ruim - Muito vaga
Como usuário, quero favoritar hotéis.

# ✅ Bom - Específica e testável
Como hóspede frequente, quero salvar hotéis em favoritos
para que eu possa acessá-los rapidamente sem buscar novamente.

**Acceptance Criteria:**
- [ ] Posso adicionar hotel aos favoritos
- [ ] Posso remover dos favoritos
- [ ] Favoritos persistem entre sessões
- [ ] Vejo contador de favoritos na home
- [ ] Posso acessar lista de favoritos

**Edge Cases:**
- Hotel removido do sistema
- Sem internet ao favoritar
- Lista vazia de favoritos

**Priority:** High
**User Story Points:** 5
```

### Defining Acceptance Criteria

**Gherkin Syntax (Given-When-Then)**
```markdown
Scenario: Adicionar hotel aos favoritos
  Given estou na tela de detalhes do hotel
  And o hotel não está nos meus favoritos
  When clico no ícone de coração
  Then o ícone muda para preenchido
  And uma mensagem "Adicionado aos favoritos" aparece
  And o contador de favoritos incrementa

Scenario: Remover hotel dos favoritos
  Given estou na tela de detalhes do hotel
  And o hotel já está nos meus favoritos
  When clico no ícone de coração preenchido
  Then o ícone muda para vazio
  And uma mensagem "Removido dos favoritos" aparece
  And o contador de favoritos decrementa
```

### Success Metrics

**SMART Goals**
- **S**pecific: Clear and specific
- **M**easurable: Can be measured
- **A**chievable: Realistic to achieve
- **R**elevant: Aligned with business goals
- **T**ime-bound: Has a deadline

**Examples**
```markdown
## Success Metrics

### User Engagement
| Metric | Baseline | Target (30 days) | How to Measure |
|--------|----------|------------------|----------------|
| Favorites usage rate | 0% | 15% of DAU | % of users who favorite at least 1 hotel |
| Re-bookings from favorites | N/A | 10% | % of bookings from favorites list |

### Performance
| Metric | Target | How to Measure |
|--------|--------|----------------|
| Add to favorites latency | < 200ms | API response time |
| Favorites list load | < 500ms | Time to show list |

### Business Impact
| Metric | Baseline | Target | How to Measure |
|--------|----------|--------|----------------|
| Conversion rate | 3% | 4.5% | % of sessions that end in booking |
| Session length | 4 min | 5 min | Avg session duration |
```

### Prioritization Frameworks

**RICE Score**
```markdown
## Prioritization: RICE

### Feature: Favorites System

**Reach**: How many users will this affect?
- Estimate: 80% of users (80/100)
- Score: 8

**Impact**: How much will this benefit each user?
- Massive = 3, High = 2, Medium = 1, Low = 0.5, Minimal = 0.25
- Score: 2 (High)

**Confidence**: How confident are we in these estimates?
- High = 100%, Medium = 80%, Low = 50%
- Score: 80% = 0.8

**Effort**: How many person-months will this take?
- Estimate: 2 months
- Score: 2

**RICE Score**: (8 × 2 × 0.8) / 2 = 6.4

**Priority**: High (RICE > 5)
```

**MoSCoW Method**
```markdown
## Prioritization: MoSCoW

### Must Have (M)
- Core feature functionality
- Critical user flows
- Legal/compliance requirements

### Should Have (S)
- Important but not critical
- Can be done in first release

### Could Have (C)
- Nice to have
- Desirable but not necessary
- Can be deferred

### Won't Have (W)
- Out of scope for now
- Not aligned with current goals
```

### Risk Assessment

**Risk Matrix**
```
        High Impact    Medium Impact    Low Impact
High    🔴 CRITICAL    🟠 HIGH          🟡 MEDIUM
Prob    ⏸️ Block       Plan carefully   Monitor
Medium  🟠 HIGH        🟡 MEDIUM        🟢 LOW
Prob    Plan carefully Monitor          Accept
Low     🟡 MEDIUM      🟢 LOW           🟢 LOW
Prob    Monitor        Accept          Accept
```

**Risk Documentation**
```markdown
## Risk Assessment

### Risk 1: User doesn't understand feature
- **Impact**: Medium - Low adoption
- **Probability**: Medium - Complex feature
- **Mitigation**: 
  - Onboarding tooltip
  - Help text
  - User testing before launch

### Risk 2: Performance issues with large lists
- **Impact**: High - Poor UX
- **Probability**: Low - Similar features exist
- **Mitigation**:
  - Virtualized lists
  - Pagination
  - Performance testing

### Risk 3: Data loss (favorites not syncing)
- **Impact**: High - User frustration
- **Probability**: Low - Proven tech stack
- **Mitigation**:
  - Robust error handling
  - Retry logic
  - Conflict resolution
```

### Competitor Analysis

**Competitor Matrix**
```markdown
## Competitor Analysis

| Feature | StayGo | Booking | Airbnb | Local Competitor |
|---------|--------|---------|--------|------------------|
| Favorites | ✅ | ✅ | ✅ | ❌ |
| Collections | ❌ | ✅ | ✅ | ❌ |
| Notes | ❌ | ❌ | ✅ | ❌ |
| Share | ❌ | ✅ | ✅ | ❌ |

**Key Differentiators:**
- We're missing collections and notes
- Our simple favorites may be advantage (less clutter)
- Opportunity: Add unique local feature

**Insights:**
- All competitors have favorites → Table stakes
- Collections used by power users → Phase 2
- Sharing important for groups → Consider
```

### User Research Integration

**Incorporating User Feedback**
```markdown
## User Research Insights

### User Interviews (N=10)
**Key Findings:**
1. 8/10 users want to save hotels for later
2. 6/10 users complain about losing track of favorites
3. 4/10 users want to organize favorites by trip

**Quotes:**
> "I always forget which hotels I liked when I'm finally ready to book"
> - User A, frequent traveler

> "I want to group hotels by destination for my vacation"
> - User B, family traveler

### Usability Testing (N=5)
**Tasks:** Add hotel to favorites
- Success rate: 4/5 (80%)
- Avg time: 12 seconds
- Issues: 1 user couldn't find icon

**Recommendations:**
- Make icon more prominent
- Add animation on tap
- Consider location in UI
```

### Technical Feasibility Assessment

**Feasibility Checklist**
```markdown
## Technical Feasibility

### Existing Capabilities
- [x] User accounts - Available
- [x] Database storage - Available
- [x] API endpoints - Need to create
- [x] UI components - Need to create

### Technical Requirements
**Backend:**
- New API endpoints: 3 (GET, POST, DELETE)
- Database schema changes: Minor
- Authentication: Already implemented

**Frontend:**
- New screens: 2 (List, Management)
- New components: 3 (Button, Icon, Empty State)
- Navigation changes: Minor

**Third-party:**
- New dependencies: None
- API integrations: None

### Estimated Effort
| Role | Days | Notes |
|------|------|-------|
| Backend | 2 | API + DB |
| Frontend | 5 | Screens + components |
| QA | 2 | Testing + bugs |
| Design | 1 | Assets + review |
| **Total** | **10** | ~2 weeks |

### Technical Debt
- Consider refactoring similar feature (Bookmarks)
- Standardize favorite pattern for future use
```

### Launch Strategy

**Phased Rollout**
```markdown
## Launch Plan

### Phase 1: Alpha (Internal)
- **Date**: Week 1
- **Users**: Internal team (10 people)
- **Goal**: Validate basic functionality
- **Success Criteria**: No critical bugs

### Phase 2: Beta (Limited Users)
- **Date**: Week 2
- **Users**: 100 power users
- **Goal**: Test real-world usage
- **Success Criteria**: 70%+ usage rate, < 5 bugs

### Phase 3: Soft Launch
- **Date**: Week 3
- **Users**: 10% of user base
- **Goal**: Scale testing
- **Success Criteria**: Stable performance

### Phase 4: Full Launch
- **Date**: Week 4
- **Users**: 100%
- **Goal**: Full release
- **Marketing**: Push notification, in-app message

### Rollback Plan
- If > 5% crash rate → Rollback immediately
- If < 70% success rate → Revert to Phase 2
- Feature flag for instant disable
```

### Post-Launch Plan

**Monitoring & Iteration**
```markdown
## Post-Launch

### Week 1 Monitoring
**Daily Checks:**
- [ ] Crash rate < 0.5%
- [ ] API response time < 500ms
- [ ] User feedback review
- [ ] Bug triage

**Metrics Dashboard:**
- Favorites added per day
- Favorites removed per day
- List views per day
- Conversion from favorites

### User Feedback Collection
- In-app rating prompt (after 3 uses)
- Feedback form in settings
- Social media monitoring
- App store reviews

### Iteration Plan
**Week 2:** Bug fixes only
**Week 3-4:** Quick wins based on feedback
**Month 2:** Feature improvements (Phase 2)

### Phase 2 Considerations
Based on usage and feedback:
- Collections / folders
- Notes on favorites
- Share favorites
- Export/import
```

### Communication Plan

**Stakeholder Communication**
```markdown
## Communication Plan

### Engineering Team
**Weekly Updates:**
- Progress on PRD items
- Blockers and risks
- Questions for clarification

**Before Launch:**
- Feature walkthrough
- Technical design review
- QA handoff

### Design Team
**Collaboration Points:**
- User research sharing
- Design review at 50%
- Asset delivery deadline

### Stakeholders (Management)
**Milestones:**
- PRD approval → Start date
- Design complete → Week 1
- Beta ready → Week 2
- Launch ready → Week 4

### Users (Launch)
**Channels:**
- In-app message
- Push notification
- App store update notes
- Social media

### Support Team
**Training:**
- Feature walkthrough
- Common issues doc
- Escalation path
```

---

## Referências Úteis

- [Product Management Best Practices](https://www.productplan.com/learn/how-to-write-a-prd/)
- [User Story Guidelines](https://www.mountaingoatsoftware.com/agile/user-stories)
- [RICE Prioritization](https://www.intercom.com/blog/rice-simple-prioritization-for-product-managers/)
- [Product Requirement Checklist](https://www.airfocus.com/prd-template/)
