# pramool-backoffice

Admin frontend for Pramool (Next.js, port **3010**).

## Setup

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open http://localhost:3010/login

API default: http://localhost:3104 (`NEXT_PUBLIC_BACKOFFICE_API`)

## First admin

Create via backoffice-core bootstrap (once):

```bash
curl -X POST http://localhost:3104/admin/bootstrap \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@example.com","password":"secret","display_name":"Admin"}'
```

Then login at `/login`.
