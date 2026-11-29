# User Authentication & Profile Management API

A REST API built with Node.js, Express, and MySQL. It provides account registration, login with JWT authentication, and authenticated profile management.

## Tech stack

- Node.js and Express
- MySQL with mysql2
- bcryptjs for password hashing
- jsonwebtoken for JWT authentication
- express-validator for request validation
- Helmet, CORS, and express-rate-limit for baseline API protections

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

- Node.js 20.19+ or 22.12+ (recommended: a current LTS release)
- npm
- MySQL 8.x

## Local setup

1. Clone the repository:

   ```bash
   git clone https://github.com/ydvkundan2005/authentication-backend.git
   cd authentication-backend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create the database and table. In MySQL Workbench or the MySQL CLI, execute the SQL in `database/schema.sql`. The schema creates the `auth_assignment` database and `users` table.

4. Create your local environment file:

   ```bash
   cp .env.example .env
   ```

   Edit `.env` with your own MySQL username/password and a long, random JWT secret. Never commit this file or share its contents.

5. Start the development server:

   ```bash
   npm run dev
   ```

   The API listens on port `5001` with the supplied local configuration.

6. Check database connectivity:

   ```bash
   curl http://localhost:5001/api/health
   ```

## Environment variables

| Variable | Purpose |
| --- | --- |
| `PORT` | HTTP port (local default: `5001`) |
| `NODE_ENV` | Runtime environment |
| `DB_HOST` | MySQL server hostname |
| `DB_PORT` | MySQL server port |
| `DB_USER` | MySQL application user |
| `DB_PASSWORD` | MySQL application user's password |
| `DB_NAME` | Database name |
| `JWT_SECRET` | Long, random secret used to sign JWTs |
| `JWT_EXPIRES_IN` | JWT lifetime (example: `1d`) |
| `FRONTEND_URL` | Exact frontend origin allowed by CORS |

Use `.env.example` as a placeholder reference. Generate a unique production JWT secret and use production database credentials. Do not reuse development credentials.

## API endpoints

Base URL: `http://localhost:5001/api`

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

## Postman

Import `postman/auth-assignment-postman-collection.json` into Postman. The collection includes signup, login, get profile, update profile, and delete account requests. Run signup and login first; the collection saves the returned token for the protected requests.

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the API with Nodemon |
| `npm start` | Start the API without Nodemon |

## Production notes

- Set all environment variables in the hosting provider's secret/environment settings.
- Use a managed MySQL database and configure its TLS/SSL requirements.
- Set `FRONTEND_URL` to the deployed frontend origin.
- Set the frontend's `VITE_API_URL` to the deployed API base URL ending in `/api`.
- Use HTTPS for the frontend and API.
- Keep database credentials and JWT secrets private.
- Run `npm audit` and review dependency updates before release.

## Repository

Frontend: https://github.com/ydvkundan2005/authentication-frontend
