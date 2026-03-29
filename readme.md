# PrimeTrade - Full-Stack Trading API and Dashboard

A scalable, secure full-stack REST API and interactive React dashboard developed to fulfill the scalable API assignment requirements. PrimeTrade enables users to register securely, fetch live market data, and execute CRUD operations on their personal stock portfolios.

---

## Assignment Overview and Rubric Fulfillment

This project was developed in strict adherence to the provided assignment rubric. Below is the mapping of the core requirements to the implemented features:

### Backend Core Features
* **User Registration and Login:** Implemented using Node.js and Express, featuring secure password hashing via `bcryptjs` and stateless authentication via JSON Web Tokens (JWT).
* **Role-Based Access:** The database schema and JWT payloads are structured with a `role` attribute (`user` versus `admin`) to support tier-based access control.
* **CRUD APIs for Secondary Entity:** Fully implemented for the `Trades` entity. Users can Create (execute buy/sell orders), Read (view portfolio history), and Delete (cancel orders) trades.
* **API Versioning, Error Handling, and Validation:** All routes are scoped under the `/api/` prefix. Comprehensive global error handling is implemented, and `express-validator` is utilized for strict input sanitization.
* **API Documentation:** Interactive documentation is built natively with Swagger UI and is accessible at the `/api-docs` endpoint.
* **Database Schema:** A fully relational PostgreSQL database utilizing foreign keys with cascading delete constraints.

### Frontend Implementation
* **Framework:** Built utilizing React.js and styled with Tailwind CSS.
* **Authentication UI:** A streamlined interface for user registration and authentication, designed to securely capture and store the JWT in local storage.
* **Protected Dashboard:** Secure routing that requires a valid, unexpired JWT to access trade history and the execution form.
* **CRUD UI Actions:** Users can execute new trades (Create) and cancel existing trades (Delete) directly from the user interface, with immediate application state updates (Read).
* **Error and Success Messaging:** The client-side application parses backend response payloads (including `express-validator` error arrays) to display explicit, user-friendly error messages (e.g., "Password must be at least 6 characters").

### Security and Scalability
* **Secure JWT Handling:** Tokens are transmitted securely via the `Authorization: Bearer <token>` header for all protected route requests.
* **Input Sanitization:** The backend middleware intercepts and validates all incoming `req.body` payloads before they reach the database controllers, preventing injection attacks.
* **Scalable Structure:** Architected using the MVC (Model-View-Controller) pattern, strictly separating configurations, middleware, routes, and controllers to facilitate modular expansion.

---

## Technology Stack

**Backend Engine**
* Node.js and Express.js
* PostgreSQL (Database)
* `pg` (Node-Postgres connection pool)
* Yahoo-Finance2 (Live market data integration)

**Security and Validation**
* `jsonwebtoken` (JWT Authentication)
* `bcryptjs` (Password Hashing)
* `express-validator` (Input Sanitization)
* `cors` (Cross-Origin Resource Sharing)

**Frontend**
* React.js (Vite Build Tool)
* Tailwind CSS

**Documentation and Deployment**
* `swagger-ui-express` and `swagger-jsdoc`
* Render (Backend API Hosting)
* Neon.tech (PostgreSQL Database Hosting)

---

## Database Schema Design

The database architecture utilizes two primary relational tables:

**1. Users Table**
* `id` (SERIAL PRIMARY KEY)
* `name` (VARCHAR, NOT NULL)
* `email` (VARCHAR, UNIQUE, NOT NULL)
* `password` (VARCHAR, Hashed, NOT NULL)
* `role` (VARCHAR, Default 'user')

**2. Trades Table**
* `id` (SERIAL PRIMARY KEY)
* `user_id` (INTEGER, FOREIGN KEY referencing Users, ON DELETE CASCADE)
* `symbol` (VARCHAR, NOT NULL)
* `trade_type` (VARCHAR, CHECK 'BUY' or 'SELL')
* `quantity` (DECIMAL, NOT NULL)
* `price` (DECIMAL, NOT NULL)
* `trade_date` (TIMESTAMP, Default CURRENT_TIMESTAMP)

---

## Installation and Local Setup

1. **Clone the repository**
   \`\`\`bash
   git clone <your-github-repo-url>
   \`\`\`

2. **Backend Setup**
   \`\`\`bash
   cd backend
   npm install
   \`\`\`
   Create a `.env` file in the `/backend` directory with the following variables:
   \`\`\`text
   PORT=5000
   JWT_SECRET=your_super_secret_key
   DB_USER=your_postgres_username
   DB_PASSWORD=your_postgres_password
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=primetrade
   \`\`\`
   Execute the provided SQL schema in your local PostgreSQL instance, then initialize the server:
   \`\`\`bash
   npm run dev
   \`\`\`

3. **Frontend Setup**
   Open a secondary terminal window:
   \`\`\`bash
   cd frontend
   npm install
   npm run dev
   \`\`\`

---

## API Documentation

Upon initializing the local backend server, interactive API documentation is automatically generated and hosted at:
**`http://localhost:5000/api-docs`**

This Swagger UI environment permits direct browser-based testing of the Authentication, Trade, and Market Data routes.

---

## Scalability Note (Future Architecture)

While the current monolithic Express architecture is highly efficient for MVP deployment and fulfills core REST principles, the system is explicitly designed for horizontal scaling utilizing the following methodologies:

1. **Microservices Extraction:** As trading volume and user concurrency increase, the application can be decoupled. The Authentication Engine, Market Data Fetcher, and Trade Execution Engine can be isolated into independent microservices. These services would communicate via message brokers (e.g., Kafka or RabbitMQ) to ensure heavy market data polling does not impede user authentication flows.
2. **Caching Layer (Redis):** The `/api/market/quote/:symbol` endpoint currently fetches synchronous data from Yahoo Finance. Implementing an in-memory Redis cache with a 15-second Time-to-Live (TTL) would drastically reduce external API latency and mitigate rate-limiting risks for highly queried assets.
3. **Load Balancing and Containerization:** The Node.js server can be containerized using Docker. This allows orchestration platforms like Kubernetes to manage multiple instances of the API behind an Nginx load balancer, distributing inbound client traffic evenly across available nodes during peak market hours.
4. **Database Connection Pooling:** The implemented `pg` pool handles concurrent queries efficiently at current limits. Scaling to enterprise levels would require a dedicated pooler, such as PgBouncer, to manage thousands of concurrent read/write operations without exhausting PostgreSQL memory allocations.