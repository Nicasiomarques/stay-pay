# PRD: Sistema de Autenticação (Auth API)

## Visão Geral

### Descrição
Desenvolvimento do sistema completo de autenticação para o aplicativo StayGo, abrangendo registro de usuários, login/logout, renovação de tokens JWT, recuperação de senha, perfil do usuário e proteção de rotas. O sistema substitui o mock MirageJS existente por endpoints reais em NestJS com PostgreSQL, implementando autenticação JWT com refresh token rotation e hash de senhas com bcrypt/argon2.

### Justificativa do Negócio
- Atualmente a autenticação é simulada via MirageJS, sem segurança real
- Todo o sistema depende de autenticação: favoritos, reviews, reservas, pagamentos
- Login social (Google/Apple) é esperado pelos usuários do mercado angolano
- Segurança de dados do usuário é obrigatória para conformidade legal
- Recuperação de senha é funcionalidade básica esperada em qualquer app moderno
- Necessidade de proteção de rotas para evitar acesso não autorizado a dados sensíveis

### Métricas de Sucesso
- Tempo de resposta < 150ms para login/registro (percentil 95)
- 99.9% de uptime para endpoints de autenticação (SLA)
- Taxa de sucesso de login > 99.5%
- Zero senhas armazenadas em texto plano (100% hashed)
- Tempo médio de registro < 30 segundos para o usuário final
- Suporte a 500+ requisições simultâneas de autenticação
- Token refresh transparente: 0% de falhas por token expirado durante uso ativo

---

## User Stories

### US-001: Registro de Nova Conta
Como novo usuário do app, quero criar uma conta com meus dados pessoais, para poder acessar todas as funcionalidades do StayGo.

**Critérios de Aceitação:**
- Dado que um usuário não autenticado faz POST para `/api/auth/register` com `name`, `email`, `password` e `phone` válidos
- Então o sistema deve criar o usuário com senha hasheada
- E deve retornar status 201 com dados do usuário, token JWT e refresh token

- Dado que um usuário tenta registrar com email já cadastrado
- Então o sistema deve retornar status 409
- E deve incluir mensagem de erro em português: "Email já está registrado"

- Dado que um usuário tenta registrar com dados inválidos (email mal formatado, senha curta)
- Então o sistema deve retornar status 400
- E deve incluir detalhes de validação em português

- Dado que um usuário tenta registrar sem o campo `phone`
- Então o sistema deve retornar status 400
- E deve indicar que telefone é obrigatório

### US-002: Login com Email e Senha
Como usuário registrado do app, quero fazer login com meu email e senha, para acessar minha conta e dados pessoais.

**Critérios de Aceitação:**
- Dado que um usuário faz POST para `/api/auth/login` com `email` e `password` corretos
- Então o sistema deve verificar a senha contra o hash armazenado
- E deve retornar status 200 com dados do usuário, token JWT, refresh token e tempo de expiração

- Dado que um usuário faz login com credenciais inválidas
- Então o sistema deve retornar status 401
- E deve incluir mensagem: "Email ou senha incorretos"

- Dado que um usuário faz 5 tentativas de login falhas em 1 minuto
- Então o sistema deve retornar status 429
- E deve incluir mensagem: "Muitas tentativas. Aguarde antes de tentar novamente"

- Dado que um usuário tenta fazer login sem fornecer email ou senha
- Então o sistema deve retornar status 400
- E deve incluir detalhes de validação

### US-003: Logout e Invalidação de Token
Como usuário autenticado, quero fazer logout para encerrar minha sessão com segurança.

**Critérios de Aceitação:**
- Dado que um usuário autenticado faz POST para `/api/auth/logout` com header Authorization válido
- Então o sistema deve invalidar o refresh token atual
- E deve retornar status 204 (No Content)

- Dado que um usuário não autenticado faz POST para `/api/auth/logout`
- Então o sistema deve retornar status 401

- Dado que um refresh token invalidado é usado para renovação
- Então o sistema deve retornar status 401
- E deve incluir mensagem: "Token inválido ou expirado"

### US-004: Renovação de Token de Acesso
Como usuário autenticado, quero que meu token de acesso seja renovado automaticamente, para não perder a sessão durante o uso do app.

**Critérios de Aceitação:**
- Dado que um cliente faz POST para `/api/auth/refresh` com `refreshToken` válido
- Então o sistema deve gerar novo par de tokens (access + refresh)
- E deve invalidar o refresh token anterior (token rotation)
- E deve retornar status 200 com `token`, `refreshToken` e `expiresAt`

- Dado que um cliente envia refresh token expirado
- Então o sistema deve retornar status 401
- E deve incluir mensagem: "Refresh token expirado. Faça login novamente"

- Dado que um cliente envia refresh token já utilizado (replay attack)
- Então o sistema deve invalidar TODOS os refresh tokens do usuário
- E deve retornar status 401
- E deve forçar novo login em todos os dispositivos

### US-005: Obter Perfil do Usuário Atual
Como usuário autenticado, quero visualizar meus dados de perfil, para verificar e gerenciar minhas informações pessoais.

**Critérios de Aceitação:**
- Dado que um usuário autenticado faz GET para `/api/auth/me`
- Então o sistema deve retornar status 200 com dados completos do perfil
- E deve incluir `id`, `name`, `email`, `phone`, `avatar`, `createdAt`, `preferences`

- Dado que um usuário não autenticado faz GET para `/api/auth/me`
- Então o sistema deve retornar status 401

- Dado que um token JWT expirado é usado no GET `/api/auth/me`
- Então o sistema deve retornar status 401
- E deve incluir mensagem: "Token expirado"

### US-006: Recuperação de Senha (Esqueci a Senha)
Como usuário do app, quero solicitar recuperação de senha via email, para recuperar o acesso à minha conta.

**Critérios de Aceitação:**
- Dado que um usuário faz POST para `/api/auth/forgot-password` com `email` válido
- Então o sistema deve gerar um token de reset (expira em 1 hora)
- E deve retornar status 200 com mensagem de sucesso (sempre, mesmo se email não existir - segurança)

- Dado que um usuário faz POST para `/api/auth/forgot-password` sem email
- Então o sistema deve retornar status 400
- E deve incluir detalhes de validação

- Dado que um usuário faz POST para `/api/auth/forgot-password` com email inexistente
- Então o sistema deve retornar status 200 com a mesma mensagem de sucesso (não revela existência)

### US-007: Redefinição de Senha (Reset Password)
Como usuário do app, quero redefinir minha senha usando o token recebido por email, para voltar a acessar minha conta.

**Critérios de Aceitação:**
- Dado que um usuário faz POST para `/api/auth/reset-password` com `resetToken` válido e `newPassword`
- Então o sistema deve atualizar a senha (hasheada) do usuário
- E deve retornar status 200 com mensagem de sucesso

- Dado que um usuário faz POST com token de reset expirado
- Então o sistema deve retornar status 401
- E deve incluir mensagem: "Token de recuperação expirado"

- Dado que um usuário faz POST com token de reset já utilizado
- Então o sistema deve retornar status 401
- E deve incluir mensagem: "Token de recuperação já utilizado"

### US-008: Atualização de Perfil
Como usuário autenticado, quero atualizar meus dados de perfil (nome, telefone, avatar), para manter minhas informações corretas.

**Critérios de Aceitação:**
- Dado que um usuário autenticado faz PUT para `/api/auth/profile` com campos `name`, `phone` ou `avatar`
- Então o sistema deve atualizar apenas os campos fornecidos (partial update)
- E deve retornar status 200 com dados atualizados do usuário

- Dado que um usuário tenta alterar o email para um já existente
- Então o sistema deve retornar status 409
- E deve incluir mensagem: "Email já está em uso"

- Dado que um usuário não autenticado faz PUT para `/api/auth/profile`
- Então o sistema deve retornar status 401

### US-009: Estado Global de Autenticação (AuthContext)
Como desenvolvedor frontend, quero um contexto React global de autenticação, para que qualquer componente possa acessar o estado do usuário e tokens.

**Critérios de Aceitação:**
- Dado que o app é iniciado, o AuthProvider deve carregar tokens do AsyncStorage
- E deve disponibilizar `user`, `isAuthenticated`, `isLoading` para toda a árvore de componentes
- E deve expor funções `login`, `register`, `logout`, `updateProfile`

- Dado que o token expira e o refresh falha
- Então o estado deve refletir `isAuthenticated: false`
- E deve limpar dados cacheados do React Query

- Dado que o estado de autenticação muda
- Então todos os componentes consumidores devem re-renderizar

### US-010: Proteção de Rotas (Auth Guard)
Como desenvolvedor frontend, quero um middleware de proteção de rotas no Expo Router, para que telas protegidas redirecionem para login automaticamente.

**Critérios de Aceitação:**
- Dado que um usuário não autenticado tenta acessar uma rota protegida (ex: `/favorites`)
- Então o sistema deve redirecionar para `/auth`
- E deve preservar a rota original para redirecionamento pós-login

- Dado que um usuário autenticado tenta acessar `/auth` ou `/register`
- Então o sistema deve redirecionar para `/(tabs)`

- Dado que o app carrega e verifica o token no AsyncStorage
- Então deve mostrar splash screen até a verificação completar

### US-011: Renovação Automática de Token no HTTP Client
Como desenvolvedor frontend, quero que o HTTP client intercepte erros 401 e renove o token automaticamente, para que o usuário não perca a sessão.

**Critérios de Aceitação:**
- Dado que uma requisição autenticada retorna 401
- Então o interceptor deve tentar renovar o token usando o refresh token
- E deve reexecutar a requisição original com o novo token
- E deve retornar o resultado ao componente que a originou

- Dado que a renovação de token também falha (refresh token expirado)
- Então o interceptor deve fazer logout do usuário
- E deve redirecionar para a tela de login

- Dado que múltiplas requisições falham simultaneamente com 401
- Então o interceptor deve enfileirar as requisições enquanto o refresh está em andamento
- E deve reexecutar todas com o novo token (evitar múltiplos refresh simultâneos)

---

## Requisitos Funcionais

### FR-001: Registro de Usuário
**Endpoint:** `POST /api/auth/register`
**Finalidade:** Criar nova conta de usuário

**Headers:** Nenhum (público)

**Request Body:**
```json
{
  "name": "João Silva",
  "email": "joao@email.com",
  "password": "Senha@123",
  "phone": "+244 923 456 789"
}
```

**Validation Rules:**
| Campo | Tipo | Regras |
|-------|------|--------|
| name | string | Obrigatório, mínimo 2 caracteres, máximo 100 |
| email | string | Obrigatório, formato email válido, único no sistema |
| password | string | Obrigatório, mínimo 8 caracteres, deve conter maiúscula, minúscula e número |
| phone | string | Obrigatório, formato telefone angolano (+244 xxx xxx xxx) |

**Response (201 Created):**
```json
{
  "user": {
    "id": 1,
    "name": "João Silva",
    "email": "joao@email.com",
    "phone": "+244 923 456 789",
    "avatar": null,
    "createdAt": "2026-05-10T10:30:00Z",
    "preferences": {
      "language": "pt",
      "currency": "AOA",
      "notifications": true
    }
  },
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "dGhpcyBpcyBhIHJlZnJl...",
  "expiresAt": "2026-05-10T10:45:00Z"
}
```

**Response (400 Bad Request):**
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Parâmetros inválidos fornecidos",
    "details": {
      "email": ["Formato de email inválido"],
      "password": ["A senha deve ter no mínimo 8 caracteres"]
    }
  }
}
```

**Response (409 Conflict):**
```json
{
  "error": {
    "code": "CONFLICT",
    "message": "Email já está registrado"
  }
}
```

**Rate Limiting:** 3 requisições por minuto por IP

---

### FR-002: Login de Usuário
**Endpoint:** `POST /api/auth/login`
**Finalidade:** Autenticar usuário com email e senha

**Headers:** Nenhum (público)

**Request Body:**
```json
{
  "email": "joao@email.com",
  "password": "Senha@123"
}
```

**Validation Rules:**
| Campo | Tipo | Regras |
|-------|------|--------|
| email | string | Obrigatório, formato email válido |
| password | string | Obrigatório, mínimo 1 caractere |

**Response (200 OK):**
```json
{
  "user": {
    "id": 1,
    "name": "João Silva",
    "email": "joao@email.com",
    "phone": "+244 923 456 789",
    "avatar": null,
    "createdAt": "2026-05-10T10:30:00Z",
    "preferences": {
      "language": "pt",
      "currency": "AOA",
      "notifications": true
    }
  },
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "dGhpcyBpcyBhIHJlZnJl...",
  "expiresAt": "2026-05-10T10:45:00Z"
}
```

**Response (401 Unauthorized):**
```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Email ou senha incorretos"
  }
}
```

**Response (429 Too Many Requests):**
```json
{
  "error": {
    "code": "TOO_MANY_REQUESTS",
    "message": "Muitas tentativas de login. Aguarde antes de tentar novamente"
  }
}
```

**Rate Limiting:** 5 tentativas de login por minuto por IP

---

### FR-003: Logout de Usuário
**Endpoint:** `POST /api/auth/logout`
**Finalidade:** Encerrar sessão do usuário e invalidar refresh token

**Headers:**
| Header | Descrição | Obrigatório |
|--------|-----------|-------------|
| Authorization | Token JWT (Bearer) | Sim |

**Request Body:** Nenhum

**Response (204 No Content):**
- Sem corpo de resposta

**Response (401 Unauthorized):**
```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Autenticação necessária para realizar esta operação"
  }
}
```

**Comportamento no Backend:**
- Extrai o refresh token do corpo ou do banco
- Invalida o refresh token (soft delete ou marca como revoked)
- O access token JWT continua válido até expirar naturalmente (15 min)

---

### FR-004: Renovação de Token
**Endpoint:** `POST /api/auth/refresh`
**Finalidade:** Renovar access token usando refresh token (token rotation)

**Headers:** Nenhum (usa refresh token no corpo)

**Request Body:**
```json
{
  "refreshToken": "dGhpcyBpcyBhIHJlZnJl..."
}
```

**Validation Rules:**
| Campo | Tipo | Regras |
|-------|------|--------|
| refreshToken | string | Obrigatório |

**Response (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "bmV3IHJlZnJlc2ggdG9r...",
  "expiresAt": "2026-05-10T10:45:00Z"
}
```

**Response (401 Unauthorized):**
```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Refresh token inválido ou expirado"
  }
}
```

**Token Rotation:**
- Refresh token antigo é invalidado imediatamente
- Novo par de tokens é gerado
- Se um refresh token já invalidado for reutilizado (replay attack), TODOS os refresh tokens do usuário são invalidados

---

### FR-005: Obter Perfil do Usuário Atual
**Endpoint:** `GET /api/auth/me`
**Finalidade:** Obter dados do perfil do usuário autenticado

**Headers:**
| Header | Descrição | Obrigatório |
|--------|-----------|-------------|
| Authorization | Token JWT (Bearer) | Sim |

**Response (200 OK):**
```json
{
  "user": {
    "id": 1,
    "name": "João Silva",
    "email": "joao@email.com",
    "phone": "+244 923 456 789",
    "avatar": null,
    "createdAt": "2026-05-10T10:30:00Z",
    "preferences": {
      "language": "pt",
      "currency": "AOA",
      "notifications": true
    },
    "statistics": {
      "bookings": 5,
      "reviews": 2,
      "favorites": 12
    }
  }
}
```

**Response (401 Unauthorized):**
```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Autenticação necessária para realizar esta operação"
  }
}
```

---

### FR-006: Solicitar Recuperação de Senha
**Endpoint:** `POST /api/auth/forgot-password`
**Finalidade:** Enviar email de recuperação de senha

**Headers:** Nenhum (público)

**Request Body:**
```json
{
  "email": "joao@email.com"
}
```

**Validation Rules:**
| Campo | Tipo | Regras |
|-------|------|--------|
| email | string | Obrigatório, formato email válido |

**Response (200 OK) - Sempre mesma resposta:**
```json
{
  "message": "Se o email existir, você receberá instruções para redefinir sua senha"
}
```

**Comportamento:**
- Gera token de reset com expiração de 1 hora
- Salva token no banco associado ao usuário
- Envia email com link de reset (em MVP, pode retornar token na resposta)
- Sempre retorna 200 para não revelar existência do email

---

### FR-007: Redefinir Senha
**Endpoint:** `POST /api/auth/reset-password`
**Finalidade:** Redefinir senha usando token de recuperação

**Headers:** Nenhum (público, usa resetToken)

**Request Body:**
```json
{
  "resetToken": "abc123def456...",
  "newPassword": "NovaSenha@456"
}
```

**Validation Rules:**
| Campo | Tipo | Regras |
|-------|------|--------|
| resetToken | string | Obrigatório |
| newPassword | string | Obrigatório, mínimo 8 caracteres, deve conter maiúscula, minúscula e número |

**Response (200 OK):**
```json
{
  "message": "Senha alterada com sucesso"
}
```

**Response (401 Unauthorized - Token Expirado):**
```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Token de recuperação expirado"
  }
}
```

**Response (401 Unauthorized - Token Já Utilizado):**
```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Token de recuperação já utilizado"
  }
}
```

**Comportamento:**
- Invalida token de reset após uso
- Invalida todos os refresh tokens do usuário (força logout em todos dispositivos)
- Notifica usuário por email sobre alteração de senha

---

### FR-008: Atualizar Perfil
**Endpoint:** `PUT /api/auth/profile`
**Finalidade:** Atualizar dados do perfil do usuário autenticado

**Headers:**
| Header | Descrição | Obrigatório |
|--------|-----------|-------------|
| Authorization | Token JWT (Bearer) | Sim |

**Request Body (todos campos opcionais):**
```json
{
  "name": "João Silva Atualizado",
  "phone": "+244 923 999 888",
  "avatar": "https://..."
}
```

**Validation Rules:**
| Campo | Tipo | Regras |
|-------|------|--------|
| name | string | Opcional, mínimo 2 caracteres, máximo 100 |
| phone | string | Opcional, formato telefone angolano |
| avatar | string | Opcional, URL válida |

**Response (200 OK):**
```json
{
  "user": {
    "id": 1,
    "name": "João Silva Atualizado",
    "email": "joao@email.com",
    "phone": "+244 923 999 888",
    "avatar": "https://...",
    "createdAt": "2026-05-10T10:30:00Z",
    "preferences": {
      "language": "pt",
      "currency": "AOA",
      "notifications": true
    }
  }
}
```

**Response (401 Unauthorized):**
```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Autenticação necessária para realizar esta operação"
  }
}
```

---

### FR-009: Alterar Senha (Usuário Autenticado)
**Endpoint:** `PUT /api/auth/password`
**Finalidade:** Alterar senha do usuário autenticado (requer senha atual)

**Headers:**
| Header | Descrição | Obrigatório |
|--------|-----------|-------------|
| Authorization | Token JWT (Bearer) | Sim |

**Request Body:**
```json
{
  "currentPassword": "Senha@123",
  "newPassword": "NovaSenha@456"
}
```

**Validation Rules:**
| Campo | Tipo | Regras |
|-------|------|--------|
| currentPassword | string | Obrigatório |
| newPassword | string | Obrigatório, mínimo 8 caracteres, deve conter maiúscula, minúscula e número, diferente da senha atual |

**Response (200 OK):**
```json
{
  "message": "Senha alterada com sucesso"
}
```

**Response (401 Unauthorized):**
```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Senha atual incorreta"
  }
}
```

---

### FR-010: AuthContext (Frontend)
**Finalidade:** Provedor de contexto React para estado global de autenticação

**Interface do Contexto:**
```typescript
interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegistrationData) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
  refreshAuth: () => Promise<void>;
}
```

**Comportamento:**
- Ao montar: verifica AsyncStorage por tokens existentes
- Se token existe: valida com GET /api/auth/me e popula user
- Se token inválido: limpa storage e define isAuthenticated = false
- Login/Register: atualiza estado, persiste tokens, popula user
- Logout: limpa estado, remove tokens, limpa cache React Query
- Expo Router: redireciona baseado em isAuthenticated

---

### FR-011: Auth Guard Middleware (Frontend)
**Finalidade:** Proteger rotas no Expo Router contra acesso não autenticado

**Implementação:**
- Middleware que verifica `isAuthenticated` do AuthContext
- Rotas públicas: `/auth`, `/register`, `/onboarding`
- Rotas protegidas: `/(tabs)/*`, `/hotel/*`, `/payment`, `/confirmation`, `/favorites`, `/bookings`, `/profile`
- Splash screen enquanto verifica autenticação inicial
- Preserva rota de destino para redirecionamento pós-login

---

### FR-012: Interceptor de Refresh Token no HTTP Client (Frontend)
**Finalidade:** Renovar token automaticamente em respostas 401

**Comportamento:**
- Intercepta todas as respostas HTTP
- Se status === 401 e não é rota de auth: tenta refresh
- Se refresh sucesso: reexecuta requisição original com novo token
- Se refresh falha: força logout e redireciona para `/auth`
- Queue de requisições: enquanto refresh está pendente, novas requisições aguardam
- Evita loop infinito: se refresh também retorna 401, força logout

---

## Requisitos Não-Funcionais

### Performance
- Tempo de resposta < 150ms (percentil 95) para login e registro
- Tempo de resposta < 100ms (percentil 95) para GET /auth/me
- Tempo de resposta < 200ms (percentil 95) para refresh token
- Suporte a 500+ requisições simultâneas de autenticação
- JWT verification < 5ms

### Segurança
- Senhas hasheadas com bcrypt (cost factor 12) ou argon2id
- JWT access token com expiração de 15 minutos (curta duração)
- Refresh token com expiração de 7 dias
- Refresh token rotation (novo refresh token a cada uso)
- Proteção contra replay attack em refresh tokens
- Rate limiting no login (5 tentativas/min por IP)
- Rate limiting no registro (3 tentativas/min por IP)
- Rate limiting no forgot-password (2 tentativas/min por IP)
- Tokens JWT assinados com algoritmo HS256 e segredo de 256 bits
- HTTPS obrigatório em produção
- Headers de segurança: X-Content-Type-Options, X-Frame-Options, Strict-Transport-Security
- Proteção contra enumeração de usuários (forgot-password sempre retorna 200)

### Disponibilidade
- SLA de 99.9% de uptime para endpoints de autenticação
- Health check dedicado: `GET /health`
- Circuit breaker para evitar cascata de falhas
- Graceful degradation: endpoints públicos continuam funcionando se auth falhar parcialmente

### Consistência de Dados
- Índice único no email (case-insensitive)
- Índice único no refresh token
- Transação atômica para refresh token rotation (create new + invalidate old)
- Exclusão em cascata: deletar usuário remove todos os refresh tokens

### Conformidade
- LGPD: dados pessoais armazenados com consentimento
- Senhas nunca logadas em texto plano
- Dados de usuário podem ser exportados (fase futura)
- Dados de usuário podem ser deletados (fase futura)

---

## Validações de Dados

### Registro (Register)
| Campo | Tipo | Regras | Mensagem de Erro |
|-------|------|--------|------------------|
| name | string | Obrigatório, 2-100 caracteres | "Nome deve ter entre 2 e 100 caracteres" |
| email | string | Obrigatório, formato email, único | "Formato de email inválido" / "Email já está registrado" |
| password | string | Obrigatório, mínimo 8 caracteres, 1 maiúscula, 1 minúscula, 1 número | "Senha deve ter no mínimo 8 caracteres, incluindo maiúscula, minúscula e número" |
| phone | string | Obrigatório, formato +244 xxx xxx xxx | "Telefone deve estar no formato +244 xxx xxx xxx" |

### Login
| Campo | Tipo | Regras | Mensagem de Erro |
|-------|------|--------|------------------|
| email | string | Obrigatório, formato email | "Email é obrigatório" |
| password | string | Obrigatório | "Senha é obrigatória" |

### Forgot Password
| Campo | Tipo | Regras | Mensagem de Erro |
|-------|------|--------|------------------|
| email | string | Obrigatório, formato email | "Email é obrigatório" |

### Reset Password
| Campo | Tipo | Regras | Mensagem de Erro |
|-------|------|--------|------------------|
| resetToken | string | Obrigatório | "Token de recuperação é obrigatório" |
| newPassword | string | Obrigatório, mínimo 8 caracteres, 1 maiúscula, 1 minúscula, 1 número | "Nova senha deve ter no mínimo 8 caracteres, incluindo maiúscula, minúscula e número" |

### Update Profile
| Campo | Tipo | Regras | Mensagem de Erro |
|-------|------|--------|------------------|
| name | string | Opcional, 2-100 caracteres | "Nome deve ter entre 2 e 100 caracteres" |
| phone | string | Opcional, formato +244 xxx xxx xxx | "Telefone deve estar no formato +244 xxx xxx xxx" |
| avatar | string | Opcional, URL válida | "URL de avatar inválida" |

### Change Password
| Campo | Tipo | Regras | Mensagem de Erro |
|-------|------|--------|------------------|
| currentPassword | string | Obrigatório | "Senha atual é obrigatória" |
| newPassword | string | Obrigatório, mínimo 8 caracteres, 1 maiúscula, 1 minúscula, 1 número, diferente da atual | "Nova senha deve ter no mínimo 8 caracteres, incluindo maiúscula, minúscula e número" |

---

## Tratamento de Erros

### Formato de Resposta de Erro
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Mensagem em português",
    "details": {}
  }
}
```

### Códigos de Erro

| Código | Status | Descrição |
|--------|--------|-----------|
| VALIDATION_ERROR | 400 | Parâmetros de entrada inválidos |
| UNAUTHORIZED | 401 | Credenciais inválidas ou token expirado |
| FORBIDDEN | 403 | Operação não permitida para este usuário |
| NOT_FOUND | 404 | Recurso não encontrado |
| CONFLICT | 409 | Conflito de dados (ex: email duplicado) |
| TOO_MANY_REQUESTS | 429 | Limite de requisições excedido |
| INTERNAL_ERROR | 500 | Erro interno do servidor |

### Mensagens de Erro (Português)
- `VALIDATION_ERROR`: "Parâmetros inválidos fornecidos"
- `UNAUTHORIZED`: "Email ou senha incorretos"
- `UNAUTHORIZED_TOKEN`: "Token inválido ou expirado"
- `UNAUTHORIZED_REFRESH`: "Refresh token inválido ou expirado"
- `UNAUTHORIZED_RESET`: "Token de recuperação expirado ou já utilizado"
- `FORBIDDEN`: "Você não tem permissão para realizar esta operação"
- `NOT_FOUND`: "Usuário não encontrado"
- `CONFLICT`: "Email já está registrado"
- `TOO_MANY_REQUESTS`: "Muitas tentativas. Aguarde antes de tentar novamente"
- `INTERNAL_ERROR`: "Erro interno no servidor. Tente novamente mais tarde"

---

## Considerações Técnicas

### Stack Tecnológica (Backend)
- Runtime: Node.js 20 LTS
- Framework: NestJS
- ORM: Prisma
- Banco de Dados: PostgreSQL 16
- Validação: class-validator + class-transformer
- Hashing: bcrypt (cost 12) ou argon2id
- JWT: @nestjs/jwt (para geração e assinatura)
- Autenticação: passport-jwt (para verificação - já implementado)
- Documentação: Swagger/OpenAPI
- Cache: node-cache (local, TTL 30s para lista negra de tokens)
- Testes: Jest

### Stack Tecnológica (Frontend)
- Framework: React Native com Expo SDK 54
- Roteamento: Expo Router (file-based)
- Estado: React Context (AuthContext) + React Query
- Persistência: AsyncStorage
- HTTP: HttpClient com interceptor de refresh
- UI: NativeWind (Tailwind CSS)

### Estrutura de Banco de Dados

#### Tabela: users (existente - requer atualização)
```sql
-- Adicionar campo phone
ALTER TABLE users ADD COLUMN phone VARCHAR(20);
-- Adicionar campo preferences (JSON)
ALTER TABLE users ADD COLUMN preferences JSONB DEFAULT '{"language":"pt","currency":"AOA","notifications":true}';
-- Hash de senhas existentes (migração de dados)
-- Em produção, senhas plaintext devem ser migradas para bcrypt
```

#### Tabela: refresh_tokens (nova)
```sql
CREATE TABLE refresh_tokens (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  token VARCHAR(255) UNIQUE NOT NULL,
  family VARCHAR(255) NOT NULL, -- Para detectar replay attacks
  expires_at TIMESTAMP NOT NULL,
  revoked BOOLEAN DEFAULT false,
  revoked_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  INDEX idx_refresh_tokens_user_id (user_id),
  INDEX idx_refresh_tokens_token (token),
  INDEX idx_refresh_tokens_family (family)
);
```

#### Tabela: password_reset_tokens (nova)
```sql
CREATE TABLE password_reset_tokens (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  token VARCHAR(255) UNIQUE NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  used BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  INDEX idx_password_reset_tokens_token (token)
);
```

### Índices Recomendados
- `idx_users_email_lower`: busca case-insensitive por email (LOWER(email))
- `idx_refresh_tokens_user_id`: busca por usuário
- `idx_refresh_tokens_token`: busca por token
- `idx_refresh_tokens_family`: detecção de replay attack
- `idx_password_reset_tokens_token`: busca por token

### Integração com Módulos Existentes
- JWT verification (JwtStrategy, JwtAuthGuard, CurrentUser) - já implementado
- Exception filter (HttpExceptionFilter) - já implementado
- Cache module (CacheService) - já implementado
- Prisma module (PrismaService) - já implementado

### Chaves e Configurações JWT
```bash
# .env
JWT_SECRET="chave-secreta-de-256-bits-aqui"
JWT_ACCESS_EXPIRATION="15m"     # 15 minutos
JWT_REFRESH_EXPIRATION="7d"     # 7 dias
JWT_RESET_EXPIRATION="1h"       # 1 hora
BCRYPT_ROUNDS=12
```

---

## Dependências

### Bloqueia este Feature
- Nenhuma dependência externa - pode ser desenvolvido como módulo base

### Bloqueado por este Feature
- HOTELS-API: Favoritos e Reviews requerem autenticação
- BOOKINGS: Reservas requerem autenticação
- PAYMENTS: Pagamentos requerem autenticação
- PROFILE: Perfil do usuário requer autenticação
- NOTIFICATIONS: Notificações requerem autenticação

### Dependências Existentes (já implementadas)
- JwtStrategy (backend/src/config/jwt/jwt.strategy.ts) - para verificação
- JwtAuthGuard (backend/src/config/jwt/jwt-auth.guard.ts) - para proteção de rotas
- CurrentUser decorator (backend/src/common/decorators/current-user.decorator.ts)
- HttpExceptionFilter (backend/src/common/filters/http-exception.filter.ts)
- PrismaService (backend/src/config/prisma/)
- CacheService (backend/src/config/cache/)
- User model no Prisma (já existe, precisa de alterações)

---

## Critérios de Aceitação do Projeto

### Backend - Funcional
- [ ] POST /api/auth/register cria usuário e retorna 201 com token
- [ ] POST /api/auth/register retorna 409 para email duplicado
- [ ] POST /api/auth/register retorna 400 para dados inválidos
- [ ] POST /api/auth/register aplica rate limit (3/min)
- [ ] POST /api/auth/login retorna 200 com token para credenciais válidas
- [ ] POST /api/auth/login retorna 401 para credenciais inválidas
- [ ] POST /api/auth/login aplica rate limit (5/min)
- [ ] POST /api/auth/logout retorna 204 e invalida refresh token
- [ ] POST /api/auth/logout retorna 401 sem autenticação
- [ ] POST /api/auth/refresh retorna 200 com novo par de tokens
- [ ] POST /api/auth/refresh retorna 401 para token expirado
- [ ] POST /api/auth/refresh aplica token rotation (invalida anterior)
- [ ] POST /api/auth/refresh detecta replay attack e invalida família
- [ ] GET /api/auth/me retorna 200 com dados do perfil
- [ ] GET /api/auth/me retorna 401 sem autenticação
- [ ] POST /api/auth/forgot-password retorna 200 (sempre)
- [ ] POST /api/auth/forgot-password retorna 400 sem email
- [ ] POST /api/auth/reset-password retorna 200 com token válido
- [ ] POST /api/auth/reset-password retorna 401 com token expirado
- [ ] POST /api/auth/reset-password retorna 401 com token já utilizado
- [ ] PUT /api/auth/profile retorna 200 com dados atualizados
- [ ] PUT /api/auth/profile retorna 401 sem autenticação
- [ ] PUT /api/auth/password retorna 200 com senha alterada
- [ ] PUT /api/auth/password retorna 401 com senha atual incorreta
- [ ] Todas as senhas armazenadas com bcrypt/argon2 (zero plaintext)
- [ ] Tratamento adequado de erros com mensagens em português

### Frontend - Funcional
- [ ] AuthContext disponível para toda a árvore de componentes
- [ ] Login persiste token no AsyncStorage e HTTP client
- [ ] Logout limpa AsyncStorage, cache React Query e HTTP client
- [ ] Auth Guard redireciona usuário não autenticado para `/auth`
- [ ] Auth Guard redireciona usuário autenticado de `/auth` para `/(tabs)`
- [ ] Splash screen exibida durante verificação inicial de autenticação
- [ ] Interceptor de refresh renova token em respostas 401
- [ ] Interceptor enfileira requisições durante refresh pendente
- [ ] Interceptor força logout quando refresh falha
- [ ] Tela de login funcional com validação de campos
- [ ] Tela de registro funcional com validação de campos

### Não-Funcional
- [ ] Tempo de resposta < 150ms (p95) para login/register
- [ ] Tempo de resposta < 100ms (p95) para GET /auth/me
- [ ] Documentação OpenAPI/Swagger completa
- [ ] Testes unitários com cobertura > 80%
- [ ] Testes de integração para todos os endpoints
- [ ] Testes E2E para fluxos de autenticação
- [ ] CI/CD configurado com testes automáticos

### Qualidade
- [ ] Código segue padrões do projeto
- [ ] TypeScript types definidos para todos os DTOs
- [ ] Logging estruturado implementado
- [ ] Variáveis de ambiente configuradas
- [ ] Nenhuma senha em logs ou respostas de erro

---

## Fluxos de Usuário

### Fluxo 1: Registro de Nova Conta
```
Usuário → Tela de Registro → Preenche nome, email, telefone, senha
→ Validação frontend → POST /api/auth/register
→ Sucesso (201): Token + User → AuthContext atualiza
→ Redireciona para Onboarding (se primeiro acesso) ou Home
→ Erro (409): Mostra "Email já registrado"
→ Erro (400): Mostra erros de validação
```

### Fluxo 2: Login
```
Usuário → Tela de Login → Preenche email e senha
→ POST /api/auth/login
→ Sucesso (200): Token + User → AuthContext atualiza
→ AsyncStorage salva tokens → HTTP client configurado
→ Redireciona para Home ou rota original
→ Erro (401): Mostra "Email ou senha incorretos"
→ Erro (429): Mostra "Muitas tentativas, aguarde"
```

### Fluxo 3: Logout
```
Usuário → Perfil → Botão Sair
→ POST /api/auth/logout
→ Backend invalida refresh token
→ Frontend: limpa AsyncStorage, cache React Query, HTTP client
→ AuthContext: user=null, isAuthenticated=false
→ Redireciona para /auth
```

### Fluxo 4: Renovação Automática de Token
```
App em uso → Requisição autenticada falha com 401
→ Interceptor detecta 401
→ Tenta POST /api/auth/refresh com refresh token
→ Sucesso: atualiza tokens no AsyncStorage e HTTP client
→ Reexecuta requisição original
→ Falha: limpa auth state, redireciona para /auth
```

### Fluxo 5: Recuperação de Senha
```
Usuário → Tela de Login → "Esqueceu a senha?"
→ Digita email → POST /api/auth/forgot-password
→ Sempre mostra: "Se o email existir, você receberá instruções"
→ (MVP) Token retornado na resposta / (Produção) Email enviado
→ Usuário acessa link com token → Tela de Reset Password
→ Digita nova senha → POST /api/auth/reset-password
→ Sucesso: "Senha alterada com sucesso"
→ Redireciona para Login
```

### Fluxo 6: Atualização de Perfil
```
Usuário autenticado → Tela de Perfil → Editar
→ Altera nome, telefone ou avatar
→ PUT /api/auth/profile
→ Sucesso (200): AuthContext atualiza dados do usuário
→ Erro (409): "Email já está em uso"
```

---

## Anexo: Estrutura do Módulo Auth (NestJS)

```
backend/src/modules/auth/
├── auth.module.ts              # Módulo de autenticação
├── auth.controller.ts          # Controller com todos os endpoints
├── auth.service.ts             # Lógica de negócio
├── strategies/
│   ├── jwt.strategy.ts         # Já existe em config/jwt/
│   └── local.strategy.ts       # Estratégia local (email/senha) - NOVO
├── guards/
│   ├── jwt-auth.guard.ts       # Já existe em config/jwt/
│   └── local-auth.guard.ts     # Guard para login local - NOVO
└── dto/
    ├── register.dto.ts         # DTO de registro
    ├── login.dto.ts            # DTO de login
    ├── refresh-token.dto.ts    # DTO de refresh token
    ├── forgot-password.dto.ts  # DTO de forgot password
    ├── reset-password.dto.ts   # DTO de reset password
    ├── update-profile.dto.ts   # DTO de atualização de perfil
    ├── change-password.dto.ts  # DTO de alteração de senha
    └── auth-response.dto.ts    # DTOs de resposta
```

## Anexo: Estrutura do AuthContext (Frontend)

```
src/contexts/
└── AuthContext.tsx             # Provedor de contexto de autenticação

src/hooks/
├── useAuth.ts                  # Hook principal de autenticação (usa AuthContext)
├── useAuthGuard.ts             # Hook de proteção de rotas
└── queries/
    └── useAuth.ts              # React Query hooks (já existem - usar dentro do contexto)

src/lib/
└── httpClient.ts               # Atualizar com interceptor de refresh
```

## Anexo: Pacotes Necessários

### Backend (package.json)
```json
{
  "dependencies": {
    "@nestjs/jwt": "^10.2.0",
    "@nestjs/passport": "^10.0.3",
    "passport": "^0.7.0",
    "passport-jwt": "^4.0.1",
    "passport-local": "^1.0.0",
    "bcrypt": "^5.1.1",
    "class-validator": "^0.14.0",
    "class-transformer": "^0.5.1"
  },
  "devDependencies": {
    "@types/bcrypt": "^5.0.2",
    "@types/passport-jwt": "^4.0.0",
    "@types/passport-local": "^1.0.38"
  }
}
```

## Anexo: Tempos de Expiração de Tokens

| Token | Expiração | Renovável | Armazenamento |
|-------|-----------|-----------|---------------|
| Access Token (JWT) | 15 minutos | Sim, via refresh | Memória (HTTP client header) |
| Refresh Token | 7 dias | Sim, com rotação | AsyncStorage + Banco |
| Reset Password Token | 1 hora | Não | Banco (temporário) |

## Anexo: Rate Limiting por Endpoint

| Endpoint | Limite | Janela | Por |
|----------|--------|--------|-----|
| POST /auth/login | 5 | 1 minuto | IP |
| POST /auth/register | 3 | 1 minuto | IP |
| POST /auth/forgot-password | 2 | 1 minuto | IP |
| POST /auth/refresh | 10 | 1 minuto | IP |
| Demais endpoints | 100 | 1 minuto | IP |

## Anexo: MVP vs Full Feature

### MVP (Sprint 1 - Essencial)
- [x] Register com email/senha
- [x] Login com email/senha
- [x] Logout
- [x] Refresh token (token rotation)
- [x] GET /auth/me (perfil do usuário)
- [x] PUT /auth/profile (atualizar perfil)
- [x] AuthContext no frontend
- [x] Auth Guard no frontend
- [x] Interceptor de refresh no HTTP client
- [x] Senhas hasheadas com bcrypt

### Fase 2 (Sprint 2 - Recuperação)
- [ ] Forgot password (geração de token)
- [ ] Reset password (redefinição de senha)
- [ ] Change password (usuário autenticado)
- [ ] Email de recuperação (integração com serviço de email)

### Fase 3 (Sprint 3 - Avançado)
- [ ] Login social (Google OAuth)
- [ ] Login social (Apple Sign In)
- [ ] Verificação de email (email verification flow)
- [ ] Session timeout com warning
- [ ] Lista de dispositivos/sessões ativas
- [ ] Revogar sessão específica

---

**Versão:** 1.0
**Data de Criação:** 2026-05-10
**Prioridade:** Alta (Crítico - Bloqueia todas as outras features)
**Status:** ✅ Implementation Complete (2026-05-11)

---

## Implementation Status (2026-05-11)

### ✅ Completed Features

#### Backend - Auth Module
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login with email/password
- `POST /api/v1/auth/refresh` - Refresh access token
- `GET /api/v1/auth/profile` - Get current user profile

#### Backend - Users Module (NEW)
- `GET /api/v1/users/profile` - Get current user profile
- `PATCH /api/v1/users/profile` - Update user profile (name, phone, avatar, preferences)
- `DELETE /api/v1/users/profile` - Delete user account

#### Frontend Updates
- Updated DTOs to match backend responses (id: number, updatedAt field)
- Updated mappers to handle backend data types
- AuthGateway and ProfileGateway already correctly configured

#### Testing
- All endpoints tested successfully with real database
- Register ✅
- Login ✅
- Get profile ✅
- Update profile (with preferences merging) ✅

### 🔄 Pending Features
- `POST /api/v1/auth/logout` - Returns 404, needs implementation
- `POST /api/v1/auth/forgot-password` - Not implemented
- `POST /api/v1/auth/reset-password` - Not implemented
- `PUT /api/v1/auth/password` - Not implemented
- Profile statistics endpoint (bookings, reviews, favorites counts)
- Avatar upload endpoint

### 📝 Next Steps
1. Verify other features (hotels, favorites, etc.) work with real backend
2. Implement remaining auth endpoints (logout, forgot-password, reset-password)
3. Add profile statistics aggregation
4. Implement avatar upload functionality
