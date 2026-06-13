# Cafe POS System

Complete Cafe POS system monorepo.

## Setup Instructions
1. Clone the repository
2. Run `npm install` in the root directory to install all dependencies for both client and server.
3. Configure environment variables (copy `.env.example` to `.env` in both `client/` and `server/` directories).
4. Navigate to `server/` and run `npx prisma migrate dev --name init`
5. (Optional) Run seed scripts.
6. Run `npm run dev` from the root directory to start both client and server concurrently.

## Demo Credentials
- Email: admin@cafedemo.com
- Password: Admin@1234

## Routes
### Public
- `/login`
- `/kds`

### Admin (Role: ADMIN)
- `/admin` (Dashboard/Overview)
- `/admin/categories`
- `/admin/products`
- `/admin/tables`
- `/admin/payment-methods`
- `/admin/coupons`
- `/admin/employees`
- `/admin/reports`

### POS (Role: ADMIN or EMPLOYEE)
- `/pos/tables`
- `/pos/order/:tableId`
- `/pos/orders`
- `/pos/session`
