-- Disposable PostgreSQL fixture approximating the Neon Managed Better Auth identity table.
-- It is not an authentication server and is not used by application runtime.
CREATE ROLE anonymous NOLOGIN;
CREATE ROLE authenticated NOLOGIN;
CREATE SCHEMA neon_auth;
CREATE TABLE neon_auth."user" (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL UNIQUE,
  "emailVerified" boolean NOT NULL DEFAULT false,
  image text,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  role text,
  banned boolean,
  "banReason" text,
  "banExpires" timestamptz
);
GRANT USAGE ON SCHEMA public TO anonymous, authenticated;
