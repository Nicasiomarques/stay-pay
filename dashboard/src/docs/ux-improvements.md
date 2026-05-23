# Análise de UX - Dashboard StayGo

## Visão Geral

Este documento apresenta uma análise detalhada dos componentes de UI do dashboard (tabelas, formulários e modais) com proposta de melhorias para otimizar a experiência do usuário.

---

## 1. TABELAS

### 1.1 HotelsTable (e StaffTable)

#### ❌ ANTES (Problemas Identificados)

| # | Problema | Impacto |
|---|----------|---------|
| 1 | **Sem busca/filtro** - usuário não consegue encontrar registros rapidamente | Alto |
| 2 | **Sem paginação** - carrega todos os registros de uma vez | Médio |
| 3 | **Ordenação confusa** - só aparece símbolo ↑↓ no header, sem destaque visual | Baixo |
| 4 | **Sem indicadores de carga** - usuário não sabe se dados estão carregando | Alto |
| 5 | **Click na linha conflita com botões de ação** - acidentalmente abre detalhes ao tentar editar | Médio |
| 6 | **Empty state básico** - apenas texto, sem ilustração ou call-to-action | Baixo |
| 7 | **Sem seleção múltipla** - impossível fazer ações em bulk (ex: excluir vários) | Médio |

#### ✅ DEPOIS (Melhorias Propostas)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  🔍 Buscar hotels...              │ Categoria: Todas ▼ │ ✕ Limpar          │
├─────────────────────────────────────────────────────────────────────────────┤
│  Mostrando 12 de 156 resultados   │ Página 1 de 13          < 1 2 3 ... >  │
├─────────────────────────────────────────────────────────────────────────────┤
│  ☐ │ Nome              │ Localização    │ Rating │ Preço    │ Categoria  │
│  ─────────────────────────────────────────────────────────────────────────  │
│  ☐ │ 🏨 Epic Sana     │ Luanda         │ ⭐4.8  │ 180.000  │ Luxury     │
│  ☐ │ 🏨 Hotel XYZ      │ Benguela       │ ⭐4.2  │ 85.000   │ Hotel      │
│  ...                                                                     │
├─────────────────────────────────────────────────────────────────────────────┤
│  [Selecionar Todos]  [Excluir Selecionados (0)]     Ações em bulk          │
└─────────────────────────────────────────────────────────────────────────────┘
```

| # | Melhoria | Benefício |
|---|----------|-----------|
| 1 | **Busca em tempo real** - filtrando enquanto digita | Encontra registros em segundos |
| 2 | **Paginação virtual** - carrega só o necessário | Performance até 10x melhor |
| 3 | **Ordenação com highlight** - coluna ativa destacada + tooltip | Visual mais claro |
| 4 | **Skeleton loading** - animação de carrega | Feedback visual imediato |
| 5 | **Separar ações** - click só na linha, botões separados | Evita acidentes |
| 6 | **Empty state rico** - ilustração + botão de ação | Usuário sabe o que fazer |
| 7 | **Checkbox para seleção** - ações em bulk | Produtividade |

---

## 2. FORMULÁRIOS

### 2.1 StaffForm

#### ❌ ANTES (Problemas Identificados)

| # | Problema | Impacto |
|---|----------|---------|
| 1 | **Validação só no submit** - usuário só vê erro ao clicar botão | Médio |
| 2 | **Labels pouco claras** - não indica formato esperado | Médio |
| 3 | **Sem máscara de telefone** - usuário pode digitar formato errado | Alto |
| 4 | **Campos sem ajuda contextual** - placeholder genérico | Baixo |
| 5 | **Botão única cor** - não diferencia primária de secundária visualmente | Baixo |
| 6 | **Sem progresso visual** - formulário parece longo e cansativo | Médio |

#### ✅ DEPOIS (Melhorias Propostas)

```
┌─────────────────────────────────────────────────────────────────┐
│  Novo Funcionário                                          2/2  │
│  ──────────────────────────  ●────────────────●────────────  │
├─────────────────────────────────────────────────────────────────┤
│  Nome Completo *                                              │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ João Manuel                                           │   │
│  └─────────────────────────────────────────────────────────┘   │
│  ✓Nome válido (mínimo 2 caracteres)                           │
│                                                                 │
│  Email *                                                       │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ joao@staygo.ao                                          │   │
│  └─────────────────────────────────────────────────────────┘   │
│  ✓Email格式 válida                                           │
│                                                                 │
│  Telefone (+244 XXX XXX XXX)                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ +244 923 456 789                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│  ✓Formato correto                                             │
│                                                                 │
│  Cargo *                                                       │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ Rececionista                                       ▼    │   │
│  └─────────────────────────────────────────────────────────┘   │
│  ───────────────────────────────────────────────────────────   │
│  [Cancelar]                            [💾 Salvar Funcionário] │
└─────────────────────────────────────────────────────────────────┘
```

| # | Melhoria | Benefício |
|---|----------|-----------|
| 1 | **Validação em tempo real** - feedback instantâneo | Reduz erros, frustração |
| 2 | **Máscara de telefone** - formata automaticamente | Evita erros de digitação |
| 3 | **Campos com autocomplete** - sugestões de dados existentes | Agiliza preenchimento |
| 4. | **Help text contextual** - indica formato esperado abaixo do campo | Reduce tentativas |
| 5 | **Indicador de progresso** - stepper mostra quantos campos faltam | MotivaCompletion |
| 6 | **Botão com ícone + loading state** - feedback claro da ação | Melhora percepção |

---

### 2.2 HotelModal (Formulário Longo com Tabs)

#### ❌ ANTES (Problemas Identificados)

| # | Problema | Impacto |
|---|----------|---------|
| 1 | **5 tabs sem indicador de progresso** - usuário não sabe quanto falta | Alto |
| 2 | **Salvar só funciona na tab "Info"** - comportamento confuso | Alto |
| 3 | **Sem validação entre tabs** - pode avançar com erros | Médio |
| 4 | **Sem autosave** - perde tudo se fechar sem salvar | Alto |
| 5 | **Tabs não bloqueiam** - usuário pode navegar livremente com erros | Médio |
| 6 | **Imagens sem preview** - URL de imagem não mostra thumbnail | Médio |

#### ✅ DEPOIS (Melhorias Propostas)

```
┌────────────────────────────────────────────────────────────────────┐
│  ✕                                                          50%   │
│  ───────────●────────────●───────────●───────────●───────────   │
│  INFO    COMODIDADES    FOTOS       PREÇOS       QUARTOS         │
├────────────────────────────────────────────────────────────────────┤
│  ● Preencha as informações do hotel                                │
│  ───────────────────────────────────────────────────────────────── │
│  Nome do Hotel *                                                    │
│  [________________________] ✓                                     │
│                                                                     │
│  Descrição *                                                       │
│  [________________________] ✓                                     │
│  [________________________]                                        │
│  [________________________]                                        │
│  → Mínimo 10 caracteres                                            │
│                                                                     │
│  ───────────────────────────────────────────────────────────────── │
│  ⚠️ 2 campos com erros                      [Próximo: Comodidades]│
└────────────────────────────────────────────────────────────────────┘
```

| # | Melhoria | Benefício |
|---|----------|-----------|
| 1 | **Stepper visual** - mostra progresso entre tabs | Orientação clara |
| 2 | **Validação antes de avançar** - bloqueia tabs seguintes se há erros | Evita rework |
| 3. | **Autosave temporário** - salva draft no localStorage automaticamente | Não perde dados |
| 4. | **Preview de imagens** - mostra thumbnail da URL inserida | Valida antes de salvar |
| 5. | **Botão "Próximo" intuitivo** - em vez de salvar na última tab | Fluxo natural |
| 6. | **Resumo antes de salvar** - mostra tudo que será criado em uma screen | Confirmação final |

---

## 3. MODAIS

### 3.1 RoomModal

#### ❌ ANTES (Problemas Identificados)

| # | Problema | Impacto |
|---|----------|---------|
| 1 | **Sem feedback de sucesso/erro** - usuário não sabe se salvou | Alto |
| 2. | **Fechar sem confirmação** - pode perder dados não salvos | Médio |
| 3. | **Campo numérico sem formatação** - preço sem separador de milhar | Baixo |
| 4. | **Capacidade como input livre** - pode criar valores inválidos (0, 1000) | Médio |
| 5. | **Sem preview** - não mostra como quarto ficará antes de salvar | Baixo |

#### ✅ DEPOIS (Melhorias Propostas)

```
┌─────────────────────────────────────────────────────────────────┐
│  ✕ Novo Quarto                                           [?]  │
├─────────────────────────────────────────────────────────────────┤
│  Tipo de Quarto *                                                 │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │ Standard                                   ▼            │    │
│  │ ○ Standard    ● Deluxe    ○ Suite    ○ Presidential    │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                     │
│  Preço por Noite (AOA) *                                         │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │ 25.000,00                                                │    │
│  └─────────────────────────────────────────────────────────┘    │
│  💡 Preço médio para este tipo: 22.000 AOA                       │
│                                                                     │
│  Capacidade (hóspedes) *                                        │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │ 2                                      (-)[  2  ](+)    │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                     │
│  ─────────────────────────────────────────────────────────────    │
│  PREVIEW: 🛏️ Quarto Standard • 2 hóspedes • 25.000 AOA          │
│  ─────────────────────────────────────────────────────────────    │
│                              [Cancelar]    [💾 Criar Quarto]      │
└─────────────────────────────────────────────────────────────────┘
```

| # | Melhoria | Benefício |
|---|----------|-----------|
| 1 | **Spinner + toast** - feedback claro de sucesso/erro | Confiança na ação |
| 2 | **Confirm ao fechar** - dialog se houver mudanças não salvas | Evita perda de dados |
| 3 | **Input com stepper** - (+) (-) para capacidade, não digita | Evita valores inválidos |
| 4 | **Sugestão de preço** - mostra média do tipo seleccionado | Guia decisão |
| 5 | **Preview em tempo real** - mostra resumo antes de confirmar | Validação visual |

---

## 4. PLANO DE AÇÃO - IMPLEMENTAÇÃO

### Fase 1: Tables (Semana 1)

| Prioridade | Item | Esforço | Arquivo |
|------------|------|---------|---------|
| 🔴 Alta | Adicionar busca em tempo real | 4h | HotelsTable.tsx, StaffTable.tsx |
| 🔴 Alta | Implementar paginação | 6h | HotelsTable.tsx, StaffTable.tsx |
| 🟡 Média | Adicionar skeleton loading | 2h | HotelsTable.tsx |
| 🟡 Média | Separar click da linha de ações | 2h | HotelsTable.tsx |
| 🟢 Baixa | Melhorar empty state com CTA | 1h | HotelsTable.tsx |

### Fase 2: Forms (Semana 2)

| Prioridade | Item | Esforço | Arquivo |
|------------|------|---------|---------|
| 🔴 Alta | Validação em tempo real (inline) | 4h | StaffForm.tsx, HotelModal.tsx |
| 🔴 Alta | Adicionar máscaras (telefone) | 2h | StaffForm.tsx |
| 🟡 Média | Adicionar autocomplete/dropdown para Cargo | 2h | StaffForm.tsx |
| 🟡 Média | Indicador de progresso (stepper) no HotelModal | 4h | HotelModal.tsx |
| 🟢 Baixa | Melhorar feedback visual dos botões | 1h | StaffForm.tsx |

### Fase 3: Modals (Semana 3)

| Prioridade | Item | Esforço | Arquivo |
|------------|------|---------|---------|
| 🔴 Alta | Adicionar confirmação ao fechar com mudanças | 3h | HotelModal.tsx, RoomModal.tsx |
| 🔴 Alta | Autosave no localStorage | 4h | HotelModal.tsx |
| 🟡 Média | Preview de imagens (thumbnail) | 2h | HotelModal.tsx |
| 🟡 Média | Input com stepper para capacidade | 2h | RoomModal.tsx |
| 🟢 Baixa | Toast notifications para feedback | 2h | Global |

---

## 5. RESUMO VISUAL: IMPACTO POR COMPONENTE

```
┌─────────────────┬──────────────────────────────────────────────────────────┐
│ COMPONENTE      │ UX ANTES                              UX DEPOIS          │
├─────────────────┼──────────────────────────────────────────────────────────┤
│ Tables          │ • Busca inexistente                • Busca instantânea  │
│                 │ • Carrega tudo de uma vez         • Paginação virtual   │
│                 │ • Sem feedback de carga           • Skeleton loading    │
│                 │ • Ações conflitam com click        • Click e ações sep.  │
├─────────────────┼──────────────────────────────────────────────────────────┤
│ Forms           │ • Erro só no submit                • Validação inline    │
│                 │ • Input livre para telefone        • Máscara automática  │
│                 │ • Labels genéricos                 • Help text contextual│
│                 │ • Formulário longo sem progresso   • Stepper visual     │
├─────────────────┼──────────────────────────────────────────────────────────┤
│ Modais          │ • Salvar conflita entre tabs        • Validação entre    │
│                 │ • Perde dados ao fechar            • Autosave + confirm │
│                 │ • URL imagem não mostra preview    • Thumbnail preview   │
│                 │ • Sem feedback de sucesso          • Toast + Spinner     │
└─────────────────┴──────────────────────────────────────────────────────────┘
```

---

## 6. MÉTRICAS DE SUCESSO

| Indicador | Meta |
|-----------|------|
| Tempo médio para encontrar registro | -60% (de 15s para 6s) |
| Taxa de erro em formulários | -40% |
| Satisfação do usuário (NPS) | +15 pontos |
| Tempo para completar formulário | -30% |

---

## 7. PRÓXIMOS PASSOS

1. **Revisar com Stakeholder** - Validar prioridades
2. **Criar tarefas no GitHub** - Paralelizar desenvolvimento
3. **Implementar Fase 1** - Tables
4. **Testar com usuários** - Validar melhorias
5. **Iterar** - Ajustar baseado em feedback

---

*Documento criado em: 2026-05-19*
*Próxima revisão: 2026-05-26*