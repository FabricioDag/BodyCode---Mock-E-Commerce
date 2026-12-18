# Ateliê Norte · Checkout com BodyCode

Página de demonstração que simula a etapa de finalização de compra de um e-commerce de vestuário e mostra como um consumidor pode importar suas medidas corporais do [BodyCode](https://bodycode.pages.dev) em vez de digitá-las manualmente.

A loja é fictícia e a finalização do pedido é apenas ilustrativa: nenhum pagamento é processado e nenhum dado pessoal é enviado a servidores. A única requisição de rede é a consulta ao BodyCode, que envia somente o código de compartilhamento informado.

## Tecnologias

- HTML5
- CSS3
- JavaScript vanilla

Não há frameworks, bibliotecas externas, build ou backend próprio.

## Estrutura do projeto

```
.
├── index.html   # Estrutura da página
├── style.css    # Estilos e responsividade
├── script.js    # Resumo do pedido e integração com o BodyCode
└── README.md
```

## Requisitos

- Um navegador moderno (Chrome, Edge, Firefox ou Safari atualizados).
- Conexão com a internet, pois a página consulta a API real do BodyCode.
- Um código de compartilhamento gerado na plataforma BodyCode.

Não é necessário instalar dependências.

## Como instalar e executar

### 1. Obtenha os arquivos

Coloque `index.html`, `style.css` e `script.js` na mesma pasta.

### 2. Abra a página

**Opção A: abrir direto no navegador**

Dê um duplo clique em `index.html`, ou arraste o arquivo para uma janela do navegador.

**Opção B: servidor local (recomendado)**

Alguns navegadores restringem requisições feitas a partir de arquivos abertos com `file://`. Se a importação falhar com erro de comunicação, sirva a pasta por HTTP. Escolha uma das alternativas abaixo, dentro da pasta do projeto:

```bash
# Python 3
python -m http.server 8000

# Node.js
npx serve .
```

Depois acesse `http://localhost:8000` (ou o endereço indicado pelo `serve`).

Também funciona com a extensão **Live Server** do VS Code: clique com o botão direito em `index.html` e escolha *Open with Live Server*.

## Como usar

1. Abra a página. Você verá o checkout com o resumo do pedido, o formulário de dados e a seção **Medidas corporais**.
2. No card **Importar minhas medidas com BodyCode**, cole seu código de compartilhamento no campo. O formato esperado é `BC-XXXX-XXXX-XXXX-XXXX-XXXX-XXXX`.
3. Clique em **Importar medidas** (ou pressione Enter). O botão fica desabilitado e mostra um indicador de carregamento durante a consulta.
4. Em caso de sucesso:
   - aparece a mensagem *"Suas medidas foram importadas com sucesso através do BodyCode."*;
   - os campos preenchidos ficam destacados com a etiqueta *via BodyCode*;
   - é exibida a data da última atualização das medidas.
5. Revise os valores. Todos os campos são editáveis, e ao alterar um campo manualmente o destaque de importação é removido.
6. Clique em **Finalizar pedido** para ver a mensagem de demonstração. Nenhuma compra é realizada.

### Medidas preenchidas

| Propriedade da API | Campo do formulário | Unidade |
|---|---|---|
| `bust` | Busto | cm |
| `chest` | Tórax | cm |
| `waist` | Cintura | cm |
| `hip` | Quadril | cm |
| `thigh` | Coxa | cm |
| `shoeSize` | Número do calçado | BR |

Se alguma medida não vier na resposta ou for nula, o campo correspondente permanece vazio.

## Integração com a API

A página faz a seguinte requisição:

```http
POST https://bodycode-api-latest.onrender.com/api/shared-measurements
Content-Type: application/json

{ "code": "CODIGO_INFORMADO_PELO_USUARIO" }
```

O endpoint não exige autenticação. Exemplo de resposta:

```json
{
  "values": {
    "bust": 90,
    "chest": 95,
    "waist": 85,
    "hip": 100,
    "thigh": 55,
    "shoeSize": 42
  },
  "updatedAt": "2026-12-17T17:30:00.000Z"
}
```

Não há dados simulados como alternativa: se a API falhar, a página informa o erro.

### Mensagens de erro

| Situação | Mensagem exibida |
|---|---|
| Campo vazio | Informe o código de compartilhamento do BodyCode. |
| HTTP 400 | O código informado possui formato inválido. |
| HTTP 404 | O código não existe, foi revogado ou não possui medidas disponíveis. |
| HTTP 429 | O limite de consultas foi atingido. |
| HTTP 500 | Ocorreu uma falha no serviço do BodyCode. |
| Rede, CORS ou timeout | Não foi possível estabelecer comunicação com o BodyCode. |

## Solução de problemas

**A primeira importação demora.** A API está hospedada no Render e pode levar de 30 a 60 segundos para responder após um período sem uso. A página aguarda até 60 segundos antes de exibir erro de comunicação. Nas consultas seguintes a resposta é rápida.

**Aparece "Não foi possível estabelecer comunicação com o BodyCode".** Verifique sua conexão com a internet. Se estiver abrindo o arquivo diretamente (`file://`), tente a opção de servidor local descrita acima. Se o erro continuar, o servidor do BodyCode pode estar indisponível ou não permitir a origem da sua página (CORS).

**Aparece erro 404.** Confira se o código foi copiado por inteiro e se ainda está ativo no BodyCode.

## Personalização

- **Produtos do pedido:** edite o array `ORDER_ITEMS` no início do `script.js`. Os totais são recalculados automaticamente.
- **Endereço da API e timeout:** ajuste `BODYCODE_ENDPOINT` e `REQUEST_TIMEOUT_MS` no `script.js`.
- **Cores e tipografia:** altere as variáveis CSS em `:root`, no início do `style.css`.

## Links

- Plataforma BodyCode: https://bodycode.pages.dev
