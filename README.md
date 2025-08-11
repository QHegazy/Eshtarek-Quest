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
## Overview
This document provides comprehensive API documentation for the Eshtarek backend system, covering all endpoints for admin panel, subscriptions, tenants, users, and billing management.

## Base URL
```
http://localhost:8000/api/v1/
```

## Authentication
All endpoints require JWT authentication unless otherwise specified.

### Headers
```
Authorization: Bearer <your_jwt_token>
Content-Type: application/json
```

## Table of Contents
1. [Admin Panel API](#admin-panel-api)
2. [Tenants API](#tenants-api)
3. [Subscriptions API](#subscriptions-api)
4. [Users API](#users-api)
5. [Billing API](#billing-api)
6. [Error Responses](#error-responses)

## API Endpoints Summary

### Admin Panel
- `GET    /admin_panel/dashboard/` - Admin dashboard overview
- `GET    /admin_panel/tenants/` - List all tenants (admin only)
- `GET    /admin_panel/users/` - List all users (admin only)
- `GET    /admin_panel/subscriptions/` - List all subscriptions (admin only)
- `GET    /admin_panel/transactions/` - List all transactions (admin only)

### Tenants
- `GET    /tenants/` - List all tenants (filtered by user permissions)
- `POST   /tenants/` - Create a new tenant
- `GET    /tenants/{id}/` - Get tenant details
- `PUT    /tenants/{id}/` - Update tenant
- `DELETE /tenants/{id}/` - Delete tenant

### Subscriptions
- `POST   /subscriptions/subscribe/` - Subscribe to a plan
- `GET    /subscriptions/analytics/` - Get subscription analytics
- `GET    /subscriptions/status/` - Get subscription status
- `GET    /subscriptions/` - List all subscriptions (filtered by user permissions)

### Users
- `POST   /users/auth/register/` - Register a new user
- `POST   /users/auth/login/` - User login
- `POST   /users/auth/logout/` - User logout
- `POST   /users/auth/refresh/` - Refresh JWT token
- `POST   /users/tenant_user/` - Register a new tenant user


### Billing
- `GET    /billing/tenant/{tenant_id}/balance/` - Get tenant balance
- `GET    /billing/tenant/{tenant_id}/balance/summary/` - Get tenant balance summary
- `GET    /billing/tenant/{tenant_id}/transactions/` - List tenant transactions
- `POST   /billing/tenant/{tenant_id}/transactions/create/` - Create transaction
- `GET    /billing/tenant/{tenant_id}/transactions/{transaction_id}/` - Get transaction details
- `GET    /billing/tenant/{tenant_id}/transactions/payments/` - List payment transactions
- `GET    /billing/tenant/{tenant_id}/transactions/charges/` - List charge transactions
- `GET    /billing/tenant/{tenant_id}/transactions/refunds/` - List refund transactions
- `GET    /billing/tenant/{tenant_id}/transactions/credits/` - List credit transactions
- `GET    /billing/payment-methods/` - List available payment methods
- `GET    /billing/my-balance/` - Get current user's balance
- `GET    /billing/my-transactions/` - Get current user's transactions

---

# Admin Panel API

## Dashboard Overview
Get comprehensive admin dashboard statistics.

### GET /admin_panel/dashboard/
**Description:** Returns overview statistics for the entire system.

**Response:**
```json
{
  "tenant_stats": {
    "total_tenants": 150,
    "active_tenants": 120,
    "suspended_tenants": 5,
    "cancelled_tenants": 20,
    "pending_tenants": 5
  },
  "user_stats": {
    "total_users": 1250,
    "admin_users": 150,
    "active_users": 1000,
    "inactive_users": 100
  },
  "revenue_stats": {
    "monthly_recurring_revenue": 125000,
    "annual_recurring_revenue": 1500000,
    "churn_rate": 0.05,
    "arpu": 1041.67
  },
  "subscription_stats": {
    "total_subscriptions": 120,
    "active_subscriptions": 115,
    "trial_subscriptions": 5,
    "cancelled_subscriptions": 5
  }
}
```

## Tenants Management

### GET /admin_panel/tenants/
**Description:** List all tenants in the system (admin only).

**Query Parameters:**
- `search` (optional): Filter tenants by name or domain
- `status` (optional): Filter by status (active, suspended, cancelled, pending)
- `page` (optional): Page number for pagination
- `page_size` (optional): Number of items per page

**Response:**
```json
{
  "count": 150,
  "next": "http://example.com/api/v1/admin_panel/tenants/?page=2",
  "previous": null,
  "results": [
    {
      "id": "123e4567-e89b-12d3-a456-426614174000",
      "name": "Example Corp",
      "domain": "example",
      "status": "active",
      "created_at": "2023-01-01T00:00:00Z",
      "user_count": 25,
      "subscription_status": "active"
    }
  ]
}
```

## Users Management

### GET /admin_panel/users/
**Description:** List all users in the system (admin only).

**Query Parameters:**
- `search` (optional): Filter users by username, email, or full name
- `role` (optional): Filter by role (superuser, tenant_admin, tenant_user)
- `is_active` (optional): Filter by active status (true/false)
- `page` (optional): Page number for pagination
- `page_size` (optional): Number of items per page

**Response:**
```json
{
  "count": 1250,
  "next": "http://example.com/api/v1/admin_panel/users/?page=2",
  "previous": null,
  "results": [
    {
      "id": "456e7890-e89b-12d3-a456-426614174000",
      "username": "admin",
      "email": "admin@example.com",
      "first_name": "Admin",
      "last_name": "User",
      "is_active": true,
      "is_staff": true,
      "is_superuser": true,
      "date_joined": "2023-01-01T00:00:00Z",
      "last_login": "2023-06-15T10:30:00Z"
    }
  ]
}
```

## Subscriptions Management

### GET /admin_panel/subscriptions/
**Description:** List all subscriptions in the system (admin only).

**Query Parameters:**
- `status` (optional): Filter by status (active, cancelled, trialing, past_due)
- `plan` (optional): Filter by plan ID
- `tenant` (optional): Filter by tenant ID
- `page` (optional): Page number for pagination
- `page_size` (optional): Number of items per page

**Response:**
```json
{
  "count": 120,
  "next": "http://example.com/api/v1/admin_panel/subscriptions/?page=2",
  "previous": null,
  "results": [
    {
      "id": "sub_123e4567e89b12d3a456426614174000",
      "tenant_id": "123e4567-e89b-12d3-a456-426614174000",
      "tenant_name": "Example Corp",
      "plan_id": "plan_pro",
      "plan_name": "Professional",
      "status": "active",
      "start_date": "2023-01-01T00:00:00Z",
      "current_period_end": "2023-07-01T00:00:00Z",
      "cancel_at_period_end": false,
      "quantity": 1,
      "amount": 2999
    }
  ]
}
```

## Transactions Management

### GET /admin_panel/transactions/
**Description:** List all transactions in the system (admin only).

**Query Parameters:**
- `type` (optional): Filter by transaction type (payment, charge, refund, credit)
- `status` (optional): Filter by status (succeeded, pending, failed)
- `tenant` (optional): Filter by tenant ID
- `start_date` (optional): Filter transactions after this date (YYYY-MM-DD)
- `end_date` (optional): Filter transactions before this date (YYYY-MM-DD)
- `page` (optional): Page number for pagination
- `page_size` (optional): Number of items per page

**Response:**
```json
{
  "count": 500,
  "next": "http://example.com/api/v1/admin_panel/transactions/?page=2",
  "previous": null,
  "results": [
    {
      "id": "txn_123e4567e89b12d3a456426614174000",
      "type": "payment",
      "status": "succeeded",
      "amount": 2999,
      "currency": "usd",
      "description": "Subscription payment",
      "tenant_id": "123e4567-e89b-12d3-a456-426614174000",
      "tenant_name": "Example Corp",
      "created_at": "2023-06-01T10:30:00Z",
      "metadata": {}
    }
  ]
}
```
    "regular_users": 1100
  },
  "subscription_stats": {
    "total_subscriptions": 140,
    "active_subscriptions": 110,
    "cancelled_subscriptions": 25,
    "trial_subscriptions": 5
  },
  "transaction_stats": {
    "total_transactions": 5000,
    "total_revenue": "125000.00",
    "total_charges": "-95000.00",
    "net_revenue": "30000.00"
  },
  "recent_activity": {
    "recent_tenants": [
      {
        "id": "123e4567-e89b-12d3-a456-426614174000",
        "name": "Example Corp",
        "domain": "example",
        "status": "ACTIVE",
        "created_at": "2024-01-15T10:30:00Z"
      }
    ],
    "recent_transactions": [
      {
        "id": 123,
        "tenant_name": "Example Corp",
        "transaction_type": "payment",
        "amount": "100.00",
        "status": "completed",
        "created_at": "2024-01-15T10:30:00Z"
      }
    ]
  }
}
```

## Manage All Tenants
List and manage all tenants in the system.

### GET /admin/tenants/
**Description:** Get paginated list of all tenants with filtering options.

**Query Parameters:**
- `search` (string): Search by tenant name or domain
- `status` (string): Filter by status (ACTIVE, SUSPENDED, CANCELLED, PENDING)
- `page` (integer): Page number for pagination

**Example Request:**
```
GET /admin/tenants/?search=example&status=ACTIVE&page=1
```

**Response:**
```json
{
  "tenants": [
    {
      "id": "123e4567-e89b-12d3-a456-426614174000",
      "name": "Example Corp",
      "domain": "example",
      "status": "ACTIVE",
      "max_users": 50,
      "current_balance": "150.00",
      "credit_limit": "100.00",
      "available_balance": "250.00",
      "is_overdue": false,
      "user_count": 25,
      "transaction_count": 45,
      "total_payments": "5000.00",
      "total_charges": "-3500.00",
      "website": "https://example.com",
      "features": {"analytics": true, "api_access": true},
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-15T10:30:00Z",
      "activated_at": "2024-01-02T00:00:00Z",
      "suspended_at": null,
      "cancelled_at": null
    }
  ],
  "pagination": {
    "current_page": 1,
    "total_pages": 8,
    "total_count": 150,
    "has_next": true,
    "has_previous": false
  },
  "filters": {
    "status_choices": [
      ["ACTIVE", "Active"],
      ["SUSPENDED", "Suspended"],
      ["CANCELLED", "Cancelled"],
      ["PENDING", "Pending Setup"]
    ]
  }
}
```

## Manage All Users
List and manage all users across all tenants.

### GET /admin/users/
**Description:** Get paginated list of all tenant users with filtering options.

**Query Parameters:**
- `search` (string): Search by username, email, first name, or last name
- `role` (string): Filter by role (TENANT_ADMIN, TENANT_USER)
- `tenant_id` (uuid): Filter by specific tenant
- `page` (integer): Page number for pagination

**Example Request:**
```
GET /admin/users/?role=TENANT_ADMIN&search=john&page=1
```

**Response:**
```json
{
  "users": [
    {
      "id": "456e7890-e89b-12d3-a456-426614174000",
      "user_id": "789e0123-e89b-12d3-a456-426614174000",
      "username": "john_doe",
      "email": "john@example.com",
      "first_name": "John",
      "last_name": "Doe",
      "is_active": true,
      "is_staff": false,
      "is_superuser": false,
      "role": "TENANT_ADMIN",
      "tenant_id": "123e4567-e89b-12d3-a456-426614174000",
      "tenant_name": "Example Corp",
      "tenant_domain": "example",
      "user_created_at": "2024-01-01T00:00:00Z",
      "tenant_user_created_at": "2024-01-02T00:00:00Z",
      "last_login": "2024-01-15T09:30:00Z"
    }
  ],
  "pagination": {
    "current_page": 1,
    "total_pages": 63,
    "total_count": 1250,
    "has_next": true,
    "has_previous": false
  },
  "filters": {
    "role_choices": [
      ["TENANT_ADMIN", "Tenant Admin"],
      ["TENANT_USER", "Tenant User"]
    ]
  }
}
```

## Manage All Subscriptions
List and manage all subscriptions across all tenants.

### GET /admin/subscriptions/
**Description:** Get paginated list of all subscriptions with filtering options.

**Query Parameters:**
- `search` (string): Search by tenant name, domain, or plan name
- `status` (string): Filter by subscription status
- `tenant_id` (uuid): Filter by specific tenant
- `page` (integer): Page number for pagination

**Example Request:**
```
GET /admin/subscriptions/?status=active&page=1
```

**Response:**
```json
{
  "subscriptions": [
    {
      "id": "sub_123e4567-e89b-12d3-a456-426614174000",
      "tenant_id": "123e4567-e89b-12d3-a456-426614174000",
      "tenant_name": "Example Corp",
      "tenant_domain": "example",
      "plan_name": "Professional",
      "status": "active",
      "price": "99.00",
      "billing_cycle": "monthly",
      "features": {"users": 50, "storage": "100GB", "api_calls": 10000},
      "max_users": 50,
      "stripe_subscription_id": "sub_1234567890",
      "stripe_customer_id": "cus_1234567890",
      "current_period_start": "2024-01-01T00:00:00Z",
      "current_period_end": "2024-02-01T00:00:00Z",
      "trial_end": null,
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-15T10:30:00Z"
    }
  ],
  "pagination": {
    "current_page": 1,
    "total_pages": 7,
    "total_count": 140,
    "has_next": true,
    "has_previous": false
  },
  "filters": {
    "status_choices": [
      ["active", "Active"],
      ["cancelled", "Cancelled"],
      ["trialing", "Trialing"],
      ["past_due", "Past Due"]
    ],
    "billing_cycle_choices": [
      ["monthly", "Monthly"],
      ["yearly", "Yearly"]
    ]
  }
}
```

## Manage All Transactions
List and manage all payment transactions across the system.

### GET /admin/transactions/
**Description:** Get paginated list of all payment transactions with comprehensive filtering.

**Query Parameters:**
- `search` (string): Search by tenant name, domain, description, or reference ID
- `type` (string): Filter by transaction type (payment, charge, refund, credit, adjustment)
- `status` (string): Filter by status (pending, completed, failed, cancelled)
- `payment_method` (string): Filter by payment method
- `tenant_id` (uuid): Filter by specific tenant
- `page` (integer): Page number for pagination

**Example Request:**
```
GET /admin/transactions/?type=payment&status=completed&page=1
```

**Response:**
```json
{
  "transactions": [
    {
      "id": 123,
      "tenant_id": "123e4567-e89b-12d3-a456-426614174000",
      "tenant_name": "Example Corp",
      "tenant_domain": "example",
      "transaction_type": "payment",
      "status": "completed",
      "amount": "99.00",
      "payment_method": "stripe",
      "description": "Monthly subscription payment",
      "reference_id": "pi_1234567890",
      "balance_before": "50.00",
      "balance_after": "149.00",
      "created_at": "2024-01-15T10:30:00Z"
    }
  ],
  "pagination": {
    "current_page": 1,
    "total_pages": 100,
    "total_count": 5000,
    "has_next": true,
    "has_previous": false
  },
  "summary": {
    "total_payments": "125000.00",
    "total_charges": "-95000.00",
    "total_refunds": "2500.00",
    "total_credits": "1000.00",
    "total_adjustments": "500.00",
    "net_amount": "34000.00",
    "total_transactions": 5000
  },
  "filters": {
    "transaction_types": [
      ["payment", "Payment"],
      ["charge", "Charge"],
      ["refund", "Refund"],
      ["credit", "Credit"],
      ["adjustment", "Manual Adjustment"]
    ],
    "status_choices": [
      ["pending", "Pending"],
      ["completed", "Completed"],
      ["failed", "Failed"],
      ["cancelled", "Cancelled"]
    ],
    "payment_methods": [
      ["credit_card", "Credit Card"],
      ["bank_transfer", "Bank Transfer"],
      ["paypal", "PayPal"],
      ["stripe", "Stripe"],
      ["cash", "Cash"],
      ["check", "Check"],
      ["other", "Other"]
    ]
  }
}
```

---

# Tenants API

## List Tenants
Get list of tenants (filtered by user permissions).

### GET /tenants/
**Description:** Get paginated list of tenants accessible to the authenticated user.

**Response:**
```json
{
  "tenants": [
    {
      "id": "123e4567-e89b-12d3-a456-426614174000",
      "name": "Example Corp",
      "domain": "example",
      "status": "ACTIVE",
      "max_users": 50,
      "current_balance": "150.00",
      "credit_limit": "100.00",
      "available_balance": "250.00",
      "is_overdue": false,
      "features": {"analytics": true, "api_access": true},
      "website": "https://example.com",
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-15T10:30:00Z"
    }
  ],
  "pagination": {
    "current_page": 1,
    "total_pages": 1,
    "total_count": 1,
    "has_next": false,
    "has_previous": false
  }
}
```

## Get Tenant Details
Get detailed information about a specific tenant.

### GET /tenants/{tenant_id}/
**Description:** Get detailed information about a specific tenant.

**Path Parameters:**
- `tenant_id` (uuid): The tenant ID

**Response:**
```json
{
  "id": "123e4567-e89b-12d3-a456-426614174000",
  "name": "Example Corp",
  "domain": "example",
  "status": "ACTIVE",
  "max_users": 50,
  "current_balance": "150.00",
  "credit_limit": "100.00",
  "available_balance": "250.00",
  "is_overdue": false,
  "features": {"analytics": true, "api_access": true},
  "website": "https://example.com",
  "user_count": 25,
  "can_add_user": true,
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-15T10:30:00Z",
  "activated_at": "2024-01-02T00:00:00Z",
  "suspended_at": null,
  "cancelled_at": null
}
```

## Create Tenant
Create a new tenant.

### POST /tenants/
**Description:** Create a new tenant in the system.

**Request Body:**
```json
{
  "name": "New Company",
  "domain": "newcompany",
  "max_users": 25,
  "features": {"analytics": false, "api_access": true},
  "website": "https://newcompany.com",
  "credit_limit": "50.00"
}
```

**Response:**
```json
{
  "id": "456e7890-e89b-12d3-a456-426614174000",
  "name": "New Company",
  "domain": "newcompany",
  "status": "PENDING",
  "max_users": 25,
  "current_balance": "0.00",
  "credit_limit": "50.00",
  "available_balance": "50.00",
  "is_overdue": false,
  "features": {"analytics": false, "api_access": true},
  "website": "https://newcompany.com",
  "created_at": "2024-01-15T10:30:00Z",
  "updated_at": "2024-01-15T10:30:00Z"
}
```

## Update Tenant
Update tenant information.

### PUT /tenants/{tenant_id}/
**Description:** Update tenant information.

**Path Parameters:**
- `tenant_id` (uuid): The tenant ID

**Request Body:**
```json
{
  "name": "Updated Company Name",
  "max_users": 100,
  "features": {"analytics": true, "api_access": true},
  "website": "https://updatedcompany.com",
  "credit_limit": "200.00"
}
```

**Response:**
```json
{
  "id": "123e4567-e89b-12d3-a456-426614174000",
  "name": "Updated Company Name",
  "domain": "example",
  "status": "ACTIVE",
  "max_users": 100,
  "current_balance": "150.00",
  "credit_limit": "200.00",
  "available_balance": "350.00",
  "is_overdue": false,
  "features": {"analytics": true, "api_access": true},
  "website": "https://updatedcompany.com",
  "updated_at": "2024-01-15T11:00:00Z"
}
```

---

# Subscriptions API

## List Subscriptions
Get list of subscriptions for a tenant.

### GET /subscriptions/
**Description:** Get paginated list of subscriptions for the authenticated user's tenant.

**Response:**
```json
{
  "subscriptions": [
    {
      "id": "sub_123e4567-e89b-12d3-a456-426614174000",
      "tenant_id": "123e4567-e89b-12d3-a456-426614174000",
      "plan_name": "Professional",
      "status": "active",
      "price": "99.00",
      "billing_cycle": "monthly",
      "features": {"users": 50, "storage": "100GB", "api_calls": 10000},
      "max_users": 50,
      "stripe_subscription_id": "sub_1234567890",
      "stripe_customer_id": "cus_1234567890",
      "current_period_start": "2024-01-01T00:00:00Z",
      "current_period_end": "2024-02-01T00:00:00Z",
      "trial_end": null,
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-15T10:30:00Z"
    }
  ]
}
```

## Get Subscription Details
Get detailed information about a specific subscription.

### GET /subscriptions/{subscription_id}/
**Description:** Get detailed information about a specific subscription.

**Path Parameters:**
- `subscription_id` (uuid): The subscription ID

**Response:**
```json
{
  "id": "sub_123e4567-e89b-12d3-a456-426614174000",
  "tenant_id": "123e4567-e89b-12d3-a456-426614174000",
  "tenant_name": "Example Corp",
  "plan_name": "Professional",
  "status": "active",
  "price": "99.00",
  "billing_cycle": "monthly",
  "features": {"users": 50, "storage": "100GB", "api_calls": 10000},
  "max_users": 50,
  "stripe_subscription_id": "sub_1234567890",
  "stripe_customer_id": "cus_1234567890",
  "current_period_start": "2024-01-01T00:00:00Z",
  "current_period_end": "2024-02-01T00:00:00Z",
  "trial_end": null,
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-15T10:30:00Z"
}
```

## Create Subscription
Create a new subscription for a tenant.

### POST /subscriptions/
**Description:** Create a new subscription for a tenant.

**Request Body:**
```json
{
  "tenant_id": "123e4567-e89b-12d3-a456-426614174000",
  "plan_name": "Professional",
  "price": "99.00",
  "billing_cycle": "monthly",
  "features": {"users": 50, "storage": "100GB", "api_calls": 10000},
  "max_users": 50,
  "stripe_customer_id": "cus_1234567890"
}
```

**Response:**
```json
{
  "id": "sub_456e7890-e89b-12d3-a456-426614174000",
  "tenant_id": "123e4567-e89b-12d3-a456-426614174000",
  "plan_name": "Professional",
  "status": "active",
  "price": "99.00",
  "billing_cycle": "monthly",
  "features": {"users": 50, "storage": "100GB", "api_calls": 10000},
  "max_users": 50,
  "stripe_customer_id": "cus_1234567890",
  "current_period_start": "2024-01-15T10:30:00Z",
  "current_period_end": "2024-02-15T10:30:00Z",
  "created_at": "2024-01-15T10:30:00Z",
  "updated_at": "2024-01-15T10:30:00Z"
}
```

## Update Subscription
Update subscription information.

### PUT /subscriptions/{subscription_id}/
**Description:** Update subscription information.

**Path Parameters:**
- `subscription_id` (uuid): The subscription ID

**Request Body:**
```json
{
  "plan_name": "Enterprise",
  "price": "199.00",
  "features": {"users": 100, "storage": "500GB", "api_calls": 50000},
  "max_users": 100
}
```

**Response:**
```json
{
  "id": "sub_123e4567-e89b-12d3-a456-426614174000",
  "tenant_id": "123e4567-e89b-12d3-a456-426614174000",
  "plan_name": "Enterprise",
  "status": "active",
  "price": "199.00",
  "billing_cycle": "monthly",
  "features": {"users": 100, "storage": "500GB", "api_calls": 50000},
  "max_users": 100,
  "updated_at": "2024-01-15T11:00:00Z"
}
```

## Cancel Subscription
Cancel a subscription.

### DELETE /subscriptions/{subscription_id}/
**Description:** Cancel a subscription.

**Path Parameters:**
- `subscription_id` (uuid): The subscription ID

**Response:**
```json
{
  "message": "Subscription cancelled successfully",
  "subscription_id": "sub_123e4567-e89b-12d3-a456-426614174000",
  "status": "cancelled",
  "cancelled_at": "2024-01-15T11:00:00Z"
}
```

---

# Users API

## User Authentication
Authenticate users and manage JWT tokens.

### POST /auth/login/
**Description:** Authenticate user and return JWT tokens.

**Request Body:**
```json
{
  "username": "john_doe",
  "password": "secure_password"
}
```

**Response:**
```json
{
  "access": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "user": {
    "id": "789e0123-e89b-12d3-a456-426614174000",
    "username": "john_doe",
    "email": "john@example.com",
    "first_name": "John",
    "last_name": "Doe"
  }
}
```

### POST /auth/refresh/
**Description:** Refresh JWT access token.

**Request Body:**
```json
{
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
}
```

**Response:**
```json
{
  "access": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
}
```

### POST /auth/logout/
**Description:** Logout user and blacklist refresh token.

**Request Body:**
```json
{
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
}
```

**Response:**
```json
{
  "message": "Successfully logged out"
}
```

## User Registration
Register new users.

### POST /auth/register/
**Description:** Register a new user.

**Request Body:**
```json
{
  "username": "new_user",
  "email": "newuser@example.com",
  "password": "secure_password",
  "first_name": "New",
  "last_name": "User"
}
```

**Response:**
```json
{
  "id": "abc12345-e89b-12d3-a456-426614174000",
  "username": "new_user",
  "email": "newuser@example.com",
  "first_name": "New",
  "last_name": "User",
  "created_at": "2024-01-15T10:30:00Z"
}
```

## User Profile
Manage user profile information.

### GET /auth/profile/
**Description:** Get current user profile.

**Response:**
```json
{
  "id": "789e0123-e89b-12d3-a456-426614174000",
  "username": "john_doe",
  "email": "john@example.com",
  "first_name": "John",
  "last_name": "Doe",
  "is_active": true,
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-15T10:30:00Z",
  "last_login": "2024-01-15T09:30:00Z"
}
```

### PUT /auth/profile/
**Description:** Update user profile.

**Request Body:**
```json
{
  "first_name": "John",
  "last_name": "Smith",
  "email": "john.smith@example.com"
}
```

**Response:**
```json
{
  "id": "789e0123-e89b-12d3-a456-426614174000",
  "username": "john_doe",
  "email": "john.smith@example.com",
  "first_name": "John",
  "last_name": "Smith",
  "updated_at": "2024-01-15T11:00:00Z"
}
```

---

# Billing API

## Tenant Balance
Get tenant balance and transaction overview.

### GET /billing/tenant/{tenant_id}/balance/
**Description:** Get tenant balance overview with recent transactions and totals.

**Path Parameters:**
- `tenant_id` (uuid): The tenant ID

**Response:**
```json
{
  "tenant_id": "123e4567-e89b-12d3-a456-426614174000",
  "tenant_name": "Example Corp",
  "current_balance": "150.00",
  "credit_limit": "100.00",
  "available_balance": "250.00",
  "is_overdue": false,
  "totals": {
    "total_payments": "5000.00",
    "total_charges": "-3500.00",
    "total_refunds": "100.00"
  },
  "recent_transactions": [
    {
      "id": 123,
      "transaction_type": "payment",
      "status": "completed",
      "amount": "99.00",
      "payment_method": "stripe",
      "description": "Monthly payment",
      "reference_id": "pi_1234567890",
      "balance_before": "51.00",
      "balance_after": "150.00",
      "created_at": "2024-01-15T10:30:00Z"
    }
  ]
}
```

## Payment Transactions
Manage payment transactions for a tenant.

### GET /billing/tenant/{tenant_id}/transactions/
**Description:** Get paginated list of payment transactions with filtering.

**Path Parameters:**
- `tenant_id` (uuid): The tenant ID

**Query Parameters:**
- `type` (string): Filter by transaction type
- `status` (string): Filter by status
- `payment_method` (string): Filter by payment method
- `page` (integer): Page number

**Response:**
```json
{
  "transactions": [
    {
      "id": 123,
      "transaction_type": "payment",
      "status": "completed",
      "amount": "99.00",
      "payment_method": "stripe",
      "description": "Monthly subscription payment",
      "reference_id": "pi_1234567890",
      "balance_before": "51.00",
      "balance_after": "150.00",
      "created_at": "2024-01-15T10:30:00Z"
    }
  ],
  "pagination": {
    "current_page": 1,
    "total_pages": 3,
    "total_count": 45,
    "has_next": true,
    "has_previous": false
  }
}
```

### POST /billing/tenant/{tenant_id}/transactions/create/
**Description:** Create a new payment transaction.

**Path Parameters:**
- `tenant_id` (uuid): The tenant ID

**Request Body:**
```json
{
  "transaction_type": "payment",
  "amount": "99.00",
  "payment_method": "stripe",
  "description": "Monthly subscription payment",
  "reference_id": "pi_1234567890",
  "status": "completed"
}
```

**Response:**
```json
{
  "id": 124,
  "transaction_type": "payment",
  "status": "completed",
  "amount": "99.00",
  "payment_method": "stripe",
  "description": "Monthly subscription payment",
  "reference_id": "pi_1234567890",
  "balance_before": "150.00",
  "balance_after": "249.00",
  "created_at": "2024-01-15T11:00:00Z",
  "tenant_balance": "249.00"
}
```

### GET /billing/tenant/{tenant_id}/transactions/{transaction_id}/
**Description:** Get details of a specific payment transaction.

**Path Parameters:**
- `tenant_id` (uuid): The tenant ID
- `transaction_id` (integer): The transaction ID

**Response:**
```json
{
  "id": 123,
  "tenant_id": "123e4567-e89b-12d3-a456-426614174000",
  "tenant_name": "Example Corp",
  "transaction_type": "payment",
  "status": "completed",
  "amount": "99.00",
  "payment_method": "stripe",
  "description": "Monthly subscription payment",
  "reference_id": "pi_1234567890",
  "balance_before": "51.00",
  "balance_after": "150.00",
  "created_at": "2024-01-15T10:30:00Z"
}
```

## Bulk Transactions
Create multiple transactions at once.

### POST /billing/tenant/{tenant_id}/transactions/bulk/
**Description:** Create multiple payment transactions in one request.

**Path Parameters:**
- `tenant_id` (uuid): The tenant ID

**Request Body:**
```json
{
  "transactions": [
    {
      "transaction_type": "payment",
      "amount": "100.00",
      "payment_method": "stripe",
      "description": "Payment 1"
    },
    {
      "transaction_type": "charge",
      "amount": "-29.99",
      "payment_method": "other",
      "description": "Monthly subscription charge"
    }
  ]
}
```

**Response:**
```json
{
  "created_transactions": [
    {
      "id": 125,
      "transaction_type": "payment",
      "amount": "100.00",
      "status": "completed"
    },
    {
      "id": 126,
      "transaction_type": "charge",
      "amount": "-29.99",
      "status": "completed"
    }
  ],
  "errors": [],
  "tenant_balance": "319.01"
}
```

## Payment Methods
Get available payment methods and transaction types.

### GET /billing/payment-methods/
**Description:** Get available choices for payment methods and transaction types.

**Response:**
```json
{
  "transaction_types": [
    ["payment", "Payment"],
    ["charge", "Charge"],
    ["refund", "Refund"],
    ["credit", "Credit"],
    ["adjustment", "Manual Adjustment"]
  ],
  "payment_methods": [
    ["credit_card", "Credit Card"],
    ["bank_transfer", "Bank Transfer"],
    ["paypal", "PayPal"],
    ["stripe", "Stripe"],
    ["cash", "Cash"],
    ["check", "Check"],
    ["other", "Other"]
  ],
  "status_choices": [
    ["pending", "Pending"],
    ["completed", "Completed"],
    ["failed", "Failed"],
    ["cancelled", "Cancelled"]
  ]
}
```

---

# Error Responses

## Standard Error Format
All API endpoints return errors in a consistent format:

```json
{
  "error": "Error message describing what went wrong"
}
```

## HTTP Status Codes

- `200 OK` - Request successful
- `201 Created` - Resource created successfully
- `400 Bad Request` - Invalid request data
- `401 Unauthorized` - Authentication required
- `403 Forbidden` - Permission denied
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

## Common Error Examples

### Authentication Error (401)
```json
{
  "error": "Authentication credentials were not provided."
}
```

### Validation Error (400)
```json
{
  "error": "transaction_type is required"
}
```

### Permission Error (403)
```json
{
  "error": "You do not have permission to perform this action."
}
```

### Not Found Error (404)
```json
{
  "error": "Tenant not found"
}
```

### Insufficient Balance Error (400)
```json
{
  "error": "Insufficient balance. Transaction would exceed credit limit.",
  "current_balance": "50.00",
  "credit_limit": "100.00",
  "available_balance": "150.00"
}
```

---

## Rate Limiting
API endpoints may be rate limited. When rate limits are exceeded, the API returns:

**Status Code:** `429 Too Many Requests`
```json
{
  "error": "Rate limit exceeded. Please try again later."
}
```

## Pagination
All list endpoints support pagination with the following parameters:
- `page` - Page number (default: 1)
- `page_size` - Items per page (default: 20, max: 100)

Pagination response format:
```json
{
  "pagination": {
    "current_page": 1,
    "total_pages": 10,
    "total_count": 200,
    "has_next": true,
    "has_previous": false
  }
}
```

## Filtering and Search
Many endpoints support filtering and search:
- Use query parameters for filtering (e.g., `?status=active`)
- Use `search` parameter for text search across relevant fields
- Multiple filters can be combined



GET /admin/tenants/?search=example&status=ACTIVE&page=2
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

