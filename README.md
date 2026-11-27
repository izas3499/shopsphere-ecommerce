# ShopSphere — Full-Stack MERN E-Commerce Platform

ShopSphere is a full-stack e-commerce application built as a **modular monolith**: a React storefront and an Express API organized into cohesive domain modules. It includes customer and admin experiences, role-based access control, a persistent shopping cart, transaction-backed stock-safe checkout, and product reviews whose aggregate ratings stay synchronized with review changes.

## Key Engineering Highlights

### Security & Authentication

- JWT-based authentication uses **HttpOnly cookies**, reducing exposure of session tokens to client-side JavaScript and helping mitigate token theft through XSS.
- Passwords are hashed with bcrypt before storage.
- Role-based access control separates `customer` and `admin` permissions; protected routes enforce authorization on the server.

### Data Integrity & Concurrency

- Order totals are calculated by the backend from current product prices and cart quantities; client-provided totals are not trusted.
- Orders store product name, image, and price snapshots so later catalog changes do not rewrite order history.
- Checkout uses a MongoDB transaction to create the order, decrement stock safely, and clear the cart together.

### Catalog & Search

- Product listing supports keyword search, category and price filters, featured-product filtering, sorting, and server-side pagination.
- Supported sort values include `newest`, `price_asc`, `price_desc`, and `rating`.

### Reviews & Rating Aggregation

- A user can submit one review per product and update that review later.
- A Mongoose aggregation pipeline groups reviews to calculate the average rating and review count.
- Post-save and post-delete hooks update product rating aggregates, including resetting them when the last review is removed.

## Tech Stack

| Area | Technologies |
| --- | --- |
| Frontend | React, Vite, Redux Toolkit, React Router, Tailwind CSS v4, Lucide Icons, Axios |
| Backend | Node.js, Express, MongoDB Atlas, Mongoose, JWT, bcrypt (`bcryptjs`) |

## Folder Structure

```text
ShopSphere/
├── client/
│   └── src/
│       ├── app/                 # Redux store
│       ├── components/          # Shared UI
│       ├── features/            # Auth, cart, orders, and products state
│       ├── layouts/
│       ├── pages/               # Storefront, account, and admin pages
│       └── utils/
├── server/
│   └── src/
│       ├── config/              # Database connection
│       ├── middlewares/         # Auth, authorization, and error handling
│       ├── modules/
│       │   ├── auth/
│       │   ├── cart/
│       │   ├── categories/
│       │   ├── orders/
│       │   ├── products/
│       │   ├── reviews/
│       │   └── users/
│       ├── seeds/               # Catalog seed data
│       └── utils/
└── docs/                        # Architecture and project notes
```

## Local Setup

### Prerequisites

- Node.js and npm (use a Node.js version supported by the installed Vite release).
- A MongoDB Atlas cluster and database user with access to the database.

### 1. Clone the repository

```bash
git clone <repository-url>
cd shopsphere
```

### 2. Configure and seed the server

Install the server dependencies:

```bash
cd server
npm install
```

Create `server/.env`:

```dotenv
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-host>/<database>?retryWrites=true&w=majority
JWT_SECRET=<replace-with-a-long-random-secret>
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Seed the catalog, then start the API:

```bash
npm run seed:catalog
npm run dev
```

> **Seed warning:** `npm run seed:catalog` deletes existing product and category documents before inserting its sample catalog. Run it only against a fresh or disposable development database.

The API listens on `http://localhost:5000`; its base path is `/api/v1`. The health check is available at `GET /api/v1/health`.

### 3. Configure and start the client

In a second terminal, from the repository root:

```bash
cd client
npm install
```

Create `client/.env`:

```dotenv
VITE_API_URL=http://localhost:5000/api/v1
```

Start the Vite development server:

```bash
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`). The server's `CLIENT_URL` must match the client origin for credentialed API requests.

### Useful Client Commands

Run these from `client/`:

```bash
npm run lint
npm run build
```

## API Endpoints

All paths below are relative to `/api/v1`. Unless marked public, the endpoint requires authentication. Admin-only endpoints additionally require the `admin` role.

| Group | Method | Path | Access | Purpose |
| --- | --- | --- | --- | --- |
| Health | `GET` | `/health` | Public | API health check |
| Auth | `POST` | `/auth/register` | Public | Register a customer |
| Auth | `POST` | `/auth/login` | Public | Log in and set the auth cookie |
| Auth | `POST` | `/auth/logout` | Public | Clear the auth cookie |
| Auth | `GET` | `/auth/me` | Authenticated | Get the current user |
| Categories | `GET` | `/categories` | Public | List categories |
| Categories | `POST` | `/categories` | Admin | Create a category |
| Categories | `PUT` | `/categories/:id` | Admin | Update a category |
| Categories | `DELETE` | `/categories/:id` | Admin | Delete a category |
| Products | `GET` | `/products` | Public | List products; accepts `search`, `category`, `minPrice`, `maxPrice`, `featured`, `sort`, `page`, and `limit` query parameters |
| Products | `GET` | `/products/:idOrSlug` | Public | Get a product by ID or slug |
| Products | `POST` | `/products` | Admin | Create a product |
| Products | `PUT` | `/products/:id` | Admin | Update a product |
| Products | `DELETE` | `/products/:id` | Admin | Delete a product |
| Cart | `GET` | `/cart` | Authenticated | Get the current user's cart |
| Cart | `POST` | `/cart/items` | Authenticated | Add a product to the cart |
| Cart | `PUT` | `/cart/items/:productId` | Authenticated | Update a cart item quantity |
| Cart | `DELETE` | `/cart/items/:productId` | Authenticated | Remove an item from the cart |
| Cart | `DELETE` | `/cart` | Authenticated | Clear the cart |
| Orders | `POST` | `/orders` | Authenticated | Place an order from the cart |
| Orders | `GET` | `/orders/my` | Authenticated | List the current user's orders |
| Orders | `GET` | `/orders` | Admin | List all orders |
| Orders | `PATCH` | `/orders/:id/status` | Admin | Update an order's status |
| Orders | `GET` | `/orders/:id` | Owner or admin | Get order details |
| Reviews | `GET` | `/reviews/product/:productId` | Public | List product reviews |
| Reviews | `POST` | `/reviews/product/:productId` | Authenticated | Create or update the current user's review |
| Reviews | `DELETE` | `/reviews/:reviewId` | Owner or admin | Delete a review |
