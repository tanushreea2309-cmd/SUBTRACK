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
With MongoDB running: `cd server && npm test`.

The tests use a separate database, `subtrack_test` (override with `MONGO_TEST_URI`). They **drop that database** before running, so a safety check refuses to run if the database name doesn't end in `_test`.

Automated tests cover month-end dates, cost totals, the create/list/update/delete flow and invalid input.

### Manual testing
| Check | Result |
|---|---|
| Add, edit, pause, resume, delete in the UI | Worked; data survives a page refresh |
| Empty name or negative amount in the form | Blocked by the browser |
| Invalid data sent straight to the API | 400: `Invalid startDate, Name is required, Amount must be above 0` |
| Invalid JSON body | 400 with a JSON error message, server keeps running |
| Delete a non-existent id | 404: `Subscription not found` |

### Bug found and fixed
My first test run used the wrong database URI and wiped my development data. I added a guard in `tests/api.test.js` that refuses to run unless the database name ends in `_test`, then checked it by running against `/subtrack` (refused) and `/subtrack_test` (passed).

## AI development experience
An AI assistant (Claude) generated the initial code and documentation.

### Code0 tasks
<!-- Fill in only with work you actually did in Code0. -->
| Task | How Code0 helped | What I verified | Outcome |
|---|---|---|---|
| 1 | | | |
| 2 | | | |
| 3 | | | |
