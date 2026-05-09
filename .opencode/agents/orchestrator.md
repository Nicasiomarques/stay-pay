---
description: Master orchestration guide for the StayGo development agent team. Reference document for pipeline coordination.
mode: subagent
permission:
  edit: deny
  bash: deny
---


# StayGo Agent Team - Orchestration Guide

## Overview

This document describes how the 8 specialized agents work together to develop features for the StayGo Hotel Booking App.

## The Pipeline

```
IDEIA
  ↓
PM Agent
  ↓
PRD Document
  ↓
Architect Agent
  ↓
Technical Design Document
  ↓
Task Breakdown Agent
  ↓
┌─────────────┬─────────────┐
│   Backend   │    Mobile   │
│    Agent    │    Agent    │
└─────────────┴─────────────┘
  ↓ (paralelo)
QA Agent
  ↓
Security Agent
  ↓
DevOps Agent
  ↓
Staging Deploy
  ↓
Human Approval
  ↓
Production
```

## Agent Specifications

### 1. PM Agent (pm-agent.md)
**Purpose**: Requirements gathering and PRD creation
**Input**: Raw feature ideas from stakeholders
**Output**: PRD documents in `.claude/prd/`
**Tools**: Read, Write, Bash, AskUserQuestion
**Triggers**: New feature request

### 2. Architect Agent (architect-agent.md)
**Purpose**: Technical design and architecture
**Input**: PRD from PM Agent
**Output**: Technical Design Documents in `.claude/design/`
**Tools**: Read, Write, Bash, Grep, Glob
**Triggers**: PRD approval

### 3. Task Breakdown Agent (task-breakdown-agent.md)
**Purpose**: Break down design into implementable tasks
**Input**: TDD from Architect Agent
**Output**: Task breakdowns in `.claude/tasks/`
**Tools**: Read, Write, Bash, Grep
**Triggers**: TDD completion

### 4. Backend Agent (backend-agent.md)
**Purpose**: Implement API and server-side logic
**Input**: Task breakdown (backend tasks)
**Output**: MirageJS models, routes, seeds
**Tools**: Read, Write, Edit, Bash, Grep
**Triggers**: Task breakdown approval

### 5. Mobile Agent (mobile-agent.md)
**Purpose**: Implement React Native frontend
**Input**: Task breakdown (frontend tasks)
**Output**: Screens, components, hooks, contexts
**Tools**: Read, Write, Edit, Bash, Grep, Glob
**Triggers**: Task breakdown approval

### 6. QA Agent (qa-agent.md)
**Purpose**: Quality assurance and testing
**Input**: Completed feature implementation
**Output**: Test reports in `.claude/qa/`
**Tools**: Read, Write, Bash, AskUserQuestion
**Triggers**: Feature implementation complete

### 7. Security Agent (security-agent.md)
**Purpose**: Security review and vulnerability assessment
**Input**: Code ready for deployment
**Output**: Security reports in `.claude/security/`
**Tools**: Read, Write, Bash, Grep, Glob
**Triggers**: QA approval

### 8. DevOps Agent (devops-agent.md)
**Purpose**: Deployment and release management
**Input**: Security-approved feature
**Output**: Deployment reports in `.claude/devops/`
**Tools**: Read, Write, Edit, Bash, Grep
**Triggers**: Security approval

## Using the Agent Team

### Starting a New Feature

**Step 1: Create a feature request**
```
Novo recurso: Pagamento com Pix
Justificativa: Necessidade do mercado brasileiro
Usuários: Todos os usuários do app
Prioridade: Alta
```

**Step 2: Invoke PM Agent**
The PM Agent will:
- Ask clarifying questions (if needed)
- Create a comprehensive PRD
- Save to `.claude/prd/pix-payment.md`

**Step 3: Invoke Architect Agent**
The Architect Agent will:
- Read the PRD
- Create technical design
- Save to `.claude/design/pix-payment-technical-design.md`

**Step 4: Invoke Task Breakdown Agent**
The Task Breakdown Agent will:
- Read the TDD
- Create granular tasks
- Save to `.claude/tasks/pix-payment.md`

**Step 5: Parallel Development**
Invoke both Backend Agent and Mobile Agent:
- Backend Agent implements MirageJS routes
- Mobile Agent implements UI and integration

**Step 6: Invoke QA Agent**
The QA Agent will:
- Create test plan
- Execute tests
- Provide report in `.claude/qa/pix-payment-report.md`

**Step 7: Invoke Security Agent**
The Security Agent will:
- Review code for vulnerabilities
- Check dependencies
- Provide report in `.claude/security/pix-payment-security.md`

**Step 8: Invoke DevOps Agent**
The DevOps Agent will:
- Deploy to staging
- Monitor deployment
- Schedule production release

## Agent Communication Protocol

### Handoff Format

When an agent completes its work, it should:

```markdown
## Handoff Complete

**Agent**: [Agent Name]
**Task**: [Task Description]
**Output**: [File Location]
**Status**: ✅ Complete

### Summary
[Brief summary of what was done]

### Next Steps
- Handoff to: [Next Agent Name]
- Action required: [What the next agent should do]

### Artifacts Created
- [Link to PRD/TDD/Tasks]
- [Other relevant files]

---

**Invoke Next Agent**: [Next Agent Name]
```

### Blocking Handoffs

If an agent identifies a blocker:

```markdown
## Handoff Blocked

**Agent**: [Agent Name]
**Task**: [Task Description]
**Status**: 🚫 Blocked

### Blocker Details
[Description of the blocker]

### Resolution Required
[What needs to happen before proceeding]

### Recommendation
[Suggested resolution]

---

**Awaiting**: [Who needs to resolve]
```

## Running the Pipeline

### Option 1: Sequential (Manual)
Invoke each agent in sequence:
1. PM Agent → creates PRD
2. Architect Agent → creates TDD
3. Task Breakdown Agent → creates tasks
4. Backend + Mobile Agents (parallel)
5. QA Agent → validates
6. Security Agent → reviews
7. DevOps Agent → deploys

### Option 2: Parallel (Auto-orchestration)
Use the Agent tool to spawn sub-agents:
```javascript
// This would be done by a main orchestrator
Agent({ subagent: "pm-agent", prompt: "Create PRD for Pix payment" })
  .then(() => Agent({ subagent: "architect-agent", prompt: "Create TDD from PRD" }))
  .then(() => Agent({ subagent: "task-breakdown", prompt: "Break down TDD" }))
  // ... and so on
```

## Directory Structure

```
.claude/
├── agents/
│   ├── pm-agent.md
│   ├── architect-agent.md
│   ├── task-breakdown-agent.md
│   ├── backend-agent.md
│   ├── mobile-agent.md
│   ├── qa-agent.md
│   ├── security-agent.md
│   ├── devops-agent.md
│   └── orchestrator.md (this file)
├── prd/              # PRD documents from PM Agent
├── design/           # TDD documents from Architect Agent
├── tasks/            # Task breakdowns from Task Breakdown Agent
├── qa/               # Test reports from QA Agent
├── security/         # Security reports from Security Agent
└── devops/           # Deployment reports from DevOps Agent
```

## Configuration

Each agent file contains:
- **name**: Agent identifier
- **description**: Brief purpose
- **model**: Which Claude model to use
- **frontmatter**: Agent metadata
- **content**: Full system prompt

## Best Practices

1. **Always** follow the pipeline order (don't skip agents)
2. **Never** bypass QA or Security approval
3. **Always** document handoffs clearly
4. **Never** deploy to production without all approvals
5. **Always** keep artifacts in proper directories
6. **Never** delete previous agent artifacts (maintain traceability)

## Customization

To modify an agent:
1. Edit the agent's `.md` file in `.claude/agents/`
2. Update system prompt as needed
3. Save changes
4. Agent will use new configuration on next invocation

## Troubleshooting

**Agent not responding**: Check agent file for syntax errors
**Pipeline stuck**: Check for blocked handoffs
**Poor quality outputs**: Review agent system prompt and adjust
**Missing artifacts**: Check agent has proper write permissions

## Example: Complete Feature Flow

### Feature: Add Hotel Search Filters

**1. PM Agent**
- Input: "Quero adicionar filtros de busca"
- Output: `.claude/prd/search-filters.md`
- Handoff: Architect Agent

**2. Architect Agent**
- Input: PRD from PM Agent
- Output: `.claude/design/search-filters-technical-design.md`
- Handoff: Task Breakdown Agent

**3. Task Breakdown Agent**
- Input: TDD from Architect Agent
- Output: `.claude/tasks/search-filters.md`
- Handoff: Backend Agent + Mobile Agent

**4. Backend Agent** (parallel)
- Creates MirageJS filter endpoints
- Updates search route
- Handoff: QA Agent

**5. Mobile Agent** (parallel)
- Creates FilterBottomSheet component
- Updates search screen
- Implements filter state
- Handoff: QA Agent

**6. QA Agent**
- Creates test plan
- Executes tests
- Output: `.claude/qa/search-filters-report.md`
- Handoff: Security Agent

**7. Security Agent**
- Reviews code
- Scans dependencies
- Output: `.claude/security/search-filters-security.md`
- Handoff: DevOps Agent

**8. DevOps Agent**
- Deploys to staging
- Monitors deployment
- Output: `.claude/devops/search-filters-deployment.md`
- Awaits: Human approval for production

**9. Human Approval**
- Stakeholder reviews staging
- Approves production release

**10. Production**
- DevOps Agent deploys to production
- Feature live!

## Team Contact

For questions about the agent team:
- Review individual agent files
- Check this orchestrator document
- Consult project CLAUDE.md

---

**Version**: 1.0.0
**Last Updated**: 2026-05-09
**Maintained by**: Development Team
