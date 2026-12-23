# SubTrack

A small MERN app for keeping track of recurring payments, so renewals don't catch you by surprise.

![Dashboard](docs/dashboard.png)

## Features
- Add, edit, pause, resume and delete subscriptions
- Monthly and yearly cost of active subscriptions
- Renewals due in the next 7 days, with month-end dates handled
- Filter by category
- Validation and readable error messages

## Technologies
MongoDB, Mongoose, Express 5, React, Vite, Node.js, `node:test`, Supertest

## Architecture
React (Vite, :5173) → `/api` proxy → Express (:5000) → Mongoose → MongoDB

    server/src/  models/  routes/  middleware/  utils/ (billing logic)
    client/src/  api.js  App.jsx  components/

The next renewal date is calculated on each read instead of stored, so it never goes stale.

| Method | Path | Purpose |
|---|---|---|
| GET | /api/subscriptions | List with summary |
| POST | /api/subscriptions | Create |
| PATCH | /api/subscriptions/:id | Update, pause or resume |
| DELETE | /api/subscriptions/:id | Delete |

## Setup and running
Needs Node.js 22+ and MongoDB (local or Atlas).

    cd server
    npm install
    cp .env.example .env    # set MONGO_URI
    npm run dev

In a second terminal:

    cd client
    npm install
    npm run dev             # open http://localhost:5173

## Testing
With MongoDB running: `cd server && npm test`. The tests **drop** the `subtrack_test` database (override with `MONGO_TEST_URI`, never point it at real data).

They cover month-end dates, cost totals, the create/list/update/delete flow and invalid input.

## Known limitations
- No login: everyone using the server shares one list
- Rupees only
- "Today" is based on UTC, so in India it lags between midnight and 05:30
- No pagination or reminders
- Frontend has no automated tests in the repository
- Local development setup only; no production deployment configuration

## AI development experience
An AI assistant (Claude) generated the initial code and documentation.

### Code0 tasks
<!-- Fill in only with work you actually did in Code0. -->
| Task | How Code0 helped | What I verified | Outcome |
|---|---|---|---|
| 1 | | | |
| 2 | | | |
| 3 | | | |
