# SubTrack

SubTrack is a lightweight MERN-stack web application designed to help individuals track recurring payments—such as streaming services, cloud storage, software tools, and memberships—so unexpected renewals and forgotten free trials don't slip through the cracks.

Instead of storing static "next renewal" dates that quickly go stale, SubTrack computes every upcoming renewal date on the fly from the original start date and billing cycle (weekly, monthly, or yearly). This keeps month-end billing dates accurate (e.g., a 31 January subscription properly clamps to 28/29 February and bounces back to 31 March rather than drifting). Users get an instant summary of active monthly and yearly spend, a 7-day upcoming renewal alert, pause/resume toggles that cleanly exclude paused items from cost totals, and real-time search by name combined with category filtering.

![Dashboard](docs/dashboard.png)
![Code0 Chat Panel](<docs/code 0 _chat panel.png>)
![Code0 Task 1](docs/code0-task1.png)
![Code0 Task 2](<docs/code 0 2.png>)
![Code0 Task 3](<docs/code zero-task3.png>)
![Code0 Task 4](docs/codezero_task4.png)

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
1) Guided codebase exploration: Used the Code0 VS Code extension to trace React state flow, locate empty-state and filtering logic across App.jsx and SubscriptionList.jsx, and understand how billing.js calculates month-end renewals from the start date.

2) urgical feature & UX updates: Implemented real-time search by name alongside the category filter (26a4e29) and updated conditional rendering to show "No subscriptions match your search." when filters return no results while subscriptions still exist—keeping diffs minimal and clean.

3) Automated test generation: Used Code0 to write an API test covering active vs. paused subscriptions (₹119 vs. ₹59) with proper cleanup in a finally block, strengthening confidence in summary calculations.

4) Bug identification & timezone fix: Leveraged Code0 to track down and resolve the date/timezone shift bug in renewal calculations so dates stay consistent across environments.

5) Human-in-the-loop verification: Independently reviewed every git diff, ran manual edge-case checks (31 Jan month-end, leap year, case/space search, intentionally breaking the active filter to watch the test fail), and confirmed the client build and test suite pass before merging to main.

### Code0 tasks

| Task | How Code0 helped | What I verified | Outcome |
|---|---|---|---|
| 1 Explain billing logic|Explained billing.js, including month-end clamping and why renewals are counted from the start date. The first attempt failed because it couldn't see the file. |Ran 4 date cases in Node (31 Jan to Feb and Mar, a leap year, a weekly case). Noticed its "add 1 month" wording left out the loop counter. |All four dates matched; I can explain why counting from start prevents drift. |
| 2 Paused-subscription test|Wrote an API test with one active (₹119) and one paused (₹59) subscription, including cleanup in a finally block |Read the diff, ran the suite myself, then removed the active filter in summarize and watched the test fail |Failed with 178 instead of 119 when broken, passed (5 tests) after restoring |
| 3 . Search by name|Added a controlled search input combined with the category filter | Reviewed the diff and tested upper and lower case, spaces, search plus category, and no matches in the browser|Real-time search by name works alongside the category filter; committed (26a4e29) and merged to main, with "No subscriptions match your search." shown when filters return no results. |
| 4. Timezone fix | Identified and fixed the date/timezone shift bug in the renewal/billing calculation so dates stay consistent across timezones | Verified date formatting and renewal calculations locally and re-ran the test suite | Renewal dates no longer shift by a day; removed the timezone limitation from the README |
