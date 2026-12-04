# Protótipo de delivery omnichannel

Protótipo comercial independente do Meu Saldo Inteligente. A raiz deste
projeto contém apenas as pastas `frontend` e `backend`.

## Arquitetura

```text
prototipo-delivery/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── data.py
│   │   ├── main.py
│   │   └── schemas.py
│   ├── tests/
│   │   └── test_api.py
│   ├── .env.example
│   ├── requirements.txt
│   └── requirements-dev.txt
└── frontend/
    ├── src/
    ├── package.json
    └── ...
```

O backend usa FastAPI, Pydantic e dados mockados em memória. O frontend usa
React + TypeScript com Next.js App Router e Framer Motion. A tela do cardápio
consome esta API local; nenhum serviço externo ou envio real de mensagens é
acionado pelo protótipo.

## Plano por etapas

1. **Etapa 1 — fundação e API (concluída):** arquitetura definida e API FastAPI
   mockada, validada e coberta por testes.
2. **Etapa 2 — experiência do cliente (implementada):** cardápio mobile-first
   da Comida Caseira das Tias, detalhes de produto, adicionais, observações,
   carrinho e checkout demonstrativo para entrega ou retirada.
3. **Etapa 3 — gestão e PDV (implementada):** painel de pedidos por status e
   origem, ações para avançar o fluxo e respostas automáticas demonstrativas.
4. **Etapa 4 — Instagram e automações (implementada como simulação):**
   criação de pedidos fictícios iFood/Instagram e prévias de mensagens; não há
   conexão às plataformas nem envio real.
5. **Etapa 5 — integração e acabamento (validação final):** revisar a
   responsividade e validar o fluxo completo de ponta a ponta antes de uso em
   apresentação comercial.

**Regra de avanço:** cada etapa deve estar implementada, testada e revisada
antes de iniciar a próxima. Esta versão combina o cardápio do HTML de
referência com as telas React/FastAPI; ainda depende de revisão visual
interativa.

### Painel visual de operações

Uma prévia interativa do quadro operacional está disponível em
`frontend/public/painel-operacoes.html` e pode ser aberta em
`/painel-operacoes.html` ou pelo botão **Painel visual** na tela de Gestão.
Ela demonstra filtros, resumo por etapa, detalhes e avanço de pedidos fictícios
no próprio navegador. Não consulta nem altera os pedidos da API e não envia
mensagens ou pedidos a canais externos.

## Publicação no Vercel

O projeto está preparado para ser publicado como **dois projetos Vercel**
ligados ao mesmo repositório GitHub:

1. Importe o repositório no Vercel e crie o projeto do frontend com **Root
   Directory** `frontend` e preset **Next.js**.
2. Crie outro projeto a partir do mesmo repositório, com **Root Directory**
   `backend`. O Vercel detecta o FastAPI em `app/main.py` e instala as
   dependências de `backend/requirements.txt`.
3. Configure `NEXT_PUBLIC_API_URL` no projeto frontend com a URL pública do
   projeto backend, por exemplo `https://seu-backend.vercel.app`.
4. Configure `FRONTEND_ORIGINS` no projeto backend com a URL de produção
   exata do frontend, por exemplo `https://seu-portfolio.vercel.app`.
5. Faça redeploy dos dois projetos após configurar as variáveis e confira
   `https://seu-backend.vercel.app/api/health`.

As variáveis são configuradas em **Project Settings → Environment Variables**.
`NEXT_PUBLIC_API_URL` é incluída no bundle do navegador; alterá-la exige novo
deploy do frontend. Não use `localhost` nos valores de produção. Para testar
deployments de preview em outro domínio, adicione esse domínio explicitamente
a `FRONTEND_ORIGINS` ou use o domínio de produção.

**Limite importante do protótipo:** pedidos ficam em memória. Em funções
serverless, reinícios ou instâncias diferentes podem limpar/dividir a lista de
pedidos do painel. Isso é aceitável para uma demonstração de portfólio, mas
não para operar um restaurante. Não informe dados reais de clientes.

## Levantamento de requisitos

Versão diagramada para impressão: [`docs/LEVANTAMENTO_REQUISITOS.pdf`](docs/LEVANTAMENTO_REQUISITOS.pdf).
Fonte editável: [`docs/LEVANTAMENTO_REQUISITOS.html`](docs/LEVANTAMENTO_REQUISITOS.html).

### Objetivo e limite do produto

Construir uma demonstração comercial de uma solução de delivery que apresente,
em uma experiência coerente, o cardápio digital para clientes e uma visão
central de pedidos e automações para o negócio. O objetivo da versão atual é
demonstrar os fluxos; não operar um restaurante nem processar pedidos reais.

**Usuários previstos**

- **Cliente:** consulta o cardápio, personaliza itens e simula um pedido.
- **Atendente/operador:** acompanha pedidos recebidos por diferentes canais,
  altera o status e consulta respostas sugeridas.
- **Responsável pelo negócio:** demonstra e configura conceitualmente o fluxo
  de atendimento e os canais.
- **Sistema:** valida pedidos, calcula valores e apresenta eventos ou mensagens
  simuladas.

Os papéis de atendente e responsável são hipóteses para orientar a interface.
Permissões, contas e autenticação ainda não fazem parte do protótipo.

### Requisitos funcionais

| ID | Requisito | Prioridade | Situação |
|---|---|---|---|
| RF-01 | Exibir cardápio organizado por categorias, com nome, descrição, preço e disponibilidade. | Essencial | Implementado com dados demonstrativos |
| RF-02 | Permitir selecionar um produto e visualizar seus adicionais e observações. | Essencial | Implementado |
| RF-03 | Permitir selecionar adicionais, controlar quantidade e escrever uma observação limitada. | Essencial | Implementado; até 20 unidades e 200 caracteres por observação |
| RF-04 | Manter sacola interativa com itens, adicionais, quantidades e subtotal. | Essencial | Implementado no frontend |
| RF-05 | Enviar itens e seleção à API; validar produto/adicionais e calcular o total usando preços do servidor. | Essencial | Implementado; pedido permanece em memória |
| RF-06 | Demonstrar confirmação e prévia de mensagem de WhatsApp após criar pedido. | Essencial | Implementado; não abre WhatsApp nem envia mensagem |
| RF-07 | Exibir quadro de gestão por status, incluindo Pronto para Retirada. | Essencial | Implementado com pedidos em memória |
| RF-08 | Identificar cada pedido por origem: Cardápio Web, iFood ou Instagram. | Essencial | Implementado no painel; canais externos são simulados |
| RF-09 | Permitir ao operador avançar o status do pedido no quadro de gestão. | Essencial | Implementado; retirada e entrega têm etapas distintas |
| RF-10 | Demonstrar mensagens/respostas automáticas associadas a pedido e mudança de status. | Essencial | Implementado como prévia, sem envio real |
| RF-11 | Demonstrar visualmente uma entrada de pedido originada por link ou DM do Instagram. | Essencial | Simulado pelo painel; sem conexão real com Instagram |
| RF-12 | Simular recebimento de pedido com origem iFood e distingui-lo no painel. | Essencial | Simulado pelo painel; sem conexão real com iFood |
| RF-13 | Permitir revisar e recuperar erros de carregamento ou envio, sem perder silenciosamente o contexto. | Essencial | Parcial; cardápio tem estado de erro/tentativa, fluxo de pedido mostra erros |
| RF-14 | Permitir navegação por categorias e exibir estado vazio quando não houver produtos. | Desejável | Implementado |
| RF-15 | Oferecer ações administrativas de cadastro/edição de produtos, preço e disponibilidade. | Futuro | Fora da versão atual |

### Requisitos não funcionais

| ID | Requisito | Critério de aceitação | Situação |
|---|---|---|---|
| RNF-01 | Interface mobile-first e responsiva. | Fluxos de cardápio e sacola utilizáveis em telas estreitas e desktop. | Implementado; requer revisão visual em aparelhos reais |
| RNF-02 | Segurança de entrada e integridade de valores. | Pydantic rejeita campos extras e texto inválido; API não confia em preço enviado pelo cliente. | Implementado nos pedidos atuais |
| RNF-03 | CORS restrito. | Somente origens locais explicitamente configuradas podem chamar a API pelo navegador. | Implementado; a lista deve refletir a origem usada na demonstração |
| RNF-04 | Privacidade e demonstração segura. | Usar dados fictícios; não coletar endereço, telefone, credenciais, pagamento ou dados reais de clientes. | Atendido no fluxo atual |
| RNF-05 | Clareza sobre simulação. | A interface informa que não há envio real de WhatsApp, pagamento ou integração externa. | Implementado no fluxo de pedido |
| RNF-06 | Desempenho adequado para apresentação. | Endpoints mockados respondem sem operações externas; transições visuais são curtas e discretas. | Atendido por desenho; medir em ambiente de apresentação |
| RNF-07 | Acessibilidade básica. | Controles têm rótulos, foco visível, estados anunciados e movimento reduzido respeitado. | Parcial; validar navegação completa por teclado e leitor de tela |
| RNF-08 | Facilidade de inicialização e demonstração. | README documenta execução local; frontend e backend iniciam separadamente. | Implementado |
| RNF-09 | Persistência. | Para protótipo, dados podem ser perdidos ao reiniciar; antes de uso real, pedidos não podem desaparecer. | Mock em memória intencional; persistência real futura |
| RNF-10 | Integridade da disponibilidade do serviço. | A demonstração deve explicar que rede, computador e servidores precisam estar ativos e acessíveis. | Dependente da máquina e da rede local |

### Regras de negócio conhecidas

1. O preço oficial de cada produto e adicional vem do backend; o navegador não
   pode definir o total final.
2. Só produtos disponíveis e adicionais pertencentes ao produto podem compor
   um pedido.
3. O pedido criado pelo cardápio começa no status **Novo** e sua origem é
   **Cardápio Web** (`web`).
4. As origens `ifood` e `instagram` existem no modelo da API, mas não há hoje
   mecanismo de captura ou integração externa.
5. Mudanças de status e mensagens são demonstrativas; nenhuma mensagem é
   enviada a clientes.
6. Pedido, preço, imagens, avaliações, tempos e ofertas atuais são dados de
   demonstração e precisam ser substituídos ou confirmados pelo negócio antes
   de uma apresentação identificada como operação real.
7. Checkout, pagamento, telefone/endereço, logística, taxa de entrega e
   pedidos de canais externos são demonstrativos; não há cobrança, envio real
   ou processamento operacional.

### Critérios de aceitação da demonstração

- **CA-01 — consulta:** ao abrir o cardápio com a API disponível, o visitante
  vê produtos agrupados por categoria, preços e descrições; se a API estiver
  indisponível, recebe erro compreensível e pode tentar novamente.
- **CA-02 — personalização:** ao abrir um produto, o visitante pode escolher
  adicionais válidos, alterar quantidade e informar uma observação dentro do
  limite; o valor exibido acompanha as escolhas.
- **CA-03 — sacola:** adicionar produtos cria ou atualiza linhas apropriadas;
  quantidades e subtotal refletem produtos e adicionais; remover uma linha
  retira seu valor.
- **CA-04 — envio simulado:** ao informar o nome e confirmar, a API valida o
  pedido, calcula seu total a partir do cardápio e retorna identificador,
  origem e status inicial.
- **CA-05 — mensagem:** após sucesso do pedido, a tela apresenta uma prévia de
  mensagem identificada como simulação; falha na geração da prévia não deve
  ocultar que o pedido demonstrativo foi registrado.
- **CA-06 — gestão:** o operador consegue distinguir pedidos por status e
  origem, avançar o status adequado à modalidade e ver a mensagem sugerida.
- **CA-07 — canais:** a apresentação consegue demonstrar pedidos fictícios de
  iFood e Instagram, sem credenciais ou chamadas às plataformas reais.
- **CA-08 — segurança:** origem não permitida, produto inexistente, adicional
  incompatível, quantidade fora do limite e texto inválido não criam um pedido.

### Dependências, premissas e riscos

- O protótipo atual usa Next.js/React e FastAPI, com pedidos mantidos em
  memória; reiniciar o backend apaga os pedidos.
- Para demonstração em outro aparelho, frontend e API devem estar acessíveis
  pela rede e a origem do frontend deve constar em `FRONTEND_ORIGINS`.
- As imagens do cardápio são recursos externos de demonstração; sem internet,
  podem não carregar. Substituí-las por imagens autorizadas/fornecidas pelo
  cliente é uma decisão pendente.
- Não se definiu se a venda final será assinatura/SaaS ou projeto personalizado,
  nem quais restaurantes, canais, dispositivos ou volume de pedidos serão
  atendidos.
- Uma integração real com iFood, Instagram ou WhatsApp requer confirmar
  disponibilidade de APIs oficiais, requisitos de conta/aprovação, custos,
  consentimento, tratamento de dados e política de cada plataforma.
- O protótipo não é adequado para receber pedidos ou dados pessoais reais.

### Perguntas pendentes para validar com o cliente

1. Qual é o nome, identidade visual, endereço/região atendida e contato reais
   do estabelecimento apresentado?
2. Quais produtos, categorias, preços, adicionais, fotos e disponibilidade
   devem aparecer no cardápio comercial?
3. O pedido deve ter entrega, retirada ou ambas? Quais informações e regras
   seriam necessárias em cada modalidade?
4. Quais formas de pagamento, taxas, frete, pedido mínimo, horários e área de
   entrega se aplicam?
5. Quais status e transições o restaurante usa de fato? Quem pode alterá-los?
6. O painel precisa permitir edição de itens, cancelamento, observações internas,
   impressão, som ou atualização automática?
7. Qual comportamento se espera quando internet, impressora ou integração
   externa ficar indisponível?
8. Quais mensagens automáticas, canais e momentos do pedido devem ser
   demonstrados? Existe linguagem aprovada pela marca?
9. A primeira apresentação precisa somente simular iFood/Instagram ou há plano
   e autorização para integrar APIs oficiais em uma etapa posterior?
10. Há restrições de privacidade, consentimento, retenção de dados ou requisitos
    institucionais/comerciais para a apresentação?

## Executar o backend

Requer Python 3.11 ou superior. A partir de `backend/`, crie um ambiente virtual,
instale `requirements.txt` e execute:

```powershell
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --env-file .env
```

Para permitir que outro aparelho na mesma rede Wi-Fi veja a demonstração,
adicione a origem exata do frontend à lista `FRONTEND_ORIGINS`, por exemplo:
`http://localhost:3000,http://127.0.0.1:3000,http://10.0.0.108:3000`.
Use o IP atual do computador que executa os servidores.

A documentação interativa fica em `http://127.0.0.1:8000/docs`.

## Executar o frontend (Etapa 2)

Inicie o backend em um terminal e, em outro, a partir de `frontend/`, execute:

```powershell
npm.cmd install
Copy-Item .env.example .env.local
npm.cmd run dev
```

Abra `http://localhost:3000`. O `.env.local` aponta para a API local em
`http://127.0.0.1:8000`; mantenha a origem em `backend/.env` alinhada se mudar
a porta do frontend.

Verificações de frontend: `npm.cmd run lint`, `npm.cmd run typecheck` e
`npm.cmd run build`.

Para executar os testes, instale também `requirements-dev.txt` e rode
`.\.venv\Scripts\python.exe -m pytest` a partir de `backend/`.

## Endpoints da Etapa 1

- `GET /api/health`: estado da API.
- `GET /api/menu`: produtos, preços e adicionais do cardápio demonstrativo.
- `GET /api/orders`: pedidos mockados, mais recentes primeiro.
- `POST /api/orders`: cria um pedido em memória e calcula os valores no servidor.
- `POST /api/automation/simulate`: gera uma mensagem demonstrativa para um
  pedido e status, sem enviar mensagens externas.

Os pedidos são apagados ao reiniciar o servidor. Não use dados reais de clientes.
O pedido via WhatsApp é uma prévia de mensagem em tela; não abre conversa nem
envia dados para o WhatsApp.
