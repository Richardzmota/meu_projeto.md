# E-Sales (App de Vendas / PDV)

Um aplicativo moderno e responsivo desenvolvido com **Ionic** e **Angular**, projetado para gerenciar operações de ponto de venda (PDV), controle de clientes, produtos, estoque e contas a receber. O sistema possui um design premium no estilo **Dark Mode com Glassmorphism**, ideal para painéis corporativos modernos.

---

## 🛠 Tecnologias Utilizadas

- **Framework Core:** Ionic Framework (v8+) + Angular (v18+)
- **Linguagem:** TypeScript, HTML5, SCSS
- **Armazenamento de Dados:** `@ionic/storage-angular` (Persistência local simulando banco de dados relacional offline).
- **Design de Interface:** CSS Custom Properties (Variáveis Ionic), Glassmorphism (Efeito translúcido com desfoque), ícones nativos (Ionicons) e tipografia Google Fonts (Inter).
- **Padrão de Arquitetura:** Baseado em Módulos (NgModule) e Injeção de Dependências através de Services (`@Injectable`).

---

## 🏗 Arquitetura do Sistema

O projeto segue a estrutura padrão recomendada pelo Angular/Ionic, dividida da seguinte forma:

```text
src/
├── app/
│   ├── pages/               # Telas principais do sistema (cada uma com seu Module, Component, HTML e SCSS)
│   │   ├── login/           # Autenticação e tela de entrada inicial.
│   │   ├── clientes/        # Cadastro e gestão de base de clientes (Pessoa Física e Jurídica).
│   │   ├── produtos/        # Gestão de inventário e preços.
│   │   ├── vendas/          # Interface de PDV (Ponto de Venda) com carrinho dinâmico.
│   │   ├── recebimentos/    # Gestão financeira (Contas a Receber / Status de Pagamento).
│   │   └── consultas/       # Relatórios e buscas avançadas.
│   ├── home/                # Dashboard principal (Métricas de receita e performance de vendedores).
│   ├── services/            # Lógica de Negócios e Acesso a Dados
│   │   ├── database.service.ts # Simula um BD relacional utilizando o Storage (CRUD genérico, UNIQUE, IDs).
│   │   ├── auth.service.ts     # Gerenciamento de sessão, autenticação e validação de login.
│   │   ├── client.service.ts   # Regras de negócio de clientes (validação de CPF/CNPJ).
│   │   ├── product.service.ts  # Regras de inventário (baixa em estoque).
│   │   └── sales.service.ts    # Transações de venda (Carrinho -> Baixa de Estoque -> Geração de Recebível).
│   ├── guards/              # Protetores de Rota
│   │   └── auth.guard.ts       # Garante que apenas usuários logados acessem rotas internas.
│   ├── app.component.html   # Layout principal e Menu Lateral Dinâmico (Split Pane).
│   └── app-routing.module.ts # Gerenciador central de navegação.
├── theme/
│   └── variables.scss       # Paleta de cores global (Premium Dark Theme com azuis vibrantes).
└── global.scss              # Estilos utilitários globais (Glassmorphism, Scrollbar, Tipografia).
```

---

## 🔐 Controle de Acesso e Perfis (RBAC)

O sistema possui uma lógica robusta de **Role-Based Access Control (RBAC)** embutida no `AuthService` e refletida no UI do aplicativo. O banco inicializa três perfis padrão:

| Perfil | Usuário / Senha | Permissões |
| :--- | :--- | :--- |
| **Administrador** | `admin / admin` | Acesso total irrestrito a todas as funcionalidades e exclusões. |
| **Chefe / Diretor** | `chefe / chefe` | Acesso total + Visualização do Ranking de Vendas por Vendedor no Dashboard. |
| **Funcionário** | `funcionario / funcionario` | Acesso restrito. **Pode:** Visualizar estoque, acessar o PDV, adicionar novos clientes. **Não pode:** Ver a Dashboard, acessar o Financeiro, Editar ou Excluir clientes/produtos. |

---

## 💡 Fluxo Atômico de Vendas (PDV)

A funcionalidade mais crítica do sistema está contida no `sales.service.ts`, onde uma venda gera um efeito em cadeia (Transação Atômica simulada):

1. **Validação de Estoque**: Verifica se há quantidade suficiente para cada item do carrinho.
2. **Registro de Venda**: Cria o identificador da Venda e salva o Vendedor logado para contabilizar comissão/performance.
3. **Registro de Itens**: Desmembra o carrinho e salva os produtos vendidos individualmente (`itens_venda`).
4. **Baixa de Estoque**: Deduz automaticamente a quantidade vendida da base de `produtos`.
5. **Geração Financeira**: Cria automaticamente um título em "Contas a Receber" vinculado àquela venda, com vencimento para 30 dias.

---

## 🎨 Identidade Visual (Design System)

A interface foi inteiramente repensada para abandonar o layout básico "chapado" em favor de uma estética **Enterprise Premium**. 
- **Dark Mode Padrão**: Fundo em azul-marinho profundo (`#0f172a`).
- **Glassmorphism**: Todos os cards (`.glass-card`), menus laterais e cabeçalhos possuem fundo semi-transparente e desfoque de fundo (`backdrop-filter: blur`), dando uma sensação de profundidade e elegância.
- **Responsividade**: Layout adaptável via `ion-grid`, funcionando bem tanto em dispositivos móveis quanto em computadores (Menu recolhível via `ion-split-pane`).
