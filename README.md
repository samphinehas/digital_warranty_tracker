<<<<<<< HEAD
# Digital Warranty Tracker

A full-stack web application to manage and track product warranties with expiry alerts.

**Stack:** Spring Boot · React · PostgreSQL · JWT · Tailwind-inspired CSS

---

## Quick Start

### Prerequisites
| Tool | Version |
|------|---------|
| Java | 17+ |
| Maven | 3.8+ |
| Node.js | 18+ |
| PostgreSQL | 14+ |

---

## 1. Database Setup

```sql
-- Open psql or pgAdmin and run:
CREATE DATABASE warranty_db;
```

Tables are auto-created by Hibernate on first run (`ddl-auto=update`).

---

## 2. Backend Setup

```bash
cd backend

# Edit database credentials
# File: src/main/resources/application.properties
# Set: spring.datasource.username and spring.datasource.password

# Run the Spring Boot app
mvn spring-boot:run
```

Backend starts on **http://localhost:8080**

---

## 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start React dev server
npm start
```

Frontend starts on **http://localhost:3000**

The `"proxy": "http://localhost:8080"` in `package.json` forwards all `/api` calls to Spring Boot.

---

## Project Structure

```
digital_warranty_tracker/
├── backend/
│   ├── pom.xml
│   └── src/main/java/com/warranty/tracker/
│       ├── TrackerApplication.java
│       ├── entity/
│       │   ├── User.java
│       │   └── Product.java
│       ├── dto/
│       │   ├── RegisterRequest.java
│       │   ├── LoginRequest.java
│       │   ├── AuthResponse.java
│       │   ├── ProductRequest.java
│       │   ├── ProductResponse.java
│       │   └── DashboardStats.java
│       ├── repository/
│       │   ├── UserRepository.java
│       │   └── ProductRepository.java
│       ├── service/
│       │   ├── AuthService.java
│       │   └── ProductService.java
│       ├── controller/
│       │   ├── AuthController.java
│       │   └── ProductController.java
│       ├── security/
│       │   ├── JwtTokenProvider.java
│       │   ├── JwtAuthenticationFilter.java
│       │   ├── JwtAuthEntryPoint.java
│       │   └── UserDetailsServiceImpl.java
│       ├── config/
│       │   ├── SecurityConfig.java
│       │   ├── CorsConfig.java
│       │   └── WebMvcConfig.java
│       └── scheduler/
│           └── WarrantyExpiryScheduler.java
│
└── frontend/
    ├── package.json
    ├── public/index.html
    └── src/
        ├── index.js
        ├── index.css
        ├── App.jsx
        ├── api/
        │   ├── axios.js
        │   ├── authApi.js
        │   └── productApi.js
        ├── context/
        │   └── AuthContext.jsx
        ├── components/
        │   ├── Navbar.jsx
        │   ├── Sidebar.jsx
        │   ├── StatusBadge.jsx
        │   ├── StatsCard.jsx
        │   ├── ConfirmModal.jsx
        │   └── Pagination.jsx
        └── pages/
            ├── Login.jsx
            ├── Register.jsx
            ├── Dashboard.jsx
            ├── AddProduct.jsx
            └── EditProduct.jsx
```
=======
# digital_warranty_tracker
>>>>>>> da1c1d983ba7e073a6875b282f65d7899e6bb905
