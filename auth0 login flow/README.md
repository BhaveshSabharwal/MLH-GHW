# Auth0 Login Flow (Express)

Minimal project based on the Auth0 Express Web App quickstart.

## 1) Configure Auth0 Application

Create a **Regular Web Application** in Auth0 and set:

- Allowed Callback URLs: `http://localhost:3000/callback`
- Allowed Logout URLs: `http://localhost:3000`
- Allowed Web Origins: `http://localhost:3000`

## 2) Configure Environment

Copy `.env.example` to `.env` and fill the values from your Auth0 app.

## 3) Install and Run

```bash
npm install
npm start
```

Open `http://localhost:3000`.

## Routes

- `/` public home page
- `/login` starts Auth0 login flow
- `/callback` handled by Auth0 middleware
- `/logout` logs out user
- `/profile` protected route showing user claims
