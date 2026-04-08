# TribalCrafts

Full-stack eCommerce marketplace for handmade products created by tribal communities.

## Tech Stack

- Frontend: React, Vite, Tailwind CSS, Axios, React Router
- Backend: Node.js, Express, MongoDB, Mongoose, Joi, JWT
- Roles: `admin`, `seller`, `user`

## Backend Structure

```text
backend/
  config/
  controllers/
  middleware/
  models/
  routes/
  validators/
  uploads/
  server.js
```

## Frontend Structure

```text
frontend/
  src/
    components/
    context/
    lib/
    pages/
    App.jsx
    main.jsx
    index.css
```

## Core Features

- JWT authentication for users, sellers, and admins
- Seller approval workflow managed by admin
- Seller-only product ownership and stock control
- Product search, pagination, category, price, and rating filters
- Wishlist, cart, checkout, and order history
- Seller order visibility and seller-side order status updates
- Admin analytics, seller moderation, user listing, and order oversight
- Product reviews and ratings
- Local image upload endpoint for seller/admin product images

## Environment Variables

### Backend

Create `backend/.env`:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb+srv://root:2004@cluster0.nsryegl.mongodb.net/tribalcrafts?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_random
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
STRIPE_SECRET_KEY=sk_test_optional
```

### Frontend

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

## Install Dependencies

```bash
cd backend
npm install
```

```bash
cd frontend
npm install
```

## Run Locally

Start backend:

```bash
cd backend
npm run dev
```

Start frontend:

```bash
cd frontend
npm run dev
```

Frontend runs at `http://localhost:5173`
Backend runs at `http://localhost:5000`

## Main API Areas

- `POST /api/auth/register`
- `POST /api/auth/register-seller`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `PUT /api/auth/profile`
- `GET /api/products`
- `GET /api/products/:id`
- `POST /api/products`
- `PUT /api/products/:id`
- `DELETE /api/products/:id`
- `POST /api/products/:id/reviews`
- `GET /api/cart`
- `POST /api/cart`
- `PUT /api/cart/:productId`
- `DELETE /api/cart/:productId`
- `POST /api/orders`
- `GET /api/orders/my`
- `GET /api/orders/seller`
- `PUT /api/orders/:id/items/:productId/status`
- `GET /api/admin/analytics`
- `GET /api/admin/sellers`
- `PUT /api/admin/sellers/:id/status`

## Notes

- Seller accounts start as `pending` and must be approved by an admin before listing products.
- Product uploads are stored locally under `backend/uploads`.
- Stripe is left optional; checkout currently supports a dummy payment flow and a Stripe-ready field in the API payload.
"# SDP-ECOMMERCE" 
