# Warehouse Management System - Technical Summary

## 1. System Overview

### Architecture
The Warehouse Management System (WMS) is a full-stack web application built with:
- Frontend: React 18 with Vite as the build tool
- Backend: Node.js with Express.js
- Database: MongoDB with Mongoose ODM
- Authentication: JWT-based with bcrypt password hashing and configurable token expiration
- Styling: Material-UI (MUI) and Tailwind CSS
- Testing: Vitest (Frontend) and Jest (Backend)
- Maps: Leaflet.js for interactive route and location visualization

### Core Components
- **Client**: React SPA with role-based routing and context-based state management
- **Server**: RESTful API with middleware for authentication, validation, and error handling
- **Database**: MongoDB collections for users, products, sales, inventory, system metrics, and geospatial data
- **Testing**: Comprehensive test suite with Vitest and Jest
- **Maps**: Interactive map components for route visualization and customer location tracking

### Client-Server Interaction
- RESTful API endpoints for all operations
- JWT-based authentication with role-based access control
- Real-time data updates through API calls
- File uploads for product images and documents
- PDF generation for reports and invoices

## 2. Role-Based Functional Map

### Admin Role
- Full system access and configuration
- User management (CRUD operations)
- System monitoring and metrics
- Database management and backups
- Activity log access
- System configuration

### Owner Role
- Access to analytics and reports
- User management (view and edit)
- System configuration
- Financial reports and metrics
- Performance monitoring
- Business intelligence dashboards

### Warehouse Manager Role
- Inventory management
- Product management
- Stock operations
- Warehouse configuration
- Inventory reports
- Product returns processing

### Sales Representative Role
- Sales entry and management
- Route management
- Customer management
- Daily sales reporting
- Product catalog access
- Invoice generation

## 3. Feature-by-Feature Functional Analysis

### User Management & Authentication
**Models:**
- User.js: Defines user schema with role-based access
- ActivityLog.js: Tracks user actions

**Controllers:**
- auth.js: Handles login, registration, and token management
- users.js: Manages user CRUD operations

**Routes:**
- /api/auth: Authentication endpoints
- /api/users: User management endpoints
- /api/profile: User profile management

**Frontend Components:**
- components/users/: User management components
- pages/auth/: Authentication pages
- context/AuthContext.jsx: Authentication state management

### Inventory Management
**Models:**
- Product.js: Product information and inventory
- ProductAssignment.js: Product assignments to trucks
- TruckLoad.js: Daily truck load management

**Controllers:**
- products.js: Product CRUD operations
- inventory.js: Inventory management
- truckLoads.js: Truck load management

**Routes:**
- /api/products: Product management
- /api/truckloads: Truck load management
- /api/inventory: Inventory operations

**Frontend Components:**
- components/inventory/: Inventory management components
- pages/inventory/: Inventory pages
- context/InventoryContext.jsx: Inventory state management

### Sales Management
**Models:**
- SalesEntry.js: Individual sales records
- InvoiceGroup.js: Invoice grouping
- Customer.js: Customer information with geospatial data
- DailyReport.js: Daily sales reporting

**Controllers:**
- sales.js: Sales operations
- returns.js: Product returns
- reports.js: Sales reporting
- customers.js: Customer management with location tracking

**Routes:**
- /api/sales: Sales operations
- /api/returns: Returns management
- /api/reports: Sales reporting
- /api/customers: Customer management with location endpoints

**Frontend Components:**
- components/sales/: Sales components
- pages/sales/: Sales pages
- context/SalesContext.jsx: Sales state management
- components/maps/: Map visualization components

### Route Management
**Models:**
- Route.js: Route definitions with geospatial data
- Truck.js: Truck information
- ProductAssignment.js: Product assignments
- CustomerLocation.js: Customer location tracking

**Controllers:**
- routes.js: Route management with geospatial operations
- trucks.js: Truck management
- customers.js: Customer location management

**Routes:**
- /api/routes: Route operations with geospatial endpoints
- /api/trucks: Truck management
- /api/customers/locations: Customer location endpoints

**Frontend Components:**
- components/routing/: Route management components
- pages/routes/: Route pages
- context/RouteContext.jsx: Route state management
- components/maps/: Interactive map components

## 4. Operational Flow Descriptions

### Sales Representative Daily Workflow
1. **Start Day**
   - Login to system
   - View assigned route and truck
   - Check product assignments
   - Start sales day operation

2. **Sales Operations**
   - Select customer
   - Choose products
   - Enter quantities
   - Generate invoice
   - Record sale
   - Update inventory

3. **End Day**
   - Complete route
   - Submit daily report
   - Process returns
   - End sales day

### Inventory Management Flow
1. **Product Management**
   - Add/update products
   - Set inventory levels
   - Manage categories
   - Track batch information

2. **Stock Operations**
   - Monitor stock levels
   - Process reorders
   - Handle returns
   - Update inventory

3. **Truck Loading**
   - Assign products to trucks
   - Track load status
   - Monitor stock movement
   - Update inventory

## 5. Data Flow Diagrams

### Sales Entry Flow
```
Sales Rep → Select Customer → Choose Products → Enter Quantities
  → Validate Inventory → Generate Invoice → Record Sale
  → Update Inventory → Update Daily Report
```

### Inventory Update Flow
```
Product Assignment → Truck Load → Sales Entry
  → Inventory Check → Stock Update → Inventory History
```

### Route Management Flow
```
Route Creation → Truck Assignment → Product Assignment
  → Sales Rep Assignment → Daily Loading → Route Completion
```

## 6. Authorization and Middleware Logic

### Authentication Flow
1. User login with credentials
2. Server validates and generates JWT with configurable expiration
3. Token stored in client context with secure handling
4. Token included in all API requests
5. Server validates token and role for each request
6. Automatic token refresh mechanism
7. Secure token storage and management

### Middleware Stack
1. CORS handling
2. Request logging (morgan)
3. Authentication check with JWT validation
4. Role verification
5. Request validation
6. Error handling
7. Geospatial data validation

## 7. Interconnected Systems

### Model Relationships
- User → SalesEntry: One-to-Many
- Product → SalesEntry: One-to-Many
- Customer → SalesEntry: One-to-Many
- TruckLoad → SalesEntry: One-to-Many
- Route → TruckLoad: One-to-Many
- Product → ProductAssignment: One-to-Many
- Customer → Location: One-to-One
- Route → Customer: Many-to-Many

### Business Logic Integration
- Sales affect inventory
- Returns update stock
- Routes determine truck loads
- Customer history influences sales
- Daily reports aggregate sales data
- Customer locations influence route planning
- Geospatial data enhances route visualization

## 8. Development and Testing

### Frontend Testing
- Component testing with Vitest
- Integration testing with React Testing Library
- End-to-end testing with Cypress (planned)
- Code coverage reporting

### Backend Testing
- Unit testing with Jest
- API testing with Supertest
- Integration testing
- Performance testing

### Development Tools
- ESLint for code quality
- Prettier for code formatting
- Git for version control
- GitHub Actions for CI/CD

## 9. Admin and Monitoring Tools

### System Monitoring
- API performance tracking
- User activity logging
- System health metrics
- Error tracking
- Database performance

### Administrative Tools
- User management interface
- System configuration
- Backup management
- Log viewing
- Performance analytics

## 10. Developer Notes

### Architecture Decisions
- Context-based state management over Redux
- JWT for authentication with configurable expiration
- MongoDB for flexible schema and geospatial queries
- RESTful API design
- Component-based architecture
- Material-UI and Tailwind CSS for styling
- Leaflet.js for interactive map visualization

### Code Organization
- Feature-based directory structure
- Shared components in common directories
- Context providers for state management
- Utility functions for common operations
- Custom hooks for reusable logic
- Map components for location visualization
- Geospatial data handling utilities

### Development Guidelines
- Follow component hierarchy
- Use context for state management
- Implement proper error handling
- Follow REST API conventions
- Maintain proper documentation
- Write comprehensive tests
- Follow TypeScript best practices
- Handle geospatial data properly
- Implement secure token management
- Follow map visualization best practices

### Development Guidelines
- Follow component hierarchy
- Use context for state management
- Implement proper error handling
- Follow REST API conventions
- Maintain proper documentation
- Write comprehensive tests
- Follow TypeScript best practices 

