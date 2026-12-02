# Nuit de l'Info 2026: starter

Generic skeleton: one Node service, one URL. Browsers get the React app, curl
gets plain text, both from the same data.

## Run

Requires Node.js >= 22.

```bash
npm install
npm run dev        # API :3000 + web :5173 (open http://localhost:5173)
```

Production-like, single service on one URL:

```bash
npm run build
npm start          # http://localhost:3000
curl http://localhost:3000/            # plain text
curl http://localhost:3000/api/logs    # in-memory error log (JSON)
```

Optional config: copy `.env.example` to `.env` (`PORT`, `NODE_ENV`).

## Quality

```bash
npm run lint
npm run typecheck
npm test           # Vitest + coverage report in ./coverage
```

CI (`.github/workflows/ci.yml`) runs lint, typecheck, test with coverage and
build on every push and PR. See `AGENTS.md` for structure and conventions, and
`docs/specs/TEMPLATE.md` to write a feature spec.
