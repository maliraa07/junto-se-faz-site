<div align="center">

# Nexo Informática

**Loja virtual de front-end para periféricos e hardware, com checkout Pix em ambiente de demonstração.**

A pessoa escolhe um produto, preenche os dados, inicia o pagamento e acompanha o retorno visual do fluxo.

[![Front-end](https://img.shields.io/badge/escopo-somente%20front--end-2f6bff?style=for-the-badge)](https://github.com/maliraa07/junto-se-faz-site)
[![Gateway](https://img.shields.io/badge/gateway-Juntos%20Se%20Faz-111111?style=for-the-badge)](https://www.juntosefaz.com.br/gateway/docs)
[![Pagamento](https://img.shields.io/badge/pagamento-mock%20identificado-111111?style=for-the-badge)](#5-gateway-e-pagamento)
[![Testes](https://img.shields.io/badge/testes-11%20passando-2f6bff?style=for-the-badge)](#6-testes)

[Aplicação](https://maliraa07.github.io/junto-se-faz-site/) · [Repositório](https://github.com/maliraa07/junto-se-faz-site) · [Como executar](#3-como-executar) · [Roteiro](#7-roteiro-de-demonstração)

</div>

---

## Índice

1. [Sobre o projeto](#1-sobre-o-projeto)
2. [O que a loja faz](#2-o-que-a-loja-faz)
3. [Como executar](#3-como-executar)
4. [Arquitetura](#4-arquitetura)
5. [Gateway e pagamento](#5-gateway-e-pagamento)
6. [Testes](#6-testes)
7. [Roteiro de demonstração](#7-roteiro-de-demonstração)
8. [Acessibilidade](#8-acessibilidade)
9. [Uso de inteligência artificial](#9-uso-de-inteligência-artificial)
10. [Entrega](#10-entrega)

---

## 1. Sobre o projeto

Este repositório foi feito para o desafio técnico de **Desenvolvedor Front-end Júnior**. A proposta pede uma pequena loja ou checkout, com integração de pagamento no navegador, **sem back-end próprio**.

A Nexo Informática resolve isso com vitrine, sacola, checkout validado e acompanhamento do Pix. A experiência é de loja. O pagamento é de demonstração, porque a gateway escolhida não oferece um fluxo seguro só no front-end.

| | |
| --- | --- |
| **Objetivo** | Demonstrar interface, usabilidade, validação e um fluxo de pagamento client-side |
| **Ideia** | Loja de informática com catálogo, checkout e Pix |
| **Escopo** | HTML, CSS e JavaScript no navegador |
| **Gateway estudada** | Juntos Se Faz, ambiente staging |
| **Pagamento real** | Não acontece. O checkout usa um mock identificado |
| **Frete** | Grátis no Sul e Sudeste |

---

## 2. O que a loja faz

- Apresenta campanha, ofertas e vitrine com 8 produtos
- Navega por Início, Ofertas, Produtos e Pagamento em todas as telas
- Busca e filtra o catálogo por categoria
- Abre o detalhe do item, com preço, parcelamento e quantidade
- Adiciona itens à sacola e leva ao checkout com resumo do pedido
- Valida nome, e-mail, CPF, telefone, CEP e endereço
- Completa rua, bairro, cidade e UF pelo ViaCEP
- Mostra carregamento ao iniciar o pagamento
- Exibe Pix de demonstração, cancelamento, recusa e falha
- Oferece uma prévia da tela de sucesso, sem marcar o pagamento como aprovado

---

## 3. Como executar

### Pré-requisitos

- Python 3, para servir os arquivos estáticos
- Node.js 20 ou superior, apenas para os testes

### Rodar a loja

Na pasta do projeto:

```bash
python -m http.server 5500
```

Ou:

```bash
npm start
```

Abra [http://localhost:5500](http://localhost:5500).

A versão publicada fica em [https://maliraa07.github.io/junto-se-faz-site/](https://maliraa07.github.io/junto-se-faz-site/).

Os módulos ES não funcionam abrindo o `index.html` direto pelo disco. Use o servidor local.

### Variáveis de ambiente

O arquivo [`.env.example`](.env.example) existe só como referência. Nenhuma variável é secreta, e o front-end **não lê** esse arquivo, porque não há bundler nem servidor de aplicação.

```bash
GATEWAY_DOCS_URL=https://www.juntosefaz.com.br/gateway/docs
GATEWAY_API_BASE_URL=https://www.juntosefaz.com.br/gateway/api/v1
PAYMENT_MODE=mock
```

Não coloque token da Juntos Se Faz no `.env`, no JavaScript ou no repositório.

### O que não se aplica

- **Banco de dados:** o catálogo é estático e o pedido fica só na sessão do navegador.
- **Swagger e API local:** o desafio pede front-end sem API própria.

---

## 4. Arquitetura

A aplicação é estática. Não há framework, bundler, API própria nem banco de dados.

| Camada | Como foi feita |
| --- | --- |
| Interface | HTML5 semântico e CSS3 responsivo |
| Comportamento | JavaScript com módulos ES |
| Catálogo | `js/products.js` |
| Sacola | `sessionStorage`, em `js/cart.js` |
| Navegação da loja | `js/storefront.js` |
| Validação | `js/validation.js` |
| Endereço | ViaCEP, em `js/cep.js` |
| Pedido temporário | `sessionStorage`, em `js/storage.js` |
| Pagamento | Mock local em `js/gateway/mock-juntosefaz.js` |
| Testes | `node --test` |

```text
index.html          vitrine, busca, filtros, campanha e sacola
produto.html        detalhe do produto
checkout.html       formulário e início do pagamento
pagamento.html      retorno visual do Pix de demonstração

css/styles.css      identidade visual da loja
js/                 regras de tela, validação e mock
tests/              testes automatizados
```

```mermaid
flowchart LR
  A[Vitrine] --> B[Produto]
  B --> C[Sacola]
  C --> D[Checkout]
  D --> E{Campos válidos?}
  E -- Não --> D
  E -- Sim --> F[Mock da gateway]
  F --> G[Pagamento iniciado]
  G --> H[Cancelado]
  G --> I[Recusado ou falha]
  G --> J[Prévia da tela de sucesso]
```

A interface conversa só com o mock. O ViaCEP é o único serviço externo chamado pelo navegador, e ele não participa do pagamento.

---

## 5. Gateway e pagamento

**Gateway escolhida:** [Juntos Se Faz](https://www.juntosefaz.com.br/gateway/docs), ambiente staging.

| Recurso | Endereço |
| --- | --- |
| Documentação | [https://www.juntosefaz.com.br/gateway/docs](https://www.juntosefaz.com.br/gateway/docs) |
| Conta e token de staging | [https://www.juntosefaz.com.br/gateway/conta](https://www.juntosefaz.com.br/gateway/conta) |
| Base da API | `https://www.juntosefaz.com.br/gateway/api/v1` |

### O que a documentação oficial oferece

A referência pública descreve uma API REST com:

- autenticação `Authorization: Bearer SEU_TOKEN`
- criação de recursos como `POST /payments` e `POST /pix`
- Pix simulado (`pix_code`)
- status `pending`, `approved`, `declined` e `failed`
- ações como cancelar

Na documentação consultada, **não há**:

- SDK JavaScript
- chave publicável
- checkout hospedado para redirecionar a pessoa pagadora

O token de staging é credencial privada. Ele não pode ir para o código do navegador.

### Limitação no front-end

A integração oficial depende de uma operação autenticada com token privado. Além disso, o staging responde com `Cross-Origin-Resource-Policy: same-origin` e sem `Access-Control-Allow-Origin`, então o navegador bloqueia a chamada feita de outra origem.

Por isso este projeto **não chama a API real**. Fazer isso exigiria um back-end, o que o desafio proíbe, ou expor o token no navegador, o que o desafio também proíbe.

O enunciado prevê exatamente esse caso: se a gateway exigir uma operação exclusivamente server-side, a limitação deve ser explicada no README e o fluxo deve ser demonstrado com um mock claramente identificado, **sem simular uma aprovação real**.

Pagsmile também foi avaliada. O SDK JavaScript dela ainda depende de `prepay_id`, criado antes com chave secreta no servidor. Sem back-end, o mesmo limite aparece.

### Como o fluxo foi demonstrado

O checkout usa um **mock claramente identificado**:

1. A pessoa escolhe o produto e a quantidade, ou monta a sacola.
2. Preenche nome, e-mail, CPF, telefone e endereço.
3. A loja valida os campos e mostra erros ao lado de cada input.
4. O botão entra em carregamento e o mock devolve um pagamento `pending`, no formato parecido com a documentação (`id`, `status`, `pix_code`, `simulated`).
5. A tela de pagamento mostra o Pix de demonstração, que **não pode ser pago**.
6. A pessoa pode cancelar. Os botões do mock mostram recusa ou falha só para exercitar a interface.

O mock marca toda resposta com `environment: "mock"`, `mock: true` e `approvalSimulated: false`. Ele **nunca** devolve `status: "approved"`.

A tela de sucesso existe apenas como **prévia de layout**. O botão **Pré-visualizar tela de sucesso** não altera o status do pagamento e não simula uma aprovação real.

| Estado na interface | O que significa |
| --- | --- |
| Carregando | O checkout está enviando o pedido ao mock |
| Pagamento iniciado | O mock devolveu `pending` e um Pix fictício |
| Cancelado | A pessoa cancelou o pagamento de demonstração |
| Recusado ou falha | Controles do mock, só para exercitar a interface |
| Prévia de sucesso | Só o layout. O status do mock continua o anterior |

---

## 6. Testes

```bash
npm test
```

Os 11 testes cobrem:

- máscaras de CPF, telefone, CEP e timer do Pix
- validação de CPF e do checkout
- contrato do mock, inclusive a recusa em simular aprovação

---

## 7. Roteiro de demonstração

1. Abra o catálogo, busque ou filtre, e escolha **Teclado mecânico Nexo K75**.
2. Vá ao checkout e envie o formulário vazio para ver os erros.
3. Preencha dados fictícios. Um CPF válido para teste é `529.982.247-25`.
4. Use o CEP `01310-100` e saia do campo para ver o endereço ser preenchido.
5. Inicie o pagamento e confira o estado **Pagamento iniciado**.
6. Cancele, veja recusa ou falha, ou abra a prévia da tela de sucesso.
7. Confira que o status do mock continua pendente e que a prévia diz que nada foi aprovado.

---

## 8. Acessibilidade

- Link para pular ao conteúdo
- Campos com rótulo, erro visível e `aria-invalid`
- Região `aria-live` para anunciar o andamento do pagamento
- Foco visível e contraste alto na paleta preto, branco e azul
- Layout adaptado para celular e desktop
- Animações reduzidas quando o sistema pede `prefers-reduced-motion`

---

## 9. Uso de inteligência artificial

A inteligência artificial foi usada como apoio, com revisão humana do resultado.

- **Ferramenta:** Cursor, com o modelo Grok.
- **Etapas:** leitura do enunciado, consulta à documentação pública da Juntos Se Faz, organização dos arquivos, interface, validação, mock, testes e README.
- **O que foi feito com auxílio:** estrutura das páginas, textos da loja, funções de máscara e validação, estados do pagamento e esta documentação.
- **Como foi revisado:** a documentação oficial foi conferida; a chamada de outra origem foi testada e falhou por bloqueio de CORS/CORP; o token não foi colocado no código; o fluxo foi percorrido no navegador; os testes automatizados foram executados com `npm test`.

---

## 10. Entrega

Repositório: [https://github.com/maliraa07/junto-se-faz-site](https://github.com/maliraa07/junto-se-faz-site)

Aplicação publicada: [https://maliraa07.github.io/junto-se-faz-site/](https://maliraa07.github.io/junto-se-faz-site/)

O repositório reúne este README, o código-fonte e o histórico de commits. Não publique senhas, tokens ou credenciais.

<div align="center">

**Nexo Informática** · desafio Front-end Júnior · pagamento de demonstração

</div>
