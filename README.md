# GlowCare - Premium Skincare E-Commerce Platform

GlowCare is a full-stack MERN skincare e-commerce application with a modern, premium UI inspired by Nykaa and Minimalist. It includes customer shopping features, admin management, JWT authentication, and production deployment tooling.

## Tech Stack

### Frontend
- React 18 (Vite)
- Tailwind CSS
- React Router DOM
- Redux Toolkit
- Axios
- React Hook Form
- React Hot Toast
- Recharts

### Backend
- Node.js & Express.js
- MongoDB & Mongoose
- JWT (Access + Refresh Tokens)
- Bcrypt, Multer, Nodemailer
- Helmet, CORS, Express Validator
- Winston Logger

### Deployment
- AWS EC2, Ubuntu, PM2, Nginx
- Docker & Docker Compose
- Let's Encrypt SSL

## Project Structure

```
glowcare/
├── backend/                 # Express API
│   ├── src/
│   │   ├── config/          # Database, logger, email, multer
│   │   ├── controllers/     # Route controllers
│   │   ├── middleware/      # Auth, validation, errors
│   │   ├── models/          # Mongoose schemas
│   │   ├── routes/          # API routes
│   │   ├── validators/      # Express validator rules
│   │   └── utils/           # Helpers, JWT, seed
│   ├── server.js
│   └── package.json
├── frontend/                # React Vite app
│   ├── src/
│   │   ├── components/      # UI components
│   │   ├── pages/           # Customer, auth, admin pages
│   │   ├── store/           # Redux slices
│   │   ├── services/        # API layer
│   │   └── context/         # Theme context
│   └── package.json
├── docker-compose.yml
├── nginx.conf
├── ecosystem.config.js
└── README.md
```

## Features

### Customer
- Home, Products, Categories, Brands
- Product search, filter, sort, pagination
- Product details with reviews
- Wishlist, Cart, Checkout
- Order history & tracking
- Profile & address management

### Admin (Admin & Super Admin)
- Dashboard with analytics
- Product, Category, Brand CRUD
- Order management
- User management
- Coupon management
- Inventory (low stock alerts)
- Revenue charts & analytics

### Authentication
- Register, Login, Logout
- Forgot / Reset Password
- JWT Access + Refresh tokens
- Role-based authorization (super_admin, admin, customer)

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)
- npm or yarn

### 1. Clone Repository

```bash
git clone <your-repo-url>
cd skincare
```

### 2. Backend Setup

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env` with your MongoDB Atlas URI and secrets:

```env
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/glowcare
JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret
CLIENT_URL=http://localhost:5173
```

Install and run:

```bash
npm install
npm run seed    # Seed demo data
npm run dev     # Development server on :5000
```

### 3. Frontend Setup

```bash
cd frontend
cp .env.example .env
npm install
npm run dev     # Development server on :5173
```

### 4. Demo Accounts (after seed)

| Role | Email | Password |
|------|-------|----------|
| Super Admin | superadmin@glowcare.com | admin123 |
| Admin | admin@glowcare.com | admin123 |
| Customer | customer@glowcare.com | customer123 |

## API Endpoints

Base URL: `http://localhost:5000/api`

| Module | Endpoints |
|--------|-----------|
| Auth | `/auth/register`, `/auth/login`, `/auth/logout`, `/auth/refresh-token`, `/auth/forgot-password`, `/auth/reset-password`, `/auth/me` |
| Products | `/products`, `/products/:id`, `/products/slug/:slug`, `/products/admin` |
| Categories | `/categories`, `/categories/admin` |
| Brands | `/brands`, `/brands/admin` |
| Cart | `/cart`, `/cart/items`, `/cart/coupon` |
| Wishlist | `/wishlist` |
| Orders | `/orders`, `/orders/my-orders`, `/orders/admin` |
| Reviews | `/reviews/product/:productId` |
| Coupons | `/coupons` |
| Dashboard | `/dashboard/stats`, `/dashboard/revenue-chart`, `/dashboard/top-products` |
| Users | `/users/profile`, `/users/addresses` |

## Docker Deployment

```bash
# Create root .env with required variables
docker-compose up -d --build
```

Services:
- Frontend: http://localhost:80
- Backend API: http://localhost:5000
- MongoDB: localhost:27017

## AWS EC2 Deployment (Ubuntu)

### 1. Launch EC2 Instance
- Ubuntu 22.04 LTS
- t2.medium or larger recommended
- Security groups: 22 (SSH), 80 (HTTP), 443 (HTTPS)

### 2. Connect & Install Dependencies

```bash
ssh -i your-key.pem ubuntu@your-ec2-ip

# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2, Nginx, Git
sudo npm install -g pm2
sudo apt install -y nginx git

# Install Certbot for SSL
sudo apt install -y certbot python3-certbot-nginx
```

### 3. Clone & Configure Application

```bash
sudo mkdir -p /var/www/glowcare
sudo chown ubuntu:ubuntu /var/www/glowcare
cd /var/www/glowcare
git clone <your-repo-url> .

# Backend
cd backend
cp .env.example .env
# Edit .env with production values
npm ci --only=production
npm run seed

# Frontend
cd ../frontend
cp .env.example .env
# Set VITE_API_URL=https://glowcare.com/api
npm ci
npm run build
```

### 4. PM2 Process Manager

```bash
cd /var/www/glowcare
mkdir -p logs
pm2 start ecosystem.config.js --env production
pm2 save
pm2 startup
```

### 5. Nginx Reverse Proxy

```bash
sudo cp /var/www/glowcare/nginx.conf /etc/nginx/sites-available/glowcare
sudo ln -s /etc/nginx/sites-available/glowcare /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default

# Update server_name in nginx.conf to your domain
sudo nginx -t
sudo systemctl restart nginx
```

### 6. SSL with Let's Encrypt

```bash
sudo certbot --nginx -d glowcare.com -d www.glowcare.com
```

Certbot auto-renews. Test renewal:

```bash
sudo certbot renew --dry-run
```

### 7. Firewall

```bash
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
```

### 8. MongoDB Atlas
- Create cluster on MongoDB Atlas
- Whitelist EC2 public IP
- Use connection string in `backend/.env`

## Environment Variables

### Backend (`backend/.env`)
| Variable | Description |
|----------|-------------|
| `MONGODB_URI` | MongoDB connection string |
| `JWT_ACCESS_SECRET` | Access token secret |
| `JWT_REFRESH_SECRET` | Refresh token secret |
| `CLIENT_URL` | Frontend URL for CORS |
| `SMTP_*` | Email configuration for password reset |

### Frontend (`frontend/.env`)
| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Backend API URL |
| `VITE_UPLOAD_URL` | Backend URL for images |

## Scripts

### Backend
```bash
npm run dev      # Development with nodemon
npm start        # Production
npm run seed     # Seed database
```

### Frontend
```bash
npm run dev      # Vite dev server
npm run build    # Production build
npm run preview  # Preview production build
```

## Security Notes
- Change all default secrets in production
- Use strong JWT secrets (32+ characters)
- Enable MongoDB Atlas IP whitelisting
- Keep dependencies updated
- Use HTTPS in production (Let's Encrypt)

## License

MIT License - GlowCare © 2026
