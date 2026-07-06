# 📚 BookBazaar — Full-Stack Online Book Store

<div align="center">

![BookBazaar Banner](https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=1200&q=80)

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![GraphQL](https://img.shields.io/badge/GraphQL-API-e10098?style=for-the-badge&logo=graphql)](https://graphql.org/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?style=for-the-badge&logo=prisma)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-336791?style=for-the-badge&logo=postgresql)](https://www.postgresql.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![Razorpay](https://img.shields.io/badge/Razorpay-Payment-02042B?style=for-the-badge&logo=razorpay)](https://razorpay.com/)

**A production-quality, modern full-stack e-commerce platform for books — built with the latest web technologies.**

[Live Demo](#) · [Report Bug](https://github.com/YOUR_USERNAME/bookbazaar/issues) · [Request Feature](https://github.com/YOUR_USERNAME/bookbazaar/issues)

</div>

---

## 🌟 Overview

**BookBazaar** is a fully-featured online book store built as a final-year college project and portfolio showcase. It demonstrates real-world full-stack development using a modern tech stack — GraphQL API, Prisma ORM, JWT authentication, Razorpay payments, and a sleek dark-themed UI.

> ⚡ This is **not** a basic CRUD app. It's a production-grade platform with role-based access, payment integration, AI chat assistant, and a professional dark UI.

---

## ✨ Features

### 🛍️ Customer Features
- Browse, search, filter & sort books
- Filter by category, author, price range, rating
- Sort by price, rating, newest
- Book detail page with ratings
- Add to cart / remove / update quantity
- Persistent cart per user
- Razorpay checkout (Card, UPI, Net Banking)
- Order history with real-time status
- User profile page

### 🔐 Authentication
- JWT-based authentication
- bcrypt password hashing
- Protected routes
- Role-based access (Admin / Customer)

### 🛠️ Admin Features
- Admin dashboard
- Add / Edit / Delete books
- Manage categories
- View & update all orders
- View all registered users

### 🤖 AI FAQ Assistant
- BookBot chat widget
- FAQ responses (orders, payments, delivery, returns)
- Book recommendation responses
- Quick suggestion chips

### 💳 Payment
- Razorpay integration (real + mock mode)
- Card, UPI, Net Banking support
- Payment verification with HMAC signature
- Payment success / failure pages
- Order auto-confirmed on payment

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 16 (App Router) + TypeScript |
| **Styling** | Tailwind CSS (Dark Theme) |
| **State Management** | React Context API |
| **API** | GraphQL (Apollo Server) |
| **ORM** | Prisma 7 |
| **Database** | PostgreSQL |
| **Authentication** | JWT + bcrypt |
| **Payments** | Razorpay |
| **AI Assistant** | Custom FAQ Bot (BookBot) |
| **Icons** | Lucide React |

---

## 📁 Project Structure

```
bookbazaar/
├── prisma/
│   ├── schema.prisma          # Database models
│   ├── seed.ts                # Seed data (33 books, categories, users)
│   └── migrations/            # SQL migrations
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/         # Login page
│   │   │   └── signup/        # Signup page
│   │   ├── admin/
│   │   │   ├── page.tsx       # Admin dashboard
│   │   │   ├── books/         # Manage books (CRUD)
│   │   │   ├── categories/    # Manage categories
│   │   │   ├── orders/        # View & update orders
│   │   │   └── users/         # View all users
│   │   ├── api/graphql/       # GraphQL API route (Apollo Server)
│   │   ├── books/
│   │   │   ├── page.tsx       # Books listing (search/filter/sort)
│   │   │   └── [id]/          # Book detail page
│   │   ├── cart/              # Shopping cart
│   │   ├── checkout/          # Razorpay checkout
│   │   ├── orders/            # Order history
│   │   ├── payment/
│   │   │   ├── success/       # Payment success page
│   │   │   └── failure/       # Payment failure page
│   │   ├── profile/           # User profile
│   │   ├── layout.tsx         # Root layout
│   │   └── page.tsx           # Home page
│   ├── components/
│   │   ├── layout/Navbar.tsx  # Navigation bar
│   │   ├── books/BookCard.tsx # Book card component
│   │   └── ui/FAQChat.tsx     # AI BookBot chat widget
│   ├── context/
│   │   ├── AuthContext.tsx    # Auth state (JWT + user)
│   │   └── CartContext.tsx    # Cart state
│   ├── graphql/
│   │   ├── schema.ts          # GraphQL type definitions
│   │   ├── resolvers.ts       # Merged resolvers
│   │   └── resolvers/
│   │       ├── auth.ts        # Auth resolvers
│   │       ├── book.ts        # Book resolvers
│   │       ├── category.ts    # Category resolvers
│   │       ├── cart.ts        # Cart resolvers
│   │       └── order.ts       # Order + Payment resolvers
│   └── lib/
│       ├── prisma.ts          # Prisma client singleton
│       ├── jwt.ts             # JWT sign/verify
│       └── gqlClient.ts       # Fetch-based GraphQL client
├── .env.example               # Environment variable template
├── next.config.ts             # Next.js config
├── prisma.config.ts           # Prisma 7 datasource config
├── tailwind.config.ts         # Tailwind config
└── tsconfig.json              # TypeScript config
```

---

## 🗄️ Database Schema

```prisma
User        → id, name, email, password, role, createdAt
Category    → id, name
Book        → id, title, author, description, price, imageUrl, stock, rating, categoryId
Cart        → id, userId
CartItem    → id, cartId, bookId, quantity
Order       → id, userId, totalAmount, status, createdAt
OrderItem   → id, orderId, bookId, quantity, price
Payment     → id, orderId, razorpayOrderId, razorpayPaymentId, amount, status
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/bookbazaar.git
cd bookbazaar
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` with your values:

```env
# Database
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/bookbazaar"

# Auth
JWT_SECRET="your-super-secret-jwt-key"

# Razorpay (get from https://dashboard.razorpay.com)
# Set to MOCK for development without real keys
RAZORPAY_KEY_ID="MOCK"
RAZORPAY_KEY_SECRET="MOCK"
NEXT_PUBLIC_RAZORPAY_KEY_ID="MOCK"
```

### 4. Setup Database

```bash
# Create database
psql -d postgres -c "CREATE DATABASE bookbazaar;"

# Run migrations
npx prisma migrate dev --name init

# Generate Prisma client
npx prisma generate

# Seed database (33 books, 6 categories, 2 users)
npm run seed
```

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) 🎉

---

## 🔑 Default Credentials

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@bookbazaar.com | admin123 |
| **Customer** | user@bookbazaar.com | user123 |

---

## 💳 Payment Testing

### Mock Mode (Default — no keys needed)
Set `RAZORPAY_KEY_ID=MOCK` in `.env`. A built-in payment form will appear with Card / UPI / Net Banking options. Any input works.

### Real Razorpay Test Mode
1. Sign up at [dashboard.razorpay.com](https://dashboard.razorpay.com)
2. Go to **Settings → API Keys → Generate Test Key**
3. Update `.env` with real keys
4. Use test card: `4111 1111 1111 1111` · Any expiry · Any CVV · OTP: `123456`

---

## 📡 GraphQL API

Access the GraphQL playground at `/api/graphql`

### Key Queries
```graphql
query { books(filter: { search: "harry", sortBy: "rating" }) { id title price } }
query { me { id name email role } }
query { myCart { items { book { title } quantity } total } }
query { myOrders { id status totalAmount } }
```

### Key Mutations
```graphql
mutation { register(input: { name: "John", email: "john@example.com", password: "pass123" }) { token } }
mutation { login(input: { email: "john@example.com", password: "pass123" }) { token user { role } } }
mutation { addToCart(bookId: "...", quantity: 1) { total } }
mutation { placeOrder { razorpayOrderId amount orderId } }
```

---

## 🌐 Pages & Routes

| Route | Access | Description |
|-------|--------|-------------|
| `/` | Public | Home page |
| `/books` | Public | Browse, search, filter books |
| `/books/[id]` | Public | Book detail |
| `/login` | Public | Login |
| `/signup` | Public | Register |
| `/cart` | Customer | Shopping cart |
| `/checkout` | Customer | Payment checkout |
| `/orders` | Customer | Order history |
| `/profile` | Customer | User profile |
| `/admin` | Admin | Dashboard |
| `/admin/books` | Admin | Manage books |
| `/admin/categories` | Admin | Manage categories |
| `/admin/orders` | Admin | Manage orders |
| `/admin/users` | Admin | View users |

---

## 🔒 Security

- JWT tokens with 7-day expiry
- bcrypt password hashing (salt rounds: 10)
- Authorization middleware on all protected resolvers
- Role-based access control (ADMIN / CUSTOMER)
- Razorpay HMAC signature verification
- Input validation on all mutations

---

## 📸 Screenshots

> Add screenshots of your app here after running it locally.

| Home | Books | Cart | Admin |
|------|-------|------|-------|
| ![Home](#) | ![Books](#) | ![Cart](#) | ![Admin](#) |

---

## 🛣️ Roadmap

- [ ] Book reviews & ratings by users
- [ ] Wishlist feature
- [ ] Email notifications (order confirmation)
- [ ] Advanced AI recommendations (OpenAI)
- [ ] PWA support
- [ ] Docker deployment

---

## 🤝 Contributing

Contributions are welcome! Please open an issue first to discuss what you'd like to change.

```bash
git checkout -b feature/your-feature
git commit -m "feat: add your feature"
git push origin feature/your-feature
```

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

Built with ❤️ as a final-year college project & portfolio showcase.

> ⭐ If you found this project helpful, please give it a star on GitHub!

---

<div align="center">
  <strong>BookBazaar</strong> — Modern Full-Stack Book E-Commerce Platform<br/>
  Next.js · GraphQL · Prisma · PostgreSQL · Razorpay · TypeScript · Tailwind CSS
</div>
