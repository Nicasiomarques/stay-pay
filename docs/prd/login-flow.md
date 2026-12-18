# PRD: Fluxo de Login (Login Flow)

## Visão Geral

### Descrição
Fluxo completo de autenticação e autorização para o aplicativo StayGo, abrangendo a experiência do usuário desde a tela de login até a sessão ativa, incluindo validação de credenciais, gerenciamento de sessão, recuperação de senha e redirecionamentos inteligentes após autenticação.

### Justificativa do Negócio
- O fluxo de login é o primeiro ponto de contato do usuário com o app após o onboarding
- Uma experiência de login fluida é essencial para a retenção de usuários
- Usuários esperam redirecionamento inteligente após login (voltar para onde estavam)
- Recuperação de senha é funcionalidade essencial para evitar perda de usuários
- Validação em tempo real reduz frustração e melhoras a taxa de conversão
- Login social (Google/Apple) remove barreiras de entrada para novos usuários
- Gerenciamento de sessão transparente (refresh token) evita desconexões inesperadas

### Métricas de Sucesso
- Tempo médio de login bem-sucedido < 8 segundos
- Taxa de abandono na tela de login < 15%
- Taxa de sucesso na primeira tentativa de login > 90%
- Taxa de conversão do "Esqueceu a senha" > 40%
- Taxa de adoção de login social > 25% (quando implementado)
- Tempo de resposta da validação de email em tempo real < 100ms
- Taxa de retenção de usuários (7 dias) > 60%
- NPS (Net Promoter Score) da experiência de login > 40

---

## User Stories

### US-LF-001: Tela de Login com Email e Senha
Como usuário registrado do app, quero fazer login com meu email e senha de forma rápida e segura, para acessar minha conta e continuar minhas reservas.

**Critérios de Aceitação:**
- Dado que o usuário acessa a tela de login
- Então deve ser exibido o logo/branding do StayGo
- E deve ser exibido o título "Bem-vindo de volta"
- E deve ser exibido subtítulo "Entre na sua conta para continuar"

- Dado que o usuário digita email
- Então a validação deve ocorrer em tempo real (formato de email)
- E erro deve ser exibido imediatamente se formato inválido

- Dado que o usuário digita senha
- Então deve haver botão para mostrar/ocultar senha
- E caracteres devem ser mascarados por padrão

- Dado que o usuário clica em "Entrar" com dados válidos
- Então o botão deve mostrar estado de loading
- E deve ser exibido toast "Bem-vindo de volta!" após sucesso
- E deve ocorrer redirecionamento inteligente (veja US-LF-012)

- Dado que o usuário clica em "Entrar" com dados inválidos
- Então deve ser exibido toast "Email ou senha incorretos"
- E campos com erro devem ser destacados
- E não deve ocorrer redirecionamento

### US-LF-002: Validação de Formulário em Tempo Real
Como usuário do app, quero receber feedback imediato sobre erros nos campos do formulário, para corrigir rapidamente e evitar tentativas falhas.

**Critérios de Aceitação:**
- Dado que o usuário digita email com formato inválido
- Então deve ser exibido erro "Email inválido" abaixo do campo
- E o campo deve ser marcado em vermelho

- Dado que o usuário digita email com formato válido
- Então a mensagem de erro deve desaparecer
- E o campo deve voltar ao estado normal

- Dado que o usuário deixa o campo de email vazio
- Então deve ser exibido erro "Email é obrigatório"
- E o botão "Entrar" deve permanecer desabilitado

- Dado que o usuário digita senha com menos de 6 caracteres
- Então deve ser exibido erro "Senha deve ter pelo menos 6 caracteres"

- Dado que todos os campos estão válidos
- Então o botão "Entrar" deve ser habilitado

### US-LF-003: Exibição/Ocultação de Senha
Como usuário do app, quero poder visualizar a senha que digitei para verificar se está correta, evitando erros de digitação.

**Critérios de Aceitação:**
- Dado que o campo de senha está no estado padrão
- Então os caracteres devem ser mascarados com bullets (••••••••)
- E deve ser exibido icone "Eye" (olho aberto)

- Dado que o usuário toca no icone "Eye"
- Então a senha deve ser exibida em texto claro
- E o icone deve mudar para "EyeOff" (olho fechado)

- Dado que o usuário toca no icone "EyeOff"
- Então a senha deve voltar a ser mascarada
- E o icone deve voltar para "Eye"

### US-LF-004: Link para Registro
Como novo usuário do app, quero ser redirecionado facilmente para a tela de cadastro ao acessar a tela de login.

**Critérios de Aceitação:**
- Dado que o usuário está na tela de login
- Então deve ser exibido texto "Não tem conta? Cadastre-se"
- E "Cadastre-se" deve ser um link tocável

- Dado que o usuário toca em "Cadastre-se"
- Então deve ocorrer haptic feedback (leve)
- E a tela deve navegar para "/register"
- E a transição deve ser animada (slide da esquerda)

### US-LF-005: Link para Recuperação de Senha
Como usuário que esqueceu minha senha, quero acessar facilmente a funcionalidade de recuperação a partir da tela de login.

**Critérios de Aceitação:**
- Dado que o usuário está na tela de login
- Então deve ser exibido link "Esqueceu a senha?" alinhado à direita
- E o link deve estar posicionado abaixo do campo de senha
- E o texto deve ser colorido (primary color)

- Dado que o usuário toca em "Esqueceu a senha?"
- Então deve ocorrer haptic feedback (leve)
- E deve ser exibido alert "Recuperação de Senha"
- E mensagem: "Funcionalidade de recuperação de senha estará disponível em breve"
- E botão "OK" deve fechar o alert

### US-LF-006: Login Social (Placeholder)
Como usuário do app, quero ver opções de login social como alternativa rápida de entrada.

**Critérios de Aceitação:**
- Dado que o usuário está na tela de login
- Então deve ser exibido divisor com texto "ou continue com"
- E devem ser exibidos botões para Google e Apple

- Dado que o usuário toca no botão do Google
- Então deve ocorrer haptic feedback (leve)
- E deve ser exibido alert "Em breve"
- E mensagem: "Login com Google estará disponível em breve"

- Dado que o usuário toca no botão da Apple
- Então deve ocorrer haptic feedback (leve)
- E deve ser exibido alert "Em breve"
- E mensagem: "Login com Apple estará disponível em breve"

### US-LF-007: Loading States
Como usuário do app, quero ver feedback visual de carregamento durante o processamento do login, para entender que minha solicitação está sendo processada.

**Critérios de Aceitação:**
- Dado que o usuário clica em "Entrar"
- Então o botão deve mostrar spinner de loading
- E o texto deve mudar para "Entrando..."
- E o botão deve ficar desabilitado
- E todos os inputs devem ficar desabilitados

- Dado que o login é concluído com sucesso
- Então o botão deve voltar ao estado normal
- E os inputs devem ser reabilitados

- Dado que o login falha
- Então o botão deve voltar ao estado normal
- E os inputs devem ser reabilitados
- E o foco deve ser retornado ao campo de email

### US-LF-008: Haptic Feedback
Como usuário do app, quero receber feedback tátil ao interagir com elementos importantes, para ter certeza de que minhas ações foram registradas.

**Critérios de Aceitação:**
- Dado que o usuário toca em qualquer elemento interativo
- Então deve ocorrer haptic feedback leve

- Dado que o usuário clica no botão "Entrar"
- Então deve ocorrer haptic feedback médio ao iniciar

- Dado que o login é concluído com sucesso
- Então deve ocorrer haptic feedback médio (sucesso)

### US-LF-009: Persistência de Sessão
Como usuário do app, quero permanecer logado mesmo após fechar o app, para não precisar digitar minhas credenciais toda vez que abrir o StayGo.

**Critérios de Aceitação:**
- Dado que o usuário faz login com sucesso
- Então o token de acesso deve ser salvo no AsyncStorage
- E o refresh token deve ser salvo no AsyncStorage
- E o HTTP client deve ser configurado com o token

- Dado que o app é fechado e reaberto
- Então deve verificar se há token salvo no AsyncStorage
- E se existir, deve configurar o HTTP client automaticamente
- E o usuário não deve precisar fazer login novamente

### US-LF-010: Renovação Automática de Token
Como usuário do app, quero que minha sessão seja mantida ativa automaticamente, para não ser desconectado no meio de uma reserva.

**Critérios de Aceitação:**
- Dado que uma requisição autenticada retorna erro 401
- Então o HTTP client deve tentar renovar o token automaticamente
- E deve usar o refresh token salvo

- Dado que a renovação é bem-sucedida
- Então o novo token deve ser salvo no AsyncStorage
- E o HTTP client deve ser atualizado com o novo token
- E a requisição original deve ser reexecutada

- Dado que a renovação falha
- Então todos os tokens devem ser removidos do AsyncStorage
- E o usuário deve ser redirecionado para a tela de login
- E deve ser exibido toast "Sessão expirada. Faça login novamente"

### US-LF-011: Redirecionamento Pós-Login com Preferências
Como usuário do app, quero ser redirecionado para a tela apropriada após o login, baseado se já completei o onboarding ou não.

**Critérios de Aceitação:**
- Dado que o usuário faz login com sucesso
- E tem preferências de onboarding salvas (completedAt não é null)
- Então deve ser redirecionado para "/(tabs)" (home)

- Dado que o usuário faz login com sucesso
- E não tem preferências de onboarding salvas
- Então deve ser redirecionado para "/onboarding"

- Dado que há erro ao verificar as preferências
- Então deve ser redirecionado para "/onboarding" (comportamento defensivo)

### US-LF-012: Redirecionamento Inteligente (Deep Link)
Como usuário do app, quero ser redirecionado para a tela que estava tentando acessar antes de fazer login.

**Critérios de Aceitação:**
- Dado que um usuário não autenticado tenta acessar uma rota protegida
- Então deve ser redirecionado para "/auth"
- E a rota de destino deve ser salva como redirect parameter

- Dado que o usuário faz login com sucesso
- E existe um redirect parameter salvo
- Então deve ser redirecionado para a rota salva
- E o redirect parameter deve ser limpo

- Dado que não existe redirect parameter salvo
- Então deve seguir o fluxo padrão (veja US-LF-011)

### US-LF-013: Proteção de Rotas (Auth Guard)
Como desenvolvedor do app, quero que rotas protegidas redirecionem automaticamente para login quando o usuário não está autenticado.

**Critérios de Aceitação:**
- Dado que um usuário sem token tenta acessar "/(tabs)"
- Então deve ser redirecionado para "/auth"
- E a rota original deve ser salva para redirecionamento pós-login

- Dado que um usuário sem token tenta acessar "/favorites"
- Então deve ser redirecionado para "/auth"
- E deve ser exibido AuthGuardScreen com mensagem "Autenticação necessária"

- Dado que um usuário autenticado tenta acessar "/auth"
- Então deve ser redirecionado para "/(tabs)" (já está logado)

### US-LF-014: Tratamento de Erros de Rede
Como usuário do app, quero receber feedback claro quando há problemas de conexão durante o login.

**Critérios de Aceitação:**
- Dado que há erro de conexão ao tentar login
- Então deve ser exibido toast "Erro de conexão. Verifique sua internet"
- E o botão deve voltar ao estado normal

- Dado que o servidor retorna erro 500
- Então deve ser exibido toast "Erro no servidor. Tente novamente mais tarde"

- Dado que há timeout na requisição
- Então deve ser exibido toast "Tempo esgotado. Tente novamente"

### US-LF-015: Mock Login em Desenvolvimento
Como desenvolvedor do app, quero que o login funcione no modo de desenvolvimento mesmo sem backend real.

**Critérios de Aceitação:**
- Dado que o app está em modo desenvolvimento (__DEV__ = true)
- E a requisição de login falha
- Então deve usar mock login
- E deve exibir no console "Mock login - desenvolvimento local"
- E deve redirecionar para a tela apropriada

- Dado que o app está em produção
- Então nunca deve usar mock login
- E deve mostrar erro real ao usuário

---

## Requisitos Funcionais

### FR-LF-001: Componente AuthScreen
**Arquivo:** `app/auth.tsx`
**Finalidade:** Tela principal de login do aplicativo

**Elementos Visuais:**
| Elemento | Tipo | Posição | Comportamento |
|----------|------|---------|---------------|
| Logo/Brand | Container | Topo, centralizado | Quadrado azul com "S" branco, 80x80px |
| Título | Text | Abaixo do logo | "Bem-vindo de volta", bold, 2xl |
| Subtítulo | Text | Abaixo do título | "Entre na sua conta para continuar", base, gray-500 |
| Email Input | Input | Abaixo do subtítulo | Label "Email", placeholder "seu@email.com", icone Mail |
| Senha Input | Input | Abaixo do email | Label "Senha", placeholder "••••••••", icone Lock + Eye |
| Esqueceu Senha | Link | Alinhado à direita, abaixo da senha | "Esqueceu a senha?", primary color |
| Botão Entrar | Button | Abaixo, fullWidth | Primary, lg, texto "Entrar" |
| Divisor | View | Abaixo do botão | Linha + "ou continue com" + linha |
| Botões Sociais | Buttons | Abaixo do divisor | Google e Apple, lado a lado |
| Link Cadastro | Text | Rodapé | "Não tem conta? Cadastre-se" |

**Comportamento:**
- KeyboardAvoidingView para iOS (padding) e Android (height)
- ScrollView com flexGrow para telas pequenas
- keyboardShouldPersistTaps="handled"
- Estado de loading desabilita todos os inputs

### FR-LF-002: Validação de Inputs
**Regras de Validação:**

| Campo | Regra | Mensagem de Erro |
|-------|-------|------------------|
| Email | Obrigatório | "Email é obrigatório" |
| Email | Formato válido (regex: \S+@\S+\.\S+) | "Email inválido" |
| Senha | Obrigatório | "Senha é obrigatória" |
| Senha | Mínimo 6 caracteres | "Senha deve ter pelo menos 6 caracteres" |

**Comportamento de Validação:**
- Validação em tempo real ao digitar (onChangeText)
- Limpeza de erros ao digitar
- Validação final ao submeter formulário

### FR-LF-003: Estados de Loading
**Estado Inicial:**
- Botão: "Entrar", habilitado
- Inputs: habilitados
- Loading: false

**Estado de Loading (Pending):**
- Botão: "Entrando...", desabilitado, com spinner
- Inputs: desabilitados
- Loading: true

**Estado de Sucesso:**
- Botão: volta ao estado inicial
- Redirecionamento ocorre
- Toast: "Bem-vindo de volta!"

**Estado de Erro:**
- Botão: volta ao estado inicial
- Inputs: voltam a ser habilitados
- Toast: "Email ou senha incorretos"
- Foco no campo de email

### FR-LF-004: Hooks de Autenticação
**Hook:** `useLogin` (src/hooks/queries/useAuth.ts)

**Interface:**
```typescript
interface LoginOptions {
  onSuccess?: () => void;
  onError?: () => void;
}

const loginMutation = useLogin(options);
```

**Comportamento:**
- Chama AuthGateway.login() com credenciais
- Em sucesso:
  - Configura token no HTTP client
  - Cachea dados do usuário no React Query
  - Salva tokens no AsyncStorage
  - Exibe toast de sucesso
  - Executa callback onSuccess
- Em erro:
  - Exibe toast de erro
  - Executa callback onError

### FR-LF-005: Persistência de Tokens
**Chaves do AsyncStorage:**
| Chave | Valor | Uso |
|-------|-------|-----|
| @staygo:auth_token | JWT access token | Autenticação de requisições |
| @staygo:refresh_token | Refresh token | Renovação de token |

**Comportamento:**
- Salvo após login bem-sucedido
- Carregado ao iniciar o app (initializeAuth)
- Removido após logout
- Removido quando refresh token falha

### FR-LF-006: Inicialização de Autenticação
**Função:** `initializeAuth()` (src/hooks/queries/useAuth.ts)

**Comportamento:**
- Executado no useEffect do RootLayout
- Lê @staygo:auth_token do AsyncStorage
- Se token existe, configura HTTP client
- Se erro, loga no console mas não quebra o app

### FR-LF-007: Lógica de Redirecionamento
**Fluxo de Decisão:**

```
Login bem-sucedido?
├─ Sim → Verifica preferências de onboarding
│   ├─ Tem preferências (completedAt != null) → Redireciona para /(tabs)
│   └─ Não tem preferências → Redireciona para /onboarding
└─ Não → Mostra erro, permanece na tela
```

**Verificação de Preferências:**
- Chave: @staygo:onboarding_preferences
- Valor: JSON com campo completedAt
- Erro na leitura: redireciona para /onboarding (defensivo)

### FR-LF-008: Componente AuthGuardScreen
**Arquivo:** `src/components/ui/AuthGuardScreen.tsx`
**Finalidade:** Tela de proteção para rotas que requerem autenticação

**Props:**
```typescript
interface AuthGuardScreenProps {
  title?: string;        // Padrão: "Autenticação necessária"
  message?: string;      // Padrão: "Você precisa fazer login..."
  buttonText?: string;   // Padrão: "Fazer Login"
  redirectTo?: string;   // Padrão: "/onboarding"
}
```

**Elementos Visuais:**
| Elemento | Descrição |
|----------|-----------|
| Ícone | Lock animado (pulse), 48x48px, azul |
| Título | Texto 2xl, bold, centralizado |
| Mensagem | Texto base, gray-500, max-w-[300px] |
| Botão | Primary, lg, "Fazer Login" |
| Decorativo | 3 pontos, o último azul (indicando progresso) |

**Animações:**
- Ícone: pulse (1500ms, infinito)
- Título: fadeInDown (500ms, delay 200ms)
- Mensagem: fadeInDown (500ms, delay 400ms)
- Botão: fadeInUp (500ms, delay 600ms)
- Decorativo: fadeIn (1000ms, delay 800ms)

### FR-LF-009: Hook useAuthCheck
**Finalidade:** Verificar autenticação com loading state

**Interface:**
```typescript
const isAuthenticated = useAuthCheck();
// Retorno: boolean | null
// null = carregando
// true = autenticado
// false = não autenticado
```

**Comportamento:**
- Inicializa com null
- Verifica token no AsyncStorage
- Atualiza para true ou false
- Cleanup ao desmontar

### FR-LF-010: Componente AuthLoadingScreen
**Finalidade:** Tela de loading durante verificação de autenticação

**Elementos Visuais:**
- ActivityIndicator (large, primary color)
- Texto "Verificando autenticação..."

**Uso:**
- Exibido enquanto useAuthCheck retorna null
- Substituído pela rota apropriada após verificação

### FR-LF-011: Haptic Feedback
**Função:** `haptics` (src/utils/haptics.ts)

**Métodos:**
```typescript
haptics.light();   // Feedback leve (toques)
haptics.medium();  // Feedback médio (ações principais)
haptics.heavy();   // Feedback forte (sucesso/erro crítico)
```

**Uso no Login Flow:**
- Leve: toques em links, botões sociais
- Médio: clique em "Entrar", login bem-sucedido
- Pesado: não usado no login (reservado para erros críticos)

---

## Requisitos Não-Funcionais

### Performance
- Tempo de resposta da validação em tempo real < 50ms
- Tempo de resposta do botão de login < 100ms
- Animações devem rodar a 60fps
- Carregamento do AsyncStorage < 100ms
- Redirecionamento pós-login < 200ms

### Usabilidade
- Formulário deve ser preenchível com 90% do teclado visível
- Campos devem ter foco automático ao abrir tela
- Tab deve navegar entre campos (email → senha → entrar)
- Enter no último campo deve submeter formulário
- Mensagens de erro devem ser claras e em português
- Tamanho mínimo de toque: 44x44px (iOS HIG)

### Acessibilidade
- Labels de screen reader para todos os inputs
- Foco visível em todos os elementos interativos
- Contraste de cor mínimo 4.5:1 para texto
- Suporte a fontes dinâmicas do sistema
- VoiceOver deve anunciar estados de loading

### Compatibilidade
- iOS 13+
- Android 8+ (API 26+)
- Expo SDK 54
- Diferentes tamanhos de tela (iPhone SE a iPhone 15 Pro Max)

### Segurança
- Senha nunca exibida em texto claro por padrão
- Tokens armazenados de forma segura no AsyncStorage
- HTTPS obrigatório em produção
- Token de acesso tem curta duração (15 min)
- Refresh token tem duração de 7 dias

---

## Requisitos de UI/UX

### Telas Necessárias

#### 1. AuthScreen (Login)
**Arquivo:** `app/auth.tsx`
**Layout:**
- Centralizado, vertical
- Espaçamento consistente (gap-6 entre grupos)
- Padding horizontal de 6 (24px)

**Cores:**
- Fundo: branco (#FFFFFF)
- Texto principal: gray-900 (#171717)
- Texto secundário: gray-500 (#737373)
- Primary: primary (#0E64D2)
- Erro: error (#DC2626)

**Tipografia:**
- Título: 2xl, bold (24px, 700)
- Subtítulo: base, normal (16px, 400)
- Label: small, medium (14px, 500)
- Link: small, semibold (14px, 600)

**Elementos Interativos:**
- Botão Entrar: primary, lg, fullWidth
- Link Cadastro: texto inline com link tocável
- Link Esqueceu Senha: texto inline com link tocável
- Botões Sociais: 56x56px, borda 1.5px, sombra sutil

#### 2. AuthGuardScreen
**Arquivo:** `src/components/ui/AuthGuardScreen.tsx`
**Layout:**
- Centralizado, vertical
- Espaçamento generoso entre elementos
- Padding horizontal de 6 (24px)

**Cores:**
- Fundo: branco (#FFFFFF)
- Ícone: blue-50 (#EFF6FF) com primary
- Texto: gray-900 e gray-500
- Botão: primary

**Animações:**
- Fade in/out suave
- Pulse no ícone para indicar espera
- Staggered animation (elementos aparecem em sequência)

#### 3. AuthLoadingScreen
**Arquivo:** `src/components/ui/AuthGuardScreen.tsx`
**Layout:**
- Centralizado
- Simples e minimalista

**Elementos:**
- ActivityIndicator grande
- Texto explicativo

### Fluxos de Usuário

#### Fluxo 1: Login Bem-Sucedido com Onboarding Completo
```
Usuário abre app → Verifica token (existe) → Já logado → Vai para /(tabs)
Usuário abre app → Verifica token (não existe) → Tela de login
→ Digita email e senha → Clica em "Entrar"
→ Loading no botão → Login bem-sucedido
→ Verifica onboarding (completed)
→ Redireciona para /(tabs)
→ Toast "Bem-vindo de volta!"
```

#### Fluxo 2: Login Bem-Sucedido sem Onboarding
```
Usuário abre app → Tela de login
→ Digita email e senha → Clica em "Entrar"
→ Loading no botão → Login bem-sucedido
→ Verifica onboarding (não completado)
→ Redireciona para /onboarding
→ Toast "Bem-vindo de volta!"
```

#### Fluxo 3: Login com Erro
```
Usuário abre app → Tela de login
→ Digita email inválido → Erro "Email inválido" exibido
→ Corrige email → Digita senha errada → Clica em "Entrar"
→ Loading no botão → Login falha
→ Toast "Email ou senha incorretos"
→ Foco volta ao campo de email
```

#### Fluxo 4: Acesso a Rota Protegida sem Autenticação
```
Usuário clica em "Favoritos" (não logado)
→ Verifica token (não existe)
→ Redireciona para /auth
→ Salva "/(tabs)/favorites" como redirect
→ Usuário faz login
→ Redireciona para "/(tabs)/favorites"
```

#### Fluxo 5: Sessão Persistente
```
Usuário faz login → Tokens salvos no AsyncStorage
→ Fecha o app
→ Reabre o app → initializeAuth lê tokens
→ HTTP client configurado automaticamente
→ Vai diretamente para /(tabs) (já logado)
```

#### Fluxo 6: Token Expirado com Renovação
```
Usuário logado usa o app → Token expira
→ Faz uma ação (ex: favoritar hotel)
→ Requisição retorna 401
→ Interceptor detecta 401
→ Tenta renovar token com refresh token
→ Renovação bem-sucedida
→ Nova requisição com novo token
→ Ação completada (usuário nem percebeu)
```

#### Fluxo 7: Renovação de Token Falha
```
Usuário logado usa o app → Token expira
→ Tenta renovar → Refresh token também expirou
→ Tokens removidos do AsyncStorage
→ HTTP client limpo
→ Redireciona para /auth
→ Toast "Sessão expirada. Faça login novamente"
```

---

## Considerações Técnicas

### Stack Tecnológica
- **Framework:** React Native com Expo SDK 54
- **Roteamento:** Expo Router (file-based)
- **Estado:** React Query + AsyncStorage
- **UI:** NativeWind (Tailwind CSS)
- **Ícones:** Lucide React Native
- **Haptics:** Expo Haptics
- **Animações:** React Native Animatable
- **HTTP Client:** Custom HTTP client com interceptors

### Estrutura de Arquivos
```
app/
├── auth.tsx                    # Tela de login
├── register.tsx                # Tela de registro
└── _layout.tsx                 # Root layout com initializeAuth

src/
├── components/
│   └── ui/
│       ├── AuthGuardScreen.tsx # Tela de proteção de rotas
│       ├── Button.tsx          # Botão reutilizável
│       └── Input.tsx           # Input reutilizável
├── contexts/
│   └── (novo) AuthContext.tsx  # Contexto de autenticação (futuro)
├── hooks/
│   └── queries/
│       └── useAuth.ts          # Hooks de autenticação
├── repositories/
│   └── AuthGateway.ts          # Gateway de autenticação
├── mappers/
│   └── userMapper.ts           # Mappers de usuário
├── types/
│   └── dto/
│       └── auth.dto.ts         # DTOs de autenticação
└── utils/
    └── haptics.ts              # Utilitários de haptic
```

### Integração com Módulos Existentes
- **React Query:** Cache de dados do usuário
- **AsyncStorage:** Persistência de tokens
- **HTTP Client:** Interceptores de 401 e refresh
- **OnboardingContext:** Verificação de preferências
- **BookingContext:** Nenhuma dependência direta

### Mock em Desenvolvimento
- MirageJS fornece rotas de autenticação mockadas
- Flag __DEV__ ativa mock quando API falha
- Útil para desenvolvimento offline
- Removeu dependência de backend para testes de UI

### Tokens e Expiração
| Token | Chave AsyncStorage | Expiração | Renovável |
|-------|--------------------|-----------|-----------|
| Access Token | @staygo:auth_token | 15 minutos | Sim |
| Refresh Token | @staygo:refresh_token | 7 dias | Sim (com rotação) |

### Mensagens de Toast
| Situação | Mensagem | Tipo |
|----------|----------|------|
| Login sucesso | "Bem-vindo de volta!" | success |
| Registro sucesso | "Conta criada com sucesso!" | success |
| Login erro | "Email ou senha incorretos" | error |
| Registro erro | "Erro ao criar conta. Tente novamente" | error |
| Sessão expirada | "Sessão expirada. Faça login novamente" | error |
| Logout | "Sessão encerrada" | info |
| Recuperação senha | "Email de recuperação enviado" | success |

---

## Dependências

### Bloqueia este Feature
- Nenhuma dependência externa - pode ser desenvolvido como módulo base

### Bloqueado por este Feature
- Nenhuma feature é bloqueada - login flow é independente
- No entanto, features que requerem autenticação dependem de login estar funcional

### Dependências Existentes
- `@tanstack/react-query` - Cache de dados
- `@react-native-async-storage/async-storage` - Persistência
- `expo-router` - Roteamento
- `expo-haptics` - Feedback tátil
- `lucide-react-native` - Ícones
- `react-native-animatable` - Animações
- `react-native-toast-message` - Notificações

---

## Critérios de Aceitação do Projeto

### Funcional
- [ ] Tela de login exibe todos os elementos visuais corretamente
- [ ] Validação de email funciona em tempo real
- [ ] Validação de senha funciona em tempo real
- [ ] Botão mostrar/ocultar senha funciona
- [ ] Login com credenciais válidas redireciona corretamente
- [ ] Login com credenciais inválidas mostra erro
- [ ] Link "Esqueceu a senha?" mostra alert placeholder
- [ ] Link "Cadastre-se" navega para tela de registro
- [ ] Botões sociais mostram alert placeholder
- [ ] Loading state funciona corretamente
- [ ] Haptic feedback funciona em todas as interações
- [ ] Tokens são salvos no AsyncStorage após login
- [ ] Tokens são carregados do AsyncStorage ao iniciar app
- [ ] Redirecionamento pós-login verifica onboarding
- [ ] Redirecionamento funciona com e sem preferências
- [ ] AuthGuardScreen exibe corretamente
- [ ] useAuthCheck retorna estados corretos
- [ ] AuthLoadingScreen exibe durante verificação

### Não-Funcional
- [ ] Animações rodam a 60fps
- [ ] Validação em tempo real < 50ms
- [ ] Loading aparece < 100ms após clique
- [ ] Redirecionamento pós-login < 200ms
- [ ] Mensagens de erro são claras e em português
- [ ] Accessibility labels presentes em todos os inputs
- [ ] Contraste de cores atende padrões WCAG
- [ ] Funciona em iOS e Android
- [ ] Funciona em diferentes tamanhos de tela

### Qualidade
- [ ] Código segue padrões do projeto
- [ ] TypeScript types definidos corretamente
- [ ] Nenhum console.log em produção
- [ ] Tratamento adequado de erros
- [ ] Nenhuma senha em logs ou AsyncStorage em texto claro
- [ ] Mock funciona apenas em __DEV__

---

## Anexo: MVP vs Full Feature

### MVP (Sprint Atual - Essencial)
- [x] Tela de login com email e senha
- [x] Validação em tempo real
- [x] Mostrar/ocultar senha
- [x] Link para registro
- [x] Link para recuperação de senha (placeholder)
- [x] Login social (placeholder)
- [x] Loading states
- [x] Haptic feedback
- [x] Persistência de sessão
- [x] Redirecionamento pós-login
- [x] AuthGuardScreen
- [x] useAuthCheck hook
- [x] Tratamento de erros
- [x] Mock login em desenvolvimento

### Fase 2 (Próximo Sprint - Recuperação de Senha)
- [ ] Tela completa de "Esqueceu a senha"
- [ ] Fluxo de envio de email de recuperação
- [ ] Tela de reset de senha com token
- [ ] Validação de força de senha
- [ ] Confirmar nova senha

### Fase 3 (Sprint Futuro - Avançado)
- [ ] Login social real (Google OAuth)
- [ ] Login social real (Apple Sign In)
- [ ] Biometria (Face ID / Touch ID)
- [ ] "Lembrar-me" com período estendido
- [ ] Lista de dispositivos/sessões ativas
- [ ] Revogar sessão específica
- [ ] Session timeout com warning
- [ ] Autenticação de dois fatores (2FA)
- [ ] Verificação de email obrigatória
- [ ] Redirecionamento com deep link

---

## Anexo: Roadmap de Implementação

### Semana 1
- Implementar validações em tempo real
- Ajustar estados de loading
- Refinar haptic feedback
- Testes manuais de fluxos

### Semana 2
- Implementar tela de recuperação de senha
- Integração real com backend
- Testes E2E
- Documentação

### Semana 3
- Login social (Google)
- Biometria
- Lista de dispositivos
- Testes de segurança

---

**Versão:** 1.0
**Data de Criação:** 2026-05-11
**Prioridade:** Alta (Crítico - Ponto de entrada do usuário)
**Status:** 📝 Draft (Em análise)
**Autor:** PM Agent
**Revisado por:** [Aguardando]
**Aprovado por:** [Aguardando]
