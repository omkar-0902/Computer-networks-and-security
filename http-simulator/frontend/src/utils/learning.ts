import type { LearningTopic } from '../types';

export const LEARNING_TOPICS: LearningTopic[] = [
  {
    id: 'what-is-http',
    title: 'What is HTTP?',
    summary: 'Application-layer protocol powering client-server web communication.',
    content: `HTTP (Hypertext Transfer Protocol) is an application-layer protocol in the TCP/IP suite that defines how messages are formatted and exchanged between clients (such as web browsers) and servers.

Key characteristics of HTTP:
- **Stateless**: Each request is independent; the server does not retain memory of prior requests by default.
- **Request-Response Model**: The client always initiates communication; the server replies with a status and payload.
- **Human-Readable Structure**: HTTP/1.1 messages use clear text lines for methods, paths, status codes, and headers.
- **Extensible**: Headers and status codes allow browsers, proxies, and APIs to negotiate content types, caching, and authentication.`
  },
  {
    id: 'what-is-client',
    title: 'What is a Client?',
    summary: 'Any application or device that initiates HTTP requests to a server.',
    content: `A client is any program or device that initiates an HTTP connection and sends a request to a server. On the web, the primary client is a web browser (Chrome, Firefox, Edge, Safari).

Other common HTTP clients include:
- Mobile applications calling REST APIs
- Developer tools such as curl, Postman, or this simulator
- Backend microservices communicating with other internal services
- IoT devices reporting telemetry over HTTP

Client responsibilities:
1. Build the HTTP request (method, URL, headers, optional body)
2. Resolve the server address via DNS and open a TCP connection
3. Transmit the request and wait for the server response
4. Parse the status code, headers, and body to update the UI`,
    example: `GET /api/users HTTP/1.1
Host: localhost:3001
Accept: application/json
User-Agent: Mozilla/5.0`
  },
  {
    id: 'what-is-server',
    title: 'What is a Server?',
    summary: 'Software listening on a network port to process requests and return responses.',
    content: `A server is a computer or software process that listens continuously on a specific TCP port (port 80 for HTTP, port 443 for HTTPS, or port 3001 in local development) for incoming client requests.

Popular HTTP server technologies:
- **Node.js & Express.js**: Lightweight JavaScript server framework (used in this project)
- **Nginx & Apache**: High-performance web servers and reverse proxies
- **Python (FastAPI / Django)**, **Go**, **Java Spring Boot**

Server responsibilities:
1. Listen on a port and accept TCP connections
2. Parse incoming HTTP request lines, headers, and JSON payloads
3. Route requests to matching endpoint handlers
4. Execute business logic and return an HTTP response with an accurate status code`,
    example: `HTTP/1.1 200 OK
Content-Type: application/json
X-Simulator-Server: Express.js / Node HTTP

{"success": true, "count": 3, "data": [...]}`
  },
  {
    id: 'what-is-request',
    title: 'What is an HTTP Request?',
    summary: 'Structured message sent by the client with method, URL, headers, and body.',
    content: `An HTTP request is the message constructed by the client to ask the server for a resource or action. It has four parts:

1. **Request Line**: Specifies the HTTP method (GET, POST, PUT, DELETE), the target path (/api/users), and the HTTP version (HTTP/1.1).
2. **Request Headers**: Key-value metadata pairs such as Host, Accept, Content-Type, and Authorization.
3. **Blank Line**: An empty CRLF line separating headers from the message body.
4. **Request Body (Optional)**: Payload data (typically JSON) sent with POST or PUT requests.`,
    example: `POST /api/users HTTP/1.1
Host: localhost:3001
Content-Type: application/json

{
  "name": "David Brown",
  "email": "david@example.com",
  "role": "user"
}`
  },
  {
    id: 'what-is-response',
    title: 'What is an HTTP Response?',
    summary: 'Message returned by the server containing status code, headers, and data.',
    content: `An HTTP response is sent by the server back to the client after processing a request. It consists of four parts:

1. **Status Line**: Contains HTTP version, 3-digit status code, and reason phrase (e.g., HTTP/1.1 201 Created).
2. **Response Headers**: Metadata describing the response format (Content-Type), length, server info, or caching rules.
3. **Blank Line**: Separates headers from the response body.
4. **Response Body**: The returned data (JSON, HTML, plain text) or empty for responses like 204 No Content.`,
    example: `HTTP/1.1 201 Created
Content-Type: application/json
X-Request-Id: a4f91b2c

{
  "success": true,
  "message": "User created successfully",
  "data": { "id": 4, "name": "David Brown" }
}`
  },
  {
    id: 'http-methods',
    title: 'What are HTTP Methods?',
    summary: 'Verbs (GET, POST, PUT, DELETE) defining the action on a server resource.',
    content: `HTTP methods (also known as verbs) tell the server what action the client wants to perform on a target URL resource.

- **GET**: Retrieve data from the server. Safe and idempotent; should not modify server state.
- **POST**: Submit data to create a new resource on the server (commonly returns 201 Created).
- **PUT**: Replace or update an existing resource completely at a specific URI (e.g., /api/users/1).
- **DELETE**: Remove a resource from the server.
- **PATCH / HEAD / OPTIONS**: Partial updates, header-only fetches, and CORS preflight capability checks.`,
    example: `GET    /api/users      -> List all users (200 OK)
POST   /api/users      -> Create a new user (201 Created)
PUT    /api/users/1    -> Update user #1 (200 OK)
DELETE /api/users/3    -> Delete user #3 (200 OK)`
  },
  {
    id: 'http-headers',
    title: 'What are HTTP Headers?',
    summary: 'Key-value metadata pairs describing client capabilities, content types, and policies.',
    content: `HTTP headers pass metadata between client and server without altering the URL or payload data.

Common Request Headers:
- **Host**: Target server domain and port
- **Accept**: Preferred response media type (e.g., application/json)
- **Content-Type**: Format of the request body (e.g., application/json)
- **Authorization**: Bearer tokens or credentials
- **Origin / User-Agent**: Automatically controlled by the browser for security

Common Response Headers:
- **Content-Type**: Media type of the returned body
- **Access-Control-Allow-Origin**: CORS policy allowing cross-origin browser reads
- **Cache-Control / ETag**: Caching directives and resource validators`,
    example: `Request:
Accept: application/json
Content-Type: application/json

Response:
Content-Type: application/json; charset=utf-8
X-Simulator-Server: Express.js / Node HTTP`
  },
  {
    id: 'request-body',
    title: 'What is a Request Body?',
    summary: 'The payload carried inside POST and PUT requests to create or update resources.',
    content: `The request body (payload) carries structured data from the client to the server. It is used with methods like POST and PUT when creating or updating records.

Common payload formats:
- **application/json**: Structured JSON objects (standard for modern REST APIs)
- **application/x-www-form-urlencoded**: Simple HTML form key-value pairs
- **multipart/form-data**: Binary file uploads

Why Content-Type matters:
The server relies on the Content-Type header to decide which parser to run. In our Express backend, express.json() parses JSON bodies and returns **400 Bad Request** if the JSON syntax is invalid.`,
    example: `POST /api/users HTTP/1.1
Content-Type: application/json

{
  "name": "Alice Johnson",
  "email": "alice@example.com",
  "role": "admin"
}`
  },
  {
    id: 'status-codes',
    title: 'What are HTTP Status Codes?',
    summary: '3-digit codes grouped into 1xx–5xx indicating request outcome.',
    content: `HTTP status codes are 3-digit integers returned in the first line of every server response so the client immediately knows whether the request succeeded or failed.

Status Code Classes:
- **1xx (Informational)**: Request received, continuing protocol negotiation (e.g., 100 Continue).
- **2xx (Success)**: Action succeeded — **200 OK**, **201 Created**, **204 No Content**.
- **3xx (Redirection)**: Client must follow a new location — **301 Moved Permanently**, **304 Not Modified**.
- **4xx (Client Error)**: Problem with the client request — **400 Bad Request**, **401 Unauthorized**, **404 Not Found**.
- **5xx (Server Error)**: Server failed while processing a valid request — **500 Internal Server Error**, **503 Service Unavailable**.`,
    example: `200 OK                    -> Data retrieved or updated
201 Created               -> New user resource created
400 Bad Request           -> Malformed JSON or missing fields
404 Not Found             -> Endpoint or user ID does not exist
500 Internal Server Error -> Unhandled or simulated server failure`
  },
  {
    id: 'http-vs-https',
    title: 'Difference Between HTTP and HTTPS',
    summary: 'How TLS encryption protects HTTPS traffic from eavesdropping and tampering.',
    content: `HTTPS (HTTP Secure) is standard HTTP layered over **TLS (Transport Layer Security)**. While HTTP transmits data in plaintext, HTTPS encrypts the entire HTTP message—including URLs, headers, cookies, and JSON bodies.

| Feature | HTTP | HTTPS |
| --- | --- | --- |
| Default Port | Port 80 | Port 443 |
| Encryption | None (Plaintext) | TLS 1.2 / 1.3 Encryption |
| Identity Verification | None | Digital X.509 SSL/TLS Certificate |
| Tamper Protection | Vulnerable to MITM | Cryptographic integrity checks |
| Browser Indicator | "Not Secure" warning | Secure padlock icon |

Why HTTPS is essential in Computer Networks & Security:
Without TLS, anyone on the same Wi-Fi network or an intermediate router can read or modify packets (Man-in-the-Middle attacks). HTTPS ensures **confidentiality**, **integrity**, and **server authenticity**.`
  }
];
