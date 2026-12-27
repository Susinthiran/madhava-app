# MADHAVA Backend API (Express.js + TypeScript + PostgreSQL)

Production-oriented REST API backing the **MADHAVA** Android app so all user habits, completions, meditation sessions, and preferences are stored in **PostgreSQL (Aiven / Neon / Render / Supabase)** instead of only on the phone.

## Security Features

- **Password hashing**: Node.js built-in `crypto.scrypt` with random per-user salt and `timingSafeEqual` verification.
- **Session management**: Short-lived HS256 JWT access tokens (`15m`) + rotating refresh tokens stored **SHA-256 hashed** in PostgreSQL `refresh_tokens`.
- **SQL injection prevention**: 100% parameterized `$1, $2, ...` queries via `pg`.
- **Owner isolation**: Every habit, completion, and meditation query enforces `WHERE user_id = $1`.
- **Validation**: Strict server-side `zod` schemas on every request body, param, and query.
- **Hardening**: `helmet`, strict CORS allowlist, `express-rate-limit` (stricter on `/api/v1/auth`), `64kb` body limit, and redacted logging.

## Setup Steps (Aiven Free PostgreSQL + Render)

1. Create a **Free PostgreSQL** service on [Aiven](https://aiven.io) (or [Neon](https://neon.tech)) and copy its **Service URI** (`postgres://...`).
2. Copy `.env.example` to `.env` and paste `DATABASE_URL` + two generated JWT secrets:
   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```
3. Run the migration (or paste `sql/schema.sql` in Aiven's Query Editor):
   ```bash
   npm install
   npm run migrate
   ```
4. If your provider uses a custom CA certificate (e.g., Aiven `ca.pem`), set `PG_SSL=true` and `PG_SSL_CA` (single line with `\n` escapes).
5. Start locally with `npm run dev` or deploy `backend/` to **Render** with:
   - Root Directory: `backend`
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`
