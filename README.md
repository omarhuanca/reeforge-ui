# reeforge-ui

React + TypeScript admin UI for the [nexo-bk](../../php/nexo-bk) API (Reeforge Finance). Design system: `DESIGN.md` and `design/`.

```bash
cp .env.example .env     # NEXO_API_URL points the Vite proxy at nexo-bk
npm install
npm run dev              # http://localhost:5173, /api proxied to nexo-bk
npm test && npm run build
```

Backend local: `php artisan serve --host=127.0.0.1 --port=8000`. Staging: `https://api.backendnexo.shop`.

Screens: login (and forgotten password) · companies · company → invoices, certificates, Xero, users (invite, change role, remove) · emailed links: /invitation (set password), /invitation/join (existing account joins), /password/reset.

Roles: what each user sees follows the company's `abilities` from nexo-bk (Super Admin, company Admin, Accountant); the API still checks every request.
