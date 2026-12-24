# Job Tracker

A MERN app for keeping job and internship applications, their status and deadlines in one place.

## Features
Register and log in (hashed passwords, JWT); each user sees only their own data; overdue highlighting; add, edit and delete applications; filter by status with counts; search by company or role; client and server validation; error, loading and empty states.

## Stack and architecture
React (Vite) → REST API (Express on Node.js) → Mongoose → MongoDB.
`client/src` holds the UI and API helper. `server/src` holds the model, routes and startup.

| Method | Route | Purpose |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | Get a token |
| GET | /api/applications | List |
| POST | /api/applications | Create |
| PUT | /api/applications/:id | Update |
| DELETE | /api/applications/:id | Delete |

## Run locally
Needs Node.js 20.6+ and MongoDB (local or Atlas).

    cd server && npm install && cp .env.example .env && npm start
    cd client && npm install && npm run dev   # second terminal

Open http://localhost:5173. Run tests with `cd server && npm test`.

## Testing
Automated API tests cover login, validation, create/update/delete and data privacy. The first run downloads a temporary MongoDB.
Manual checks with a database (tick after doing them):
- [ ] Add, then refresh: the entry persists
- [ ] Edit, delete, filter and search
- [ ] Stop the API: an error appears

## Known limitations
No pagination, password reset or login rate limiting. The token is kept in sessionStorage. CORS is open, so restrict it before deploying.

## Screenshots
Add your screenshots here.
### All applications
![All applications](dashboard.jpg)

### Applied filter
![Applied filter](applied-filter.jpg)

### Rejected filter
![Rejected filter](rejected-filter.jpg)
## AI development experience
Built with help from Claude (Anthropic).

### Code0 tasks (fill in only what you actually do)
| Task | How Code0 helped | What I verified | Outcome |
|---|---|---|---|
| | | | |
