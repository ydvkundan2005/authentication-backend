# User Authentication & Profile Management API

A REST API built with Node.js, Express, and MySQL. It provides account registration, login with JWT authentication, and authenticated profile management.

## Live API

- **Backend API base URL:** https://authentication-backend-pldw.onrender.com
- **Health check:** https://authentication-backend-pldw.onrender.com/api/health
- **Frontend application:** https://authentication-frontend-qoow.onrender.com
- **Frontend repository:** https://github.com/ydvkundan2005/authentication-frontend

The health-check endpoint verifies API availability and database connectivity. The deployed backend uses TiDB Cloud, a MySQL-compatible database service.

## Tech stack

- Node.js and Express
- MySQL with mysql2 (TiDB Cloud for the deployed database)
- bcryptjs for password hashing
- jsonwebtoken for JWT authentication
- express-validator for request validation
- Helmet, CORS, and express-rate-limit for baseline API protections
- Postman collection for API verification

## Features

- Signup with input validation and duplicate-email protection
- Password hashing with bcryptjs
- Login with JWT issuance
- Protected profile read, update, and delete endpoints
- Parameterized SQL queries
- Consistent API error responses
- Environment-based configuration
- Health endpoint that checks API and database connectivity

## Requirements

- Node.js 20.19+ or 22.12+ (a current supported Node.js release is recommended)
- npm
- MySQL 8.x for local development, or a compatible managed MySQL service

## Local setup

1. Clone this repository:

   ```bash
   git clone https://github.com/ydvkundan2005/authentication-backend.git
   cd authentication-backend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create the database. The supplied `database/schema.sql` expects the `auth_assignment` database to exist; it creates the `users` table, not the database itself. In MySQL Workbench or the MySQL CLI, run:

   ```sql
   CREATE DATABASE IF NOT EXISTS auth_assignment
     CHARACTER SET utf8mb4
     COLLATE utf8mb4_0900_ai_ci;
   ```

   Then execute the contents of `database/schema.sql` to create the `users` table.

4. Create your local environment file:

   ```bash
   cp .env.example .env
   ```

   Edit `.env` with your own database connection details and a long, unique, random JWT secret. For a local MySQL server, use `DB_SSL=false`. Never commit this file or share its contents.

5. Start the development server:

   ```bash
   npm run dev
   ```

   The supplied local configuration uses port `5001`.

6. Check API and database connectivity:

   ```bash
   curl http://localhost:5001/api/health
   ```

## Environment variables

| Variable | Purpose |
| --- | --- |
| `PORT` | HTTP port (local default: `5001`; hosting providers may supply their own) |
| `NODE_ENV` | Runtime environment |
| `DB_HOST` | Database server hostname |
| `DB_PORT` | Database server port |
| `DB_USER` | Database application username |
| `DB_PASSWORD` | Database application user's password |
| `DB_NAME` | Database name (local schema: `auth_assignment`) |
| `DB_SSL` | Set to `true` to enable TLS for the database connection; use `false` for local development when TLS is not configured |
| `JWT_SECRET` | Long, random secret used to sign JWTs (at least 32 characters in this application) |
| `JWT_EXPIRES_IN` | JWT lifetime (example: `1d`) |
| `FRONTEND_URL` | Exact frontend origin allowed by CORS, without a trailing path |

Use `.env.example` as a placeholder reference. Do not put real credentials in that file. Configure production values through the hosting provider's environment/secret settings, use a unique production JWT secret, and do not reuse development credentials.

## Database configuration

- **Local development:** Use your local MySQL server, the `auth_assignment` database, and `DB_SSL=false` unless your local database is configured for TLS.
- **Deployed environment:** The application is configured to connect to TiDB Cloud using the connection values supplied through environment variables. Enable `DB_SSL=true` for the hosted TLS connection.
- Keep database credentials private and grant the application database user only the permissions it needs.

The SQL schema is in `database/schema.sql`.

## API endpoints

Local base URL: `http://localhost:5001/api`

Deployed base URL: `https://authentication-backend-pldw.onrender.com/api`

| Method | Endpoint | Authentication | Purpose |
| --- | --- | --- | --- |
| GET | `/health` | No | API and database health |
| POST | `/auth/signup` | No | Register an account |
| POST | `/auth/login` | No | Authenticate and receive a JWT |
| GET | `/users/profile` | Bearer JWT | Get the authenticated user's profile |
| PUT | `/users/profile` | Bearer JWT | Update the authenticated user's profile |
| DELETE | `/users/profile` | Bearer JWT | Delete the authenticated user's account |

Protected requests must include:

```http
Authorization: Bearer <JWT>
```

The API does not return password hashes in responses. Profile operations use the authenticated token's user ID rather than accepting a target user ID from the client.

## Postman collection

Import `postman/auth-assignment-postman-collection.json` into Postman. The collection contains requests for:

1. Sign Up
2. Log In
3. Get Profile
4. Update Profile
5. Delete Account

Run signup and login first. The collection saves the returned authentication token for subsequent protected requests. Use a test account when trying the update and delete operations; the delete request permanently removes that account.

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the API with Nodemon |
| `npm start` | Start the API without Nodemon |

## Production deployment

This API is deployed as a Render Web Service.

Configure the service with:

- **Build command:** `npm install`
- **Start command:** `npm start`
- **Health-check path:** `/api/health`

Set the environment variables in Render's service settings. In particular:

- Set the TiDB Cloud host, port, database name, username, and password.
- Set `DB_SSL=true` for the TLS-protected TiDB Cloud connection.
- Set `JWT_SECRET` to a strong, unique production secret.
- Set `JWT_EXPIRES_IN` to the desired token lifetime.
- Set `FRONTEND_URL` to the exact deployed frontend origin: `https://authentication-frontend-qoow.onrender.com`.
- Set `NODE_ENV=production`.

Set the frontend build variable `VITE_API_URL` to `https://authentication-backend-pldw.onrender.com/api`. Use HTTPS for both services.

## Security notes

- Passwords are hashed using bcryptjs; plaintext passwords are not stored.
- SQL statements use parameterized queries.
- JWT-protected routes derive the target account from the verified token.
- Helmet, CORS restrictions, request-size limits, and API rate limiting are configured.
- Password hashes and JWT secrets are never intended to be returned in API responses.
- Never commit `.env` or production secrets. The repository's `.gitignore` excludes local environment files.
- Review dependency advisories with `npm audit` before releases.

## Related repository

Frontend source: https://github.com/ydvkundan2005/authentication-frontend
