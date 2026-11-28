# Destranque1

Aplicação React, API Express/Prisma e MySQL, executada em containers. O Nginx é o único serviço publicado no host: serve a aplicação web, encaminha `/api/*` para a API e redireciona todo o tráfego HTTP para HTTPS.

## Requisitos

- Docker Desktop com Docker Compose v2 (`docker compose`)
- Node.js 20.19+ ou 22.12+ e npm
- `mkcert` para criar e confiar no certificado HTTPS local

## Iniciar no Windows

1. Instale o mkcert (por exemplo, `winget install FiloSottile.mkcert`) e abra o PowerShell.
2. Crie o arquivo `.env` local, caso ainda não exista. Ele é ignorado pelo Git e não deve ser compartilhado:

   ```powershell
   Copy-Item .env.example .env
   ```

   Defina valores aleatórios apenas com caracteres hexadecimais para `JWT_SECRET`, `MYSQL_PASSWORD` e `MYSQL_ROOT_PASSWORD`, por exemplo `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`. Use 48 bytes para o JWT e pelo menos 24 bytes para cada senha do banco. Para criar o administrador inicial, preencha também `BOOTSTRAP_ADMIN_NAME`, `BOOTSTRAP_ADMIN_EMAIL`, `BOOTSTRAP_ADMIN_PASSWORD` e `BOOTSTRAP_ADMIN_CPF` com dados válidos. Nunca versione nem compartilhe o `.env`.

3. Gere o certificado local e instale a autoridade certificadora no computador:

   ```powershell
   .\scripts\setup-https.ps1
   ```

4. Execute o script também como administrador. Ele inclui `127.0.0.1 destranque.local` no arquivo `C:\Windows\System32\drivers\etc\hosts` caso a entrada ainda não exista.
5. Construa e inicie os serviços:

   ```powershell
   docker compose up --build -d
   docker compose ps
   ```

6. Acesse `https://destranque.local`. O certificado é local e confiável no computador onde o `mkcert -install` foi executado.

Para parar sem apagar dados, use `docker compose down`. O banco permanece no volume `mysql-data`; **não** use `docker compose down -v` se quiser preservar os dados.

## Serviços, rede e segredos

- Apenas o Nginx publica as portas 80 e 443. A porta 80 redireciona para HTTPS; o TLS termina no Nginx.
- O Nginx serve o build do React e encaminha `/api/` ao backend, que remove o prefixo antes de encaminhar a rota.
- API e MySQL ficam na rede interna `backend-network`; não têm portas publicadas no host. O banco persiste em `mysql-data`.
- As migrations são aplicadas pelo Prisma na inicialização da API. O healthcheck da API verifica também a conexão com o banco.
- Credenciais reais pertencem ao `.env` local, ignorado pelo Git. Não versione `.env`, chaves privadas ou certificados. `.env.example` contém apenas valores demonstrativos.
- Se usar caracteres reservados de URL (`@`, `:`, `/`, `#`, `%`) na senha do banco, codifique-os percentualmente antes de usá-los na URL `DATABASE_URL`.
- O Nginx define CSP, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` e HSTS sobre HTTPS.
- Cursos, avaliações e comentários podem ser consultados sem cadastro; criar, editar, excluir e matricular-se continuam exigindo autenticação.

As portas publicadas podem ser alteradas com `HTTP_PORT` e `HTTPS_PORT` no `.env`.

## Desenvolvimento e testes

O frontend usa TypeScript (`.ts` e `.tsx`) como fonte oficial. Mantenha uma única versão de cada módulo para evitar que o Vite carregue arquivos antigos.

Instale as dependências e valide os builds:

```powershell
npm ci
npm --prefix backend ci
npm --prefix frontend ci
npm run build
```

Os testes ponta a ponta da API fazem requisições HTTP ao backend real ligado ao MySQL e cobrem login/cadastro válidos e inválidos, consultas públicas e os ciclos de criar, listar, editar e excluir avaliações e comentários, incluindo entradas inválidas e operações não autorizadas. Execute a suíte com Docker ativo:

```powershell
npm test
```

`npm run test:e2e` é um alias para o mesmo comando. O Docker Compose inicia o banco de teste sem expor o MySQL no host.

Os testes automatizados de navegador usam Playwright e verificam as páginas públicas, cadastro duplicado, login inválido e válido e os ciclos completos de avaliações e comentários, incluindo a exclusão da conta criada pelo teste. Instale o Chromium uma vez:

```powershell
npx playwright install chromium
```

Para executar contra a aplicação Docker local já iniciada:

```powershell
$env:PLAYWRIGHT_BASE_URL = "https://destranque.local"
npm run test:e2e:ui
Remove-Item Env:PLAYWRIGHT_BASE_URL
```

Sem `PLAYWRIGHT_BASE_URL`, o Playwright inicia o backend e o Vite localmente; nesse modo, o MySQL deve estar disponível em `localhost:3306`, as migrations devem estar aplicadas e os dados públicos de demonstração devem ter sido carregados. A workflow do GitHub prepara esses dados e executa as suítes de API e navegador em cada PR.

Para criar o primeiro administrador e carregar um curso e uma avaliação de demonstração, configure `BOOTSTRAP_ADMIN_NAME`, `BOOTSTRAP_ADMIN_EMAIL`, `BOOTSTRAP_ADMIN_PASSWORD` e `BOOTSTRAP_ADMIN_CPF` no `.env` e execute:

```powershell
docker compose up -d --build backend
docker compose exec backend npm run seed
```

O seed é seguro para executar novamente, não usa contas ou senhas padrão e adiciona o conteúdo de demonstração somente uma vez.

Para desenvolver os servidores diretamente, use um MySQL local em `localhost:3306`, configure `backend/.env` a partir de `backend/.env.example` e execute `npx prisma migrate deploy` e `npm run dev` dentro de `backend`. Em outro terminal, execute `npm run dev` dentro de `frontend`; o proxy do Vite encaminha `/api` para a API local.

Os hooks Husky executam esses testes em `pre-commit` e `pre-push`. O hook `commit-msg` valida mensagens no padrão Conventional Commits (por exemplo, `feat: adiciona notificacoes`). A primeira execução requer Docker disponível; prepare o ambiente uma vez antes de fazer commits. Se inicializar ou clonar o Git depois de instalar as dependências, execute `npm run prepare` para ativar os hooks.

## GitFlow

O projeto está no repositório GitHub `HC-SILVA/destranque1` e usa estas branches:

- `main`: versões estáveis e releases.
- `dev`: integração contínua do próximo release.
- `feature/<descricao>`: criada a partir de `dev`; abrir PR de volta para `dev`.
- `release/<versao>`: estabilização a partir de `dev`; após aprovação, integrar em `main` e retornar as correções a `dev`.
- `hotfix/<descricao>`: correção urgente criada a partir de `main`; integrar em `main` e `dev`.

Para iniciar uma funcionalidade:

```powershell
git switch dev
git pull --ff-only origin dev
git switch -c feature/nome-da-alteracao
git push -u origin feature/nome-da-alteracao
```

Abra um PR da feature para `dev`; não faça commits diretos em `main` ou `dev`. A workflow em `.github/workflows/ci.yml` valida migrations, testes da API e build do frontend em PRs e pushes para ambas.
