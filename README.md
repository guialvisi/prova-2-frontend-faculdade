# Faculdade · Prova 2 de Frontend

## Grupo

| Integrante | Nome | RA | GitHub | Contribuição |
| --- | --- | --- | --- | --- |
| 1 | Guilherme Alvisi | 6325197 | https://github.com/guialvisi | Implementação, testes e documentação do projeto |

Adicione uma linha por integrante. Registre as contribuições reais.

## Tema

O sistema reúne usuários, seus endereços, um catálogo de cursos e matrículas. Um usuário pode ter vários endereços e se matricular em vários cursos. Cada curso também funciona como uma sala de chat. A foto de perfil fica no volume de imagens e o nome do arquivo fica em `users.picture`.

## Como rodar do zero

Pré-requisitos: Git, Docker com Compose v2 e Python 3 para gerar os segredos locais. Os testes de rede no host também usam `nc`.

Clone o repositório público do grupo e entre na raiz. Em um ambiente novo, crie o `.env` com o comando abaixo. O arquivo fica fora do Git.

```bash
python3 - <<'PY'
from pathlib import Path
from secrets import token_hex

source = Path('.env.example').read_text().splitlines()
keys = {'POSTGRES_PASSWORD', 'RABBITMQ_PASSWORD', 'JWT_SECRET', 'GRAFANA_ADMIN_PASSWORD'}

with Path('.env').open('x') as output:
    for line in source:
        key = line.split('=', 1)[0]
        output.write(f'{key}={token_hex(24)}\n' if key in keys else f'{line}\n')
Path('.env').chmod(0o600)
PY

docker compose up -d --build

docker compose exec -T postgres-container sh -c '
  until pg_isready -h 127.0.0.1 -U "$POSTGRES_USER"; do sleep 2; done
'

docker compose run --rm nodecommand-container migrate
docker compose run --rm nodecommand-container seed


docker compose exec -T nodeweb-container node --input-type=module -e '
const url = "http://elasticsearch-container:9200/_cluster/health";
for (let attempt = 0; attempt < 45; attempt++) {
    try {
        const response = await fetch(url, { signal: AbortSignal.timeout(2000) });
        if (response.ok && ["yellow", "green"].includes((await response.json()).status)) {
            console.log("Elasticsearch pronto");
            process.exit(0);
        }
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 2000));
}
throw new Error("Elasticsearch não ficou pronto");
'

docker compose run --rm nodecommand-container reindex
docker compose logs --tail=25 nodeworker-container nodeworker-chat-container
```

Execute o seed apenas na preparação de um banco novo. O worker indexa em segundo plano após o comando `reindex`. Consulte os logs antes de testar a busca.

| Serviço | Endereço |
| --- | --- |
| Aplicação | http://localhost:8081 |
| API pelo Nginx | http://localhost:8081/api |
| Grafana | http://localhost:3002 |
| MCP Streamable HTTP | http://localhost:3003/mcp |
| Vite HMR, perfil opcional `dev` | http://localhost:5173/login.html |

Grafana usa o usuário `admin` e o valor local de `GRAFANA_ADMIN_PASSWORD`. Para desenvolvimento, rode `docker compose --profile dev up -d --build vite-hmr`. O Prometheus, os bancos e as filas são acessados pela rede interna.

### Contas do seed

| Usuário | E-mail | Senha de teste |
| --- | --- | --- |
| Alice | alice.souza@example.com | senha123 |
| Bruno | bruno.lima@example.com | senha123 |

Alice e Bruno estão matriculados em **Banco de Dados**, a sala indicada para a demonstração do chat.

## Como verificar

| Requisito | Passo | Resultado esperado |
| --- | --- | --- |
| Build no Docker | `docker compose logs --tail=25 vite-build` | TypeScript sem erros e nove páginas geradas |
| Sessão e API Contextual | Entrar, editar Meu perfil, sair e abrir o perfil diretamente | Perfil persistido, logout e redirecionamento ao login |
| Busca e fila de indexação | Buscar `Alce` e acompanhar `docker compose logs nodeworker-container` | Alice aparece e o log mostra `SyncElasticJob` |
| Cache | Repetir a mesma página no diretório e nas rotas de usuários e cursos | `X-Cache: MISS` seguido de `HIT`. Depois de alterar os dados, a próxima consulta volta a `MISS` |
| Chat e persistência | Abrir duas sessões em Banco de Dados, verificar presença, digitar e enviar uma mensagem | Mensagem chega à outra sessão e `docker compose logs nodeworker-chat-container` mostra `SaveMessageJob` |
| MCP | Listar Tools e chamar `buscar_usuarios` com `{"nome":"Alce"}` | Três Tools disponíveis e Alice encontrada |
| Observabilidade | Abrir `/d/faculdade-api` no Grafana, usar o diretório e aguardar a coleta | Painéis de requisições por rota, taxa de erro e taxa de acerto de cache |

### Redes e coleta

Execute na raiz do clone. Os nomes abaixo usam o projeto Compose padrão. Se tiver usado `-p`, substitua o prefixo das redes.

```bash
project="$(docker inspect --format '{{index .Config.Labels "com.docker.compose.project"}}' "$(docker compose ps -q nodeweb-container)")"
docker network inspect "${project}_edge-network" "${project}_data-network" \
  --format '{{.Name}} {{range .Containers}}{{.Name}} {{end}}'

nc -zv localhost 5432
nc -zv localhost 9200
nc -zv localhost 6379

docker compose exec -T nginx-container sh -c 'nc -z -w 2 postgres_host 5432'
docker compose exec -T nodeweb-container node -e '
const socket = require("node:net").connect(5432, "postgres_host");
socket.on("connect", () => { console.log("Postgres acessível pela API"); socket.end(); });
socket.on("error", (error) => { console.error(error.message); process.exitCode = 1; });
'

docker compose exec -T prometheus promtool query instant \
  http://localhost:9090 'up{job="faculdade-api"}'
curl -sS -o /dev/null -w 'Métricas pelo Nginx: HTTP %{http_code}\n' \
  http://localhost:8081/api/metrics
```

As portas dos bancos devem recusar a conexão a partir do host. A conexão do Nginx ao Postgres deve falhar e a da API deve funcionar. O Prometheus deve retornar `up = 1` e o Nginx, `404` no caminho de métricas. Registre os resultados do clone usado na validação.

### MCP

```bash
docker compose exec -T nodemcp node --input-type=module -e '
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
const client = new Client({ name: "teste-prova", version: "1.0.0" });
try {
    await client.connect(new StreamableHTTPClientTransport(new URL("http://127.0.0.1:3003/mcp")));
    console.log("tools/list:", (await client.listTools()).tools.map(({ name }) => name));
    const result = await client.callTool({ name: "buscar_usuarios", arguments: { nome: "Alce" } });
    console.log("tools/call:", result.content);
    if (result.isError) process.exitCode = 1;
} finally {
    await client.close();
}
'
```

Para a evidência com IA, conecte o cliente ao MCP local e pergunte “Qual é o professor do curso de ID 1?”. Registre a chamada efetiva a `consultar_curso` e a resposta.

### Resultados já observados no ambiente de desenvolvimento

| Verificação | Resultado |
| --- | --- |
| Vite | O build no Docker passou pelo TypeScript e gerou as nove entradas HTML |
| Indexação | Cadastro, edição e exclusão apareceram na busca sem executar reindex |
| Chat | Alice e Bruno conectaram na sala 2. Bruno recebeu a mensagem e o mesmo UUID apareceu no Postgres. O worker registrou SaveMessageJob |
| MCP | tools/list retornou as três Tools. As três chamadas responderam e buscar_usuarios encontrou Alice para Alce |
| Redis | Usuários e cursos retornaram MISS e depois HIT |
| Prometheus | O alvo faculdade-api retornou up = 1. O endpoint público /api/metrics retornou 404 |

### Evidências publicadas

- [Validação em clone limpo, invalidação do Redis e coleta do Prometheus](docs/evidencias/validacao-clone.png)
- [Testes de isolamento das redes e acesso interno ao Postgres](docs/evidencias/redes.txt)
- [Tela do chat em funcionamento](docs/evidencias/chat-mensagem.png)
- [Teste do chat com dois clientes, presença, digitação, recusa de acesso e persistência no Postgres](docs/evidencias/chat-integracao.txt)
- [Painel do Grafana com tráfego da API](docs/evidencias/grafana.png)
- [Série completa de taxa de acerto do cache consultada pela API do Grafana](docs/evidencias/grafana-cache.json)
- [Chamadas diretas a tools/list e às três Tools](docs/evidencias/mcp-chamadas.txt)
- [Codex escolhe e chama consultar_curso via MCP](docs/evidencias/mcp-ia.png)

## Diagramas

- [Modelo de dados](docs/modelo.md)
- [Arquitetura e fluxo de mensagens](docs/arquitetura.md)
