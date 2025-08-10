# Eshtarek - Multi-Tenant Subscription Management System

A scalable multi-tenant SaaS platform for subscription management built with Django and PostgreSQL.

## 🚀 Features

### Core Features
- **Multi-Tenant Architecture**: Complete tenant isolation with subdomain-based routing
- **JWT Authentication**: Secure token-based authentication system
- **Subscription Management**: Full subscription lifecycle management
- **Billing Simulation**: Mock Stripe integration for payment processing
- **Role-Based Access Control**: Admin and user roles within tenants
- **Usage Limits**: Plan-based user limits and feature restrictions

### API Features
- RESTful API with Django REST Framework
- Comprehensive tenant data isolation
- Real-time subscription status tracking
- Billing transaction history
- User management within tenant context

## 🛠️ Tech Stack

- **Backend**: Django 5.2.5, Django REST Framework
- **Database**: PostgreSQL
- **Authentication**: JWT (djangorestframework-simplejwt)
- **Containerization**: Docker & Docker Compose
- **CORS**: django-cors-headers

## 📋 Prerequisites

- Docker and Docker Compose
- Git

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone 
cd eshtarek-backend
```

### 2. Start with Docker Compose
```bash
docker-compose up --build
```

This will:
- Start PostgreSQL database
- Run Django migrations
- Create default subscription plans
- Set up demo data
- Start the development server on http://localhost:8000

### 3. Access the Application

**API Base URL**: `http://localhost:8000/api/v1/`


## 🔐 Default Credentials

### Admin User (Default Tenant)
- **Username**: `admin`
- **Password**: `adminpass`

## 📚 API Documentation

### Authentication Endpoints
```
POST /api/v1/auth/login/          # Login (get JWT tokens)
POST /api/v1/auth/logout/        # Logout (blacklist token)
POST /api/v1/auth/register/          
```

### User Management
```
GET  /api/v1/users/               # List tenant users
```

### Subscription Management
```
GET  /api/v1/subscriptions/plans/               # List subscription plans
POST /api/v1/subscriptions/sub/ # Subscribe to plan
PUT /api/v1/subscriptions/{id}/change_plan/ # Change plan
PUT /api/v1/subscriptions/{id}/cancel/ # Cancel subscription
```

### Billing
```
GET  /api/v1/billing/             # List billing transactions
```

### Admin Endpoints
```
GET  /api/v1/admin/tenants/       # Manage all tenants
GET  /api/v1/admin/users/         # Manage all users
GET  /api/v1/admin/subscriptions/ # Manage all subscriptions
```

## 🏗️ Architecture



### Database Schema
- **Tenants**: Store tenant information and settings
- **TenantUsers**: Link users to tenants with roles
- **SubscriptionPlans**: Define available plans and features
- **Subscriptions**: Track tenant subscriptions
- **BillingTransactions**: Record all billing activities

## 🔧 Configuration

### Environment Variables
```bash
DB_NAME=eshtarek
DB_USER=eshtarek
DB_PASSWORD=eshtarek
DB_HOST=localhost
DB_PORT=5432
SECRET_KEY=your-secret-key
DEBUG=True
```



## 🐳 Docker Commands

### Development
```bash
# Start services
docker-compose up
# View logs
docker-compose logs -f web
```

