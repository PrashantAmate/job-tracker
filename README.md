# Job Tracker

I built this to keep my job and internship applications in one place, with their status and deadlines.

## What it does

- Sign up and log in. Each user sees only their own applications.
- Add, edit and delete applications.
- Filter by status or search by company and role.
- Highlights overdue applications.

## Tech used

React (Vite), Node.js, Express and MongoDB (Mongoose). Passwords are hashed with bcrypt, and login uses JWT.

The React app is in `client`, and the API is in `server`.

## Running it

You need Node.js 20.6 or newer and MongoDB.

Start the server:

```
cd server
npm install
copy .env.example .env
npm start
```

Set your own `JWT_SECRET` in `.env` before starting. On Mac or Linux, use `cp` instead of `copy`.

In a second terminal, start the client:

```
cd client
npm install
npm run dev
```

Then open http://localhost:5173.

## Tests

Run `npm test` inside `server`. The tests cover login, validation, create, update, delete and access between users.

## Screenshots

![All applications](dashboard.jpg)
![Applied filter](applied-filter.jpg)
![Rejected filter](rejected-filter.jpg)

## Limitations

There is no pagination, password reset or login rate limiting. CORS is open, so it needs tightening before deployment.

## AI tools

I used Claude (Anthropic) to generate the code and help with setup.
