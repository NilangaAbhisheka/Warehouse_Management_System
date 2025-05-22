# Warehouse Management System

This is a full-stack web application designed to streamline warehouse operations for snack product management.

## CI Status

The project includes a comprehensive CI pipeline to ensure code quality and prevent regressions.

## Technology Stack

- **Frontend**: React with Vite, React Router, React Bootstrap
- **Backend**: Express.js
- **Database**: MongoDB

## Getting Started

### Prerequisites

- Node.js (v14+)
- npm or yarn
- MongoDB

### Installation

1. Clone the repository
2. Install dependencies:
   ```
   # Install client dependencies
   cd warehouse-management/client
   npm install

   # Install server dependencies
   cd ../server
   npm install
   ```

3. Set up environment variables:
   Create `.env` file in the server directory

4. Start the development servers:
   ```
   # Start client (from client directory)
   npm run dev

   # Start server (from server directory)
   npm run dev
   ```

5. Open your browser and navigate to `http://localhost:3000`

## Features

- Role-based authentication and authorization
- Inventory management
- Order processing
- Analytics and reporting 

