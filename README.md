# Fintech Product Purchase System

A modular backend simulating a fintech platform where **merchants** sell limited-quantity digital products (e.g., event tickets, gift cards) and **users** purchase them via wallet or Stripe.  
Built with **NestJS**, **TypeORM**, **PostgreSQL**, and **Redis**.

- JWT-based auth (user / merchant roles)  
- Wallet system with deposits, withdrawals & transaction logs  
- Product creation with limited stock  
- Atomic, concurrency-safe purchases  
- Stripe checkout integration (test mode)  
- Redis caching & idempotent operations  
- Clean REST API (`/api/...`)

---

## Install & Run
1. clone  
```bash
git clone <the repo>
cd <the repo>

cp .env.example .env
npm install
docker compose up -d
```

## API Demo

- Signup / Login
```
POST /auth/signup
POST /auth/login
```
- Wallet
```
POST /wallet/deposit
POST /wallet/withdraw
GET  /wallet
GET  /wallet/transactions
```
- Products
```
POST /products        # merchant only
GET  /products
```
- Orders
```
POST /orders          # wallet | gateway
```
- Webhooks
```
POST /webhooks/stripe
```
