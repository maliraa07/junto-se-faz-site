# Primeira Peça

Página de venda de ingressos para uma oficina de cerâmica fictícia, com checkout via Pix pelo gateway **Juntos Se Faz**. Foi feita para o desafio técnico de Desenvolvedor Front-end Júnior.

O objetivo é mostrar a experiência completa de pagamento no navegador: escolher ingressos, preencher os dados, gerar o Pix e acompanhar o resultado, com validação e tratamento de erros.

> **O pagamento é simulado.** A API da Juntos Se Faz só pode ser chamada por um servidor, e o desafio não permite back-end. O projeto usa um mock identificado na tela, que segue o contrato oficial da API. Os motivos estão em [Integração com o gateway](#integração-com-o-gateway).

![Página no desktop](docs/desktop.png)

| Celular: página, erros de validação e Pix pendente |
| --- |
| ![Telas no celular](docs/celular.png) |

## Como executar

Não há dependências para instalar nem etapa de build. Como o projeto usa módulos ES, ele precisa de um servidor de arquivos estáticos; abrir o `index.html` com dois cliques não funciona.

Com Python 3, na raiz do projeto:

```bash
python -m http.server 5173
```

Depois, acesse <http://localhost:5173>. Qualquer outro servidor estático serve, como a extensão Live Server do VS Code.

### Configuração

Nenhuma chave é necessária. O `.env.example` existe só para registrar isso, já que o projeto não lê variáveis de ambiente. Os parâmetros públicos (tempo limite, intervalo de consulta e limite de ingressos) ficam em `src/config.js`.

### Itens do enunciado que não se aplicam

A seção de entrega cita banco de dados, Swagger UI e API hospedada. Este projeto é só front-end, então nenhum deles existe aqui.

## Como testar o fluxo

1. Escolha os ingressos e preencha os dados. Um CPF fictício válido é `529.982.247-25`.
2. No **Painel de simulação** (tracejado, em amarelo), escolha como o gateway responde à criação do Pix.
3. Clique em **Pagar com Pix**.
4. Com o Pix pendente, use o painel para aprovar, recusar ou expirar. Ou clique em **Cancelar pagamento**.

| Estado | Como ver |
| --- | --- |
| Carregamento | Logo após clicar em "Pagar com Pix" |
| Pagamento iniciado | Opção "Criar o Pix" |
| Sucesso | Pix pendente → "Aprovar" |
| Cancelamento | Pix pendente → "Cancelar pagamento" |
| Recusa | "Recusar", antes ou depois de criar o Pix |
| Falha | Opção "Falhar" |
| Expiração | Pix pendente → "Deixar expirar" |
| Gateway fora do ar ou sem conexão | Opções "Ficar fora do ar" e "Ficar sem conexão" |

## Integração com o gateway

### Por que um mock

A [documentação da Juntos Se Faz](https://www.juntosefaz.com.br/gateway/docs) oferece uma API REST. Ela não descreve SDK para navegador, chave pública nem checkout hospedado. Em dezembro de 2026, verifiquei dois impedimentos:

- **Token secreto:** toda chamada exige `Authorization: Bearer <token>`. No navegador, qualquer visitante poderia ler esse token.
- **Sem CORS:** a requisição prévia (`OPTIONS /payments`) responde `401`, sem `Access-Control-Allow-Origin`. O navegador bloquearia a chamada mesmo com um token válido.

É o caso previsto no enunciado: operação exclusiva de servidor, explicada aqui e demonstrada com mock.

### O que é real e o que é simulado

| Parte | Situação |
| --- | --- |
| Montagem das requisições, leitura das respostas, tempo limite e tradução de erros (`juntos-se-faz-client.js`) | Código real, escrito conforme o contrato oficial |
| Entrega da requisição e resposta do gateway (`mock-gateway.js`) | Simulada, em memória, sem rede |
| Aprovação, recusa e expiração | Acionadas por quem testa, no painel de simulação |

O mock usa os mesmos formatos do staging, incluindo `simulated: true` e o código `SIMULATED_PIX_NOT_PAYABLE_…`. Há uma diferença intencional: o staging não guarda estado, e o mock guarda o status em memória para a consulta periódica funcionar.

### Fluxo do pagamento

1. `POST /payments` cria o Pix com valor, referência, descrição, nome e e-mail.
2. A tela mostra o código e consulta `GET /payments/:id` a cada 3 segundos.
3. O status muda para `approved`, `declined`, `failed` ou `expired`, e a consulta para.
4. Se a pessoa cancelar, a aplicação chama `POST /payments/:id/cancel`.

A interface nunca decide sozinha que um pagamento foi aprovado. O painel altera o mock, e a tela só descobre na consulta seguinte. Um status desconhecido é tratado como pendente, nunca como sucesso.

### Como ficaria em produção

O cliente recebe a função de transporte por parâmetro. Em produção, ela seria trocada por um `fetch` para um back-end próprio, que guardaria o token, **recalcularia o valor** a partir do catálogo e confirmaria o status com o gateway antes de liberar os ingressos. Também seria preciso liberar esse endereço no `connect-src` da CSP.

## Tecnologias e arquitetura

HTML, CSS e JavaScript puros, com módulos ES. O projeto tem uma página só, então um framework acrescentaria instalação e build sem resolver um problema que existe aqui.

```text
index.html              Marcação da página
styles/main.css         Estilos e tokens de cor
assets/                 Ilustração e fonte
src/
  main.js               Ponto de entrada: monta as dependências
  app.js                Liga o checkout aos componentes e controla o foco
  config.js             Parâmetros públicos
  data/event.js         Catálogo de ingressos
  domain/               Regras puras: pedido, dinheiro, validações, máscaras, status
  gateway/              Cliente da API e gateway simulado
  checkout/checkout.js  Estado e etapas do checkout, sem DOM
  ui/                   Componentes da tela
tests/                  Testes que rodam no navegador
```

A dependência vai em um sentido só: a interface usa o checkout, que usa o cliente e o domínio. Domínio, gateway e checkout não acessam o DOM, o que permite testá-los isoladamente.

### Segurança

- Nenhum token ou segredo no código.
- CSP restritiva: só arquivos próprios, sem scripts inline e com `connect-src 'none'`, então a página não consegue enviar dados pela rede.
- Dados digitados entram na tela por `textContent` ou `value`, nunca como HTML.
- Nada é salvo em `localStorage` ou cookies. O CPF não é enviado ao gateway, porque a API não o pede.
- O preço vem do catálogo em centavos inteiros, não de um campo da tela.

### Acessibilidade

- Campos com rótulo, dica e erro associados por `aria-describedby`.
- O foco vai para o primeiro campo inválido, para o aviso de erro ou para o título do resultado.
- Foco visível, link para pular ao checkout e respeito a `prefers-reduced-motion`.

### Limitações conhecidas

- Recarregar a página durante um Pix pendente perde o pagamento, porque o mock vive em memória.
- As validações do navegador ajudam quem compra, mas não substituem as de um servidor.

## Testes

Com o servidor rodando, acesse <http://localhost:5173/tests/>. São 101 testes, sem dependências, com um executor próprio de cerca de 80 linhas (`tests/runner.js`). Eles cobrem:

- **Domínio:** totais, limites, CPF, máscaras e status.
- **Gateway:** contrato, erros HTTP, rede, tempo limite e cenários do mock.
- **Checkout:** clique duplo, consultas, cancelamento e nova tentativa.
- **Fluxo na tela:** o `index.html` real, do formulário a cada resultado do pagamento.

## Uso de inteligência artificial

- **Ferramenta:** Grok Build, agente de programação no editor. Os commits feitos com ele têm a linha `Co-authored-by`.
- **Etapas:** pesquisa da documentação dos gateways, arquitetura, código, testes, textos, ilustração e este README.
- **Trechos com auxílio de IA:** todo o código foi gerado com o agente. O gateway (com mock), a tecnologia e o tema foram escolhidos por mim entre as opções apresentadas.
- **Validação feita com o agente:** testes automatizados executados no navegador e conferência visual por capturas de tela em desktop e celular.
- **Revisão pessoal:** _PENDENTE: descrever com suas palavras o que você leu, testou e alterou antes de entregar._

## Créditos

Fonte [Bricolage Grotesque](https://github.com/ateliertriay/bricolage), sob a SIL Open Font License (`assets/fonts/OFL.txt`).
