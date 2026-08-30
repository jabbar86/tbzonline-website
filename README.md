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
