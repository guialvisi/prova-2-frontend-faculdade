# Arquitetura

```mermaid
flowchart TB
    Host["Navegador e cliente MCP"]

    subgraph Fora["Compilação de estáticos"]
        Vite["vite-build"]
        Public[("public-volume")]
        Vite -->|vite build| Public
    end

    subgraph Edge["edge-network"]
        Nginx["nginx-container · 8081 → 80"]
        HMR["vite-hmr · perfil dev · 5173"]
    end

    subgraph Pontes["edge-network e data-network"]
        Web["nodeweb-container · _web.js · Controllers"]
        Socket["nodewebsocket-container · _websocket.js · Events"]
        MCP["nodemcp · _mcp.js · Tools · 3003"]
        Grafana["grafana · 3002 → 3000"]
    end

    subgraph Data["data-network · interna"]
        Postgres[("postgres-container")]
        Redis[("redis-container")]
        Elastic[("elasticsearch-container")]
        Prom["prometheus"]
        Rabbit["rabbitmq-container"]
        Commands["nodecommand-container · _command.js · Commands"]
        Sync["nodeworker-container · _worker.js · Jobs"]
        Save["nodeworker-chat-container · _worker.js · Jobs"]
    end

    Host --> Nginx
    Host -. desenvolvimento .-> HMR
    Host --> Grafana
    Host --> MCP
    Public -->|somente leitura| Nginx
    HMR --> Nginx
    Nginx -->|API| Web
    Nginx -->|Socket.IO| Socket
    Web --> Postgres & Redis & Elastic & Rabbit
    Commands --> Postgres & Rabbit
    MCP --> Postgres & Elastic
    Socket --> Rabbit
    Rabbit -->|sync-elastic| Sync
    Rabbit -->|save-message| Save
    Sync --> Postgres & Elastic
    Save --> Postgres
    Prom -->|porta interna 9464| Web
    Grafana --> Prom
```

## Caminho da mensagem

```mermaid
sequenceDiagram
    participant A as Cliente Alice
    participant S as Servidor Socket.IO
    participant R as RabbitMQ
    participant Q as Fila dinâmica do servidor
    participant B as Cliente Bruno
    participant W as Worker save-message
    participant P as Postgres

    A->>S: chat:message
    S->>P: Confirma matrícula do autor
    S->>R: Publica SaveMessageJob em save-message
    S->>R: Publica mensagem no exchange fanout chat-events
    R->>Q: Encaminha cópia para cada servidor
    Q->>S: Entrega pelo consumidor local
    S->>A: Distribui à sala
    S->>B: Distribui à sala
    R->>W: Entrega SaveMessageJob
    W->>P: Persiste pelo UUID
```
