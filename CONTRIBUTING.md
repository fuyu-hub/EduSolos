# Guia de Contribuição

Obrigado pelo seu interesse em contribuir com o **EduSolos**. Este documento estabelece as diretrizes para garantir que o processo de colaboração seja eficiente e mantenha a qualidade técnica do projeto.

## Código de Conduta

Esperamos que todos os colaboradores mantenham uma postura profissional, respeitosa e construtiva. O foco deve ser sempre a melhoria da ferramenta para benefício da comunidade acadêmica e profissional.

## Como Contribuir

### Reportando Bugs

Ao identificar uma falha:
1. Verifique se o problema já foi reportado nas *Issues*.
2. Caso não, abra uma nova *Issue* detalhando:
   - Descrição clara do comportamento inesperado;
   - Passo a passo para reprodução;
   - Comportamento esperado;
   - Informações sobre o ambiente (navegador e versão).

### Sugerindo Melhorias

Sugestões de novas funcionalidades ou melhorias de interface são bem-vindas. Ao abrir uma *Issue* de sugestão, descreva claramente o problema que a funcionalidade resolve e, se possível, anexe referências ou protótipos.

## Desenvolvimento

### Configuração do Ambiente

1. Realize o **Fork** do repositório.
2. Clone o seu fork localmente.
3. Certifique-se de estar utilizando o Node.js 18+.
4. Instale as dependências com `npm install` e rode com `npm run dev` (http://localhost:8080).
5. Leia [docs/arquitetura.md](./docs/arquitetura.md) para saber onde fica cada coisa.

### Fluxo de Trabalho

1. Crie uma branch para sua alteração:
   - Funcionalidades: `feat/nome-da-feature`
   - Correções: `fix/nome-do-bug`
   - Documentação: `docs/nome-da-melhoria`
2. Realize as alterações seguindo os padrões de código do projeto.
3. Antes de submeter, rode `npm test`, `npm run lint` e `npm run build`. Mexeu no laboratório 3D? Rode também `node testes/rodar.js` dentro de `public/laboratorio-3d/`.
4. Faça o push para o seu fork e abra um **Pull Request** para a branch principal do repositório original.

## Padrões de Código

### React, JavaScript e TypeScript

- Utilize componentes funcionais e Hooks.
- Contas e regras ficam em `src/edusolos/logica/`, sem React, com teste em `contas.test.js`. Código novo de lógica pode vir em TypeScript; a migração do resto é gradual.
- Nomes em português: `PascalCase` para componentes e `camelCase` para funções e variáveis.
- Siga o ESLint configurado no projeto.

### Regras de produto

- Nenhuma tela mostra fórmulas nem como o resultado foi obtido.
- Números com vírgula, texto de pelo menos 14 px e alvos de toque de pelo menos 44 px.
- Nenhuma informação só por cor; respeite `prefers-reduced-motion`.
- Exportação só de gráficos, em PNG.

### Commits

As mensagens de commit devem ser claras e em português, seguindo o padrão de **Conventional Commits**:

- `feat`: Nova funcionalidade.
- `fix`: Correção de bug.
- `docs`: Alterações em documentação.
- `style`: Formatação e ajustes visuais que não alteram a lógica.
- `refactor`: Refatoração de código existente.
- `perf`: Melhoria de desempenho.

Exemplo: `feat(granulometria): adiciona cálculo de coeficiente de curvatura`

## Processo de Pull Request

Todos os Pull Requests passarão por revisão. Durante este processo:
- O código será avaliado quanto à legibilidade, performance e conformidade normativa.
- Podem ser solicitados ajustes antes da aprovação final.
- Certifique-se de que sua branch está atualizada com a branch principal do projeto original para evitar conflitos.

---
Ao contribuir, você concorda que seu código será disponibilizado sob a mesma licença do projeto (**PolyForm Noncommercial 1.0.0**).

