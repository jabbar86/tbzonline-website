# TBZ Online Website

Customer storefront (Next.js only). It talks **directly** to the admin
backend `/store` APIs. This repo has no Nest server.

```
Browser :4200  →  Next.js server  →  Admin Nest :3001/store  →  Supabase
```

## Development

Admin backend must already be running on port 3001.

```bash
cp frontend/.env.example frontend/.env.local
npm install --prefix frontend
npm run dev --prefix frontend
```

- Storefront: http://localhost:4200
- Admin store APIs: http://localhost:3001/store

`API_URL` in `frontend/.env.local` is `http://localhost:3001`.

## Deploy

Runs on Vercel as the `tbz-website` project, deployed from Git — Root
Directory `frontend`, so the repo root is ignored.

```
develop  →  Preview     https://tbz-website-git-develop-jabbar86s-projects.vercel.app
main     →  Production  https://tbz-website.vercel.app
```

The other two projects this storefront depends on:

| App | Production | Preview (`develop`) |
|-----|-----------|---------------------|
| API | https://tbz-admin-api.vercel.app | https://tbz-admin-api-git-develop-jabbar86s-projects.vercel.app |
| Admin | https://tbz-admin.vercel.app | https://tbz-admin-git-develop-jabbar86s-projects.vercel.app |

Both live in `jabbar86/tbzonline-admin`.

The storefront is only a Next.js server, so there is nothing to configure
beyond pointing it at the API:

| Target | `API_URL` |
|--------|-----------|
| Production | `https://tbz-admin-api.vercel.app` |
| Preview | `https://tbz-admin-api-git-develop-jabbar86s-projects.vercel.app` |

Preview points at the API's `develop` alias so a preview storefront exercises
preview API code on both sides. Both aliases are stable per branch;
per-deployment URLs are not.

`API_URL` is read **server-side only** (`src/lib/session.ts`) and is
deliberately not `NEXT_PUBLIC_`, so no browser ever calls the API directly.
That means CORS is not involved here. The backend's `STORE_FRONTEND_URL` does
still matter — it builds the customer verify and password-reset links in
outgoing email, and must match the storefront URL for the target being
deployed.

Deployment protection is off, so preview URLs can be shared with testers
without a Vercel account. Note that preview and production share **one**
Supabase database, so tester activity writes to real data.

Commits must carry an email GitHub can associate with an account, or Vercel
refuses to build (`COMMIT_AUTHOR_REQUIRED`). See the admin repo's
`DEPLOYMENT.md` for the details.
