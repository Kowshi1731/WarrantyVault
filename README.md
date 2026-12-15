# WarrantyVault
Track purchases and warranties, so free repairs aren't lost to a forgotten date or missing details.

## Features
- Add, edit and delete products
- Days-left countdown, status colours and 30-day expiry alert
- Value of purchases still under warranty
- Search and status filter
- One-click claim message
- CSV export, dark mode, mobile layout

## Technologies
MongoDB, Mongoose, Express 5, React 19, Vite, Node.js, node:test

## Architecture
React (client) → /api (Vite proxy) → Express → Mongoose → MongoDB

- `server/src`: `app.js` (routes, errors), `Item.js` (schema, validation), `warranty.js` (date logic)
- `client/src`: `App.jsx` (state), `ItemForm.jsx`, `ItemCard.jsx`, `api.js`, `utils.js`

| Method | Route | Result |
|---|---|---|
| GET | /api/items | List, soonest expiry first |
| POST | /api/items | Create (201, or 400) |
| PUT | /api/items/:id | Update (200, 400, 404) |
| DELETE | /api/items/:id | Delete (204, 400, 404) |

## Setup and run
Needs Node 20+ and MongoDB (local or Atlas).

Terminal 1 (backend):

```
cd server
npm install
cp .env.example .env
npm run dev
```

Terminal 2 (frontend):

```
cd client
npm install
npm run dev
```

Open the address Vite prints (usually http://localhost:5173, or 5174 if that is busy).

## Testing
`cd server && npm test`

| Check | Result |
|---|---|
| Month-end date clamping and status boundaries | Passed |
| Invalid input and invalid id rejected | Passed |
| Frontend production build | Passed |
| Database create, read, update, delete | Not yet run (skipped without `TEST_MONGO_URI`) |

To include the database test, set `TEST_MONGO_URI` to a disposable database.

## Known limitations
- No login: everyone using the server shares one list. Run it locally only.
- No receipt uploads, email reminders or pagination.
- Dates and status use UTC, so the day changes at 05:30 IST.
- Currency is fixed to INR.
- No automated frontend tests.
- The API uses port 5000. If another program has it, change `PORT` in `server/.env` and the proxy in `client/vite.config.js`.

## Screenshots
These use sample data.

![Product list with expiry alert](docs/dashboard.png)

![Mobile layout](docs/mobile.png)

## AI development experience
Claude (Anthropic) wrote the initial code, tests and documentation.

### Code0
_To be completed with my own Code0 sessions: 3–5 tasks, how it helped, what I verified and the outcome._
