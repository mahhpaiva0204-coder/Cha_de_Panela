# Chá de Panela — Lista de Presentes

Site com uma lista pública de presentes (organizada por categoria) e um
painel administrativo protegido por senha, para gerenciar os itens e ver
quem selecionou o quê.

## Como está organizado

- **Página pública (`/`)** — lista os presentes agrupados por categoria.
  Ao clicar em "Escolher este presente", a pessoa informa o nome e o item
  fica marcado como "já selecionado" para todo mundo — mas o nome de quem
  escolheu **não aparece** nessa tela.
- **Painel admin (`/admin`)** — pede uma senha (padrão: `admin`, veja como
  trocar mais abaixo) e mostra uma tabela com todos os presentes: categoria,
  nome, link, se foi selecionado, por quem e quando. De lá dá para
  adicionar, editar, excluir ou "desselecionar" (liberar de novo) qualquer
  item.
- Toda escrita no banco passa pelas rotas de servidor em `app/api/**`, que
  usam a *service role key* do Supabase — essa chave nunca é exposta no
  navegador.

## Passo 1 — Criar o projeto no Supabase

1. Crie um projeto novo em [supabase.com](https://supabase.com).
2. Vá em **SQL Editor > New query**, cole o conteúdo do arquivo
   [`supabase/schema.sql`](./supabase/schema.sql) e rode. Isso cria a tabela
   `gifts` já com todos os presentes da sua lista cadastrados.
3. Vá em **Settings > API** e copie dois valores:
   - **Project URL** → variável `SUPABASE_URL`
   - **service_role secret** (não é a `anon` key!) → variável
     `SUPABASE_SERVICE_ROLE_KEY`

## Passo 2 — Rodar localmente (opcional, mas recomendado antes de publicar)

```bash
npm install
cp .env.local.example .env.local
# edite .env.local com os valores do Supabase e uma senha de admin
npm run dev
```

Abra `http://localhost:3000` para a lista pública e
`http://localhost:3000/admin` para o painel.

## Passo 3 — Subir para o GitHub

```bash
git init
git add .
git commit -m "Site do chá de panela"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/cha-de-panela.git
git push -u origin main
```

(Crie o repositório vazio no GitHub antes, pelo botão "New repository".)

## Passo 4 — Publicar no Vercel

1. Em [vercel.com](https://vercel.com), clique em **Add New > Project** e
   importe o repositório que você acabou de subir no GitHub.
2. Na tela de configuração, abra **Environment Variables** e adicione:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `ADMIN_PASSWORD` (a senha que você quer usar no `/admin`)
   - `ADMIN_SESSION_SECRET` (qualquer texto aleatório e comprido, só para
     assinar o cookie de sessão do admin — pode gerar em
     [randomkeygen.com](https://randomkeygen.com))
3. Clique em **Deploy**. A partir daqui, todo `git push` no `main` publica
   uma nova versão automaticamente.

## Trocar a senha do admin depois de publicado

Vá em **Vercel > seu projeto > Settings > Environment Variables**, edite
`ADMIN_PASSWORD` e clique em **Redeploy** (Deployments > ⋯ > Redeploy) para
aplicar.

## Estrutura de pastas

```
app/
  page.tsx              → lista pública
  admin/page.tsx         → painel administrativo
  api/gifts/             → GET lista pública (sem quem selecionou)
  api/select-gift/       → POST escolher um presente
  api/admin/login/       → POST login do admin
  api/admin/logout/      → POST logout do admin
  api/admin/gifts/       → GET lista completa + POST adicionar
  api/admin/gifts/[id]/  → PATCH editar/desselecionar + DELETE excluir
components/
  PublicGiftGrid.tsx     → grade de presentes + modal de seleção
lib/
  supabaseAdmin.ts       → cliente do Supabase (service role, só no servidor)
  adminAuth.ts           → checagem do cookie de sessão do admin
  types.ts               → tipos e categorias
supabase/
  schema.sql             → cria a tabela e popula com a lista de presentes
```
