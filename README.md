# Sistema de Controle de Estoque

Sistema completo para gerenciamento de estoque com registro de entrada e saída de produtos, desenvolvido com React, TypeScript e Lovable Cloud.

## 🚀 Funcionalidades

### ✨ Principais Recursos

- **Dashboard Inteligente**: Visão geral com estatísticas em tempo real
  - Total de produtos cadastrados
  - Alertas de estoque crítico
  - Movimentações recentes (entradas e saídas)
  
- **Gestão de Produtos**: CRUD completo
  - Cadastro com nome, categoria, preços e quantidades
  - Busca e filtros por nome/categoria
  - Alertas visuais para produtos com estoque baixo
  - Edição e exclusão de produtos

- **Controle de Movimentações**
  - Registro de entradas de estoque
  - Registro de saídas de estoque
  - Atualização automática de quantidades
  - Campo para observações em cada movimentação

- **Histórico Completo**
  - Todas as movimentações com data/hora
  - Filtros e ordenação
  - Rastreabilidade completa

- **Autenticação Segura**
  - Login e cadastro de usuários
  - Dados isolados por usuário
  - Segurança com Row Level Security (RLS)

## 🛠️ Tecnologias

- **Frontend**: React 18 + TypeScript + Vite
- **UI**: Tailwind CSS + shadcn/ui
- **Backend**: Lovable Cloud (Supabase)
- **Banco de Dados**: PostgreSQL
- **Autenticação**: Supabase Auth
- **Validação**: Zod

## 📦 Estrutura do Banco de Dados

### Tabelas Principais

#### `products` (Produtos)
- `id`: UUID (chave primária)
- `name`: Nome do produto
- `category_id`: Categoria (relacionamento)
- `current_quantity`: Quantidade atual em estoque
- `min_quantity`: Quantidade mínima (alerta)
- `purchase_price`: Preço de compra
- `sale_price`: Preço de venda
- `user_id`: Usuário proprietário
- `created_at`: Data de cadastro

#### `movements` (Movimentações)
- `id`: UUID (chave primária)
- `product_id`: Produto relacionado
- `type`: Tipo (entrada/saída)
- `quantity`: Quantidade movimentada
- `observation`: Observação opcional
- `user_id`: Usuário que registrou
- `created_at`: Data/hora da movimentação

#### `categories` (Categorias)
- `id`: UUID (chave primária)
- `name`: Nome da categoria
- `created_at`: Data de criação

#### `profiles` (Perfis de Usuário)
- `id`: UUID (chave primária, relaciona com auth.users)
- `email`: Email do usuário
- `full_name`: Nome completo
- `created_at`: Data de criação

## 🚦 Como Rodar Localmente

### Pré-requisitos
- Node.js 18+ e npm instalados

### Passos

1. **Clone o repositório**
```bash
git clone <URL_DO_REPOSITORIO>
cd <NOME_DO_PROJETO>
```

2. **Instale as dependências**
```bash
npm install
```

3. **Inicie o servidor de desenvolvimento**
```bash
npm run dev
```

4. **Acesse no navegador**
```
http://localhost:8080
```

## 📱 Exportar como APK (App Mobile)

Para converter o aplicativo em um app mobile nativo:

### Opção 1: PWA (Progressive Web App) - Mais Simples
O app já está configurado para funcionar como PWA. Os usuários podem:
1. Acessar o app pelo navegador mobile
2. No menu do navegador, selecionar "Adicionar à tela inicial"
3. O app será instalado como um ícone no celular

### Opção 2: App Nativo com Capacitor - Completo

1. **Instale o Capacitor**
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios
```

2. **Inicialize o Capacitor**
```bash
npx cap init
```
- App ID: `com.seudominio.estoque`
- App Name: `Sistema de Estoque`

3. **Build do projeto**
```bash
npm run build
```

4. **Adicione a plataforma Android**
```bash
npx cap add android
```

5. **Sincronize o projeto**
```bash
npx cap sync
```

6. **Abra no Android Studio**
```bash
npx cap open android
```

7. **Gere o APK**
- No Android Studio: Build → Build Bundle(s) / APK(s) → Build APK(s)
- O APK será gerado em: `android/app/build/outputs/apk/`

### Requisitos para Build Mobile
- **Android**: Android Studio instalado
- **iOS**: macOS com Xcode instalado

## 🎨 Design System

O projeto usa um design system profissional com:
- Paleta de cores corporativa (azul, verde, vermelho)
- Componentes reutilizáveis do shadcn/ui
- Responsive design para mobile e desktop
- Modo claro e escuro
- Animações suaves

## 🔒 Segurança

- Row Level Security (RLS) ativo em todas as tabelas
- Usuários só acessam seus próprios dados
- Validação de entrada com Zod
- Autenticação segura com Supabase Auth
- Senhas criptografadas

## 📊 Regras de Negócio

1. **Produtos**: Cada usuário gerencia seus próprios produtos
2. **Estoque Mínimo**: Sistema alerta quando estoque está abaixo do mínimo
3. **Movimentações**: 
   - Entradas aumentam o estoque
   - Saídas diminuem o estoque
   - Não permite saída maior que estoque disponível
4. **Categorias**: Compartilhadas entre todos os usuários
5. **Histórico**: Mantém registro completo de todas as movimentações

## 🌐 Deploy

Para fazer deploy do projeto:

1. **No Lovable**:
   - Clique em "Publish" no canto superior direito
   - Seu app estará disponível em: `seuapp.lovable.app`

2. **Domínio Customizado**:
   - Vá em Project > Settings > Domains
   - Conecte seu domínio próprio

## 🔄 Próximos Passos Sugeridos

- [ ] Relatórios e gráficos de estoque
- [ ] Export de dados para Excel/PDF
- [ ] Código de barras para produtos
- [ ] Sistema de fornecedores
- [ ] Notificações push para estoque baixo
- [ ] Multi-loja/multi-depósito
- [ ] App mobile nativo completo

## 📞 Suporte

Para dúvidas ou problemas:
- Documentação do Lovable: [docs.lovable.dev](https://docs.lovable.dev)
- Comunidade: [Discord do Lovable](https://discord.gg/lovable)

## 📄 Licença

Este projeto foi criado com Lovable.

---

**Desenvolvido com ❤️ usando Lovable**
