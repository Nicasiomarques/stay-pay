# StayGo – Product Requirements Document (PRD)

**Versão:** 1.0  
**Última atualização:** Fevereiro 2025  
**Design de referência:** [Figma – StayGo Hotel Booking App UI](https://www.figma.com/design/HhhgjHUfiMTXW1zE8e7KDH/StayGo-Hotel-Booking-App-UI)

---

## 1. Visão do produto

StayGo é uma aplicação móvel de reserva de hotéis construída em React Native (Expo). O produto permite aos utilizadores pesquisar hotéis, ver detalhes, gerir favoritos, fazer reservas e acompanhar o histórico de estadias, com foco em experiência fluida e personalização.

---

## 2. Objetivos e metas

| Objetivo | Descrição |
|----------|------------|
| **Pesquisa e descoberta** | Permitir pesquisa por localização, datas e filtros (preço, rating, amenidades, tipo de propriedade). |
| **Reserva completa** | Fluxo claro: hotel → quarto → datas → hóspedes → pagamento → confirmação. |
| **Engajamento** | Favoritos, histórico de reservas, promoções e destinos em tendência. |
| **Perfil e personalização** | Perfil do utilizador, preferências e onboarding de preferências de viagem. |

---

## 3. Utilizadores e personas

- **Viajante ocasional:** Pesquisa por destino e datas, compara preços, faz reserva pontual.
- **Viajante frequente:** Usa favoritos, histórico e ofertas last-minute.
- **Utilizador com necessidades específicas:** Filtros de acessibilidade, trabalho remoto, sustentabilidade.

---

## 4. Funcionalidades principais

### 4.1 Navegação e estrutura

- **Tabs:** Home, Favoritos, Reservas, Perfil.
- **Stack:** Detalhe do hotel, pesquisa, calendário, revisão da reserva, pagamento, confirmação.
- **Onboarding:** Fluxo inicial de preferências (budget, estilo de viagem, amenidades).

### 4.2 Home

- Barra de pesquisa (localização, datas, hóspedes).
- Secções: destinos populares, ofertas, last-minute, hotéis em destaque, recentemente vistos.
- Categorias e chips de filtro rápido.

### 4.3 Pesquisa e resultados

- Modal de pesquisa com autocomplete de localização.
- Lista de resultados com filtros (preço, rating, tipo de propriedade, amenidades, distância, acessibilidade, sustentabilidade, work-friendly, pensão).
- Ordenação e chips de filtro aplicados.

### 4.4 Detalhe do hotel

- Galeria de imagens, informação básica, rating, preço.
- Quartos disponíveis, seleção de quarto.
- Amenidades, descrição, avaliações.
- CTA para iniciar reserva.

### 4.5 Fluxo de reserva

- Seleção de quarto (no detalhe do hotel).
- Calendário para check-in/check-out.
- Número de hóspedes (adultos/crianças).
- Revisão da reserva (resumo e total).
- Pagamento (método e dados).
- Confirmação com referência da reserva.

### 4.6 Favoritos

- Lista de hotéis guardados.
- Adicionar/remover a partir de cards e detalhe.

### 4.7 Reservas

- Lista de reservas (próximas, concluídas, canceladas).
- Detalhe de cada reserva e opção de cancelar quando aplicável.

### 4.8 Perfil

- Dados do utilizador, preferências.
- Notificações.
- Integração com fluxo de autenticação (login/registo quando existir).

### 4.9 Filtros avançados

- Preço (slider).
- Rating (estrelas).
- Tipo de propriedade (grid).
- Amenidades (checkboxes).
- Distância, acessibilidade, sustentabilidade, work-friendly, pensão.

---

## 5. Requisitos não funcionais

| Área | Requisito |
|------|-----------|
| **Performance** | Listas (FlatList) otimizadas; imagens com placeholders; tempo de resposta percebido < 2s em ações principais. |
| **Offline** | Dados em cache (React Query); estado de reserva em contexto; mensagens claras sem rede. |
| **Acessibilidade** | Labels, hints e roles em elementos interativos; áreas de toque ≥ 44pt; suporte a leitores de ecrã. |
| **Segurança** | Dados sensíveis (tokens) em SecureStore; validação de inputs; HTTPS em produção. |
| **Plataformas** | iOS e Android; opção web (Expo Web). |
| **Internacionalização** | Estrutura preparada para múltiplos idiomas (strings centralizadas). |

---

## 6. Stack tecnológica (resumo)

| Categoria | Tecnologia | Uso principal |
|-----------|------------|----------------|
| Framework | React Native 0.81 + Expo SDK 54 | App nativa multiplataforma |
| Navegação | Expo Router ~6 | Rotas baseadas em ficheiros |
| Linguagem | TypeScript ~5.9 | Tipagem e manutenção |
| Estilo | NativeWind 4 + Tailwind 3 | Estilos utilitários (className) |
| Estado servidor | TanStack React Query 5 | Cache, fetching, mutations |
| Estado cliente | React Context | Booking, Onboarding |
| Ícones | Lucide React Native | Ícones consistentes |
| Animação | Lottie, Reanimated, Gesture Handler | Animações e gestos |
| Armazenamento | AsyncStorage | Preferências, favoritos locais |
| Mock API | MirageJS | Desenvolvimento sem backend |
| HTTP | Fetch (httpClient) | Chamadas API com interceptors |
| UI adicional | Blur, Linear Gradient, Toast, Safe Area | Efeitos e feedback |

---

## 7. Escopo e limites

**Incluído neste PRD:**

- UI/UX conforme Figma e fluxos descritos.
- Integração com API mock (MirageJS).
- Fluxo de reserva completo em cliente.
- Filtros, pesquisa e listagens.
- Gestão de favoritos e reservas em lista/detalhe.

**Fora de escopo (ou fase posterior):**

- Backend real (API própria).
- Pagamentos reais (gateways).
- Autenticação social/SSO.
- Push notifications em produção.
- Conteúdo multilingue completo.

---

## 8. Métricas de sucesso (sugestão)

- Conclusão do fluxo de reserva (taxa de conversão).
- Tempo médio na pesquisa até seleção de hotel.
- Uso de favoritos e de filtros.
- Taxa de retorno (sessões por utilizador).
- Avaliação em lojas (App Store / Play Store).

---

## 9. Documentos relacionados

- [ARCHITECTURE.md](./ARCHITECTURE.md) – Arquitetura e camadas.
- [DATA-LAYER.md](./DATA-LAYER.md) – Gateways, mappers, React Query.
- [DEVELOPMENT-GUIDE.md](./DEVELOPMENT-GUIDE.md) – Guia de desenvolvimento e tecnologias.
- [DEVELOPMENT-GUIDELINES.md](./DEVELOPMENT-GUIDELINES.md) – Boas práticas e padrões.
- [SCREENS.md](./SCREENS.md) – Descrição das telas.
- [COMPONENTS.md](./COMPONENTS.md) – Inventário de componentes.
