# Assignment 2 — Products API with Express

- **Full name** — Kereitbayev Ayan
- **Group** — SE-2531
- **Student ID** — 254454
- **Last digit** — 4
- **Variant** — 4, Products, filtered by category

## Run locally

Use Node.js 22 or newer and npm.

```bash
npm install
npm start
```

The default address is `http://localhost:3000`. For automatic restart after changes, run `npm run dev`.
To use another port in PowerShell, set `$env:PORT=4000` before starting the server.

## Product fields

| Field | Rule |
| --- | --- |
| name | Required non-empty string |
| category | Required non-empty string |
| price | Required finite number, at least 0 |
| inStock | Optional boolean |

The server generates `id`, `createdAt` and `updatedAt`. Other input fields are ignored.
PUT replaces the editable fields, while PATCH changes only the fields sent.
The data is stored in `data/products.json`.

## Endpoints

| Method | Path | Result |
| --- | --- | --- |
| GET | / | 200, API information |
| GET | /api/products | 200, list with count |
| GET | /api/products?category=electronics | 200, case-insensitive filter |
| GET | /api/products/:id | 200 or 404 |
| POST | /api/products | 201 with Location, or 400 |
| PUT | /api/products/:id | 200, 400 or 404 |
| PATCH | /api/products/:id | 200, 400 or 404 |
| DELETE | /api/products/:id | 204 with an empty body, or 404 |

Unsupported methods on known paths return 405 with an `Allow` header.
Unknown paths return 404. Invalid JSON and validation failures return 400.
Validation runs before the controller, including when the ID does not exist.

Successful records use `{ "data": { ... } }` and lists use `{ "count": 2, "data": [...] }`.
Errors use `{ "error": { "status": 400, "message": "Validation failed", "details": [...] } }` for validation.
An unexpected error returns a generic 500 message and the request ID.

## Architecture

Request ID and logging middleware run before the JSON parser. The router selects a controller and runs validation first for write requests. The controller reads request values, calls the model and sends the response. The model validates product fields and reads or writes the JSON file. Unknown routes and unexpected errors are handled by middleware at the end of the app.

## What Express replaced

- `http.createServer` and manual response handling were replaced by the Express app and `res` methods.
- Manual path matching was replaced by `express.Router()` and route parameters.
- Manual query parsing was replaced by `req.query`.
- Reading and parsing the request stream was replaced by `express.json()`.
- The manual top-level error wrapper was replaced by error-handling middleware.

## Postman

Import `postman/assignment2.postman_collection.json`. Run the requests in order so POST saves the new product ID for GET, PUT, PATCH and DELETE. The collection also includes five error cases and status checks.

## AI usage

OpenAI Codex assisted with implementation, documentation, and testing.
