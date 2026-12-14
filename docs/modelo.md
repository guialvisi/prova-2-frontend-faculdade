# Modelo de dados

```mermaid
erDiagram
    USERS ||--o{ ADDRESSES : possui
    USERS ||--o{ COURSE_USER : realiza
    COURSES ||--o{ COURSE_USER : recebe
    COURSES ||--o{ CHAT_MESSAGES : tem
    USERS o|--o{ CHAT_MESSAGES : envia

    USERS {
        int id PK
        text name
        text email UK
        text password "hash bcrypt"
        text picture "nome do arquivo no volume"
    }
    ADDRESSES {
        int id PK
        int id_user FK
        text name
        text district
        text city
    }
    COURSES {
        int id PK
        text name
        text professor
    }
    COURSE_USER {
        int id PK
        int id_user FK
        int id_course FK
    }
    CHAT_MESSAGES {
        uuid id PK
        int id_course FK
        int id_user FK "opcional após excluir conta"
        text author_name
        text body
        timestamptz created_at
    }
```

A tabela pivô `course_user` implementa a relação N×N entre usuários e cursos. O par `id_user, id_course` é único. Uma mensagem pertence a um curso. Ao excluir a conta do autor, a referência é removida e o nome gravado na mensagem é preservado.
