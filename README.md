# Nexo Informática

Loja virtual de front-end para periféricos e hardware. A pessoa escolhe um produto, preenche o checkout e acompanha o retorno visual de um pagamento Pix.

Este repositório foi feito para o desafio técnico de **Desenvolvedor Front-end Júnior**. O foco é a experiência no navegador: catálogo, formulário, validação, carregamento, pagamento iniciado, sucesso, cancelamento e falha.

## Objetivo

Demonstrar interface, usabilidade e um fluxo de pagamento client-side **sem back-end próprio**. A aplicação não cria API, não usa banco de dados e não guarda credenciais.

## Tecnologias e arquitetura

- HTML, CSS e JavaScript com módulos ES
- Sem framework obrigatório e sem etapa de build
- Dados do catálogo em `js/products.js`
- Validação em `js/validation.js`
- Pedido temporário em `sessionStorage`
- Pagamento isolado em `js/gateway/mock-juntosefaz.js`

A interface conversa só com o mock local. Não existe camada de servidor neste projeto.

## Como executar

Pré-requisitos:

- Python 3, para servir os arquivos estáticos
- Node.js 20 ou superior, apenas para os testes

Na pasta do projeto:

```bash
python -m http.server 5500
```

Abra [http://localhost:5500](http://localhost:5500).

Os módulos ES não funcionam abrindo o `index.html` direto pelo disco. Use o servidor local.

### Banco de dados

Não se aplica. O catálogo é estático e o pedido fica só na sessão do navegador.

## Variáveis de ambiente

Copie `.env.example` para `.env` se quiser guardar a referência local. Nenhuma variável é secreta e o front-end **não lê** esse arquivo, porque não há bundler nem servidor de aplicação.

Não coloque token da Juntos Se Faz no `.env`, no JavaScript ou no repositório.

## Gateway escolhida

**Juntos Se Faz**, ambiente staging.

- Documentação: [https://www.juntosefaz.com.br/gateway/docs](https://www.juntosefaz.com.br/gateway/docs)
- Conta e token de staging: [https://www.juntosefaz.com.br/gateway/conta](https://www.juntosefaz.com.br/gateway/conta)
- Base da API: `https://www.juntosefaz.com.br/gateway/api/v1`

### O que a documentação oficial oferece

A referência pública descreve uma API REST com:

- autenticação `Authorization: Bearer SEU_TOKEN`
- criação de recursos como `POST /payments` e `POST /pix`
- Pix simulado (`pix_code`)
- status `pending`, `approved`, `declined` e `failed`
- ações como cancelar

Não há, na documentação consultada:

- SDK JavaScript
- chave publicável
- checkout hospedado para redirecionar a pessoa pagadora

O token de staging é credencial privada. Ele não pode ir para o código do navegador.

### Limitação no front-end

A integração oficial depende de uma operação autenticada com token privado. Além disso, o staging responde com `Cross-Origin-Resource-Policy: same-origin` e sem `Access-Control-Allow-Origin`, então o navegador bloqueia a chamada feita de outra origem.

Por isso este projeto **não chama a API real**. Fazer isso exigiria um back-end, o que o desafio proíbe, ou expor o token no navegador, o que o desafio também proíbe.

### Como o fluxo foi demonstrado

O checkout usa um **mock claramente identificado**:

1. A pessoa escolhe o produto e a quantidade.
2. Preenche nome, e-mail, CPF, telefone e endereço.
3. A loja valida os campos e mostra erros ao lado de cada input.
4. O botão entra em carregamento e o mock devolve um pagamento `pending`, no formato parecido com a documentação (`id`, `status`, `pix_code`, `simulated`).
5. A tela de pagamento mostra o Pix de demonstração, que **não pode ser pago**.
6. A pessoa pode cancelar. Os botões do mock mostram recusa ou falha só para exercitar a interface.

O mock marca toda resposta com `environment: "mock"`, `mock: true` e `approvalSimulated: false`. Ele **nunca** devolve `status: "approved"`.

A tela de sucesso existe apenas como **prévia de layout**. O botão "Pré-visualizar tela de sucesso" não altera o status do pagamento e não simula uma aprovação real, conforme o enunciado: se a gateway exige operação server-side, o mock demonstra o fluxo sem fingir que o pagamento foi aprovado.

Pagsmile também foi avaliada. O SDK JavaScript dela ainda depende de `prepay_id`, criado antes com chave secreta no servidor. Sem back-end, o mesmo limite aparece.

## Swagger e API local

Não se aplica. Este desafio pede uma aplicação front-end sem API própria. Não há Swagger UI nem API hospedada.

## Testes

```bash
npm test
```

Os testes cobrem validação de CPF e checkout, máscaras de formulário e o contrato do mock.

## Roteiro rápido

1. Abra o catálogo, busque ou filtre, e escolha **Teclado mecânico Nexo K75**.
2. Vá ao checkout e envie o formulário vazio para ver os erros.
3. Preencha dados fictícios. Um CPF válido para teste é `529.982.247-25`.
4. Inicie o pagamento e confira o estado **Pagamento iniciado**.
5. Cancele, veja recusa ou falha, ou abra a prévia da tela de sucesso. Confira que o status do mock continua pendente e que a prévia diz que nada foi aprovado.

## Uso de inteligência artificial

A inteligência artificial foi usada como apoio, com revisão humana do resultado.

- **Ferramenta:** Cursor, com o modelo Grok.
- **Etapas:** leitura do enunciado, consulta à documentação pública da Juntos Se Faz, organização dos arquivos, interface, validação, mock, testes e README.
- **O que foi feito com auxílio:** estrutura inicial das páginas, textos da loja, funções de máscara e validação, estados do pagamento e esta documentação.
- **Como foi revisado:** a documentação oficial foi conferida; a chamada de outra origem foi testada no navegador e falhou por bloqueio de CORS/CORP; o token não foi colocado no código; o fluxo foi percorrido no navegador; os testes automatizados foram executados com `npm test`.

A candidata deve conseguir explicar o código, a escolha do mock e o motivo de não expor o token.

## Entrega

Repositório GitHub com este README, o código-fonte e o histórico de commits. Não publique senhas, tokens ou credenciais.
