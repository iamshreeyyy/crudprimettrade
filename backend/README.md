# PrimeTrade Backend API

A secure, full-stack REST API built with Node.js, Express, and PostgreSQL to power the PrimeTrade stock trading dashboard. 

## 🚀 Features
- **User Authentication:** Secure registration and login using JWT and `bcryptjs`.
- **Protected Routes:** Custom middleware to ensure only authenticated users can access their portfolios.
- **CRUD Operations:** Create, Read, Update, and Delete trades tied to specific user accounts.
- **Live Market Data:** Integrates with `yahoo-finance2` to fetch real-time stock quotes.
- **Input Sanitization:** Utilizes `express-validator` to prevent bad data and injection attacks.
- **Interactive Documentation:** Fully documented with Swagger UI.

## 🛠️ Tech Stack
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** PostgreSQL
- **Security:** JSON Web Tokens (JWT), Bcrypt.js, Express-Validator
- **Documentation:** Swagger UI

## 📦 Installation & Setup

1. **Clone the repository**
   \`\`\`bash
   git clone <your-repo-url>
   cd backend
   \`\`\`

2. **Install dependencies**
   \`\`\`bash
   npm install
   \`\`\`

3. **Configure Environment Variables**
   Create a \`.env\` file in the root directory and add:
   \`\`\`text
   PORT=5000
   JWT_SECRET=your_super_secret_key
   DB_USER=your_postgres_user
   DB_PASSWORD=your_postgres_password
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=primetrade
   \`\`\`

4. **Initialize the Database**
   Run the provided SQL schema in your PostgreSQL terminal to create the \`users\` and \`trades\` tables.

5. **Start the Server**
   \`\`\`bash
   npm run dev
   \`\`\`
   The server will start on port 5000. API documentation is available at \`http://localhost:5000/api-docs\`.

---

## 📈 Scalability Note (Future Architecture)
While the current monolithic architecture is highly efficient for MVP deployment, the system is designed to scale using the following strategies:

1. **Caching Layer (Redis):** The `/api/market/quote/:symbol` route currently makes a fresh request to the Yahoo Finance API every time. Implementing a Redis cache with a 15-second TTL (Time-to-Live) would drastically reduce external API calls and latency for highly requested stocks like AAPL or TSLA.
2. **Microservices Extraction:** As the user base grows, the Authentication engine and the Trading execution engine can be split into independent microservices communicating via message brokers (like RabbitMQ or Kafka) to prevent a spike in trading volume from slowing down the login servers.
3. **Load Balancing:** The Express backend can be containerized using Docker and deployed across multiple instances managed by Kubernetes, using an Nginx load balancer to distribute incoming client traffic evenly across all available nodes.
4. **Database Connection Pooling:** PostgreSQL connection pooling (via PgBouncer) will be implemented to handle thousands of concurrent read/write operations without exhausting the database's memory.