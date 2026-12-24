# SubTrack

SubTrack is a lightweight MERN-stack web application that helps individuals track recurring payments, such as streaming services, cloud storage, software tools and memberships, so unexpected renewals and forgotten free trials don't slip through the cracks.

Instead of storing a static "next renewal" date that quickly goes stale, SubTrack computes every upcoming renewal from the original start date and billing cycle (weekly, monthly or yearly). This keeps month-end billing dates accurate: a 31 January subscription clamps to 28/29 February and returns to 31 March instead of drifting. Users get a summary of active monthly and yearly spend, a 7-day renewal alert, pause/resume toggles that exclude paused items from totals, and search by name combined with category filtering.

![Dashboard](docs/dashboard.png)

## Features
- Add, edit, pause, resume and delete subscriptions
- Monthly and yearly cost of active subscriptions (paused ones are excluded)
- Renewals due in the next 7 days, with month-end dates handled
- Search by name, combined with the category filter
- Renewal days calculated from the user's local date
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
| GET | /api/subscriptions | List with summary. Optional `?today=YYYY-MM-DD`; invalid or missing values fall back to the UTC date |
| POST | /api/subscriptions | Create |
| PATCH | /api/subscriptions/:id | Update, pause or resume |
| DELETE | /api/subscriptions/:id | Delete |

## Setup and running
Needs Node.js 22+ and MongoDB (a local install or an Atlas connection string).

    cd server
    npm install
    cp .env.example .env    # Windows PowerShell: copy .env.example .env
    npm run dev

Set `MONGO_URI` in `server/.env`, for example `mongodb://127.0.0.1:27017/subtrack`. In a second terminal:

    cd client
    npm install
    npm run dev             # open http://localhost:5173

## Testing
With MongoDB running: `cd server && npm test`.

The tests use a separate database, `subtrack_test` (override with `MONGO_TEST_URI`). They **drop that database** before running, so a safety check refuses to run if the database name doesn't end in `_test`.

Automated tests (6) cover month-end dates, cost totals, paused subscriptions, the `today` parameter, the create/list/update/delete flow and invalid input.

### Manual testing
| Check | Result |
|---|---|
| Add, edit, pause, resume, delete in the UI | Worked; data survives a page refresh |
| Empty name or negative amount in the form | Blocked by the browser |
| Invalid data sent straight to the API | 400: `Invalid startDate, Name is required, Amount must be above 0` |
| Invalid JSON body | 400 with a JSON error message, server keeps running |
| Delete a non-existent id | 404: `Subscription not found` |
| `?today=banana`, `?today=2026-02-31`, duplicated `today` | 200, falls back to the UTC date, no crash |
| Subscription renewing 25 Dec with `?today=2026-12-24` and `2026-12-25` | `daysLeft` 1 and 0 |

### Bug found and fixed
My first test run used the wrong database URI and wiped my development data. I added a guard in `tests/api.test.js` that refuses to run unless the database name ends in `_test`, then checked it by running against `/subtrack` (refused) and `/subtrack_test` (passed).

## Known limitations
- No login: everyone using the server shares one list
- Amounts are in rupees only
- An invalid `today` value falls back to the UTC date without an error message
- No pagination, reminders or notifications
- The frontend has no automated tests
- Local development setup only; no production deployment configuration

## AI development experience
The initial project scaffold and a first README draft were generated with Claude. I then ran, tested and changed the project myself, and used the Code0 VS Code extension for the four tasks below. Code0 asked for approval before running commands, and I read each diff and ran the tests myself before committing.

![Code0 chat panel](docs/code0-chat.png)

### Code0 tasks

| Task | How Code0 helped | What I verified | Outcome |
|---|---|---|---|
| 1. Explain billing logic | Explained `billing.js`, including month-end clamping and why renewals are counted from the start date. The first attempt failed because it couldn't see the file. | Ran 4 date cases in Node (31 Jan to Feb and Mar, a leap year, a weekly case). Noticed its "add 1 month" wording left out the loop counter. | All four dates matched; I can explain why counting from the start date prevents drift. |
| 2. Paused-subscription test | Wrote an API test with one active (₹119) and one paused (₹59) subscription, with cleanup in a `finally` block | Read the diff, ran the suite myself, then removed the `active` filter in `summarize` and watched the test fail | Failed with 178 instead of 119 when broken, passed after restoring |
| 3. Search by name | Added a controlled search input combined with the category filter (commit 26a4e29) | Reviewed the diff and tested upper and lower case, spaces, search plus category, and no matches in the browser | Search works alongside the category filter. TODO: confirm the "No subscriptions match your search." message in the browser. |
| 4. Timezone fix | Added `parseToday` on the server and sent the local date from the client as `today=YYYY-MM-DD`, with a fixed-date API test | Read the diff, added a second date to the test (30 days vs 0), tried `banana`, `2026-02-31` and a duplicated parameter, and checked `daysLeft` 1 and 0 for two dates | Renewal days no longer depend on the UTC date. Invalid values fall back safely. |

### Screenshots
![Task 1](docs/code0-task1.png)
![Task 2](docs/code0-task2.png)
![Task 3](docs/code0-task3.png)
![Task 4](docs/code0-task4.png)