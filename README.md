# 📦 Warehouse Management System

A comprehensive full-stack web application designed to streamline and optimize warehouse operations, featuring advanced inventory management, sales tracking, route optimization, and real-time analytics.

## 📋 Table of Contents
- [Overview](#overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Testing](#testing)
- [API Documentation](#api-documentation)
- [Development Guidelines](#development-guidelines)
- [Deployment](#deployment)
- [License](#license)

## 🌟 Overview

The Warehouse Management System (WMS) is a robust solution designed to optimize warehouse operations through:

- Real-time inventory tracking and management
- Advanced sales and order processing
- Route optimization for delivery operations
- Comprehensive analytics and reporting
- Role-based access control
- Mobile-responsive interface
- Geospatial data management
- Supplier relationship management

## ✨ Features

### 🔐 Authentication & Security
- Role-based access control (Admin, Owner, Manager, Sales Rep)
- JWT-based authentication
- Secure password hashing
- Session management
- Activity logging
- Login attempt tracking

### 📦 Inventory Management
- Real-time stock tracking
- Product categorization
- Batch tracking with expiration dates
- Low stock alerts
- Product location tracking
- Supplier relationship management
- SKU management
- Stock movement history

### 🛒 Sales Management
- Sales entry and tracking
- Route-based product assignment
- Truck load planning
- Product returns processing
- Daily sales reporting
- Customer location tracking
- Invoice generation
- Bulk sales entry

### 📊 Analytics & Reporting
- Role-specific dashboards
- Sales performance metrics
- Inventory analytics
- Route optimization
- Customer purchase patterns
- Product performance trends
- PDF report generation
- Excel data export

### 🗺️ Route Management
- Route creation and assignment
- GPS coordinate tracking
- Truck assignment
- Sales rep assignment
- Route visualization
- Real-time progress tracking
- Customer location integration
- Route optimization

### 📱 Mobile Support
- Responsive web interface
- Mobile-friendly dashboards
- Touch-optimized components
- Mobile route visualization
- Mobile sales entry
- Mobile inventory checking
- Location tracking

## 🧰 Technology Stack

### 🔹 Frontend
- **Core Framework:** [React 18](https://reactjs.org/) with [TypeScript](https://www.typescriptlang.org/)
- **Build Tool:** [Vite](https://vitejs.dev/)
- **Styling:** 
  - [Tailwind CSS](https://tailwindcss.com/)
  - [Material-UI](https://mui.com/)
- **State Management:** React Context API
- **Routing:** [React Router v6](https://reactrouter.com/)
- **Data Visualization:**
  - [Chart.js](https://www.chartjs.org/)
  - [Recharts](https://recharts.org/)
- **Maps:** [Leaflet.js](https://leafletjs.com/)
- **HTTP Client:** [Axios](https://axios-http.com/)
- **PDF Generation:** [jsPDF](https://github.com/parallax/jsPDF)
- **Excel Export:** [XLSX](https://github.com/SheetJS/sheetjs)

### 🔹 Backend
- **Runtime:** [Node.js](https://nodejs.org/)
- **Framework:** [Express.js](https://expressjs.com/)
- **Database:** [MongoDB](https://www.mongodb.com/) with [Mongoose](https://mongoosejs.com/)
- **Authentication:** JWT with bcrypt
- **Validation:** Express Validator
- **Documentation:** Swagger/OpenAPI
- **Testing:** Jest
- **Logging:** Morgan

## 🏗️ System Architecture

### Client-Server Architecture
- RESTful API design
- JWT-based authentication
- Real-time data updates
- File upload handling
- PDF/Excel generation
- Geospatial data management

### Database Design
- MongoDB collections for:
  - Users and authentication
  - Products and inventory
  - Sales and orders
  - Routes and locations
  - System metrics
  - Activity logs

### Security Measures
- Role-based access control
- Secure password hashing
- JWT token management
- CORS protection
- Input validation
- Activity logging

## 🚀 Getting Started

### ✅ Prerequisites
- Node.js (v18+)
- npm or yarn
- MongoDB (v6+)
- Git

### 📦 Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/warehouse-management.git
   cd warehouse-management
   ```

2. **Install dependencies:**
   ```bash
   # Install root dependencies
   npm install

   # Install client dependencies
   cd client
   npm install

   # Install server dependencies
   cd ../server
   npm install
   ```

3. **Environment Setup:**
   Create a `.env` file in the server directory:
   ```env
   PORT=5000
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   JWT_EXPIRES_IN=30d
   NODE_ENV=development
   ```

4. **Start Development Servers:**
   ```bash
   # Start client (from client directory)
   npm run dev

   # Start server (from server directory)
   npm run dev
   ```

5. **Access the Application:**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000
   - API Documentation: http://localhost:5000/api-docs

## 📁 Project Structure
```
warehouse-management/
├── client/                  # React frontend
│   ├── src/                 # Source code
│   │   ├── components/      # Reusable components
│   │   ├── context/         # React context
│   │   ├── pages/          # Page components
│   │   ├── tests/          # Frontend tests
│   │   ├── utils/          # Utility functions
│   │   ├── App.tsx         # Main component
│   │   └── main.tsx        # Entry point
│   ├── public/             # Static assets
│   └── tests/              # Test files
├── server/                 # Express backend
│   ├── config/             # Configuration
│   ├── controllers/        # Route controllers
│   ├── models/             # Mongoose models
│   ├── routes/             # API endpoints
│   ├── middleware/         # Custom middleware
│   ├── utils/              # Utility functions
│   └── tests/              # Backend tests
├── docs/                   # Documentation
├── scripts/                # Automation scripts
└── .github/workflows/      # CI/CD configuration
```

## 🧪 Testing

### Test Coverage
- Frontend: Vitest with React Testing Library
- Backend: Jest with Supertest
- Coverage targets:
  - Components: 92%
  - Pages: 88%
  - Context: 96%
  - Models: 92%
  - API Endpoints: 88%
  - Middleware: 85%

### Running Tests
```bash
# Run all tests
npm run test

# Run client tests only
cd client
npm run test

# Run server tests only
cd server
npm run test
```

## 📚 API Documentation

The API documentation is available at `/api-docs` when running the server. It includes:
- Authentication endpoints
- User management
- Product management
- Inventory operations
- Sales management
- Route management
- Report generation

## 👨‍💻 Development Guidelines

### Code Style
- Follow TypeScript best practices
- Use ESLint and Prettier
- Write comprehensive tests
- Document code with JSDoc
- Follow REST API conventions

### Git Workflow
- Feature branch workflow
- Pull request reviews
- Semantic versioning
- Conventional commits

### Performance
- Optimize database queries
- Implement caching where appropriate
- Monitor API response times
- Regular performance testing

## 🚀 Deployment

### Production Build
```bash
# Build client
cd client
npm run build

# Start server
cd ../server
npm start
```

### Environment Variables
- Set production environment variables
- Configure MongoDB connection
- Set up JWT secrets
- Configure logging

## 🔒 License
This project is proprietary and confidential. Unauthorized copying or distribution is prohibited.

## 📞 Support
For support and inquiries, please contact the development team.
