crud-app

A simple Node.js + Express CRUD API with MongoDB, CORS, API key authentication, and optional Apigee-only mode.
Useful as a sandbox for Apigee architects to test policies, firewall rules, latency, and API security.

🚀 Features

CRUD operations on a products collection

MongoDB Atlas connectivity

CORS enabled for browser testing

API Key protected route (/secure-data)

Apigee-only mode: backend only accepts requests with Apigee-inserted header

Latency simulation with /delay

Free deploy to Render
 or Railway

📂 Project structure
crud-app/
├── index.js          # Main Express server
├── package.json      # Dependencies & scripts
├── .env.example      # Example environment variables
└── README.md

⚙️ Setup
1. Clone project
git clone <your-repo-url> crud-app
cd crud-app

2. Install dependencies
npm install

3. Configure .env

Copy .env.example → .env and fill in values:

PORT=3000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/crud-app-db
API_KEY=12345
APIGEE_ONLY=false
APIGEE_SECRET=supersecret


👉 Replace <username> and <password> with your MongoDB Atlas credentials.
Create a free cluster at MongoDB Atlas
.

▶️ Run locally
npm start

Expected log:

MongoDB connected
Server running on http://localhost:3000


4. CRUD on Products
POST   /products
GET    /products
GET    /products/:id
PUT    /products/:id
DELETE /products/:id


Example create:

curl -X POST http://localhost:3000/products \
-H "Content-Type: application/json" \
-d '{"name":"T-shirt","price":499,"description":"Ikthara cotton tee"}'



🔹 5. Test endpoints

Open a new terminal and try these:

Health
curl http://localhost:3000/health


Expected:

{ "status": "ok", "service": "crud-app" }

Create product
curl -X POST http://localhost:3000/products \
-H "Content-Type: application/json" \
-d '{"name":"T-shirt","price":499,"description":"Ikthara cotton tee"}'

List products
curl http://localhost:3000/products

Get product by ID
curl http://localhost:3000/products/<id>

Update product
curl -X PUT http://localhost:3000/products/<id> \
-H "Content-Type: application/json" \
-d '{"price":599}'

Delete product
curl -X DELETE http://localhost:3000/products/<id>

Secure endpoint (API Key required)
curl http://localhost:3000/secure-data -H "x-api-key: 12345"

Latency test
curl http://localhost:3000/delay?ms=5000