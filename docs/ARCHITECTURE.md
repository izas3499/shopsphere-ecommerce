# ShopSphere Architecture

## Overview

ShopSphere is a MERN Stack e-commerce application built with JavaScript across the client and server.

## Core Stack

| Layer | Technology |
| --- | --- |
| Database | MongoDB |
| Backend framework | Express.js |
| Backend runtime | Node.js (JavaScript) |
| Frontend framework | React.js |
| Frontend tooling | Vite |
| Styling | Tailwind CSS |
| State management | Redux Toolkit |
| Routing | React Router |

## Modular Monolith Structure

```text
ShopSphere/
├── client/    # React application, UI, routes, and client state
├── server/    # Express API, domain modules, middleware, and data access
└── docs/      # Architecture and project management documentation
```

The modular monolith keeps the application deployable as a unified system while organizing features into cohesive modules.

## Core MongoDB Schemas

### User

- Stores the user's authentication and profile information.
- `role` is restricted to `customer` or `admin`.
- Stores embedded `addresses` as an array of address objects.
- Password values are stored only as bcrypt hashes.

### Category

- Represents a product category.
- Provides the grouping and navigation structure for catalog products.
- Stores a trimmed display name and a canonical lowercase slug; category creation and updates reject case-insensitive name or slug duplicates.

## Client State Boundaries

- Categories are fetched and cached in a dedicated Redux slice, with selectors that remove duplicate IDs and normalized names before rendering.
- Product pricing and order-status presentation rules live in shared client utilities so catalog, cart, checkout, wishlist, and order views stay consistent.

## Seed Behavior

- The catalog seed matches categories and products by canonical slug or case-insensitive name, then upserts instead of clearing and reinserting records.
- Banners are CMS-managed; the repository currently has no banner seed script.

### Banner

- Stores administrator-managed storefront hero slides, including display order and active state.
- Public storefront reads return active banners; creation and management require an administrator.

### Product

- Stores product name, description, pricing, stock, and category information.
- Stores Cloudinary images as objects:

```json
{
  "url": "https://res.cloudinary.com/example/image/upload/product.jpg",
  "public_id": "shop-sphere/products/product"
}
```

### Cart

- Associates a customer with selected products and quantities.
- References products while maintaining the quantities required for cart operations.

### Order

- Associates an order with a customer and selected products.
- Stores product title and price snapshots at checkout so later catalog changes do not alter order history.

## Authentication and Security

- **Authentication:** Issues JWTs after successful credential verification.
- **Cookie storage:** Stores JWTs in HttpOnly secure cookies to reduce JavaScript access and support secure transport.
- **Password security:** Hashes passwords with bcrypt before persistence and never stores plaintext passwords.
- **Authorization:** Enforces Role-Based Access Control (RBAC) for `customer` and `admin` operations.
- **Payment verification:** Verifies Razorpay webhook and checkout signatures before accepting payment or order confirmation events.
- **Additional controls:** Uses server-side validation, centralized error handling, protected API routes, and least-privilege role checks.
