# Momentum Mirror Backend

## Environment variables

- `DATABASE_URL="file:./dev.db"`
- `NEXTAUTH_SECRET="<random string>"`
- `NEXTAUTH_URL="http://localhost:3000"`
- `OPENAI_API_KEY=""` (optional; if empty, mock provider is used)
- `OPENAI_MODEL="gpt-4o-mini"` (optional)

## Local development

1. `npm install`
2. `npm run prisma:generate`
3. `npm run prisma:migrate`
4. `npm run dev`

Sign in with credentials at `/api/auth/signin` (email + optional name).

### Demo seed

POST `/api/demo/load` after signing in to load demo friction logs, a cluster run, and a pending intervention.

## Tests

- `npm test`
