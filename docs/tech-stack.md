# Tech Stack

## Frontend

| Layer       | Technology     |
|-------------|----------------|
| Language    | TypeScript     |
| Framework   | React          |
| Routing     | React Router   |
| Styling     | TailwindCSS    |
| Build Tool  | Vite           |
| HTTP Client | Axios / Fetch  |

## Backend

| Layer      | Technology    |
|------------|---------------|
| Language   | TypeScript    |
| Runtime    | Node.js       |
| Framework  | Express       |
| Auth       | JWT           |
| Validation | Zod / Joi     |
| Email      | Resend        |

## Database

| Layer    | Technology         |
|----------|--------------------|
| Database | PostgreSQL         |
| Provider | Supabase           |
| Client   | pg / node-postgres |

## Authentication

- JSON Web Tokens (JWT)
- Token stored in localStorage or HTTP-only cookie
- Protected routes via middleware

## Email

- Provider: Resend
- Scope: Employee invitation emails only
- Triggered when a Manager or Super Admin creates an invitation
- Email contains a tokenized invite link with expiry

## Deployment

| Layer    | Platform  |
|----------|-----------|
| Frontend | Vercel    |
| Backend  | Render    |
| Database | Supabase  |

## Environment Variables

### Frontend

```
VITE_API_URL=
```

### Backend

```
DATABASE_URL=
JWT_SECRET=
PORT=
RESEND_API_KEY=
```
