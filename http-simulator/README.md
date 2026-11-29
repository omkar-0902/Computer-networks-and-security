# HTTP Request and Response Simulator

An interactive educational web application that demonstrates how real HTTP communication works between a client (browser) and a server (Express.js). Built as a Computer Networks and Security (CNS) course project.

## 1. Project Introduction

The **HTTP Request and Response Simulator** lets students construct and send genuine HTTP requests (`GET`, `POST`, `PUT`, `DELETE`) from a React frontend to a live Node.js / Express.js backend, watch the request-response lifecycle unfold in real time, and inspect actual headers, status codes, payloads, and latency.

## 2. Problem Statement

Students learning Computer Networks often struggle to connect abstract HTTP concepts (methods, headers, status codes, JSON payloads, CORS, and TLS) with what actually happens over the network between a browser and a backend server.

## 3. Project Objectives

- Demonstrate real client-server HTTP communication using the browser Fetch API and an Express.js server (no mocked responses).
- Visualize each stage of the `CLIENT → HTTP REQUEST → SERVER → HTTP RESPONSE → CLIENT` lifecycle.
- Provide an inspector showing real request lines, headers, response codes, response times, and byte sizes.
- Offer one-click demonstrations for `200`, `201`, `400`, `404`, and `500` responses plus an interactive Learning Mode.

## 4. Technologies Used

- **Frontend**: React, TypeScript, Tailwind CSS v4, Lucide React Icons, Vite
- **Backend**: Node.js, Express.js, CORS middleware, in-memory storage (no database)

## 5. System Architecture

```mermaid
flowchart LR
    Client["React Client (Browser)"] -->|"Real HTTP Request (fetch)"| Middleware["Express Middleware (CORS + Logger + JSON Parser)"]
    Middleware --> Router["Express Routes (/api/users, /api/health, /api/not-found, /api/error)"]
    Router -->|"Real HTTP Response (Status + Headers + JSON)"| Client
```

## 6. Project Structure

```
http-simulator/
├── backend/
│   ├── middleware/
│   │   ├── logger.js          # Logs requests and attaches diagnostic headers
│   │   └── errorHandler.js    # 400 JSON syntax, 404, and 500 error handlers
│   ├── routes/
│   │   └── users.js           # In-memory CRUD routes for /api/users
│   ├── server.js              # Express HTTP server entry point
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── RequestBuilder.tsx
│   │   │   ├── Visualization.tsx
│   │   │   ├── ResponseViewer.tsx
│   │   │   ├── Inspector.tsx
│   │   │   ├── RequestHistory.tsx
│   │   │   ├── Lifecycle.tsx
│   │   │   ├── LearningMode.tsx
│   │   │   └── JsonViewer.tsx
│   │   ├── hooks/
│   │   │   ├── useRequest.ts
│   │   │   └── useVisualization.ts
│   │   ├── utils/
│   │   │   ├── api.ts
│   │   │   ├── demos.ts
│   │   │   ├── helpers.ts
│   │   │   └── learning.ts
│   │   ├── types/index.ts
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── package.json
└── README.md
```

## 7. HTTP Request-Response Working

1. **Client creates an HTTP request**: Method, URL, headers, and optional JSON body.
2. **Request is sent to the server**: Transmitted over TCP/IP to `http://localhost:3001`.
3. **Server receives and processes the request**: Express parses JSON, logs the request, and runs the route handler.
4. **Server generates an HTTP response**: Status code (`200`, `201`, `400`, `404`, `500`), headers, and JSON body.
5. **Response is transmitted to the client**: Sent back over the TCP connection.
6. **Client displays the received information**: Latency, size, headers, and syntax-highlighted JSON are shown in the UI.

## 8. HTTP Methods Explained

| Method | Purpose | Request Body | Typical Status |
| --- | --- | --- | --- |
| `GET` | Retrieve a resource without modifying data | No | `200 OK`, `404 Not Found` |
| `POST` | Submit data to create a new resource | Yes (JSON) | `201 Created`, `400 Bad Request` |
| `PUT` | Update/replace an existing resource | Yes (JSON) | `200 OK`, `400`, `404` |
| `DELETE` | Remove an existing resource | No | `200 OK`, `404 Not Found` |

## 9. HTTP Status Codes Explained

- **2xx Success**: `200 OK`, `201 Created`
- **4xx Client Errors**: `400 Bad Request` (malformed JSON or missing fields), `404 Not Found`
- **5xx Server Errors**: `500 Internal Server Error`

## 10. Backend Implementation

| Method | Endpoint | Description | Status Codes |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Server health check & uptime | `200` |
| `GET` | `/api/users` | Return predefined/in-memory users list | `200` |
| `GET` | `/api/users/:id` | Return user details by ID | `200`, `404` |
| `POST` | `/api/users` | Create a new in-memory user | `201`, `400` |
| `PUT` | `/api/users/:id` | Update user by ID | `200`, `400`, `404` |
| `DELETE` | `/api/users/:id` | Delete user by ID | `200`, `404` |
| `POST` | `/api/reset` | Reset sample user data for demos | `200` |
| `GET` | `/api/not-found` | Controlled 404 demonstration | `404` |
| `GET` | `/api/error` | Controlled 500 demonstration | `500` |

## 11. Installation & Running Commands

### Prerequisites
- Node.js 18+ and npm

### Start the Backend Server
```bash
cd http-simulator/backend
npm install
npm start
# Express server listens on http://localhost:3001
```

### Start the Frontend App
```bash
cd http-simulator/frontend
npm install
npm run dev
# Vite dev server opens on http://localhost:5173
```

## 12. Sample Demonstrations & Expected Outputs

1. **GET — Fetch All Users** (`GET /api/users`) → `200 OK` with JSON list of sample users.
2. **POST — Create a New User** (`POST /api/users`) → `201 Created` with newly created user object.
3. **PUT — Update User #1** (`PUT /api/users/1`) → `200 OK` with updated user #1.
4. **DELETE — Remove User #3** (`DELETE /api/users/3`) → `200 OK` confirming user #3 was removed.

*(Note: `/api/not-found` (`404`) and `/api/error` (`500`) remain available on the backend if tested manually via URL or CLI.)*
