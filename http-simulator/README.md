# NEXORA API Workspace

**Test APIs. Inspect responses. Understand communication.**

NEXORA is a developer-facing API testing workspace built as a Computer Networks & Security (CNS) academic project. It demonstrates **real HTTP client–server communication** between a React client and an Express backend — no mocks, no fake data.

The example scenario is the backend of an **Online Shopping API** (customers), served by the existing Express routes.

---

## 1. What it demonstrates (CNS concepts)

- **Client → HTTP Request → Server → HTTP Response → Client** lifecycle, visualized live.
- Real **HTTP methods**: GET, POST, PUT, PATCH, DELETE.
- Real **status codes** (200, 201, 400, 404, 500), **headers**, **request body**, **response body**, and **response time**.
- The communication animation is **synchronized with the actual network request**, not a canned clip.

---

## 2. Tech Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Vite, Lucide icons.
- **Backend:** Node.js, Express, CORS, in-memory storage (no database).

---

## 3. Run the project

### Start the backend (port 3001)
```bash
cd http-simulator/backend
npm install
npm start
```

### Start the frontend (dev, port 5173)
```bash
cd http-simulator/frontend
npm install
npm run dev
```

Open the URL Vite prints (e.g. `http://localhost:5173`).

### Production build (optional)
```bash
cd http-simulator/frontend
npm run build
npm run preview
```

> If port 3001 or 5173 is busy, the tool auto-picks the next free port. Update the API URL in the app if the backend port changes.

---

## 4. Presentation demo flow

1. **Open the app** — the sidebar shows NEXORA, the project (Online Shopping API) and a live **Backend Online** indicator.
2. **Get All Customers** — click the example (or press **Send Request**) → watch the packet travel Client → Server and back → see `200 OK`, response time, size and the JSON customer list.
3. **Register Customer** (POST) → `201 Created`.
4. **Update Customer** (PUT) and **Update Customer Role** (PATCH) → `200 OK`.
5. **Delete Customer** (DELETE) → `200 OK`.
6. **Invalid URL (404)** and **Server Error (500)** → demonstrate error handling.
7. **Request History** → click **Send Again** to replay any request.
8. **Understand HTTP** strip → explain Client, Server, HTTP, Request, Response, Status Code, Headers, Request Body.

If the data gets messy during the demo, reset it:
```bash
curl -X POST http://localhost:3001/api/reset
```

---

## 5. Backend endpoints (all real)

| Method | Endpoint | Description | Status |
| --- | --- | --- | --- |
| GET | `/api/health` | Server health / availability | 200 |
| GET | `/api/users` | List customers | 200 |
| GET | `/api/users/:id` | Get one customer | 200 / 404 |
| POST | `/api/users` | Register a customer | 201 / 400 |
| PUT | `/api/users/:id` | Replace customer info | 200 / 400 / 404 |
| PATCH | `/api/users/:id` | Partially update a customer | 200 / 404 |
| DELETE | `/api/users/:id` | Delete a customer | 200 / 404 |
| POST | `/api/reset` | Restore sample data | 200 |
| GET | `/api/not-found` | Controlled 404 demo | 404 |
| GET | `/api/error` | Controlled 500 demo | 500 |

---

## 6. Project structure

```
http-simulator/
├── backend/
│   ├── middleware/        # request logger + error handlers
│   ├── routes/users.js    # customer CRUD + reset
│   ├── server.js          # Express entry (port 3001)
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/     # RequestBuilder, CommunicationFlow, ResponsePanel,
    │   │                   # Examples, LearnHttp, RequestHistory
    │   ├── lib/            # useHistory (localStorage)
    │   ├── utils/          # api (real fetch), helpers, variables
    │   ├── types/
    │   ├── App.tsx         # NEXORA app shell + request orchestration
    │   └── main.tsx
    └── package.json
```

---

## 7. Troubleshooting

- **Backend Offline:** ensure `npm start` is running in `backend/` on port 3001.
- **CORS / network error:** keep the backend running; requests go directly via the browser Fetch API.
- **Port in use:** the dev/preview server auto-selects a free port — use the URL it prints.