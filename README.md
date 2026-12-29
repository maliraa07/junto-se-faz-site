<div align="center">

[![Deploy](https://img.shields.io/badge/DEPLOY-ABRIR%20A%20LOJA-2f6bff?style=for-the-badge&logo=githubpages&logoColor=white)](https://maliraa07.github.io/junto-se-faz-site/)

### [https://maliraa07.github.io/junto-se-faz-site/](https://maliraa07.github.io/junto-se-faz-site/)

<br>

<img src="img/favicon.svg" alt="Logo Nexo Informática" width="80" height="80">

# Nexo Informática

**Upgrade de setup com vitrine, sacola e checkout Pix.**  
Front-end puro · mock identificado · sem aprovação real

[![Pages](https://img.shields.io/badge/GitHub%20Pages-online-2f6bff?style=flat-square)](https://maliraa07.github.io/junto-se-faz-site/)
[![Stack](https://img.shields.io/badge/HTML%20·%20CSS%20·%20JS-sem%20framework-111111?style=flat-square)](#arquitetura)
[![Gateway](https://img.shields.io/badge/Juntos%20Se%20Faz-staging-111111?style=flat-square)](https://www.juntosefaz.com.br/gateway/docs)
[![Testes](https://img.shields.io/badge/11%20testes-passando-2f6bff?style=flat-square)](#testes)

[Loja](https://maliraa07.github.io/junto-se-faz-site/) · [Código](https://github.com/maliraa07/junto-se-faz-site) · [Rodar local](#rodar-local) · [Demo](#roteiro-de-5-minutos)

</div>

---

## Comece por aqui

| | |
| --- | --- |
| **1. Abra a loja** | [maliraa07.github.io/junto-se-faz-site](https://maliraa07.github.io/junto-se-faz-site/) |
| **2. Escolha um produto** | Teclado K75, SSD, headset ou outro item da vitrine |
| **3. Passe pelo checkout** | Use dados fictícios. CPF de teste: `529.982.247-25` |
| **4. Veja o Pix** | O código é de demonstração e **não pode ser pago** |

> Pagamento real não acontece. A Juntos Se Faz exige token privado e o desafio proíbe back-end, então o fluxo usa um mock identificado.

---

## A loja em um olhar

| Vitrine | Compra | Pagamento |
| :---: | :---: | :---: |
| 8 produtos | Sacola lateral | Pix de demonstração |
| Busca e categorias | Checkout validado | Cancelar, recusar ou falhar |
| Oferta relâmpago | CEP pelo ViaCEP | Prévia de sucesso, sem aprovar |
| Frete Sul e Sudeste | 10x sem juros | Status sempre identificado como mock |

---

## Rodar local

```bash
python -m http.server 5500
```

```bash
npm start
```

Abra [http://localhost:5500](http://localhost:5500).  
Não abra o `index.html` direto pelo disco: os módulos ES precisam de servidor.

**Precisa de:** Python 3 · Node.js 20+ só para os testes.

<details>
<summary><strong>Variáveis de ambiente</strong></summary>

O [`.env.example`](.env.example) é só referência. O front-end não lê esse arquivo.

```bash
GATEWAY_DOCS_URL=https://www.juntosefaz.com.br/gateway/docs
GATEWAY_API_BASE_URL=https://www.juntosefaz.com.br/gateway/api/v1
PAYMENT_MODE=mock
```

Não coloque token da Juntos Se Faz no `.env`, no JavaScript ou no repositório.

</details>

<details>
<summary><strong>O que não se aplica</strong></summary>

- **Banco de dados:** catálogo estático e pedido só na sessão.
- **Swagger e API local:** o desafio pede front-end sem API própria.

</details>

---

## Como a compra acontece

```mermaid
flowchart LR
  A[Vitrine] --> B[Produto]
  B --> C[Sacola]
  C --> D[Checkout]
  D --> E{Dados ok?}
  E -- Não --> D
  E -- Sim --> F[Mock]
  F --> G[Pix pendente]
  G --> H[Cancelado]
  G --> I[Recusa ou falha]
  G --> J[Prévia de sucesso]
```

1. A pessoa navega, busca ou filtra.
2. Abre o produto ou coloca na sacola.
3. Preenche o checkout. O CEP completa o endereço.
4. O mock devolve `pending` e um Pix fictício.
5. A tela mostra o status. A prévia de sucesso **não aprova** nada.

---

## Por que o pagamento é mock

**Gateway estudada:** [Juntos Se Faz](https://www.juntosefaz.com.br/gateway/docs) · staging

| Recurso | Link |
| --- | --- |
| Documentação | [juntosefaz.com.br/gateway/docs](https://www.juntosefaz.com.br/gateway/docs) |
| Conta e token | [juntosefaz.com.br/gateway/conta](https://www.juntosefaz.com.br/gateway/conta) |
| API | `https://www.juntosefaz.com.br/gateway/api/v1` |

A documentação oferece API REST com Bearer token, Pix e status `pending`, `approved`, `declined` e `failed`.  
**Não oferece** SDK JavaScript, chave publicável nem checkout hospedado.

A API pede token privado. O staging responde com `CORP: same-origin` e sem CORS, então o navegador bloqueia a chamada. Integrar de verdade exigiria back-end ou expor o token. Os dois caminhos são proibidos no desafio.

Por isso o README explica a limitação e a loja demonstra o fluxo com mock. Pagsmile também foi avaliada e cai no mesmo limite: o SDK depende de `prepay_id` criado no servidor.

| O mock faz | O mock não faz |
| --- | --- |
| Cria pagamento `pending` | Chamar a API real |
| Gera Pix fictício | Devolver `approved` |
| Marca `environment: "mock"` | Simular aprovação |
| Permite cancelar, recusar ou falhar | Confirmar pagamento |

A tela de sucesso é só layout. O botão **Pré-visualizar tela de sucesso** não muda o status.

---

## Arquitetura

Sem framework, bundler, API própria ou banco.

```text
index.html          vitrine, busca, filtros e sacola
produto.html        detalhe do produto
checkout.html       formulário e início do pagamento
pagamento.html      retorno visual do Pix
js/                 catálogo, sacola, validação e mock
css/styles.css      visual da loja
tests/              11 testes automatizados
```

| Peça | Onde vive |
| --- | --- |
| Catálogo | `js/products.js` |
| Sacola e pedido | `sessionStorage` |
| Validação | `js/validation.js` |
| Endereço | ViaCEP, em `js/cep.js` |
| Pagamento | `js/gateway/mock-juntosefaz.js` |

---

## Testes

```bash
npm test
```

Cobrem máscaras, CPF, checkout e o contrato do mock, inclusive a recusa em simular aprovação.

---

## Roteiro de 5 minutos

1. Abra o catálogo e escolha **Teclado mecânico Nexo K75**.
2. Envie o checkout vazio para ver os erros.
3. Preencha dados fictícios. CPF: `529.982.247-25`.
4. Use o CEP `01310-100` e saia do campo.
5. Inicie o pagamento e confira **Pagamento iniciado**.
6. Cancele, veja recusa ou falha, ou abra a prévia de sucesso.
7. Confira que o mock continua pendente.

---

## Detalhes do projeto

<details>
<summary><strong>Acessibilidade</strong></summary>

- Link para pular ao conteúdo
- Campos com rótulo, erro visível e `aria-invalid`
- Região `aria-live` no pagamento
- Foco visível e contraste alto
- Layout para celular e desktop
- Animações reduzidas com `prefers-reduced-motion`

</details>

<details>
<summary><strong>Uso de inteligência artificial</strong></summary>

A IA foi usada como apoio, com revisão humana.

- **Ferramenta:** Cursor, com o modelo Grok.
- **Etapas:** enunciado, documentação da gateway, interface, validação, mock, testes e README.
- **Com auxílio:** páginas, textos, máscaras, validação, estados do pagamento e esta documentação.
- **Revisão:** documentação oficial conferida; chamada de outra origem bloqueada por CORS/CORP; token fora do código; fluxo percorrido no navegador; `npm test` executado.

</details>

---

## Entrega

| | |
| --- | --- |
| **Deploy** | [https://maliraa07.github.io/junto-se-faz-site/](https://maliraa07.github.io/junto-se-faz-site/) |
| **Repositório** | [https://github.com/maliraa07/junto-se-faz-site](https://github.com/maliraa07/junto-se-faz-site) |

Não publique senhas, tokens ou credenciais.

<div align="center">

[![Deploy](https://img.shields.io/badge/DEPLOY-ABRIR%20A%20LOJA-2f6bff?style=for-the-badge&logo=githubpages&logoColor=white)](https://maliraa07.github.io/junto-se-faz-site/)

**Nexo Informática** · desafio Front-end Júnior · pagamento de demonstração

</div>
