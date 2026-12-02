# Uso da CLI

## Idioma

Português é o padrão. Use `init --language en` para perguntas, mensagens da CLI
e documentos gerados em inglês. O mesmo `answers.json` versionado funciona nos
dois idiomas; suas chaves, estados e valores não são traduzidos. A escolha de
idioma fica no comando e não altera respostas antigas. Com `--profile`, o
manifesto local precisa declarar `"language": "en"` quando inglês for solicitado.
Consulte o [guia em inglês](USAGE.en.md) e as [perguntas em inglês](QUESTIONS.en.md).

Se estiver fazendo a entrevista pela primeira vez, consulte o
[guia das perguntas](QUESTIONS.md) para entender cada resposta e ver exemplos.

## Antes de começar

Use Node.js 24 ou superior. A versão pública pode ser executada com
`npx project-spec-starter@1.0.0 init`. Para testar uma versão ainda não
publicada, clone o repositório, execute `nvm use`, `npm ci` e `npm run build` e
use o caminho absoluto da CLI compilada nos exemplos abaixo.

A CLI gera documentos no diretório em que o comando é executado e não cria uma
pasta de projeto. Ela oferece duas formas de fornecer as respostas iniciais:

| Entrada                 | Quando usar                                                                  | Comando                                                  |
| ----------------------- | ---------------------------------------------------------------------------- | -------------------------------------------------------- |
| Entrevista no terminal  | Projeto parcialmente definido; a CLI faz as perguntas aplicáveis             | `init`                                                   |
| Arquivo JSON versionado | Respostas preparadas por uma pessoa, equipe ou agente; execução reproduzível | `init --answers answers.json` com `--dry-run` ou `--yes` |

O arquivo JSON é lido do caminho informado, relativo ao diretório atual ou
absoluto. Os documentos são sempre planejados para o diretório atual. A opção
`--answers` não copia nem modifica o arquivo de entrada.
Hoje a CLI não recebe respostas por stdin nem por flags individuais; esses
formatos exigiriam um contrato próprio antes de serem oferecidos.

## Entrevista

```bash
node /caminho/do/project-spec-starter/dist/cli.js init
```

O comando mostra as respostas e o plano antes de escrever. Você pode confirmar
a geração ou cancelar sem criar arquivos. Usar `--dry-run` na entrevista também
encerra antes da escrita, mas uma execução posterior exige responder às
perguntas novamente. Por isso, a entrevista normal é o caminho recomendado.

## Arquivo JSON

Um exemplo para uma aplicação única, com as opções de Node.js e padrão de
engenharia incluídas:

```json
{
  "schemaVersion": 1,
  "project": {
    "name": "Billing API",
    "summary": { "state": "pending" },
    "organization": { "kind": "single-app" },
    "nature": { "kind": "backend" },
    "capabilities": ["http-api"],
    "agentSupport": true
  },
  "runtime": { "node": { "enabled": true, "version": "24" } },
  "engineeringStandard": "recommended"
}
```

Salve o conteúdo em `answers.json`, entre no diretório do projeto de destino e
execute:

```bash
node /caminho/do/project-spec-starter/dist/cli.js init --answers answers.json --dry-run
node /caminho/do/project-spec-starter/dist/cli.js init --answers answers.json --yes
```

Com JSON, `--dry-run` é útil para inspecionar as mesmas respostas sem escrever
arquivos. Depois, use o mesmo `answers.json` com `--yes` para gerar sem repetir
perguntas. No modo JSON, uma dessas opções é obrigatória; elas não podem ser
combinadas. A CLI valida as respostas antes de planejar a geração. Um schema
não suportado ou campos inválidos encerram o comando com erro.

## Campos e possibilidades de resposta

`schemaVersion` deve ser `1`. O objeto `project` requer `name`, `summary`,
`organization`, `nature`, `capabilities` e `agentSupport`.

- `summary` usa `{ "state": "defined", "value": "..." }` quando há uma decisão,
  `{ "state": "pending" }` quando ela ainda será tomada ou
  `{ "state": "not-applicable" }` quando foi avaliada e não se aplica.
- `organization.kind` aceita `single-app` ou `monorepo`. Um monorepo requer uma
  lista não vazia em `organization.units`. Cada unidade informa `name`, `path`
  como decisão, `nature` e `capabilities`.
- `nature.kind` aceita `frontend`, `backend`, `full-stack`, `library`, `cli`,
  `worker`, `infrastructure`, `mobile` ou `custom`. Com `custom`, inclua uma
  descrição não vazia em `nature.description`.
- `capabilities` é uma lista de nomes. Pode conter capacidades próprias do
  projeto; a CLI não escolhe frameworks a partir delas.
- `agentSupport` é um booleano. Quando `true`, o perfil padrão inclui
  `AGENTS.md`.
- `runtime` é opcional. Para gerar `.nvmrc`, use
  `{ "node": { "enabled": true, "version": "24" } }`. A versão aceita números
  como `24` ou `24.14.1`, opcionalmente com prefixo `v`. Para não usar Node.js,
  informe `{ "node": { "enabled": false } }` ou omita `runtime`.
- `engineeringStandard` é opcional. O perfil padrão oferece `recommended`,
  `custom` e `disabled`. `recommended` gera o padrão inicial editável;
  `custom` registra que o padrão será fornecido pela pessoa, sem inventar seu
  conteúdo; `disabled` não gera um padrão inicial.

Os arquivos [heterogeneous-monorepo.json](../tests/fixtures/heterogeneous-monorepo.json)
e [custom-type-decisions.json](../tests/fixtures/custom-type-decisions.json)
mostram monorepo, tipo personalizado e os três estados de decisão.

## Segurança e evolução

A CLI mostra o plano antes da escrita e bloqueia toda a geração quando encontra
um arquivo de destino existente. Não sobrescreve documentos editados. O JSON
registra a entrada inicial; depois da geração, os documentos editados passam a
ser a fonte de verdade do projeto. Não coloque segredos, tokens, senhas ou URLs
privadas no arquivo de respostas.

## Personalização

Durante a entrevista, é possível escolher o tipo de projeto, capacidades,
unidades de monorepo, suporte a agentes, versão do Node.js e o padrão de
engenharia. O modo JSON aceita as mesmas decisões pelo contrato versionado.
Escolher `engineeringStandard: "custom"` registra que a pessoa fornecerá suas
próprias regras; isso não cria automaticamente um arquivo de regras. Depois do
bootstrap, edite os documentos gerados diretamente: eles são a fonte de verdade
e a CLI não os mescla nem sobrescreve em uma nova execução.

Para escolher um perfil local, passe o caminho de seu manifesto JSON. Caminhos
de perguntas e templates declarados nesse arquivo são relativos à pasta do
manifesto. Para substituir só alguns recursos, use uma pasta de sobrescritas
com os mesmos caminhos relativos declarados pelo manifesto:

```bash
node /caminho/do/project-spec-starter/dist/cli.js init \
  --answers answers.json --profile /caminho/do/meu-perfil/profile.json \
  --overrides /caminho/do/minhas-sobrescritas --dry-run
```

A ordem de leitura é: sobrescritas locais, perfil selecionado e recursos do
pacote. Se `--profile` for omitido, o manifesto padrão do pacote continua em
uso; nesse caso, por exemplo, uma pasta de sobrescritas pode conter
`templates/project/PROJECT_TEMPLATE.md` para alterar somente o documento do
projeto. Recursos ausentes em uma camada são buscados na seguinte. Um perfil
selecionado precisa ter seu próprio manifesto; arquivo inválido, referência
insegura ou link simbólico que escape da pasta são erros, não motivos para
ignorar a camada. Nenhuma dessas opções executa scripts locais.

Autores do perfil padrão podem alterar, neste repositório, o manifesto em
[`profiles/default/profile.json`](../profiles/default/profile.json), os módulos
em [`profiles/default/questions/`](../profiles/default/questions/) e os
arquivos em [`templates/project/`](../templates/project/). O manifesto declara
a ordem, as condições e os caminhos dos documentos. Mudanças nesses recursos
precisam passar por testes, build e `npm run test:package` antes de distribuir
um pacote novo. O perfil e os módulos têm versões próprias; mudanças estruturais
exigem migração explícita e não podem reinterpretar respostas antigas.

Editar arquivos dentro de um pacote instalado não é um mecanismo suportado de
personalização. Projetos já gerados continuam usando seus documentos editados;
uma nova execução da CLI não os sobrescreve.
